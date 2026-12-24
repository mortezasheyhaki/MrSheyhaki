/**
 * MrSheyhaki ExamLab — Multi-Teacher Auth & Management (Supabase service_role only)
 *
 * Security model:
 * - Site Owner signs in using the existing Teacher Admin password (full control + Teachers tab).
 * - Other teachers sign in using individual email + password accounts created by the Owner.
 * - Teacher tokens are stored ONLY as SHA-256 hashes in examlab_teacher_sessions and NEVER
 *   grant access to the main site's Teacher Admin API (/api/admin/*).
 */
import crypto from "crypto";
import express from "express";

const ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 10;

function makeId(prefix = "tch") {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHex) {
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(String(password), String(salt), 64);
    const stored = Buffer.from(String(expectedHex), "hex");
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

function extractBearer(req) {
  const raw = String(req.headers.authorization || "").trim();
  if (!raw.toLowerCase().startsWith("bearer ")) return "";
  return raw.slice(7).trim();
}

function normalizeEmail(raw) {
  return String(raw || "").trim().toLowerCase().slice(0, 200);
}

function getClientIp(req) {
  return String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
}

function isMissingTable(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("schema cache")
  );
}

function isInvalidApiKey(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "");
  return (
    code === "PGRST301" ||
    code === "401" ||
    /invalid api key|invalid jwt|jwt expired|no api key/i.test(msg)
  );
}

function handleDbError(res, err, fallback) {
  if (isMissingTable(err)) {
    return res.status(503).json({
      ok: false,
      code: "MISSING_TABLES",
      error: "Multi-teacher tables are missing. Re-run the updated examlab.sql in your Supabase SQL Editor.",
    });
  }
  if (isInvalidApiKey(err)) {
    return res.status(503).json({
      ok: false,
      code: "INVALID_API_KEY",
      error: "Supabase rejected SUPABASE_SERVICE_ROLE_KEY (Invalid API key). Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Secrets.",
    });
  }
  console.error("[examlab/auth]", err?.code || "", err?.message || err);
  return res.status(500).json({ ok: false, error: fallback || "Authentication service error." });
}

const mapTeacher = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email,
  role: "teacher",
  active: Boolean(r.active),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export function createExamLabAuth({ getSupabaseAdmin, ensureAdminStateLoaded, getAdminSession, requireAdmin }) {
  const router = express.Router();
  const loginFailures = new Map(); // ip -> { count, resetAt }

  function isRateLimited(ip) {
    const now = Date.now();
    const entry = loginFailures.get(ip);
    if (!entry || now > entry.resetAt) {
      if (entry) loginFailures.delete(ip);
      return false;
    }
    return entry.count >= LOGIN_MAX_FAILS;
  }

  function recordFailure(ip) {
    const now = Date.now();
    const entry = loginFailures.get(ip);
    if (!entry || now > entry.resetAt) {
      loginFailures.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
      return;
    }
    entry.count += 1;
  }

  async function resolveTeacherFromBearer(token) {
    if (!token) return null;
    const db = getSupabaseAdmin?.();
    if (!db) return null;
    const tokenHash = hashToken(token);
    try {
      const { data: sess, error } = await db
        .from("examlab_teacher_sessions")
        .select("token_hash, teacher_id, expires_at")
        .eq("token_hash", tokenHash)
        .maybeSingle();
      if (error || !sess) return null;
      const expMs = Date.parse(sess.expires_at);
      if (!Number.isFinite(expMs) || expMs <= Date.now()) {
        db.from("examlab_teacher_sessions").delete().eq("token_hash", tokenHash).then(() => {}, () => {});
        return null;
      }
      const { data: teacher, error: tErr } = await db
        .from("examlab_teachers")
        .select("id, name, email, role, active")
        .eq("id", sess.teacher_id)
        .maybeSingle();
      if (tErr || !teacher || !teacher.active) return null;
      return {
        id: teacher.id,
        role: "teacher",
        name: teacher.name,
        email: teacher.email,
        tokenHash,
      };
    } catch {
      return null;
    }
  }

  async function requireExamLabUser(req, res, next) {
    try {
      await ensureAdminStateLoaded?.();
    } catch {}
    const adminSess = getAdminSession?.(req);
    if (adminSess) {
      req.examlabUser = {
        id: "admin",
        role: "owner",
        name: "Teacher Admin",
        email: "",
      };
      return next();
    }
    const token = extractBearer(req);
    const teacher = await resolveTeacherFromBearer(token);
    if (teacher) {
      req.examlabUser = teacher;
      return next();
    }
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  const requireExamLabOwner = requireAdmin;

  // ── Teacher Sign-In (separate from site-wide Teacher Admin password) ────────
  router.post("/api/examlab/auth/login", async (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return res.status(429).json({ ok: false, error: "Too many failed sign-in attempts. Please wait 15 minutes." });
    }
    const db = getSupabaseAdmin?.();
    if (!db) {
      return res.status(503).json({
        ok: false,
        error: "Supabase is not configured yet. Ask the site owner to set SUPABASE_SERVICE_ROLE_KEY.",
      });
    }
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "");
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: "Enter both email and password." });
    }

    try {
      const { data: teacher, error } = await db
        .from("examlab_teachers")
        .select("*")
        .eq("email", email)
        .maybeSingle();
      if (error) return handleDbError(res, error, "Sign-in failed.");
      if (!teacher || !verifyPassword(password, teacher.password_salt, teacher.password_hash)) {
        recordFailure(ip);
        return res.status(401).json({ ok: false, error: "Invalid email or password." });
      }
      if (!teacher.active) {
        return res.status(403).json({ ok: false, error: "This teacher account has been disabled. Contact the site owner." });
      }

      loginFailures.delete(ip);
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashToken(token);
      const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

      const { error: sErr } = await db.from("examlab_teacher_sessions").insert({
        token_hash: tokenHash,
        teacher_id: teacher.id,
        expires_at: expiresAt,
      });
      if (sErr) return handleDbError(res, sErr, "Could not create session.");

      return res.json({
        ok: true,
        token,
        expiresAt,
        user: {
          id: teacher.id,
          role: "teacher",
          name: teacher.name,
          email: teacher.email,
        },
      });
    } catch (err) {
      return handleDbError(res, err, "Sign-in failed.");
    }
  });

  router.post("/api/examlab/auth/logout", async (req, res) => {
    const token = extractBearer(req);
    const db = getSupabaseAdmin?.();
    if (token && db) {
      const tokenHash = hashToken(token);
      await db.from("examlab_teacher_sessions").delete().eq("token_hash", tokenHash).catch(() => {});
    }
    return res.json({ ok: true });
  });

  router.get("/api/examlab/auth/me", requireExamLabUser, (req, res) => {
    const { id, role, name, email } = req.examlabUser;
    return res.json({ ok: true, user: { id, role, name, email } });
  });

  router.post("/api/examlab/auth/change-password", requireExamLabUser, async (req, res) => {
    const user = req.examlabUser;
    if (user.role !== "teacher") {
      return res.status(400).json({ ok: false, error: "Change the Owner password in Teacher Admin settings." });
    }
    const db = getSupabaseAdmin?.();
    if (!db) return res.status(503).json({ ok: false, error: "Supabase is not configured." });

    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");
    if (newPassword.length < 8) {
      return res.status(400).json({ ok: false, error: "New password must be at least 8 characters." });
    }

    try {
      const { data: teacher, error } = await db
        .from("examlab_teachers")
        .select("id, password_salt, password_hash")
        .eq("id", user.id)
        .maybeSingle();
      if (error) return handleDbError(res, error, "Could not verify current password.");
      if (!teacher || !verifyPassword(currentPassword, teacher.password_salt, teacher.password_hash)) {
        return res.status(401).json({ ok: false, error: "Current password is incorrect." });
      }

      const { salt, hash } = hashPassword(newPassword);
      const { error: uErr } = await db
        .from("examlab_teachers")
        .update({ password_salt: salt, password_hash: hash, updated_at: new Date().toISOString() })
        .eq("id", user.id);
      if (uErr) return handleDbError(res, uErr, "Could not update password.");

      // Revoke other active sessions for this teacher, keeping the current token
      if (user.tokenHash) {
        await db
          .from("examlab_teacher_sessions")
          .delete()
          .eq("teacher_id", user.id)
          .neq("token_hash", user.tokenHash);
      }

      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not update password.");
    }
  });

  // ── Owner-Only Teacher Account Management ───────────────────────────────────
  router.get("/api/examlab/teachers", requireExamLabOwner, async (_req, res) => {
    const db = getSupabaseAdmin?.();
    if (!db) return res.status(503).json({ ok: false, error: "Supabase is not configured." });
    try {
      const { data, error } = await db
        .from("examlab_teachers")
        .select("id, name, email, role, active, created_at, updated_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) return handleDbError(res, error, "Could not load teachers.");
      return res.json({ ok: true, items: (data || []).map(mapTeacher) });
    } catch (err) {
      return handleDbError(res, err, "Could not load teachers.");
    }
  });

  router.post("/api/examlab/teachers", requireExamLabOwner, async (req, res) => {
    const db = getSupabaseAdmin?.();
    if (!db) return res.status(503).json({ ok: false, error: "Supabase is not configured." });
    const name = String(req.body?.name || "").trim().slice(0, 120);
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || "");

    if (!name) return res.status(400).json({ ok: false, error: "Teacher name is required." });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: "Enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ ok: false, error: "Temporary password must be at least 8 characters." });

    try {
      const { data: existing, error: eErr } = await db
        .from("examlab_teachers")
        .select("id")
        .eq("email", email)
        .maybeSingle();
      if (eErr) return handleDbError(res, eErr, "Could not check existing teachers.");
      if (existing) return res.status(409).json({ ok: false, error: "A teacher account with that email already exists." });

      const id = makeId("tch");
      const { salt, hash } = hashPassword(password);
      const { data, error } = await db
        .from("examlab_teachers")
        .insert({
          id,
          name,
          email,
          password_salt: salt,
          password_hash: hash,
          role: "teacher",
          active: true,
        })
        .select("id, name, email, role, active, created_at, updated_at")
        .single();
      if (error) return handleDbError(res, error, "Could not create teacher account.");
      return res.json({ ok: true, id, item: mapTeacher(data) });
    } catch (err) {
      return handleDbError(res, err, "Could not create teacher account.");
    }
  });

  router.patch("/api/examlab/teachers/:id", requireExamLabOwner, async (req, res) => {
    const db = getSupabaseAdmin?.();
    if (!db) return res.status(503).json({ ok: false, error: "Supabase is not configured." });
    const id = String(req.params.id || "").trim();
    if (!ID_RE.test(id)) return res.status(400).json({ ok: false, error: "Invalid teacher id." });

    const body = req.body || {};
    const patch = { updated_at: new Date().toISOString() };
    let revokeSessions = false;

    if ("name" in body) {
      const name = String(body.name || "").trim().slice(0, 120);
      if (!name) return res.status(400).json({ ok: false, error: "Teacher name cannot be empty." });
      patch.name = name;
    }
    if ("active" in body) {
      patch.active = Boolean(body.active);
      if (!patch.active) revokeSessions = true;
    }
    if ("password" in body && body.password) {
      const pw = String(body.password);
      if (pw.length < 8) return res.status(400).json({ ok: false, error: "Password must be at least 8 characters." });
      const { salt, hash } = hashPassword(pw);
      patch.password_salt = salt;
      patch.password_hash = hash;
      revokeSessions = true;
    }

    try {
      const { data, error } = await db
        .from("examlab_teachers")
        .update(patch)
        .eq("id", id)
        .select("id, name, email, role, active, created_at, updated_at")
        .maybeSingle();
      if (error) return handleDbError(res, error, "Could not update teacher account.");
      if (!data) return res.status(404).json({ ok: false, error: "Teacher not found." });

      if (revokeSessions) {
        await db.from("examlab_teacher_sessions").delete().eq("teacher_id", id);
      }

      return res.json({ ok: true, item: mapTeacher(data) });
    } catch (err) {
      return handleDbError(res, err, "Could not update teacher account.");
    }
  });

  router.delete("/api/examlab/teachers/:id", requireExamLabOwner, async (req, res) => {
    const db = getSupabaseAdmin?.();
    if (!db) return res.status(503).json({ ok: false, error: "Supabase is not configured." });
    const id = String(req.params.id || "").trim();
    if (!ID_RE.test(id)) return res.status(400).json({ ok: false, error: "Invalid teacher id." });
    try {
      const { error } = await db.from("examlab_teachers").delete().eq("id", id);
      if (error) return handleDbError(res, error, "Could not delete teacher account.");
      return res.json({ ok: true });
    } catch (err) {
      return handleDbError(res, err, "Could not delete teacher account.");
    }
  });

  return { router, requireExamLabUser, requireExamLabOwner };
}

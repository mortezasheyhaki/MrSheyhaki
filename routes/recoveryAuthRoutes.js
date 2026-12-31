import crypto from "crypto";
import express from "express";
import nodemailer from "nodemailer";

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_CODE_ATTEMPTS = 5;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;

const COMMON_GMAIL_TYPOS = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gnail.com": "gmail.com",
};

function normalizeEmail(raw) {
  return String(raw || "").trim().toLowerCase();
}

function validateEmail(raw) {
  const email = normalizeEmail(raw);
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: "Please enter a valid Gmail address." };
  }
  const domain = email.split("@")[1] || "";
  if (COMMON_GMAIL_TYPOS[domain]) {
    return {
      ok: false,
      error: `Did you mean @${COMMON_GMAIL_TYPOS[domain]}? Please check the spelling of your email.`,
    };
  }
  return { ok: true, email };
}

function getClientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function createRateLimiter(maxRequests, windowMs) {
  const hits = new Map();
  return function allow(key) {
    const now = Date.now();
    if (hits.size > 500) {
      for (const [k, v] of hits.entries()) {
        if (now - v.start > windowMs) hits.delete(k);
      }
    }
    const rec = hits.get(key);
    if (!rec || now - rec.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      return true;
    }
    rec.count += 1;
    return rec.count <= maxRequests;
  };
}

function isProtectedRole(user) {
  const role = String(user?.app_metadata?.role || "").trim().toLowerCase();
  return role === "admin" || role === "owner" || role === "super_admin";
}

function getRecoveryFromUser(user) {
  const appMeta = (user && user.app_metadata) || {};
  const email = normalizeEmail(appMeta.recovery_email);
  const check = email ? validateEmail(email) : { ok: false };
  const verified = Boolean(appMeta.recovery_email_verified && check.ok);
  return {
    verified,
    email: verified ? email : "",
    verifiedAt: verified ? String(appMeta.recovery_verified_at || "") : "",
  };
}

function isMissingTableError(err) {
  if (!err) return false;
  const code = String(err.code || "");
  const msg = String(err.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("schema cache")
  );
}

function escapeHtml(raw) {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cleanSecret(raw) {
  let s = String(raw || "").trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function getEmailConfig() {
  let resendKey = cleanSecret(process.env.RESEND_API_KEY);
  if (/^bearer\s+/i.test(resendKey)) {
    resendKey = resendKey.replace(/^bearer\s+/i, "").trim();
  }
  const smtpUser = cleanSecret(process.env.SMTP_USER);
  const smtpPass = cleanSecret(process.env.SMTP_PASS);
  const smtpHost = cleanSecret(process.env.SMTP_HOST) || (smtpUser ? "smtp.gmail.com" : "");
  const smtpPort = Number(cleanSecret(process.env.SMTP_PORT)) || 465;
  const envFrom = cleanSecret(process.env.EMAIL_FROM);
  const from =
    envFrom ||
    (resendKey ? "Mr. Sheyhaki Arcade <onboarding@resend.dev>" : smtpUser ? `Mr. Sheyhaki Arcade <${smtpUser}>` : "");

  const hasResend = Boolean(resendKey && from);
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass && from);
  if (!hasResend && !hasSmtp) return null;

  return {
    provider: hasResend ? "resend" : "smtp",
    resend: hasResend ? { resendKey, from } : null,
    smtp: hasSmtp ? { smtpHost, smtpPort, smtpUser, smtpPass, from } : null,
  };
}

export function createRecoveryAuthRouter({ getSupabase, getSupabaseAdmin }) {
  const router = express.Router();

  // Ephemeral HMAC key when SESSION_SECRET is unset (never hardcoded)
  const fallbackHmacKey = crypto.randomBytes(32);
  const pendingLinkCodes = new Map(); // userId -> { email, codeHash, exp, attempts, sentAt }
  const pendingResetCodes = new Map(); // email -> { userId, username, codeHash, exp, attempts, sentAt }

  let smtpTransport = null;
  let smtpTransportKey = "";

  function getHmacKey() {
    const envSecret = String(process.env.SESSION_SECRET || "").trim();
    if (envSecret.length >= 16) return Buffer.from(envSecret, "utf8");
    return fallbackHmacKey;
  }

  function hashCode(scope, target, code) {
    return crypto
      .createHmac("sha256", getHmacKey())
      .update(`${scope}|${target}|${String(code || "").trim()}`)
      .digest("hex");
  }

  function safeHashEquals(a, b) {
    const bufA = Buffer.from(String(a || ""), "utf8");
    const bufB = Buffer.from(String(b || ""), "utf8");
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  }

  function pruneExpired(map) {
    const now = Date.now();
    for (const [k, v] of map.entries()) {
      if (!v || now > v.exp) map.delete(k);
    }
  }

  async function sendEmailCode({ to, subject, heading, username, code, purposeNote }) {
    const cfg = getEmailConfig();
    if (!cfg) {
      const err = new Error(
        "Email sending is not configured yet. Add SMTP_USER + SMTP_PASS (a Gmail App Password) or RESEND_API_KEY + EMAIL_FROM in server secrets."
      );
      err.code = "EMAIL_NOT_CONFIGURED";
      throw err;
    }

    const safeName = escapeHtml(username || "Player");
    const safeCode = escapeHtml(code);
    const safeHeading = escapeHtml(heading);
    const safeNote = escapeHtml(purposeNote);

    const text = [
      `Hi ${username || "Player"},`,
      "",
      `${heading}`,
      "",
      `Your 6-digit verification code is: ${code}`,
      "",
      purposeNote,
      "This code expires in 10 minutes. If you did not request this, you can safely ignore this email.",
      "",
      "— Mr. Sheyhaki Learning Arcade",
    ].join("\n");

    const html = `
      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;background:#ffffff;color:#0f172a;">
        <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#6d28d9;">Mr. Sheyhaki · Learning Arcade</p>
        <h2 style="margin:0 0 12px;font-size:20px;line-height:1.25;">${safeHeading}</h2>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:#475569;">Hi <strong>${safeName}</strong>, enter this 6-digit code to continue:</p>
        <div style="margin:0 0 18px;padding:16px;border-radius:12px;background:#f5f3ff;border:1.5px solid #c4b5fd;text-align:center;font-size:32px;font-weight:800;letter-spacing:0.22em;color:#4c1d95;">${safeCode}</div>
        <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#475569;">${safeNote}</p>
        <p style="margin:0;font-size:12px;color:#94a3b8;">This code expires in 10 minutes. If you didn’t ask for it, you can ignore this email.</p>
      </div>
    `;

    let resendErr = null;
    if (cfg.resend) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.resend.resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: cfg.resend.from,
          to: [to],
          subject,
          text,
          html,
        }),
      });
      if (res.ok) return;
      const body = await res.text().catch(() => "");
      console.error("[recovery/email] Resend failed:", res.status, body);
      let apiMsg = "";
      try {
        const parsed = JSON.parse(body);
        apiMsg = String(parsed?.message || parsed?.error || "").trim();
      } catch {
        apiMsg = String(body || "").trim();
      }
      const lowerMsg = apiMsg.toLowerCase();
      const safeApiMsg = apiMsg.replace(/re_[A-Za-z0-9_]+/g, "[key]").slice(0, 220);
      let errCode = "EMAIL_SEND_FAILED";
      let userMsg = safeApiMsg
        ? `Email error (${res.status}): ${safeApiMsg}`
        : `Could not send verification email (HTTP ${res.status}). Please check the email settings and try again.`;
      if (res.status === 401 || lowerMsg.includes("api key is invalid") || lowerMsg.includes("invalid api key")) {
        errCode = "EMAIL_AUTH_FAILED";
        userMsg = "Resend rejected RESEND_API_KEY (401). Check that the full key starting with re_ is saved in server environment variables.";
      } else if (res.status === 403 && lowerMsg.includes("only send testing emails")) {
        errCode = "EMAIL_SANDBOX_RECIPIENT";
        userMsg = "Resend's free test sender (onboarding@resend.dev) can only email your own Resend account address. Verify a custom domain in Resend to send codes to other emails.";
      } else if (res.status === 403 && (lowerMsg.includes("domain") || lowerMsg.includes("not verified"))) {
        errCode = "EMAIL_DOMAIN_ERROR";
        userMsg = "Your EMAIL_FROM sender domain is not verified in Resend. Use onboarding@resend.dev for testing or verify your domain in Resend.";
      } else if (res.status === 422 || lowerMsg.includes("invalid `from`") || lowerMsg.includes("from field")) {
        errCode = "EMAIL_SENDER_INVALID";
        userMsg = "EMAIL_FROM format is invalid. Use: Mr. Sheyhaki Arcade <onboarding@resend.dev> (or a verified domain email).";
      }
      resendErr = new Error(userMsg);
      resendErr.code = errCode;
      if (!cfg.smtp) throw resendErr;
      console.warn("[recovery/email] Falling back to SMTP after Resend failure.");
    }

    const smtpCfg = cfg.smtp;
    const tKey = `${smtpCfg.smtpHost}:${smtpCfg.smtpPort}:${smtpCfg.smtpUser}`;
    if (!smtpTransport || smtpTransportKey !== tKey) {
      smtpTransport = nodemailer.createTransport({
        host: smtpCfg.smtpHost,
        port: smtpCfg.smtpPort,
        secure: smtpCfg.smtpPort === 465,
        auth: {
          user: smtpCfg.smtpUser,
          pass: smtpCfg.smtpPass,
        },
      });
      smtpTransportKey = tKey;
    }

    await smtpTransport.sendMail({
      from: smtpCfg.from,
      to,
      subject,
      text,
      html,
    });
  }

  async function verifySupabaseBearer(req) {
    const authHeader = String(req.headers.authorization || "");
    if (!/^Bearer\s+/i.test(authHeader)) {
      return { ok: false, status: 401, error: "Please sign in to your account first." };
    }
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token || token.length < 20) {
      return { ok: false, status: 401, error: "Invalid session token. Please sign in again." };
    }
    const adminDb = getSupabaseAdmin();
    const client = adminDb || getSupabase();
    if (!client) {
      return { ok: false, status: 503, error: "Account service is unavailable right now." };
    }
    try {
      const res = await client.auth.getUser(token);
      if (res?.error || !res?.data?.user) {
        return { ok: false, status: 401, error: "Your session expired. Please sign in again." };
      }
      return { ok: true, user: res.data.user };
    } catch {
      return { ok: false, status: 401, error: "Could not verify your session. Please sign in again." };
    }
  }

  async function listAllAuthUsers(adminDb) {
    const out = [];
    const perPage = 200;
    for (let page = 1; page <= 25; page++) {
      const res = await adminDb.auth.admin.listUsers({ page, perPage });
      if (res?.error) throw res.error;
      const users = (res?.data && res.data.users) || [];
      if (!users.length) break;
      out.push(...users);
      if (users.length < perPage) break;
    }
    return out;
  }

  async function findLinkedUserByEmail(adminDb, email) {
    const normEmail = normalizeEmail(email);
    if (!normEmail) return null;

    // 1. Fast exact indexed lookup via private player_recovery_emails table (if created)
    try {
      const { data: rows, error } = await adminDb
        .from("player_recovery_emails")
        .select("user_id,email,username,verified_at")
        .eq("email", normEmail)
        .limit(1);
      if (!error && Array.isArray(rows) && rows[0]?.user_id) {
        const uRes = await adminDb.auth.admin.getUserById(rows[0].user_id);
        if (uRes?.data?.user) return { user: uRes.data.user, source: "table" };
      } else if (error && !isMissingTableError(error)) {
        console.warn("[recovery] table lookup warning:", error.message || error);
      }
    } catch (e) {
      if (!isMissingTableError(e)) {
        console.warn("[recovery] table lookup failed:", e?.message || e);
      }
    }

    // 2. Fallback scan of Auth app_metadata (works even before running SQL migration)
    const users = await listAllAuthUsers(adminDb);
    const found = users.find((u) => {
      const rec = getRecoveryFromUser(u);
      return rec.verified && rec.email === normEmail;
    });
    return found ? { user: found, source: "auth" } : null;
  }

  function missingSetupResponse(res, actionLabel) {
    const hasAdmin = Boolean(getSupabaseAdmin());
    const hasEmail = Boolean(getEmailConfig());
    const missing = [];
    if (!hasAdmin) missing.push("SUPABASE_SERVICE_ROLE_KEY");
    if (!hasEmail) missing.push("SMTP_USER + SMTP_PASS (or RESEND_API_KEY + EMAIL_FROM)");
    return res.status(503).json({
      ok: false,
      needsConfig: true,
      needsServiceKey: !hasAdmin,
      needsEmail: !hasEmail,
      error: `${actionLabel} needs ${missing.join(" and ")} in server secrets.`,
    });
  }

  const allowSendLink = createRateLimiter(6, 5 * 60 * 1000);
  const allowConfirmLink = createRateLimiter(15, 5 * 60 * 1000);
  const allowSendReset = createRateLimiter(6, 5 * 60 * 1000);
  const allowReset = createRateLimiter(12, 5 * 60 * 1000);

  // GET /api/auth/recovery/status — signed-in player's own verified recovery Gmail status
  router.get("/status", async (req, res) => {
    const authCheck = await verifySupabaseBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
    }
    const adminDb = getSupabaseAdmin();
    const user = authCheck.user;
    let rec = getRecoveryFromUser(user);

    if (!rec.verified && adminDb) {
      try {
        const { data: row, error } = await adminDb
          .from("player_recovery_emails")
          .select("email,verified_at")
          .eq("user_id", user.id)
          .maybeSingle();
        if (!error && row?.email) {
          rec = {
            verified: true,
            email: normalizeEmail(row.email),
            verifiedAt: String(row.verified_at || ""),
          };
        }
      } catch {}
    }

    return res.json({
      ok: true,
      configured: Boolean(adminDb && getEmailConfig()),
      verified: rec.verified,
      email: rec.email,
      verifiedAt: rec.verifiedAt,
    });
  });

  // POST /api/auth/recovery/send-link-code — sends a 6-digit verification code to the player's Gmail
  router.post("/send-link-code", async (req, res) => {
    const ip = getClientIp(req);
    if (!allowSendLink(`slink:${ip}`)) {
      return res.status(429).json({ ok: false, error: "Too many code requests. Please wait a few minutes." });
    }

    const authCheck = await verifySupabaseBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
    }

    const adminDb = getSupabaseAdmin();
    if (!adminDb || !getEmailConfig()) {
      return missingSetupResponse(res, "Sending Gmail verification codes");
    }

    const check = validateEmail(req.body?.email);
    if (!check.ok) {
      return res.status(400).json({ ok: false, error: check.error });
    }
    const targetEmail = check.email;
    const user = authCheck.user;

    pruneExpired(pendingLinkCodes);
    const prev = pendingLinkCodes.get(user.id);
    if (prev && Date.now() - prev.sentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - prev.sentAt)) / 1000);
      return res.status(429).json({
        ok: false,
        error: `Please wait ${waitSec}s before requesting another code.`,
      });
    }

    try {
      const existing = await findLinkedUserByEmail(adminDb, targetEmail);
      if (existing && existing.user && existing.user.id !== user.id) {
        return res.status(409).json({
          ok: false,
          error: "That Gmail address is already verified on another Learning Arcade account.",
        });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const now = Date.now();
      const username =
        String(user.user_metadata?.username || "").trim() ||
        String(user.email || "").split("@")[0] ||
        "Player";

      await sendEmailCode({
        to: targetEmail,
        subject: "Verify your Gmail · Mr. Sheyhaki Learning Arcade",
        heading: "Verify your recovery Gmail",
        username,
        code,
        purposeNote: "Use this code to link your Gmail so you can reset your password anytime.",
      });

      pendingLinkCodes.set(user.id, {
        email: targetEmail,
        codeHash: hashCode("link", user.id, code),
        exp: now + CODE_TTL_MS,
        attempts: 0,
        sentAt: now,
      });

      return res.json({ ok: true, email: targetEmail, expiresInSec: Math.floor(CODE_TTL_MS / 1000) });
    } catch (err) {
      if (err && err.code === "EMAIL_NOT_CONFIGURED") {
        return missingSetupResponse(res, "Sending Gmail verification codes");
      }
      if (
        err &&
        (err.code === "EMAIL_AUTH_FAILED" ||
          err.code === "EMAIL_SANDBOX_RECIPIENT" ||
          err.code === "EMAIL_DOMAIN_ERROR" ||
          err.code === "EMAIL_SENDER_INVALID" ||
          err.code === "EMAIL_SEND_FAILED")
      ) {
        console.error("[recovery/send-link-code] resend error:", err.code, err.message);
        return res.status(502).json({
          ok: false,
          error: err.message,
        });
      }
      console.error("[recovery/send-link-code] error:", err?.message || err);
      return res.status(502).json({
        ok: false,
        error: "Could not send verification email right now. Please check the email settings and try again.",
      });
    }
  });

  // POST /api/auth/recovery/confirm-link-code — verifies 6-digit code and saves Gmail on Supabase account
  router.post("/confirm-link-code", async (req, res) => {
    const ip = getClientIp(req);
    if (!allowConfirmLink(`clink:${ip}`)) {
      return res.status(429).json({ ok: false, error: "Too many attempts. Please wait a few minutes." });
    }

    const authCheck = await verifySupabaseBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
    }

    const adminDb = getSupabaseAdmin();
    if (!adminDb) {
      return missingSetupResponse(res, "Verifying Gmail");
    }

    const code = String(req.body?.code || "").replace(/\D+/g, "");
    if (code.length !== 6) {
      return res.status(400).json({ ok: false, error: "Please enter the 6-digit code sent to your Gmail." });
    }

    const user = authCheck.user;
    pruneExpired(pendingLinkCodes);
    const entry = pendingLinkCodes.get(user.id);
    if (!entry) {
      return res.status(400).json({
        ok: false,
        error: "No active verification code found (or it expired). Please request a new code.",
      });
    }

    if (entry.attempts >= MAX_CODE_ATTEMPTS) {
      pendingLinkCodes.delete(user.id);
      return res.status(429).json({
        ok: false,
        error: "Too many wrong codes. Please request a new verification code.",
      });
    }

    const expectedHash = hashCode("link", user.id, code);
    if (!safeHashEquals(entry.codeHash, expectedHash)) {
      entry.attempts += 1;
      const left = MAX_CODE_ATTEMPTS - entry.attempts;
      return res.status(400).json({
        ok: false,
        error: left > 0 ? `Wrong code. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many wrong codes. Please request a new one.",
      });
    }

    try {
      const existing = await findLinkedUserByEmail(adminDb, entry.email);
      if (existing && existing.user && existing.user.id !== user.id) {
        pendingLinkCodes.delete(user.id);
        return res.status(409).json({
          ok: false,
          error: "That Gmail address is already verified on another account.",
        });
      }

      const verifiedAt = new Date().toISOString();
      const username =
        String(user.user_metadata?.username || "").trim() ||
        String(user.email || "").split("@")[0] ||
        "player";

      const nextAppMeta = Object.assign({}, user.app_metadata || {}, {
        recovery_email: entry.email,
        recovery_email_verified: true,
        recovery_verified_at: verifiedAt,
      });
      const updRes = await adminDb.auth.admin.updateUserById(user.id, {
        app_metadata: nextAppMeta,
      });
      if (updRes?.error) {
        return res.status(500).json({ ok: false, error: "Could not save verified Gmail right now." });
      }

      try {
        const { error: tblErr } = await adminDb.from("player_recovery_emails").upsert(
          {
            user_id: user.id,
            email: entry.email,
            username,
            verified_at: verifiedAt,
            updated_at: verifiedAt,
          },
          { onConflict: "user_id" }
        );
        if (tblErr && !isMissingTableError(tblErr)) {
          console.warn("[recovery/confirm-link-code] mirror warning:", tblErr.message || tblErr);
        }
      } catch (e) {
        if (!isMissingTableError(e)) {
          console.warn("[recovery/confirm-link-code] mirror error:", e?.message || e);
        }
      }

      const verifiedEmail = entry.email;
      pendingLinkCodes.delete(user.id);

      return res.json({
        ok: true,
        verified: true,
        email: verifiedEmail,
        verifiedAt,
      });
    } catch (err) {
      console.error("[recovery/confirm-link-code] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not save verified Gmail right now." });
    }
  });

  // POST /api/auth/recovery/unlink — remove verified Gmail from signed-in player
  router.post("/unlink", async (req, res) => {
    const authCheck = await verifySupabaseBearer(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ ok: false, error: authCheck.error });
    }
    const adminDb = getSupabaseAdmin();
    if (!adminDb) {
      return missingSetupResponse(res, "Removing recovery Gmail");
    }

    const user = authCheck.user;
    try {
      const nextAppMeta = Object.assign({}, user.app_metadata || {}, {
        recovery_email: null,
        recovery_email_verified: false,
        recovery_verified_at: null,
      });
      const updRes = await adminDb.auth.admin.updateUserById(user.id, {
        app_metadata: nextAppMeta,
      });
      if (updRes?.error) {
        return res.status(500).json({ ok: false, error: "Could not remove recovery Gmail right now." });
      }
      pendingLinkCodes.delete(user.id);
      try {
        await adminDb.from("player_recovery_emails").delete().eq("user_id", user.id);
      } catch {}

      return res.json({ ok: true, verified: false, email: "" });
    } catch (err) {
      console.error("[recovery/unlink] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not remove recovery Gmail right now." });
    }
  });

  // POST /api/auth/recovery/send-reset-code — step 1 of forgot password: emails a 6-digit reset code
  router.post("/send-reset-code", async (req, res) => {
    const ip = getClientIp(req);
    if (!allowSendReset(`sreset:${ip}`)) {
      return res.status(429).json({ ok: false, error: "Too many reset requests. Please wait a few minutes." });
    }

    const adminDb = getSupabaseAdmin();
    if (!adminDb || !getEmailConfig()) {
      return missingSetupResponse(res, "Sending password reset codes");
    }

    const check = validateEmail(req.body?.email);
    if (!check.ok) {
      return res.status(400).json({ ok: false, error: check.error });
    }
    const targetEmail = check.email;

    pruneExpired(pendingResetCodes);
    const prev = pendingResetCodes.get(targetEmail);
    if (prev && Date.now() - prev.sentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - prev.sentAt)) / 1000);
      return res.status(429).json({
        ok: false,
        error: `Please wait ${waitSec}s before requesting another reset code.`,
      });
    }

    // Generic response prevents account enumeration
    const genericMsg =
      "If that Gmail is verified on a Learning Arcade account, we sent a 6-digit reset code. Check your inbox and spam folder.";

    try {
      const found = await findLinkedUserByEmail(adminDb, targetEmail);
      if (!found || !found.user || isProtectedRole(found.user)) {
        return res.json({ ok: true, email: targetEmail, message: genericMsg });
      }

      const targetUser = found.user;
      const username =
        String(targetUser.user_metadata?.username || "").trim() ||
        String(targetUser.email || "").split("@")[0] ||
        "Player";
      const code = String(crypto.randomInt(100000, 1000000));
      const now = Date.now();

      await sendEmailCode({
        to: targetEmail,
        subject: "Password reset code · Mr. Sheyhaki Learning Arcade",
        heading: "Reset your password",
        username,
        code,
        purposeNote: `Enter this code on the login page to choose a new password for @${username}.`,
      });

      pendingResetCodes.set(targetEmail, {
        userId: targetUser.id,
        username,
        codeHash: hashCode("reset", targetEmail, code),
        exp: now + CODE_TTL_MS,
        attempts: 0,
        sentAt: now,
      });

      return res.json({ ok: true, email: targetEmail, message: genericMsg });
    } catch (err) {
      if (err && err.code === "EMAIL_NOT_CONFIGURED") {
        return missingSetupResponse(res, "Sending password reset codes");
      }
      if (
        err &&
        (err.code === "EMAIL_AUTH_FAILED" ||
          err.code === "EMAIL_SANDBOX_RECIPIENT" ||
          err.code === "EMAIL_DOMAIN_ERROR" ||
          err.code === "EMAIL_SENDER_INVALID" ||
          err.code === "EMAIL_SEND_FAILED")
      ) {
        console.error("[recovery/send-reset-code] resend error:", err.code, err.message);
        return res.status(502).json({
          ok: false,
          error: err.message,
        });
      }
      console.error("[recovery/send-reset-code] error:", err?.message || err);
      return res.status(502).json({
        ok: false,
        error: "Could not send reset email right now. Please try again shortly.",
      });
    }
  });

  // POST /api/auth/recovery/reset-password — step 2 of forgot password: check 6-digit code & update Supabase password
  router.post("/reset-password", async (req, res) => {
    const ip = getClientIp(req);
    if (!allowReset(`reset:${ip}`)) {
      return res.status(429).json({ ok: false, error: "Too many reset attempts. Please wait a few minutes." });
    }

    const adminDb = getSupabaseAdmin();
    if (!adminDb) {
      return missingSetupResponse(res, "Resetting passwords");
    }

    const check = validateEmail(req.body?.email);
    if (!check.ok) {
      return res.status(400).json({ ok: false, error: check.error });
    }
    const targetEmail = check.email;
    const code = String(req.body?.code || "").replace(/\D+/g, "");
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";

    if (code.length !== 6) {
      return res.status(400).json({ ok: false, error: "Please enter the 6-digit code from your Gmail." });
    }
    if (newPassword.length < MIN_PASSWORD) {
      return res.status(400).json({ ok: false, error: `New password must be at least ${MIN_PASSWORD} characters.` });
    }
    if (newPassword.length > MAX_PASSWORD) {
      return res.status(400).json({ ok: false, error: `New password must be ${MAX_PASSWORD} characters or fewer.` });
    }

    pruneExpired(pendingResetCodes);
    const entry = pendingResetCodes.get(targetEmail);
    if (!entry) {
      return res.status(400).json({
        ok: false,
        error: "Invalid or expired reset code. Please request a new code.",
      });
    }
    if (entry.attempts >= MAX_CODE_ATTEMPTS) {
      pendingResetCodes.delete(targetEmail);
      return res.status(429).json({
        ok: false,
        error: "Too many wrong codes. Please request a new reset code.",
      });
    }

    const expectedHash = hashCode("reset", targetEmail, code);
    if (!safeHashEquals(entry.codeHash, expectedHash)) {
      entry.attempts += 1;
      const left = MAX_CODE_ATTEMPTS - entry.attempts;
      return res.status(400).json({
        ok: false,
        error: left > 0 ? `Wrong code. ${left} attempt${left === 1 ? "" : "s"} left.` : "Too many wrong codes. Please request a new one.",
      });
    }

    try {
      const uRes = await adminDb.auth.admin.getUserById(entry.userId);
      const targetUser = uRes?.data?.user;
      if (!targetUser || uRes?.error || isProtectedRole(targetUser)) {
        pendingResetCodes.delete(targetEmail);
        return res.status(400).json({ ok: false, error: "Could not reset this account." });
      }

      // Confirm the account's currently verified recovery Gmail still matches
      const rec = getRecoveryFromUser(targetUser);
      if (!rec.verified || rec.email !== targetEmail) {
        pendingResetCodes.delete(targetEmail);
        return res.status(401).json({ ok: false, error: "Recovery Gmail changed. Please request a new code." });
      }

      const updRes = await adminDb.auth.admin.updateUserById(targetUser.id, {
        password: newPassword,
      });
      if (updRes?.error) {
        return res.status(400).json({ ok: false, error: updRes.error.message || "Could not update password." });
      }

      pendingResetCodes.delete(targetEmail);

      return res.json({
        ok: true,
        username: entry.username,
      });
    } catch (err) {
      console.error("[recovery/reset-password] error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not reset password right now. Please try again." });
    }
  });

  return router;
}

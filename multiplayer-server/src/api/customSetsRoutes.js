import crypto from "crypto";
import express from "express";
import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";

/**
 * Custom Word Lists & Question Sets API (Supabase + RLS-enforced).
 *
 * Uses the caller's own Supabase JWT scoped client so ownership is enforced
 * directly by PostgreSQL Row Level Security without requiring a service-role key.
 */

export const ALLOWED_GAME_TYPES = new Set([
  "hangman",
  "a-an-swipe",
  "penalty-shootout",
  "question-pickup",
  "snakes-ladders",
]);

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const RATE_WINDOW_MS = 60_000;

function makeRateLimiter(maxPerWindow) {
  const buckets = new Map();
  let lastSweep = Date.now();
  return function allow(ip) {
    const now = Date.now();
    if (now - lastSweep > RATE_WINDOW_MS * 2 || buckets.size > 2000) {
      for (const [k, v] of buckets.entries()) {
        if (now > v.reset) buckets.delete(k);
      }
      lastSweep = now;
    }
    const key = String(ip || "unknown").slice(0, 64);
    const cur = buckets.get(key);
    if (!cur || now > cur.reset) {
      buckets.set(key, { n: 1, reset: now + RATE_WINDOW_MS });
      return true;
    }
    return ++cur.n <= maxPerWindow;
  };
}

function cleanStr(raw, maxLen) {
  return String(raw ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function generateShareCode(len = 6) {
  const bytes = crypto.randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) {
    out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return out;
}

function isUuid(s) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || ""));
}

function isMissingTableError(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "");
  return code === "42P01" || code === "PGRST205" || /custom_game_sets/i.test(msg) && /not found|does not exist/i.test(msg);
}

/**
 * Shared validator used by both REST routes and Socket.IO game engines.
 * Returns { ok: true, items } or { ok: false, error }.
 */
export function sanitizeCustomSetItems(gameType, rawItems) {
  if (!ALLOWED_GAME_TYPES.has(gameType)) {
    return { ok: false, error: "Unsupported game type." };
  }
  if (!Array.isArray(rawItems)) {
    return { ok: false, error: "Items must be a list." };
  }

  if (gameType === "hangman") {
    const out = [];
    const seen = new Set();
    for (const row of rawItems.slice(0, 80)) {
      const rawWord = typeof row === "string" ? row : row?.word;
      const word = String(rawWord || "").toLowerCase().replace(/[^a-z]/g, "");
      if (word.length < 2 || word.length > 20) continue;
      if (seen.has(word)) continue;
      seen.add(word);
      const hint = typeof row === "object" && row ? cleanStr(row.hint, 100) : "";
      out.push(hint ? { word, hint } : { word, hint: "" });
    }
    if (out.length < 2) {
      return { ok: false, error: "Add at least 2 valid words (letters A–Z, 2–20 chars each)." };
    }
    return { ok: true, items: out };
  }

  if (gameType === "a-an-swipe") {
    const out = [];
    const seen = new Set();
    for (const row of rawItems.slice(0, 100)) {
      const word = cleanStr(row?.word, 40).toLowerCase();
      const article = cleanStr(row?.article || row?.answer, 4).toLowerCase();
      if (!word || (article !== "a" && article !== "an")) continue;
      if (seen.has(word)) continue;
      seen.add(word);
      out.push({ word, article });
    }
    if (out.length < 3) {
      return { ok: false, error: "Add at least 3 words with 'a' or 'an'." };
    }
    return { ok: true, items: out };
  }

  if (gameType === "question-pickup") {
    const out = [];
    for (const row of rawItems.slice(0, 80)) {
      const text = cleanStr(typeof row === "string" ? row : row?.text || row?.q, 220);
      if (text.length < 3) continue;
      out.push({ text });
    }
    if (out.length < 3) {
      return { ok: false, error: "Add at least 3 speaking questions." };
    }
    return { ok: true, items: out };
  }

  if (gameType === "penalty-shootout") {
    const out = [];
    for (const row of rawItems.slice(0, 80)) {
      const q = cleanStr(row?.q || row?.question || row?.text, 180);
      const answer = cleanStr(row?.answer, 60);
      const wrongRaw = Array.isArray(row?.wrong) ? row.wrong : [];
      const wrong = [];
      const ansLow = answer.toLowerCase();
      for (const w of wrongRaw.slice(0, 4)) {
        const cw = cleanStr(w, 60);
        if (cw && cw.toLowerCase() !== ansLow && !wrong.some((x) => x.toLowerCase() === cw.toLowerCase())) {
          wrong.push(cw);
        }
      }
      if (q.length < 3 || !answer || wrong.length < 1) continue;
      out.push({ q, answer, wrong });
    }
    if (out.length < 3) {
      return { ok: false, error: "Add at least 3 questions, each with a right answer and at least 1 wrong choice." };
    }
    return { ok: true, items: out };
  }

  if (gameType === "snakes-ladders") {
    const out = [];
    for (const row of rawItems.slice(0, 80)) {
      const q = cleanStr(row?.q || row?.text || row?.question, 220);
      const rawChoices = Array.isArray(row?.choices) ? row.choices : [];
      const choices = [];
      for (const c of rawChoices.slice(0, 4)) {
        const cc = cleanStr(c, 80);
        if (cc) choices.push(cc);
      }
      const answerIdx = Number(row?.answer);
      if (q.length < 3 || choices.length < 2) continue;
      if (!Number.isInteger(answerIdx) || answerIdx < 0 || answerIdx >= choices.length) continue;
      out.push({ q, choices, answer: answerIdx });
    }
    if (out.length < 3) {
      return { ok: false, error: "Add at least 3 multiple-choice questions with 2–4 choices each." };
    }
    return { ok: true, items: out };
  }

  return { ok: false, error: "Unsupported game type." };
}

function publicSetRow(row, callerId) {
  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerName: cleanStr(row.owner_name, 48) || "Teacher",
    isOwner: Boolean(callerId && row.owner_id === callerId),
    gameType: row.game_type,
    title: row.title,
    description: row.description || "",
    items: Array.isArray(row.items) ? row.items : [],
    itemCount: Array.isArray(row.items) ? row.items.length : 0,
    isPublic: Boolean(row.is_public),
    shareCode: row.share_code,
    plays: Number(row.plays) || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createScopedClient(token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return createClient(config.supabaseUrl, config.supabaseAnonKey, {
    global: { headers },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function extractBearer(req) {
  const raw = String(req.headers.authorization || "");
  if (/^Bearer\s+/i.test(raw)) return raw.replace(/^Bearer\s+/i, "").trim();
  return "";
}

async function getCaller(req) {
  const token = extractBearer(req);
  if (!token) return { token: "", user: null, displayName: "" };
  try {
    const sb = createScopedClient("");
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data?.user) return { token: "", user: null, displayName: "" };
    const u = data.user;
    const meta = u.user_metadata || {};
    const displayName = cleanStr(
      meta.display_name || meta.displayName || meta.username || (u.email ? String(u.email).split("@")[0] : "Teacher"),
      48
    );
    return { token, user: u, displayName };
  } catch {
    return { token: "", user: null, displayName: "" };
  }
}

export function createCustomSetsRouter() {
  const router = express.Router();
  const limitRead = makeRateLimiter(90);
  const limitWrite = makeRateLimiter(30);

  router.use("/api/custom-sets", express.json({ limit: "256kb" }));

  // List sets: scope=mine | public | all
  router.get("/api/custom-sets", async (req, res) => {
    if (!limitRead(req.ip)) {
      return res.status(429).json({ ok: false, error: "Too many requests. Please wait a moment." });
    }
    const gameType = cleanStr(req.query.gameType, 32).toLowerCase();
    const scope = cleanStr(req.query.scope || "all", 16).toLowerCase();
    if (gameType && !ALLOWED_GAME_TYPES.has(gameType)) {
      return res.status(400).json({ ok: false, error: "Invalid gameType." });
    }

    const caller = await getCaller(req);
    if (scope === "mine" && !caller.user) {
      return res.status(401).json({ ok: false, error: "Please sign in to see your saved sets." });
    }

    try {
      const sb = createScopedClient(caller.token);
      let query = sb
        .from("custom_game_sets")
        .select("id,owner_id,owner_name,game_type,title,description,items,is_public,share_code,plays,created_at,updated_at")
        .order("updated_at", { ascending: false })
        .limit(80);

      if (gameType) query = query.eq("game_type", gameType);
      if (scope === "mine") {
        query = query.eq("owner_id", caller.user.id);
      } else if (scope === "public") {
        query = query.eq("is_public", true);
      }

      const { data, error } = await query;
      if (error) {
        if (isMissingTableError(error)) {
          return res.status(503).json({
            ok: false,
            setupNeeded: true,
            error: "Run custom-sets.sql in Supabase to enable cloud-saved custom sets.",
          });
        }
        return res.status(502).json({ ok: false, error: "Could not load custom sets." });
      }

      const sets = (data || []).map((row) => publicSetRow(row, caller.user?.id || null));
      return res.json({ ok: true, sets });
    } catch {
      return res.status(502).json({ ok: false, error: "Could not load custom sets." });
    }
  });

  // Lookup by share code (Wordwall-style share link ?set=CODE)
  router.get("/api/custom-sets/by-code/:code", async (req, res) => {
    if (!limitRead(req.ip)) {
      return res.status(429).json({ ok: false, error: "Too many requests." });
    }
    const code = cleanStr(req.params.code, 12).toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-Z0-9]{6,10}$/.test(code)) {
      return res.status(400).json({ ok: false, error: "Invalid share code." });
    }
    const caller = await getCaller(req);
    try {
      const sb = createScopedClient(caller.token);
      const { data, error } = await sb
        .from("custom_game_sets")
        .select("id,owner_id,owner_name,game_type,title,description,items,is_public,share_code,plays,created_at,updated_at")
        .eq("share_code", code)
        .maybeSingle();

      if (error) {
        if (isMissingTableError(error)) {
          return res.status(503).json({ ok: false, setupNeeded: true, error: "Run custom-sets.sql in Supabase first." });
        }
        return res.status(502).json({ ok: false, error: "Could not fetch set." });
      }
      if (!data) {
        return res.status(404).json({ ok: false, error: "No public set matches that code." });
      }
      return res.json({ ok: true, set: publicSetRow(data, caller.user?.id || null) });
    } catch {
      return res.status(502).json({ ok: false, error: "Could not fetch set." });
    }
  });

  // Fetch single set by id
  router.get("/api/custom-sets/:id", async (req, res) => {
    if (!limitRead(req.ip)) {
      return res.status(429).json({ ok: false, error: "Too many requests." });
    }
    const id = String(req.params.id || "").trim();
    if (!isUuid(id)) {
      return res.status(400).json({ ok: false, error: "Invalid set id." });
    }
    const caller = await getCaller(req);
    try {
      const sb = createScopedClient(caller.token);
      const { data, error } = await sb
        .from("custom_game_sets")
        .select("id,owner_id,owner_name,game_type,title,description,items,is_public,share_code,plays,created_at,updated_at")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        if (isMissingTableError(error)) {
          return res.status(503).json({ ok: false, setupNeeded: true, error: "Run custom-sets.sql in Supabase first." });
        }
        return res.status(502).json({ ok: false, error: "Could not fetch set." });
      }
      if (!data) return res.status(404).json({ ok: false, error: "Set not found." });
      return res.json({ ok: true, set: publicSetRow(data, caller.user?.id || null) });
    } catch {
      return res.status(502).json({ ok: false, error: "Could not fetch set." });
    }
  });

  // Create a new custom set (authenticated)
  router.post("/api/custom-sets", async (req, res) => {
    if (!limitWrite(req.ip)) {
      return res.status(429).json({ ok: false, error: "Too many saves. Please wait a moment." });
    }
    const caller = await getCaller(req);
    if (!caller.user) {
      return res.status(401).json({ ok: false, error: "Please sign in to save sets to your account." });
    }

    const gameType = cleanStr(req.body?.gameType, 32).toLowerCase();
    const title = cleanStr(req.body?.title, 80);
    const description = cleanStr(req.body?.description, 240);
    const isPublic = Boolean(req.body?.isPublic);

    if (!ALLOWED_GAME_TYPES.has(gameType)) {
      return res.status(400).json({ ok: false, error: "Unsupported game type." });
    }
    if (!title) {
      return res.status(400).json({ ok: false, error: "Please enter a title for your set." });
    }

    const check = sanitizeCustomSetItems(gameType, req.body?.items);
    if (!check.ok) {
      return res.status(400).json({ ok: false, error: check.error });
    }

    try {
      const sb = createScopedClient(caller.token);
      let created = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 4; attempt++) {
        const shareCode = generateShareCode(6);
        const { data, error } = await sb
          .from("custom_game_sets")
          .insert({
            owner_id: caller.user.id,
            owner_name: caller.displayName,
            game_type: gameType,
            title,
            description,
            items: check.items,
            is_public: isPublic,
            share_code: shareCode,
          })
          .select("id,owner_id,owner_name,game_type,title,description,items,is_public,share_code,plays,created_at,updated_at")
          .single();

        if (!error && data) {
          created = data;
          break;
        }
        lastErr = error;
        if (error?.code !== "23505") break;
      }

      if (!created) {
        if (isMissingTableError(lastErr)) {
          return res.status(503).json({ ok: false, setupNeeded: true, error: "Run custom-sets.sql in Supabase first." });
        }
        return res.status(502).json({ ok: false, error: "Could not save custom set." });
      }
      return res.status(201).json({ ok: true, set: publicSetRow(created, caller.user.id) });
    } catch {
      return res.status(502).json({ ok: false, error: "Could not save custom set." });
    }
  });

  // Update an existing custom set (owner only, RLS enforced)
  router.put("/api/custom-sets/:id", async (req, res) => {
    if (!limitWrite(req.ip)) {
      return res.status(429).json({ ok: false, error: "Too many updates. Please wait a moment." });
    }
    const id = String(req.params.id || "").trim();
    if (!isUuid(id)) {
      return res.status(400).json({ ok: false, error: "Invalid set id." });
    }
    const caller = await getCaller(req);
    if (!caller.user) {
      return res.status(401).json({ ok: false, error: "Please sign in first." });
    }

    const sb = createScopedClient(caller.token);
    const { data: existing, error: fetchErr } = await sb
      .from("custom_game_sets")
      .select("id,owner_id,game_type")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) {
      if (isMissingTableError(fetchErr)) {
        return res.status(503).json({ ok: false, setupNeeded: true, error: "Run custom-sets.sql in Supabase first." });
      }
      return res.status(502).json({ ok: false, error: "Could not update set." });
    }
    if (!existing || existing.owner_id !== caller.user.id) {
      return res.status(403).json({ ok: false, error: "You can only edit your own sets." });
    }

    const patch = {};
    if (req.body?.title !== undefined) {
      const title = cleanStr(req.body.title, 80);
      if (!title) return res.status(400).json({ ok: false, error: "Title cannot be empty." });
      patch.title = title;
    }
    if (req.body?.description !== undefined) {
      patch.description = cleanStr(req.body.description, 240);
    }
    if (req.body?.isPublic !== undefined) {
      patch.is_public = Boolean(req.body.isPublic);
    }
    if (req.body?.items !== undefined) {
      const check = sanitizeCustomSetItems(existing.game_type, req.body.items);
      if (!check.ok) return res.status(400).json({ ok: false, error: check.error });
      patch.items = check.items;
    }

    const { data, error } = await sb
      .from("custom_game_sets")
      .update(patch)
      .eq("id", id)
      .eq("owner_id", caller.user.id)
      .select("id,owner_id,owner_name,game_type,title,description,items,is_public,share_code,plays,created_at,updated_at")
      .single();

    if (error || !data) {
      return res.status(502).json({ ok: false, error: "Could not save changes." });
    }
    return res.json({ ok: true, set: publicSetRow(data, caller.user.id) });
  });

  // Delete an existing custom set (owner only, RLS enforced)
  router.delete("/api/custom-sets/:id", async (req, res) => {
    if (!limitWrite(req.ip)) {
      return res.status(429).json({ ok: false, error: "Too many requests." });
    }
    const id = String(req.params.id || "").trim();
    if (!isUuid(id)) {
      return res.status(400).json({ ok: false, error: "Invalid set id." });
    }
    const caller = await getCaller(req);
    if (!caller.user) {
      return res.status(401).json({ ok: false, error: "Please sign in first." });
    }

    try {
      const sb = createScopedClient(caller.token);
      const { error } = await sb
        .from("custom_game_sets")
        .delete()
        .eq("id", id)
        .eq("owner_id", caller.user.id);
      if (error) {
        if (isMissingTableError(error)) {
          return res.status(503).json({ ok: false, setupNeeded: true, error: "Run custom-sets.sql in Supabase first." });
        }
        return res.status(502).json({ ok: false, error: "Could not delete set." });
      }
      return res.json({ ok: true });
    } catch {
      return res.status(502).json({ ok: false, error: "Could not delete set." });
    }
  });

  // Increment play counter safely
  router.post("/api/custom-sets/:id/play", async (req, res) => {
    if (!limitRead(req.ip)) return res.json({ ok: false });
    const id = String(req.params.id || "").trim();
    if (!isUuid(id)) return res.json({ ok: false });
    const caller = await getCaller(req);
    try {
      const sb = createScopedClient(caller.token);
      await sb.rpc("increment_custom_set_plays", { p_id: id });
      return res.json({ ok: true });
    } catch {
      return res.json({ ok: false });
    }
  });

  return router;
}

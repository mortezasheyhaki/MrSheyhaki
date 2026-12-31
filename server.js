import "dotenv/config";
import crypto from "crypto";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";

import { config as mpConfig } from "./multiplayer-server/src/config.js";
import { attachSocket } from "./multiplayer-server/src/socket.js";
import { roomManager } from "./multiplayer-server/src/rooms/roomManager.js";
import { createIsHeSheRouter } from "./multiplayer-server/src/api/isHeSheRoutes.js";
import { createStarterExamRouter } from "./multiplayer-server/src/api/starterExamRoutes.js";
import { createUnit1ExamRouter } from "./multiplayer-server/src/api/unit1ExamRoutes.js";
import { createQuestionPickupRouter } from "./multiplayer-server/src/api/questionPickupRoutes.js";
import { createSpeakingChatRouter } from "./multiplayer-server/src/api/speakingChatRoutes.js";
import { createUnit7aRouter } from "./multiplayer-server/src/api/unit7aRoutes.js";
import { createUnit11aRouter } from "./multiplayer-server/src/api/unit11aRoutes.js";
import { createExamLabRouter } from "./multiplayer-server/src/api/examlabRoutes.js";
import { createExamLabDbRouter } from "./multiplayer-server/src/api/examlabDbRoutes.js";
import { createExamLabAuth } from "./multiplayer-server/src/api/examlabAuth.js";
import { createCustomSetsRouter } from "./multiplayer-server/src/api/customSetsRoutes.js";
import { createVisitorsRouter } from "./multiplayer-server/src/api/visitorsRoutes.js";
import { createRecoveryAuthRouter } from "./routes/recoveryAuthRoutes.js";
import { createJukeboxRouter } from "./routes/jukeboxRoutes.js";
import {
  generatePuzzle as generateWbPuzzle,
  isRealWord as isWbRealWord,
  normalizeLevel as normalizeWbLevel,
  normalizeLength as normalizeWbLength,
} from "./multiplayer-server/src/games/wordBridge.js";
import { FAMILY_PICTURES } from "./multiplayer-server/src/games/familyWords.js";
import { PLURAL_ITEMS } from "./multiplayer-server/src/games/pluralForms.js";
import { TTT_TOPICS, normalizeTttTopicId } from "./multiplayer-server/src/games/tictactoeShould.js";
import { HM_TOPICS } from "./multiplayer-server/src/games/hangman.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const app = express();
app.disable("x-powered-by");

// CORS configuration: allow same-origin, localhost, *.run.app, mrsheyhaki.ir, and configured origins
function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (mpConfig.corsOrigins.includes(origin)) return true;
  try {
    const u = new URL(origin);
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".run.app") ||
      host === "mrsheyhaki.ir" ||
      host === "www.mrsheyhaki.ir"
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

app.use(
  cors({
    origin(origin, cb) {
      if (isAllowedOrigin(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "2mb" }));

// ── Shared Supabase Client (public reads) ───────────────────────────────────
let supabaseClient = null;
function getSupabase() {
  if (supabaseClient) return supabaseClient;
  const url = mpConfig.supabaseUrl;
  const key = mpConfig.supabaseAnonKey;
  if (!url || !key || key.includes("your_anon")) return null;
  supabaseClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supabaseClient;
}

// ── Server-Only Supabase Admin Client (Teacher Admin persistence) ───────────
let supabaseAdminClient = null;
let supabaseAdminDisabled = false;
let supabaseAdminIssue = null; // null | "unconfigured" | "invalid_key" | "project_mismatch" | "missing_tables"

function cleanSecret(raw) {
  let s = String(raw || "").trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  if (/^bearer\s+/i.test(s)) s = s.replace(/^bearer\s+/i, "").trim();
  return s;
}

function getSupabaseProjectRef(url) {
  try {
    const host = new URL(url).hostname;
    const m = host.match(/^([a-z0-9-]+)\.supabase\.co$/i);
    return m ? m[1].toLowerCase() : "";
  } catch {
    return "";
  }
}

function getJwtPayloadClaim(token, claim) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  try {
    const json = Buffer.from(parts[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === "object" ? parsed[claim] : null;
  } catch {
    return null;
  }
}

function getSupabaseAdmin() {
  if (supabaseAdminDisabled) return null;
  if (supabaseAdminClient) return supabaseAdminClient;
  const url = cleanSecret(mpConfig.supabaseUrl).replace(/\/+$/, "");
  const serviceKey = cleanSecret(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !serviceKey || /your[_-]|replace[_-]/i.test(serviceKey)) {
    supabaseAdminIssue = "unconfigured";
    return null;
  }
  const urlRef = getSupabaseProjectRef(url);
  const keyRef = String(getJwtPayloadClaim(serviceKey, "ref") || "").toLowerCase();
  if (urlRef && keyRef && urlRef !== keyRef) {
    supabaseAdminDisabled = true;
    supabaseAdminIssue = "project_mismatch";
    if (!warnedAdminPersistence) {
      warnedAdminPersistence = true;
      console.warn(
        `[admin] SUPABASE_SERVICE_ROLE_KEY belongs to project "${keyRef}", but SUPABASE_URL points to "${urlRef}". Using memory mode until both match in Secrets.`
      );
    }
    return null;
  }
  supabaseAdminClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supabaseAdminClient;
}

// ── Shared Gemini Client ────────────────────────────────────────────────────
function getGeminiClient() {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

// Dedicated v1beta client for Gemini 3.8 TTS (speechMetadata / speechConfig require v1beta)
const _ttsKey = String(process.env.GEMINI_API_KEY || "").trim();
const ttsAi = _ttsKey
  ? new GoogleGenAI({
      apiKey: _ttsKey,
      apiVersion: "v1beta",
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    })
  : null;

// ── Persistent Teacher Admin State (Supabase service_role + memory cache) ───
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const ADMIN_LOGIN_MAX_FAILS = 10;
const adminLoginFailures = new Map(); // ip -> { count, resetAt }

const adminSessions = new Map(); // tokenHash -> { createdAt, expiresAt }
let localAdminPasswordRecord = null; // { salt, hash } using scrypt
let pinnedAssignment = null;
let assignmentHistory = [];
let activeAnnouncement = null;
let adminPersistenceMode = "memory"; // "supabase" | "memory"
let adminLoadPromise = null;
let warnedAdminPersistence = false;

function hashSessionToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function getClientIp(req) {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return fwd || req.socket?.remoteAddress || "unknown";
}

function isLoginRateLimited(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entry = adminLoginFailures.get(ip);
  if (!entry || entry.resetAt <= now) {
    if (entry) adminLoginFailures.delete(ip);
    return false;
  }
  return entry.count >= ADMIN_LOGIN_MAX_FAILS;
}

function recordLoginFailure(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entry = adminLoginFailures.get(ip);
  if (!entry || entry.resetAt <= now) {
    adminLoginFailures.set(ip, { count: 1, resetAt: now + ADMIN_LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(req) {
  adminLoginFailures.delete(getClientIp(req));
}

function sanitizeSafeUrl(raw) {
  const s = String(raw || "").trim().slice(0, 240);
  if (!s) return "";
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try {
    const u = new URL(s);
    if (u.protocol === "https:" || u.protocol === "http:") return s;
  } catch {}
  return "";
}

function isMissingTableError(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "");
  return code === "42P01" || code === "PGRST205" || /does not exist|schema cache/i.test(msg);
}

function isInvalidApiKeyError(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "");
  return (
    code === "PGRST301" ||
    code === "401" ||
    /invalid api key|invalid jwt|jwt expired|no api key|unauthorized/i.test(msg)
  );
}

async function ensureAdminStateLoaded() {
  if (adminLoadPromise) return adminLoadPromise;
  adminLoadPromise = (async () => {
    const db = getSupabaseAdmin();
    if (!db) {
      adminPersistenceMode = "memory";
      if (!warnedAdminPersistence) {
        warnedAdminPersistence = true;
        console.warn("[admin] SUPABASE_SERVICE_ROLE_KEY not set — Teacher Admin state is memory-only until configured.");
      }
      return;
    }
    try {
      const [{ data: cfgRows, error: cfgErr }, { data: sessRows, error: sessErr }] = await Promise.all([
        db.from("admin_config").select("key, value"),
        db.from("admin_sessions").select("token_hash, created_at, expires_at"),
      ]);
      if (cfgErr) throw cfgErr;
      if (sessErr) throw sessErr;

      for (const row of cfgRows || []) {
        if (!row || !row.key) continue;
        if (row.key === "password_record" && row.value && typeof row.value === "object") {
          localAdminPasswordRecord = row.value.salt && row.value.hash ? row.value : null;
        } else if (row.key === "pinned_assignment") {
          pinnedAssignment = row.value && typeof row.value === "object" && row.value.id ? row.value : null;
        } else if (row.key === "assignment_history") {
          assignmentHistory = Array.isArray(row.value) ? row.value : [];
        } else if (row.key === "active_announcement") {
          activeAnnouncement = row.value && typeof row.value === "object" && row.value.id ? row.value : null;
        }
      }

      adminSessions.clear();
      const now = Date.now();
      const expiredHashes = [];
      for (const s of sessRows || []) {
        if (!s?.token_hash) continue;
        const createdAt = Date.parse(s.created_at) || now;
        const expiresAt = Date.parse(s.expires_at) || 0;
        if (expiresAt > now) {
          adminSessions.set(s.token_hash, { createdAt, expiresAt });
        } else {
          expiredHashes.push(s.token_hash);
        }
      }
      if (expiredHashes.length) {
        await db.from("admin_sessions").delete().in("token_hash", expiredHashes);
      }
      adminPersistenceMode = "supabase";
      supabaseAdminIssue = null;
      console.log("[admin] Teacher Admin state loaded from Supabase.");
    } catch (err) {
      adminPersistenceMode = "memory";
      if (isMissingTableError(err)) {
        supabaseAdminDisabled = true;
        supabaseAdminIssue = "missing_tables";
        console.warn("[admin] Run teacher-admin.sql in Supabase SQL Editor to enable persistent Teacher Admin state.");
      } else if (isInvalidApiKeyError(err)) {
        supabaseAdminDisabled = true;
        supabaseAdminIssue = "invalid_key";
        console.warn(
          "[admin] Supabase rejected SUPABASE_SERVICE_ROLE_KEY (Invalid API key). Running in memory mode until a valid service_role key matching SUPABASE_URL is set in Secrets."
        );
      } else {
        console.error("[admin] Failed to load state from Supabase:", err?.message || err);
        adminLoadPromise = null; // allow retry on transient errors
      }
    }
  })();
  return adminLoadPromise;
}

async function saveAdminConfigKey(key, value) {
  const db = getSupabaseAdmin();
  if (!db || adminPersistenceMode !== "supabase") return;
  const { error } = await db
    .from("admin_config")
    .upsert(
      { key, value: value === undefined ? null : value, updated_at: new Date().toISOString() },
      { onConflict: "key" }
    );
  if (error) throw error;
}

async function deleteAdminConfigKey(key) {
  const db = getSupabaseAdmin();
  if (!db || adminPersistenceMode !== "supabase") return;
  const { error } = await db.from("admin_config").delete().eq("key", key);
  if (error) throw error;
}

function scryptHash(password, salt) {
  return crypto.scryptSync(String(password), salt, 64).toString("hex");
}

function verifyPasswordHash(password, record) {
  if (!record || !record.salt || !record.hash) return false;
  const derived = crypto.scryptSync(String(password), record.salt, 64);
  const stored = Buffer.from(record.hash, "hex");
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function getEnvAdminPassword() {
  return String(process.env.ADMIN_PASSWORD || "").trim();
}

function getAuthMode() {
  return getEnvAdminPassword() ? "env" : "local";
}

function pruneExpiredSessions() {
  const now = Date.now();
  const expired = [];
  for (const [tokHash, sess] of adminSessions.entries()) {
    if (!sess || sess.expiresAt <= now) {
      adminSessions.delete(tokHash);
      expired.push(tokHash);
    }
  }
  if (expired.length && adminPersistenceMode === "supabase") {
    const db = getSupabaseAdmin();
    if (db) {
      db.from("admin_sessions").delete().in("token_hash", expired).then(() => {}, () => {});
    }
  }
}

function extractBearer(req) {
  const raw = String(req.headers.authorization || "").trim();
  if (!raw.toLowerCase().startsWith("bearer ")) return "";
  return raw.slice(7).trim();
}

function getValidSession(req) {
  pruneExpiredSessions();
  const token = extractBearer(req);
  if (!token) return null;
  const tokenHash = hashSessionToken(token);
  const sess = adminSessions.get(tokenHash);
  if (!sess) return null;
  return { tokenHash, ...sess };
}

async function requireAdmin(req, res, next) {
  await ensureAdminStateLoaded();
  const sess = getValidSession(req);
  if (!sess) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }
  req.adminSession = sess;
  return next();
}

async function createAdminSession() {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const db = getSupabaseAdmin();
  if (db && adminPersistenceMode === "supabase") {
    const { error } = await db.from("admin_sessions").insert({
      token_hash: tokenHash,
      created_at: new Date(now).toISOString(),
      expires_at: new Date(expiresAt).toISOString(),
    });
    if (error) throw error;
  }
  adminSessions.set(tokenHash, { createdAt: now, expiresAt });
  return token;
}

async function deleteAdminSession(token) {
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  adminSessions.delete(tokenHash);
  const db = getSupabaseAdmin();
  if (db && adminPersistenceMode === "supabase") {
    await db.from("admin_sessions").delete().eq("token_hash", tokenHash);
  }
}

async function revokeOtherAdminSessions(keepTokenHash) {
  const db = getSupabaseAdmin();
  if (db && adminPersistenceMode === "supabase") {
    const { error } = await db.from("admin_sessions").delete().neq("token_hash", keepTokenHash);
    if (error) throw error;
  }
  for (const h of Array.from(adminSessions.keys())) {
    if (h !== keepTokenHash) adminSessions.delete(h);
  }
}

// ── Health & Room Lookup ────────────────────────────────────────────────────
app.get("/health", async (_req, res) => {
  await ensureAdminStateLoaded();
  res.json({
    ok: true,
    service: "mrsheyhaki-web",
    time: new Date().toISOString(),
    rooms: roomManager.stats().rooms,
    supabaseConfigured: Boolean(getSupabase()),
    adminPersistence: adminPersistenceMode,
    geminiConfigured: Boolean(String(process.env.GEMINI_API_KEY || "").trim()),
  });
});

app.get("/api/rooms/:code", (req, res) => {
  const room = roomManager.getRoomByCode(req.params.code);
  if (!room) {
    return res.status(404).json({ ok: false, error: "Room not found" });
  }
  return res.json({
    ok: true,
    code: room.code,
    gameType: room.gameType || "a-an-swipe",
    status: room.status,
    players: room.players ? room.players.length : 0,
    maxPlayers: room.maxPlayers,
  });
});

// Support short room invite links: /j/:code
app.get(["/j/:code", "/j/:code/"], (_req, res) => {
  res.sendFile(path.join(__dirname, "j", "index.html"));
});

// ── Existing AI & Exam Routes ───────────────────────────────────────────────
app.use(createIsHeSheRouter());
app.use(createStarterExamRouter());
app.use(createUnit1ExamRouter());
app.use(createQuestionPickupRouter());
app.use(createSpeakingChatRouter({ getAi: getGeminiClient, getAudioAi: () => ttsAi }));
app.use(createUnit7aRouter({ getAi: getGeminiClient, getAudioAi: () => ttsAi }));
app.use(createUnit11aRouter({ getAi: getGeminiClient, getAudioAi: () => ttsAi }));
app.use(createCustomSetsRouter());
app.use(createVisitorsRouter({ getSupabaseAdmin, requireAdmin }));
const examlabAuth = createExamLabAuth({
  getSupabaseAdmin,
  ensureAdminStateLoaded,
  getAdminSession: getValidSession,
  requireAdmin,
});
app.use(examlabAuth.router);
app.use(createExamLabRouter({ getAi: getGeminiClient, requireAdmin: examlabAuth.requireExamLabUser, getSupabaseAdmin }));
app.use(createExamLabDbRouter({ getSupabaseAdmin, requireAdmin, requireExamLabUser: examlabAuth.requireExamLabUser }));
app.use(createJukeboxRouter({ getSupabase, getSupabaseAdmin, requireAdmin }));

// ── Gemini retry + fallback helpers ─────────────────────────────────────────
// Models to try in order. The first is the main model; the rest are backups
// used only when the main one is busy (503) or rate-limited (429).
const GEMINI_MODELS = ["gemini-4-hydrogen", "gemini-2.0-flash"];
const GEMINI_RETRIES_PER_MODEL = 2;

function geminiErrorCode(err) {
  return Number(err?.status || err?.code || err?.error?.code || 0);
}

function isBusyGeminiError(err) {
  const code = geminiErrorCode(err);
  const msg = String(err?.message || "");
  return code === 503 || code === 429 || /UNAVAILABLE|high demand|RESOURCE_EXHAUSTED/i.test(msg);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Tries each model in order, retrying busy errors briefly before moving on.
// Non-busy errors (bad key, bad request) are thrown immediately.
async function generateWithFallback(ai, request) {
  let lastErr;
  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt <= GEMINI_RETRIES_PER_MODEL; attempt++) {
      try {
        return await ai.models.generateContent({ ...request, model });
      } catch (err) {
        lastErr = err;
        if (!isBusyGeminiError(err)) throw err;
        console.warn(`[gemini] ${model} busy (attempt ${attempt + 1})`);
        if (attempt < GEMINI_RETRIES_PER_MODEL) await sleep(1500 * (attempt + 1));
      }
    }
    console.warn(`[gemini] ${model} still busy, trying next model`);
  }
  throw lastErr;
}

// ── Natural Clue Voice TTS (/api/voice/clue) ────────────────────────────────
const voiceClueCache = new Map();
const voiceCluePending = new Map();

app.post("/api/voice/clue", async (req, res) => {
  const text = String(req.body?.text || "").trim().slice(0, 350);
  if (!text) {
    return res.status(400).json({ ok: false, error: "Missing clue text." });
  }
  if (!ttsAi) {
    return res.status(503).json({ ok: false, error: "Voice service requires GEMINI_API_KEY." });
  }

  const cached = voiceClueCache.get(text);
  if (cached) {
    return res.json({ ok: true, mime: cached.mime, audio: cached.audio });
  }

  try {
    let pending = voiceCluePending.get(text);
    if (!pending) {
      pending = (async () => {
        const response = await ttsAi.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text,
                  speechMetadata: {
                    style: "Warm, natural, clear American English teacher speaking at an easy beginner pace",
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: "Kore" },
              },
            },
          },
        });
        const inline = response?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!inline?.data) return null;
        const entry = {
          mime: inline.mimeType || "audio/wav",
          audio: inline.data,
        };
        if (voiceClueCache.size > 200) {
          const oldest = voiceClueCache.keys().next().value;
          if (oldest) voiceClueCache.delete(oldest);
        }
        voiceClueCache.set(text, entry);
        return entry;
      })().finally(() => {
        voiceCluePending.delete(text);
      });
      voiceCluePending.set(text, pending);
    }

    const result = await pending;
    if (!result) {
      return res.status(502).json({ ok: false, error: "Empty audio response." });
    }
    return res.json({ ok: true, mime: result.mime, audio: result.audio });
  } catch (err) {
    console.error("[voice/clue] Gemini TTS error:", err?.message || err);
    return res.status(502).json({ ok: false, error: "Voice generation failed." });
  }
});

// ── Pronunciation Check (/api/voice/check-word) ─────────────────────────────
app.post("/api/voice/check-word", async (req, res) => {
  const rawAudio = String(req.body?.audio || "").trim();
  const rawMime = String(req.body?.mime || "audio/webm").split(";")[0].trim().toLowerCase();
  const allowedMimes = new Set(["audio/webm", "audio/mp4", "audio/m4a", "audio/ogg", "audio/wav", "audio/mpeg", "audio/mp3"]);
  const mime = allowedMimes.has(rawMime) ? (rawMime === "audio/m4a" ? "audio/mp4" : rawMime) : "audio/webm";

  if (!rawAudio || rawAudio.length < 200) {
    return res.status(400).json({ ok: false, error: "Audio clip is empty or too short." });
  }
  if (rawAudio.length > 1800000) {
    return res.status(413).json({ ok: false, error: "Audio clip is too large." });
  }
  if (!ttsAi) {
    return res.status(503).json({ ok: false, error: "Speech check requires GEMINI_API_KEY." });
  }

  try {
    const interaction = await ttsAi.interactions.create({
      model: "gemini-3.5-transcribe",
      input: [
        {
          type: "audio",
          data: rawAudio,
          mime_type: mime,
        },
        {
          type: "text",
          text: "Transcribe only the exact English word or short phrase spoken. Return plain text with no quotes or explanation. If there is only silence or noise, return empty.",
        },
      ],
      store: false,
    });
    const transcript = String(interaction?.output_text || "").replace(/^["'\s]+|["'\s]+$/g, "").trim();
    return res.json({ ok: true, transcript });
  } catch (err) {
    console.error("[voice/check-word] Gemini transcribe error:", err?.message || err);
    return res.status(502).json({ ok: false, error: "Speech recognition failed." });
  }
});

// ── AI Writing Coach (/api/writing/feedback) ────────────────────────────────
app.post("/api/writing/feedback", async (req, res) => {
  const text = String(req.body?.text || "").trim();
  const targetLevel = String(req.body?.targetLevel || "A2").trim().slice(0, 12);
  const promptTitle = String(req.body?.promptTitle || "Free Writing").trim().slice(0, 120);
  const promptDescription = String(req.body?.promptDescription || "").trim().slice(0, 500);

  if (text.length < 15) {
    return res.status(400).json({ ok: false, error: "Please write at least 15 characters." });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      ok: false,
      error: "AI Writing Coach requires GEMINI_API_KEY to be configured on the server.",
    });
  }

  const prompt = `You are an encouraging, precise CEFR English writing teacher evaluating a student's short draft.
Target CEFR Level: ${targetLevel}
Task Title: ${promptTitle}
Task Prompt: ${promptDescription}

Student Draft:
"""
${text.slice(0, 4000)}
"""

Evaluate the writing strictly and constructively for a ${targetLevel} learner.
Return ONLY valid JSON matching this exact structure:
{
  "estimatedCefr": "A1" | "A2" | "B1" | "B2",
  "overallScore": integer from 0 to 100,
  "summary": "2-3 encouraging, clear sentences summarizing strengths and main next step",
  "rubric": {
    "grammar": { "score": 1-5, "comment": "short comment" },
    "vocabulary": { "score": 1-5, "comment": "short comment" },
    "organization": { "score": 1-5, "comment": "short comment" },
    "mechanics": { "score": 1-5, "comment": "short comment" }
  },
  "grammarMistakes": [
    { "original": "exact short phrase from student text", "correction": "corrected phrase", "explanation": "simple learner-friendly rule" }
  ],
  "spellingErrors": [
    { "misspelled": "exact misspelled word from text", "correction": "correct word", "context": "short snippet around it" }
  ],
  "vocabularySuggestions": [
    { "original": "word or phrase from text", "suggestion": "better/natural alternative", "reason": "why it fits better", "example": "short example sentence" }
  ],
  "organizationFeedback": {
    "strengths": ["short point"],
    "improvements": ["short point"],
    "linkingWordsSuggested": ["e.g. However", "For example"]
  },
  "improvedVersion": "Natural revised version of the student's text at ${targetLevel} level preserving their ideas"
}`;

  try {
    const response = await generateWithFallback(ai, {
      contents: prompt,
      config: { responseMimeType: "application/json" },
    });
    const raw = response?.text;
    if (!raw) {
      return res.status(502).json({ ok: false, error: "Empty response from AI Writing Coach." });
    }
    const parsed = JSON.parse(raw);
    return res.json({ ok: true, feedback: parsed });
  } catch (err) {
    console.error("[writing/feedback] Gemini error:", err?.message || err);
    if (isBusyGeminiError(err)) {
      return res.status(503).json({
        ok: false,
        error: "The AI Writing Coach is busy right now. Please try again in a minute.",
      });
    }
    return res.status(502).json({ ok: false, error: "Could not analyze writing right now." });
  }
});

// ── Public Assignments & Announcements ──────────────────────────────────────
app.get("/api/assignments", async (_req, res) => {
  await ensureAdminStateLoaded();
  res.json({
    ok: true,
    assignment: pinnedAssignment,
    assignmentHistory,
  });
});

app.post("/api/assignments", requireAdmin, async (req, res) => {
  const body = req.body || {};
  if (body.clear) {
    try {
      await deleteAdminConfigKey("pinned_assignment");
      pinnedAssignment = null;
      return res.json({ ok: true, assignment: null, assignmentHistory });
    } catch (err) {
      console.error("[assignments] Failed to clear:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not clear assignment right now." });
    }
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (!rawItems.length) {
    return res.status(400).json({ ok: false, error: "Select at least 1 game." });
  }

  const cleanItems = rawItems
    .slice(0, 24)
    .map((it) => {
      if (typeof it === "string") return { id: it.trim().slice(0, 120) };
      if (!it || typeof it !== "object" || !it.id) return null;
      const safeUrl = sanitizeSafeUrl(it.url);
      return {
        id: String(it.id).trim().slice(0, 120),
        title: it.title ? String(it.title).slice(0, 100) : undefined,
        category: it.category ? String(it.category).slice(0, 40) : undefined,
        course: it.course ? String(it.course).slice(0, 60) : undefined,
        url: safeUrl || undefined,
      };
    })
    .filter(Boolean);

  if (!cleanItems.length) {
    return res.status(400).json({ ok: false, error: "No valid games provided." });
  }

  const nextAssignment = {
    id: "hw-" + Date.now(),
    title: String(body.title || "This Week's Assigned Games").trim().slice(0, 80),
    note: String(body.note || "").trim().slice(0, 180),
    updatedAt: Date.now(),
    items: cleanItems,
  };

  const sig = nextAssignment.title + "|" + nextAssignment.items.map((i) => i.id).join(",");
  const nextHistory = [
    nextAssignment,
    ...assignmentHistory.filter(
      (h) => h && h.title + "|" + (h.items || []).map((i) => i.id).join(",") !== sig
    ),
  ].slice(0, 10);

  try {
    await Promise.all([
      saveAdminConfigKey("pinned_assignment", nextAssignment),
      saveAdminConfigKey("assignment_history", nextHistory),
    ]);
    pinnedAssignment = nextAssignment;
    assignmentHistory = nextHistory;
    return res.json({
      ok: true,
      assignment: pinnedAssignment,
      assignmentHistory,
    });
  } catch (err) {
    console.error("[assignments] Failed to persist:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not save assignment right now." });
  }
});

app.get("/api/announcement", async (_req, res) => {
  await ensureAdminStateLoaded();
  res.json({ ok: true, announcement: activeAnnouncement });
});

// ── Supabase Activity & Leaderboard Aggregation ─────────────────────────────
const LB_CACHE_TTL_MS = 15 * 1000;
let lbCache = { at: 0, data: null };

function parseMs(val) {
  if (val == null || val === "") return 0;
  if (typeof val === "number" && Number.isFinite(val)) return val > 1e12 ? val : val * 1000;
  const n = Number(val);
  if (Number.isFinite(n) && n > 0) return n > 1e12 ? n : n * 1000;
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
}

function splitNameAndClass(raw) {
  const clean = String(raw || "").trim();
  const idx = clean.indexOf(" · ");
  if (idx > 0) {
    return {
      name: clean.slice(0, idx).trim(),
      classCode: clean.slice(idx + 3).trim().slice(0, 16),
    };
  }
  return { name: clean, classCode: "" };
}

function prettyGameTitle(gid, gname) {
  if (gname && String(gname).trim()) return String(gname).trim();
  return String(gid || "Game")
    .replace(/[-_]+/g, " ")
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

function inferCategory(gid, cat) {
  if (cat && cat !== "General") return cat;
  const id = String(gid || "").toLowerCase();
  if (id.includes("grammar") || id.startsWith("be") || id.includes("present") || id.includes("past") || id.includes("wh-") || id.includes("nouns") || id.includes("phrasal")) {
    return "Grammar";
  }
  if (id.includes("vocab") || id.includes("food") || id.includes("clothes") || id.includes("color") || id.includes("family")) {
    return "Vocabulary";
  }
  if (id.includes("listen")) return "Listening";
  if (id.includes("read")) return "Reading";
  if (id.includes("writ")) return "Writing";
  if (id.includes("speak")) return "Speaking";
  return "General";
}

function computeStreak(timestamps) {
  if (!timestamps || !timestamps.length) return { current: 0, best: 0 };
  const daysSet = new Set();
  for (const ms of timestamps) {
    if (ms > 0) daysSet.add(new Date(ms).toISOString().slice(0, 10));
  }
  const sorted = Array.from(daysSet).sort();
  if (!sorted.length) return { current: 0, best: 0 };
  let best = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (Date.parse(sorted[i] + "T00:00:00Z") - Date.parse(sorted[i - 1] + "T00:00:00Z") === 86400000) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }
  const todayStr = new Date().toISOString().slice(0, 10);
  const yestStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const lastDay = sorted[sorted.length - 1];
  let current = 0;
  if (lastDay === todayStr || lastDay === yestStr) {
    current = 1;
    for (let j = sorted.length - 1; j > 0; j--) {
      if (Date.parse(sorted[j] + "T00:00:00Z") - Date.parse(sorted[j - 1] + "T00:00:00Z") === 86400000) {
        current += 1;
      } else {
        break;
      }
    }
  }
  return { current, best };
}

function rankForXp(xp) {
  const tiers = [
        { tier: 1, name: "Starter", icon: "🌱", minXp: 0 },
    { tier: 2, name: "Explorer", icon: "🧭", minXp: 300 },
    { tier: 3, name: "Challenger", icon: "🎯", minXp: 700 },
    { tier: 4, name: "Scholar", icon: "📘", minXp: 1500 },
    { tier: 5, name: "Champion", icon: "🏅", minXp: 3000 },
    { tier: 6, name: "Expert", icon: "💎", minXp: 7000 },
    { tier: 7, name: "Elite", icon: "⚡", minXp: 15000 },
    { tier: 8, name: "Legend", icon: "👑", minXp: 30000 }
  ];
  let cur = tiers[0];
  for (const r of tiers) {
    if (xp >= r.minXp) cur = r;
  }
  return cur;
}

async function fetchSupabaseActivityData() {
  const sb = getSupabase();
  const now = Date.now();
  const DAY_MS = 86400000;
  const WEEK_MS = 7 * DAY_MS;
  const warnings = [];
  let profiles = [];
  let progressRows = [];
  let scoreRows = [];

  if (!sb) {
    warnings.push("Supabase is not configured.");
  } else {
    const ALLOWED_PRESET_IDS = new Set([
      "fox", "cat", "panda", "owl", "tiger", "penguin", "astronaut", "robot",
      "rocket", "star", "lightning", "controller", "headphones", "books", "globe", "fire",
    ]);
    const cleanAvatarPreset = (raw) => {
      const v = String(raw || "").trim().toLowerCase();
      return ALLOWED_PRESET_IDS.has(v) ? v : "";
    };
    const cleanAvatarUrl = (raw) => {
      const s = String(raw || "").trim();
      if (!s || s.length > 512 || /[\s"'<>\\]/.test(s)) return "";
      try {
        const u = new URL(s);
        if (u.protocol === "https:") return u.href;
        if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) return u.href;
      } catch {}
      return "";
    };

    const PAGE_SIZE = 1000;
    const fetchAllSupabaseRows = async (table, selectCols, orderCol, label) => {
      const all = [];
      for (let from = 0; from < 50000; from += PAGE_SIZE) {
        let q = sb.from(table).select(selectCols).range(from, from + PAGE_SIZE - 1);
        if (orderCol) {
          q = q.order(orderCol, { ascending: false, nullsFirst: false });
          if (orderCol !== "id") q = q.order("id", { ascending: false });
        }
        const r = await q;
        if (r && r.error) {
          return { data: all, error: r.error };
        }
        const batch = (r && r.data) || [];
        all.push(...batch);
        if (batch.length < PAGE_SIZE) break;
      }
      if (all.length >= 50000) {
        warnings.push(`${label || table}: reached 50,000 row fetch cap.`);
      }
      return { data: all, error: null };
    };

    const fetchProfiles = async () => {
      try {
        const r = await fetchAllSupabaseRows(
          "profiles",
          "id,username,display_name,avatar_url,avatar_preset,created_at",
          "created_at",
          "profiles"
        );
        if (r.error) {
          const msg = String(r.error.message || "").toLowerCase();
          if (msg.includes("column") || msg.includes("schema cache") || r.error.code === "PGRST204" || r.error.code === "42703") {
            const rBase = await fetchAllSupabaseRows(
              "profiles",
              "id,username,display_name,created_at",
              "created_at",
              "profiles"
            );
            if (rBase.error) warnings.push("profiles: " + rBase.error.message);
            return rBase.data || [];
          }
          warnings.push("profiles: " + r.error.message);
          return r.data || [];
        }
        return r.data || [];
      } catch {
        warnings.push("Could not query profiles.");
        return [];
      }
    };

    const [pRes, gRes, sRes] = await Promise.all([
      fetchProfiles().then((rows) =>
        rows.map((row) =>
          row
            ? {
                ...row,
                avatar_url: cleanAvatarUrl(row.avatar_url),
                avatar_preset: cleanAvatarPreset(row.avatar_preset),
              }
            : row
        )
      ),
      fetchAllSupabaseRows("game_progress", "*", "last_at", "game_progress")
        .then((r) => {
          if (r.error) warnings.push("game_progress: " + r.error.message);
          return r.data || [];
        })
        .catch(() => {
          warnings.push("Could not query game_progress.");
          return [];
        }),
      fetchAllSupabaseRows("scores", "*", "at", "scores")
        .then((r) => {
          if (r.error) warnings.push("scores: " + r.error.message);
          return r.data || [];
        })
        .catch(() => {
          warnings.push("Could not query scores.");
          return [];
        }),
    ]);
    profiles = pRes;
    progressRows = gRes;
    scoreRows = sRes;
  }

  const studentMap = new Map();
  function ensureStudent(key, defaults) {
    if (!studentMap.has(key)) {
      studentMap.set(key, {
        key,
        userId: defaults.userId || null,
        displayName: defaults.displayName || defaults.username || "Student",
        username: defaults.username || "",
        classCode: defaults.classCode || "",
        avatarUrl: defaults.avatarUrl || "",
        avatarPreset: defaults.avatarPreset || "",
        registered: Boolean(defaults.registered),
        joinedAt: defaults.joinedAt || 0,
        lastActiveAt: 0,
        gamesMap: new Map(),
        recentScores: [],
        activityDates: [],
      });
    } else {
      const existing = studentMap.get(key);
      if (defaults.classCode && !existing.classCode) existing.classCode = defaults.classCode;
      if (defaults.avatarUrl && !existing.avatarUrl) existing.avatarUrl = defaults.avatarUrl;
      if (defaults.avatarPreset && !existing.avatarPreset) existing.avatarPreset = defaults.avatarPreset;
    }
    return studentMap.get(key);
  }

  function ensureGameEntry(st, gid, gname, cat) {
    const id = String(gid || "game");
    if (!st.gamesMap.has(id)) {
      st.gamesMap.set(id, {
        id,
        name: prettyGameTitle(id, gname),
        category: inferCategory(id, cat),
        stars: 0,
        bestScore: 0,
        maxScore: 0,
        bestTimeMs: 0,
        accuracy: 0,
        plays: 0,
        completed: false,
        lastAt: 0,
      });
    } else {
      const g = st.gamesMap.get(id);
      if (gname && (!g.name || g.name === id)) g.name = prettyGameTitle(id, gname);
      if (cat && g.category === "General") g.category = inferCategory(id, cat);
    }
    return st.gamesMap.get(id);
  }

  for (const p of profiles) {
    if (!p || !p.id) continue;
    const parsed = splitNameAndClass(p.display_name || p.username || "Student");
    ensureStudent("reg:" + p.id, {
      userId: p.id,
      displayName: parsed.name || p.username || "Student",
      username: p.username || "",
      classCode: parsed.classCode,
      avatarUrl: p.avatar_url || "",
      avatarPreset: p.avatar_preset || "",
      registered: true,
      joinedAt: parseMs(p.created_at),
    });
  }

  for (const r of progressRows) {
    if (!r || !r.user_id) continue;
    const st = ensureStudent("reg:" + r.user_id, {
      userId: r.user_id,
      displayName: "Student " + String(r.user_id).slice(0, 6),
      username: "",
      classCode: "",
      registered: true,
      joinedAt: 0,
    });
    const lastAt = parseMs(r.last_at);
    if (lastAt > 0) st.activityDates.push(lastAt);
    if (lastAt > st.lastActiveAt) st.lastActiveAt = lastAt;
    const g = ensureGameEntry(st, r.game_id, r.game_name, r.category);
    g.stars = Math.max(g.stars, Math.min(3, Number(r.stars) || 0));
    g.bestScore = Math.max(g.bestScore, Number(r.best_score) || 0);
    g.maxScore = Math.max(g.maxScore, Number(r.max_score) || 0);
    g.accuracy = Math.max(g.accuracy, Number(r.best_accuracy) || 0);
    g.plays = Math.max(g.plays, Number(r.plays) || 0);
    g.completed = Boolean(g.completed || r.completed || g.stars > 0);
    if (lastAt > g.lastAt) g.lastAt = lastAt;
  }

  const recentActivity = [];
  for (const s of scoreRows) {
    if (!s) continue;
    const at = parseMs(s.at) || parseMs(s.created_at);
    const gid = s.game_id || "game";
    const gname = prettyGameTitle(gid, s.game_name);
    const score = Number(s.score) || 0;
    const maxScore = s.max_score != null ? Number(s.max_score) : 0;
    const timeMs = s.time_ms != null ? Number(s.time_ms) : 0;
    const accuracy =
      maxScore > 0 ? Math.max(0, Math.min(100, Math.round((score / maxScore) * 100))) : null;
    const parsedScore = splitNameAndClass(s.name);
    let st;
    if (s.user_id) {
      st = ensureStudent("reg:" + s.user_id, {
        userId: s.user_id,
        displayName: parsedScore.name || "Student",
        username: "",
        classCode: parsedScore.classCode,
        registered: true,
        joinedAt: at,
      });
    } else {
      const cleanName = parsedScore.name || "Guest";
      const gKey =
        "guest:" +
        cleanName.toLowerCase() +
        (parsedScore.classCode ? "|" + parsedScore.classCode.toLowerCase() : "");
      st = ensureStudent(gKey, {
        displayName: cleanName,
        username: "",
        classCode: parsedScore.classCode,
        registered: false,
        joinedAt: at,
      });
    }
    if (at > 0) st.activityDates.push(at);
    if (at > st.lastActiveAt) st.lastActiveAt = at;
    const g = ensureGameEntry(st, gid, gname, null);
    if (score > g.bestScore) {
      g.bestScore = score;
      if (maxScore > 0) g.maxScore = maxScore;
    } else if (maxScore > g.maxScore) {
      g.maxScore = maxScore;
    }
    if (timeMs > 0 && (g.bestTimeMs === 0 || timeMs < g.bestTimeMs)) g.bestTimeMs = timeMs;
    if (accuracy != null) {
      if (accuracy > g.accuracy) g.accuracy = accuracy;
      const inferredStars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 40 ? 1 : 0;
      if (inferredStars > g.stars) g.stars = inferredStars;
    }
    if (!st.registered) g.plays += 1;
    else if (g.plays === 0) g.plays = 1;
    g.completed = Boolean(g.completed || score > 0);
    if (at > g.lastAt) g.lastAt = at;
    st.recentScores.push({ gameId: gid, gameName: gname, score, maxScore, timeMs, accuracy, at });
    recentActivity.push({
      studentKey: st.key,
      studentName: st.displayName,
      classCode: st.classCode || "",
      gameId: gid,
      gameName: gname,
      category: g.category,
      score,
      maxScore,
      timeMs,
      accuracy,
      at,
    });
  }

  recentActivity.sort((a, b) => b.at - a.at);

  const pulseDays = new Map();
  const pulseOrder = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * DAY_MS);
    const dk = d.toISOString().slice(0, 10);
    pulseOrder.push(dk);
    pulseDays.set(dk, {
      date: dk,
      label: d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      submissions: 0,
      activeKeys: new Set(),
    });
  }
  for (const act of recentActivity) {
    if (!act.at) continue;
    const dk = new Date(act.at).toISOString().slice(0, 10);
    if (pulseDays.has(dk)) {
      const b = pulseDays.get(dk);
      b.submissions += 1;
      b.activeKeys.add(act.studentKey);
    }
  }

  const gameAgg = new Map();
  const skillAgg = new Map();
  const classSet = new Set();
  const gamesLeaderboardMap = {};
  const overall = [];

  let registeredCount = 0;
  let guestCount = 0;
  let active7dCount = 0;
  let active24hCount = 0;
  let inactiveCount = 0;
  let totalPlays = 0;
  let totalStars = 0;
  let classAccSum = 0;
  let classAccCount = 0;

  const students = [];
  for (const st of studentMap.values()) {
    const games = Array.from(st.gamesMap.values()).sort((a, b) => b.lastAt - a.lastAt);
    st.recentScores.sort((a, b) => b.at - a.at);
    if (st.classCode) classSet.add(st.classCode);
    for (const ms of st.activityDates) {
      if (!ms) continue;
      const dk = new Date(ms).toISOString().slice(0, 10);
      if (pulseDays.has(dk)) pulseDays.get(dk).activeKeys.add(st.key);
    }

    let stStars = 0;
    let stPlays = 0;
    let stCompleted = 0;
    let stScore = 0;
    let threeStar = 0;
    let accSum = 0;
    let accCnt = 0;

    for (const g of games) {
      stStars += g.stars;
      stPlays += g.plays;
      if (g.stars >= 3) threeStar += 1;
      if (g.completed || g.stars > 0) stCompleted += 1;
      const effectivePoints = g.bestScore > 0 ? g.bestScore : g.stars * 10 + (g.completed ? 5 : 0);
      stScore += effectivePoints;
      if (g.accuracy > 0) {
        accSum += g.accuracy;
        accCnt += 1;
        classAccSum += g.accuracy;
        classAccCount += 1;
      }

      if (!gamesLeaderboardMap[g.id]) gamesLeaderboardMap[g.id] = [];
      gamesLeaderboardMap[g.id].push({
        key: st.key,
        userId: st.userId,
        name: st.displayName,
        username: st.username,
        classCode: st.classCode,
        avatarUrl: st.avatarUrl || "",
        avatarPreset: st.avatarPreset || "",
        registered: st.registered,
        score: g.bestScore > 0 ? g.bestScore : effectivePoints,
        rawScore: g.bestScore,
        maxScore: g.maxScore,
        accuracy: g.accuracy,
        stars: g.stars,
        plays: g.plays,
        timeMs: g.bestTimeMs || null,
        lastAt: g.lastAt,
      });

      if (!gameAgg.has(g.id)) {
        gameAgg.set(g.id, {
          id: g.id,
          name: g.name,
          category: g.category,
          players: 0,
          completedPlayers: 0,
          totalPlays: 0,
          totalStars: 0,
          accSum: 0,
          accCnt: 0,
          lastAt: 0,
        });
      }
      const ga = gameAgg.get(g.id);
      ga.players += 1;
      if (g.completed || g.stars > 0) ga.completedPlayers += 1;
      ga.totalPlays += g.plays || 1;
      ga.totalStars += g.stars || 0;
      if (g.lastAt > ga.lastAt) ga.lastAt = g.lastAt;
      if (g.accuracy > 0) {
        ga.accSum += g.accuracy;
        ga.accCnt += 1;
      }

      const sk = g.category || "General";
      if (!skillAgg.has(sk)) {
        skillAgg.set(sk, {
          skill: sk,
          gamesSet: new Set(),
          playersSet: new Set(),
          totalPlays: 0,
          totalStars: 0,
          accSum: 0,
          accCnt: 0,
        });
      }
      const sa = skillAgg.get(sk);
      sa.gamesSet.add(g.id);
      sa.playersSet.add(st.key);
      sa.totalPlays += g.plays || 1;
      sa.totalStars += g.stars || 0;
      if (g.accuracy > 0) {
        sa.accSum += g.accuracy;
        sa.accCnt += 1;
      }
    }

    const active24h = st.lastActiveAt > 0 && now - st.lastActiveAt <= DAY_MS;
    const active7d = st.lastActiveAt > 0 && now - st.lastActiveAt <= WEEK_MS;
    const streak = computeStreak(st.activityDates);
    const avgAccuracy = accCnt ? Math.round(accSum / accCnt) : 0;
    const xp =
      stPlays * 12 +
      games.length * 40 +
      (stStars * 25 + threeStar * 35) +
      (accCnt >= 2 ? (avgAccuracy >= 90 ? 140 : avgAccuracy >= 80 ? 80 : avgAccuracy >= 70 ? 40 : 0) : 0) +
      (streak.best || 0) * 15;
    const rank = rankForXp(xp);

    if (st.registered) {
      registeredCount += 1;
      if (!active7d) inactiveCount += 1;
    } else {
      guestCount += 1;
    }
    if (active24h) active24hCount += 1;
    if (active7d) active7dCount += 1;
    totalPlays += stPlays;
    totalStars += stStars;

    students.push({
      key: st.key,
      userId: st.userId || null,
      displayName: st.displayName,
      username: st.username,
      classCode: st.classCode,
      avatarUrl: st.avatarUrl || "",
      avatarPreset: st.avatarPreset || "",
      registered: st.registered,
      active24h,
      active7d,
      lastActiveAt: st.lastActiveAt,
      joinedAt: st.joinedAt,
      xp,
      rankTier: rank.tier,
      rankName: rank.name,
      rankIcon: rank.icon,
      totalStars: stStars,
      gamesPlayed: games.length,
      completedGames: stCompleted,
      totalPlays: stPlays,
      avgAccuracy,
      totalScore: stScore,
      streak,
      games,
      recentScores: st.recentScores.slice(0, 12),
    });

    if (games.length > 0) {
      overall.push({
        key: st.key,
        userId: st.userId,
        name: st.displayName,
        username: st.username,
        classCode: st.classCode,
        avatarUrl: st.avatarUrl || "",
        avatarPreset: st.avatarPreset || "",
        registered: st.registered,
        xp,
        rankTier: rank.tier,
        rankName: rank.name,
        rankIcon: rank.icon,
        totalStars: stStars,
        gamesPlayed: games.length,
        totalPlays: stPlays,
        avgAccuracy,
        totalScore: stScore,
        streakCurrent: streak.current,
        streakBest: streak.best,
        lastActiveAt: st.lastActiveAt,
      });
    }
  }

  overall.sort(
    (a, b) =>
      b.xp - a.xp ||
      b.totalStars - a.totalStars ||
      b.gamesPlayed - a.gamesPlayed ||
      b.avgAccuracy - a.avgAccuracy ||
      a.name.localeCompare(b.name)
  );

  const gameList = [];
  for (const gid of Object.keys(gamesLeaderboardMap)) {
    const rows = gamesLeaderboardMap[gid];
    rows.sort(
      (a, b) =>
        b.stars - a.stars ||
        b.accuracy - a.accuracy ||
        b.score - a.score ||
        (a.timeMs || 1e9) - (b.timeMs || 1e9) ||
        b.plays - a.plays ||
        a.name.localeCompare(b.name)
    );
    gamesLeaderboardMap[gid] = rows.slice(0, 100);
    const ga = gameAgg.get(gid);
    gameList.push({
      id: gid,
      title: ga ? ga.name : prettyGameTitle(gid),
      category: ga ? ga.category : inferCategory(gid),
      players: rows.length,
      totalPlays: rows.reduce((acc, r) => acc + (r.plays || 0), 0),
    });
  }
  gameList.sort((a, b) => b.players - a.players || b.totalPlays - a.totalPlays || a.title.localeCompare(b.title));

  const gameStats = Array.from(gameAgg.values())
    .map((g) => ({
      id: g.id,
      name: g.name,
      category: g.category,
      players: g.players,
      completedPlayers: g.completedPlayers,
      totalPlays: g.totalPlays,
      totalStars: g.totalStars,
      avgAccuracy: g.accCnt ? Math.round(g.accSum / g.accCnt) : 0,
      lastAt: g.lastAt,
    }))
    .sort((a, b) => b.totalPlays - a.totalPlays);

  const skillStats = Array.from(skillAgg.values())
    .map((s) => ({
      skill: s.skill,
      gamesCount: s.gamesSet.size,
      activeStudents: s.playersSet.size,
      totalPlays: s.totalPlays,
      totalStars: s.totalStars,
      avgAccuracy: s.accCnt ? Math.round(s.accSum / s.accCnt) : 0,
    }))
    .sort((a, b) => b.totalPlays - a.totalPlays);

  const dailyPulse = pulseOrder.map((dk) => {
    const b = pulseDays.get(dk);
    return {
      date: b.date,
      label: b.label,
      submissions: b.submissions,
      activeStudents: b.activeKeys.size,
    };
  });

  const rooms = roomManager.listRooms();
  const livePlayersCount = rooms.reduce((acc, r) => acc + (r.players ? r.players.length : 0), 0);
  const classes = Array.from(classSet).sort();

  const leaderboard = {
    ok: true,
    generatedAt: now,
    overall: overall.slice(0, 150),
    games: gamesLeaderboardMap,
    gameList,
    classes,
    summary: {
      players: overall.length,
      games: gameList.length,
      totalPlays,
      totalStars,
    },
  };

  const activity = {
    ok: true,
    generatedAt: now,
    warnings,
    assignment: pinnedAssignment,
    assignmentHistory,
    announcement: activeAnnouncement,
    classes,
    rooms,
    summary: {
      totalStudents: students.length,
      registeredCount,
      guestCount,
      active7dCount,
      active24hCount,
      inactiveCount,
      totalPlays,
      progressRows: progressRows.length,
      totalStars,
      avgAccuracy: classAccCount ? Math.round(classAccSum / classAccCount) : 0,
      scoreSubmissions: scoreRows.length,
      liveRoomsCount: rooms.length,
      livePlayersCount,
    },
    students,
    topGames: gameStats.slice(0, 10),
    gameStats,
    skillStats,
    dailyPulse,
    recentActivity: recentActivity.slice(0, 120),
  };

  return { leaderboard, activity };
}

let lbInflightPromise = null;
app.get("/api/leaderboard", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  const force = req.query.refresh === "1";
  const now = Date.now();
  if (!force && lbCache.data && now - lbCache.at < LB_CACHE_TTL_MS) {
    return res.json(lbCache.data);
  }
  try {
    let task = !force ? lbInflightPromise : null;
    if (!task) {
      task = fetchSupabaseActivityData().then((result) => {
        lbCache = { at: Date.now(), data: result.leaderboard };
        return result;
      });
      if (!force) {
        const ref = task;
        lbInflightPromise = ref;
        ref.finally(() => {
          if (lbInflightPromise === ref) lbInflightPromise = null;
        });
      }
    }
    const { leaderboard } = await task;
    return res.json(leaderboard);
  } catch (err) {
    console.error("[leaderboard] Error:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not load leaderboard." });
  }
});

// ── Teacher Admin API ───────────────────────────────────────────────────────
app.get("/api/admin/status", async (req, res) => {
  await ensureAdminStateLoaded();
  const authMode = getAuthMode();
  const needsSetup = authMode === "local" && !localAdminPasswordRecord;
  const sess = getValidSession(req);
  res.json({
    ok: true,
    authMode,
    adminPersistence: adminPersistenceMode,
    needsSetup,
    authenticated: Boolean(sess),
    sessionExpiresAt: sess ? sess.expiresAt : null,
    activeSessionCount: adminSessions.size,
  });
});

app.post("/api/admin/setup", async (req, res) => {
  await ensureAdminStateLoaded();
  if (getAuthMode() === "env") {
    return res.status(409).json({ ok: false, error: "Admin password is managed by ADMIN_PASSWORD." });
  }
  if (localAdminPasswordRecord) {
    return res.status(409).json({ ok: false, error: "Admin password is already configured." });
  }
  const pw = String(req.body?.password || "");
  if (pw.length < 8) {
    return res.status(400).json({ ok: false, error: "Password must be at least 8 characters." });
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const nextRecord = { salt, hash: scryptHash(pw, salt) };
  try {
    await saveAdminConfigKey("password_record", nextRecord);
    localAdminPasswordRecord = nextRecord;
    const token = await createAdminSession();
    return res.json({ ok: true, token });
  } catch (err) {
    console.error("[admin/setup] Failed to persist:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not save admin setup right now." });
  }
});

app.post("/api/admin/login", async (req, res) => {
  await ensureAdminStateLoaded();
  if (isLoginRateLimited(req)) {
    return res.status(429).json({ ok: false, error: "Too many failed attempts. Please wait 15 minutes and try again." });
  }
  const authMode = getAuthMode();
  if (authMode === "local" && !localAdminPasswordRecord) {
    return res.status(409).json({ ok: false, needsSetup: true, error: "Admin setup required." });
  }
  const pw = String(req.body?.password || "");
  if (!pw) {
    return res.status(400).json({ ok: false, error: "Password is required." });
  }

  let valid = false;
  if (authMode === "env") {
    const expected = getEnvAdminPassword();
    const a = Buffer.from(pw);
    const b = Buffer.from(expected);
    valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  } else {
    valid = verifyPasswordHash(pw, localAdminPasswordRecord);
  }

  if (!valid) {
    recordLoginFailure(req);
    return res.status(401).json({ ok: false, error: "Incorrect password." });
  }

  clearLoginFailures(req);
  try {
    const token = await createAdminSession();
    return res.json({ ok: true, token });
  } catch (err) {
    console.error("[admin/login] Failed to persist session:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not start admin session right now." });
  }
});

app.post("/api/admin/logout", async (req, res) => {
  await ensureAdminStateLoaded();
  const token = extractBearer(req);
  try {
    await deleteAdminSession(token);
  } catch (err) {
    console.error("[admin/logout] Failed to delete session:", err?.message || err);
  }
  res.json({ ok: true });
});

app.get("/api/admin/activity", requireAdmin, async (_req, res) => {
  try {
    const { activity, leaderboard } = await fetchSupabaseActivityData();
    lbCache = { at: Date.now(), data: leaderboard };
    return res.json(activity);
  } catch (err) {
    console.error("[admin/activity] Error:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Failed to load activity." });
  }
});

app.post("/api/admin/announcement", requireAdmin, async (req, res) => {
  const body = req.body || {};
  if (body.clear) {
    try {
      await deleteAdminConfigKey("active_announcement");
      activeAnnouncement = null;
      return res.json({ ok: true, announcement: null });
    } catch (err) {
      console.error("[admin/announcement] Failed to clear:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not clear announcement right now." });
    }
  }
  const title = String(body.title || "").trim().slice(0, 120);
  const message = String(body.message || "").trim().slice(0, 400);
  if (!title && !message) {
    return res.status(400).json({ ok: false, error: "Enter a headline or message." });
  }
  const level = ["info", "reminder", "alert"].includes(body.level) ? body.level : "info";
  const nextAnnouncement = {
    id: "ann-" + Date.now(),
    level,
    title: title || "Class Update",
    message,
    linkUrl: sanitizeSafeUrl(body.linkUrl),
    linkText: String(body.linkText || "").trim().slice(0, 40),
    updatedAt: Date.now(),
  };
  try {
    await saveAdminConfigKey("active_announcement", nextAnnouncement);
    activeAnnouncement = nextAnnouncement;
    return res.json({ ok: true, announcement: activeAnnouncement });
  } catch (err) {
    console.error("[admin/announcement] Failed to persist:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not save announcement right now." });
  }
});

app.get("/api/admin/rooms", requireAdmin, (_req, res) => {
  res.json({ ok: true, rooms: roomManager.listRooms() });
});

app.post("/api/admin/rooms/:code/close", requireAdmin, (req, res) => {
  const code = String(req.params.code || "").trim().toUpperCase();
  const result = roomManager.closeRoomByCode(code);
  if (!result.ok) {
    return res.status(404).json({ ok: false, error: result.error || "Room not found." });
  }
  io.to(`room:${result.code}`).emit("room:error", { error: "Room closed by teacher." });
  io.in(`room:${result.code}`).socketsLeave(`room:${result.code}`);
  return res.json({ ok: true, rooms: roomManager.listRooms() });
});

app.post("/api/admin/students/:userId/remove-avatar", requireAdmin, async (req, res) => {
  const userId = String(req.params.userId || "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    return res.status(400).json({ ok: false, error: "Invalid student ID." });
  }
  if (!supabaseAdminClient) {
    return res.status(503).json({
      ok: false,
      error: "Admin removal requires SUPABASE_SERVICE_ROLE_KEY on the server.",
    });
  }
  const removePreset = Boolean(req.body && req.body.removePreset);
  const warnings = [];
  try {
    // 1. Delete uploaded avatar files from Supabase Storage (best-effort)
    try {
      const storage = supabaseAdminClient.storage.from("avatars");
      const rmRes = await storage.remove([
        `${userId}/avatar.webp`,
        `${userId}/avatar.jpg`,
        `${userId}/avatar.png`,
      ]);
      if (rmRes && rmRes.error) {
        const msg = String(rmRes.error.message || "").toLowerCase();
        if (!msg.includes("not found") && !msg.includes("bucket")) {
          warnings.push("storage: " + rmRes.error.message);
        }
      }
    } catch (eSt) {
      warnings.push("storage cleanup skipped");
    }

    // 2. Clear avatar_url (and optionally avatar_preset) in Supabase Auth user_metadata
    try {
      const uRes = await supabaseAdminClient.auth.admin.getUserById(userId);
      if (uRes && uRes.data && uRes.data.user) {
        const nextMeta = { ...(uRes.data.user.user_metadata || {}), avatar_url: "" };
        if (removePreset) nextMeta.avatar_preset = "";
        const updRes = await supabaseAdminClient.auth.admin.updateUserById(userId, {
          user_metadata: nextMeta,
        });
        if (updRes && updRes.error) {
          warnings.push("auth: " + updRes.error.message);
        }
      }
    } catch (eAu) {
      warnings.push("auth metadata cleanup skipped");
    }

    // 3. Clear avatar_url (and optionally avatar_preset) in public.profiles if columns exist
    try {
      const patch = { avatar_url: null };
      if (removePreset) patch.avatar_preset = null;
      const pRes = await supabaseAdminClient.from("profiles").update(patch).eq("id", userId);
      if (pRes && pRes.error) {
        const msg = String(pRes.error.message || "").toLowerCase();
        if (!msg.includes("column") && !msg.includes("schema cache") && pRes.error.code !== "PGRST204" && pRes.error.code !== "42703") {
          warnings.push("profiles: " + pRes.error.message);
        }
      }
    } catch (ePr) {
      warnings.push("profiles cleanup skipped");
    }

    // 4. Bust cached leaderboard so the removed photo disappears immediately
    lbCache = { at: 0, data: null };
    return res.json({ ok: true, userId, removePreset, warnings });
  } catch (err) {
    console.error("[admin/remove-avatar] Error:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not remove profile picture." });
  }
});

const studentPwHits = new Map();
function allowStudentPwReset(sessionKey) {
  const now = Date.now();
  const key = String(sessionKey || "admin");
  const rec = studentPwHits.get(key);
  if (!rec || now - rec.start > 60 * 1000) {
    studentPwHits.set(key, { start: now, count: 1 });
    return true;
  }
  rec.count += 1;
  return rec.count <= 20;
}

app.post("/api/admin/students/:userId/set-password", requireAdmin, async (req, res) => {
  if (!allowStudentPwReset(req.adminSession?.tokenHash)) {
    return res.status(429).json({ ok: false, error: "Too many password resets. Please wait a minute." });
  }
  const userId = String(req.params.userId || "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    return res.status(400).json({ ok: false, error: "Invalid student ID." });
  }
  const rawPw = req.body && typeof req.body.newPassword === "string" ? req.body.newPassword : "";
  if (rawPw.length < 8) {
    return res.status(400).json({ ok: false, error: "New password must be at least 8 characters." });
  }
  if (rawPw.length > 128) {
    return res.status(400).json({ ok: false, error: "New password must be 128 characters or fewer." });
  }

  const adminDb = getSupabaseAdmin();
  if (!adminDb) {
    return res.status(503).json({
      ok: false,
      needsServiceKey: true,
      error: "Changing student passwords requires SUPABASE_SERVICE_ROLE_KEY on the server.",
    });
  }

  try {
    const uRes = await adminDb.auth.admin.getUserById(userId);
    const targetUser = uRes && uRes.data && uRes.data.user;
    if (!targetUser || uRes.error) {
      return res.status(404).json({ ok: false, error: "Student account not found." });
    }
    const targetRole = String(targetUser.app_metadata?.role || "").toLowerCase();
    if (targetRole === "admin" || targetRole === "owner" || targetRole === "super_admin") {
      return res.status(403).json({ ok: false, error: "Admin accounts cannot be reset from the student roster." });
    }

    const updRes = await adminDb.auth.admin.updateUserById(userId, { password: rawPw });
    if (updRes && updRes.error) {
      console.error("[admin/set-password] Update failed:", updRes.error.message || updRes.error);
      return res.status(400).json({ ok: false, error: updRes.error.message || "Could not update student password." });
    }

    return res.json({ ok: true, userId });
  } catch (err) {
    console.error("[admin/set-password] Error:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not update student password." });
  }
});

app.post("/api/admin/cache/clear", requireAdmin, (_req, res) => {
  lbCache = { at: 0, data: null };
  res.json({ ok: true });
});

app.post("/api/admin/sessions/revoke-others", requireAdmin, async (req, res) => {
  try {
    await revokeOtherAdminSessions(req.adminSession.tokenHash);
    return res.json({ ok: true, activeSessionCount: adminSessions.size });
  } catch (err) {
    console.error("[admin/sessions] Failed to revoke:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not revoke other sessions right now." });
  }
});

app.post("/api/admin/change-password", requireAdmin, async (req, res) => {
  if (getAuthMode() === "env") {
    return res.status(400).json({ ok: false, error: "Password is controlled by ADMIN_PASSWORD secret." });
  }
  const curPw = String(req.body?.currentPassword || "");
  const newPw = String(req.body?.newPassword || "");
  if (newPw.length < 8) {
    return res.status(400).json({ ok: false, error: "New password must be at least 8 characters." });
  }
  if (localAdminPasswordRecord && !verifyPasswordHash(curPw, localAdminPasswordRecord)) {
    return res.status(401).json({ ok: false, error: "Current password is incorrect." });
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const nextRecord = { salt, hash: scryptHash(newPw, salt) };
  try {
    await saveAdminConfigKey("password_record", nextRecord);
    localAdminPasswordRecord = nextRecord;
    await revokeOtherAdminSessions(req.adminSession.tokenHash);
    return res.json({ ok: true });
  } catch (err) {
    console.error("[admin/change-password] Failed to persist:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Could not update password right now." });
  }
});

// ── Shared Offline Game Data & Word-Bridge Validation Routes ────────────────
app.get("/api/word-bridge/puzzle", (req, res) => {
  const level = normalizeWbLevel(req.query.level);
  const length = normalizeWbLength(req.query.length);
  const puzzle = generateWbPuzzle(level, length);
  res.json({ ok: true, puzzle });
});

app.use(
  "/api/auth/recovery",
  createRecoveryAuthRouter({
    getSupabase,
    getSupabaseAdmin,
  })
);

app.post("/api/word-bridge/check", (req, res) => {
  const currentWord = String(req.body?.currentWord || "").trim().toLowerCase();
  const word = String(req.body?.word || "").trim().toLowerCase();
  const length = normalizeWbLength(req.body?.length || currentWord.length);
  const used = Array.isArray(req.body?.used)
    ? req.body.used.map((w) => String(w || "").trim().toLowerCase())
    : [];

  if (!new RegExp(`^[a-z]{${length}}$`).test(word)) {
    return res.json({
      ok: false,
      error: `Use a ${length}-letter word with no spaces or numbers.`,
    });
  }
  if (currentWord.length !== length) {
    return res.status(400).json({ ok: false, error: "Invalid current word." });
  }
  let changedAt = -1;
  let diffs = 0;
  for (let i = 0; i < word.length; i++) {
    if (word[i] !== currentWord[i]) {
      diffs += 1;
      changedAt = i;
    }
  }
  if (diffs !== 1) {
    return res.json({ ok: false, error: "Change exactly one letter." });
  }
  if (used.includes(word)) {
    return res.json({ ok: false, error: "That word is already in the chain." });
  }
  if (!isWbRealWord(word, length)) {
    return res.json({ ok: false, error: `"${word.toUpperCase()}" is not a real word.` });
  }
  return res.json({ ok: true, word, changedAt });
});

app.get("/api/family-words/bank", (_req, res) => {
  res.json({
    ok: true,
    family: FAMILY_PICTURES,
    plurals: PLURAL_ITEMS,
  });
});

app.get("/api/ttt/questions", (req, res) => {
  const topicId = normalizeTttTopicId(String(req.query.topic || "").trim());
  const topic = TTT_TOPICS[topicId];
  res.json({
    ok: true,
    topic: topicId,
    title: topic.title,
    questions: topic.questions.map((raw) =>
      raw.type === "choice"
        ? {
            type: "choice",
            metaLabel: raw.metaLabel || null,
            subjectPrefix: raw.subjectPrefix != null ? raw.subjectPrefix : "A: ",
            subject: raw.subject,
            note: raw.note || "",
            q: raw.q,
            hint: raw.hint || "",
            options: raw.options.slice(),
            correct: raw.correct,
          }
        : {
            type: "order",
            metaLabel: raw.metaLabel || null,
            promptHint: raw.promptHint || null,
            bPrefix: raw.bPrefix != null ? raw.bPrefix : "B: ",
            b: raw.b,
            words: raw.words.slice(),
          }
    ),
  });
});

app.get("/api/hangman/topics", (_req, res) => {
  res.json({
    ok: true,
    topics: Object.values(HM_TOPICS).map((t) => ({
      id: t.id,
      title: t.title,
      words: t.words,
    })),
  });
});

// ── Static Assets & Clean Fallbacks ─────────────────────────────────────────
// Serve static files across root, /learningarcade, /multiplayer, /resources, /about, /contact, /j
app.use("/assets", express.static(path.join(__dirname, "public", "assets")));
app.use(express.static(__dirname, { extensions: ["html"] }));

// Fallback mappings for root-referenced shared assets if omitted from root
const fallbackAssetMap = {
  "/style.css": path.join(__dirname, "home-cards.css"),
  "/theme.css": path.join(__dirname, "learningarcade", "theme.css"),
  "/theme.js": path.join(__dirname, "learningarcade", "theme.js"),
  "/script.js": path.join(__dirname, "learningarcade", "script.js"),
};

for (const [routePath, targetPath] of Object.entries(fallbackAssetMap)) {
  app.get(routePath, (_req, res, next) => {
    if (fs.existsSync(targetPath)) {
      return res.sendFile(targetPath);
    }
    return next();
  });
}

app.get("/visit-counter.js", (_req, res) => {
  res.type("application/javascript").send("// visit-counter disabled in standalone runtime\n");
});

// ── HTTP + Socket.IO Server ─────────────────────────────────────────────────
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin(origin, cb) {
      if (isAllowedOrigin(origin)) return cb(null, true);
      return cb(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
});

attachSocket(io);

httpServer.listen(PORT, HOST, () => {
  console.log(`[server] Mr. Sheyhaki web + multiplayer server listening on http://${HOST}:${PORT}`);
  console.log(`[server] Supabase: ${getSupabase() ? "configured" : "not configured"}`);
  console.log(`[server] Gemini: ${process.env.GEMINI_API_KEY ? "configured" : "not set"}`);
  ensureAdminStateLoaded().then(() => {
    console.log(`[server] Admin persistence: ${adminPersistenceMode}`);
  });
});

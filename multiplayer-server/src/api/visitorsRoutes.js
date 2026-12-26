import crypto from "crypto";
import express from "express";
import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";

const BOT_RE = /bot|crawl|spider|slurp|mediapartners|lighthouse|headless|phantom|puppeteer|playwright|curl|wget|python-requests/i;
const VISITOR_ID_RE = /^[a-zA-Z0-9_-]{12,64}$/;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_PER_IP = 40;
const ipHits = new Map();

function hashVisitorId(rawId) {
  return "v1:" + crypto.createHash("sha256").update(String(rawId)).digest("hex");
}

function cleanPath(rawPath) {
  const s = String(rawPath || "/").trim().split(/[?#]/)[0] || "/";
  if (!s.startsWith("/")) return "/";
  return s.slice(0, 120);
}

function isSetupMissingError(err) {
  const code = String(err?.code || "");
  const msg = String(err?.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "42883" ||
    code === "PGRST202" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the function") ||
    msg.includes("site_visitors")
  );
}

function allowIp(ip) {
  const now = Date.now();
  const key = ip || "unknown";
  const rec = ipHits.get(key);
  if (!rec || now - rec.start > RATE_WINDOW_MS) {
    ipHits.set(key, { start: now, count: 1 });
    if (ipHits.size > 5000) {
      for (const [k, v] of ipHits) {
        if (now - v.start > RATE_WINDOW_MS) ipHits.delete(k);
      }
    }
    return true;
  }
  rec.count += 1;
  return rec.count <= RATE_MAX_PER_IP;
}

function createAnonClient() {
  if (!config.supabaseUrl || !config.supabaseAnonKey) return null;
  return createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function createServiceClientFromEnv() {
  const url = String(config.supabaseUrl || "").trim().replace(/\/+$/, "");
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key || /your[_-]|replace[_-]/i.test(key)) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function createVisitorsRouter({ getSupabaseAdmin, requireAdmin } = {}) {
  const router = express.Router();
  router.use("/api/analytics", express.json({ limit: "4kb" }));

  const getAdminClient = () => {
    if (typeof getSupabaseAdmin === "function") {
      const c = getSupabaseAdmin();
      if (c) return c;
    }
    return createServiceClientFromEnv();
  };

  // Public check-in endpoint: stores only an irreversible SHA-256 hash of an anonymous visitor token.
  router.post("/api/analytics/visit", async (req, res) => {
    const ua = String(req.headers["user-agent"] || "");
    if (!ua || BOT_RE.test(ua)) {
      return res.json({ ok: true, ignored: true });
    }

    const clientIp =
      String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
      req.socket?.remoteAddress ||
      "";
    if (!allowIp(clientIp)) {
      return res.status(429).json({ ok: false, error: "Too many requests." });
    }

    const visitorId = String(req.body?.visitorId || "").trim();
    if (!VISITOR_ID_RE.test(visitorId)) {
      return res.status(400).json({ ok: false, error: "Invalid visitor ID." });
    }

    const pagePath = cleanPath(req.body?.path);
    const visitorKey = hashVisitorId(visitorId);
    const db = createAnonClient() || getAdminClient();
    if (!db) {
      return res.status(503).json({ ok: false, setupNeeded: true, error: "Supabase is not configured." });
    }

    try {
      const { error } = await db.rpc("record_unique_visitor", {
        p_visitor_key: visitorKey,
        p_path: pagePath,
      });
      if (error) {
        if (isSetupMissingError(error)) {
          return res.status(503).json({
            ok: false,
            setupNeeded: true,
            error: "Run unique-visitors.sql in Supabase to start counting unique visitors.",
          });
        }
        console.error("[analytics/visit] RPC error:", error.message || error);
        return res.status(500).json({ ok: false, error: "Could not record visit." });
      }
      return res.json({ ok: true });
    } catch (err) {
      console.error("[analytics/visit] Error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not record visit." });
    }
  });

  // Admin-only stats endpoint (strictly protected by requireAdmin).
  const adminGuard = typeof requireAdmin === "function"
    ? requireAdmin
    : (_req, res) => res.status(403).json({ ok: false, error: "Admin access required." });

  router.get("/api/admin/visitors", adminGuard, async (_req, res) => {
    const db = getAdminClient();
    if (!db) {
      return res.status(503).json({
        ok: false,
        needsServiceKey: true,
        error: "SUPABASE_SERVICE_ROLE_KEY is required on the server to read unique visitor stats.",
      });
    }

    try {
      const { data, error } = await db.rpc("get_unique_visitor_stats");
      if (error) {
        if (isSetupMissingError(error)) {
          return res.status(503).json({
            ok: false,
            setupNeeded: true,
            error: "Run unique-visitors.sql in Supabase SQL Editor to enable Unique Visitors.",
          });
        }
        console.error("[admin/visitors] RPC error:", error.message || error);
        return res.status(500).json({ ok: false, error: "Could not load visitor stats." });
      }

      return res.json({
        ok: true,
        stats: {
          totalUnique: Number(data?.totalUnique || 0),
          today: Number(data?.today || 0),
          last7d: Number(data?.last7d || 0),
          last30d: Number(data?.last30d || 0),
          returningVisitors: Number(data?.returningVisitors || 0),
          daily: Array.isArray(data?.daily) ? data.daily : [],
        },
      });
    } catch (err) {
      console.error("[admin/visitors] Error:", err?.message || err);
      return res.status(500).json({ ok: false, error: "Could not load visitor stats." });
    }
  });

  return router;
}

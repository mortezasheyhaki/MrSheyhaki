import express from "express";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";

/* Natural voice for the listening games.
 * Uses the same GEMINI_API_KEY as Sam, the AI Assistant, and asks Gemini's
 * text-to-speech model to read one short clue. Results are cached on the
 * server so each clue is generated only once for everyone.
 *
 * Set on the server:
 *   GEMINI_API_KEY      (already used by the AI Assistant)
 *   GEMINI_TTS_MODEL    optional, default "gemini-2.5-flash-preview-tts"
 *   GEMINI_TTS_VOICE    optional, default "Kore"
 */

const DEFAULT_MODEL = "gemini-2.5-flash-preview-tts";
const DEFAULT_VOICE = "Kore";
const MAX_CHARS = 280;
const CACHE_LIMIT = 300;
const RATE_LIMIT_PER_MINUTE = 40;
const DEFAULT_RATE = 24000;

const cache = new Map();   // key -> base64 WAV
const hits = new Map();    // ip -> { count, resetAt }

function getGeminiClient() {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey, httpOptions: { headers: { "User-Agent": "aistudio-build" } } });
}

/** Wraps raw 16-bit mono PCM in a WAV header so browsers can play it. */
export function pcmToWav(pcm, sampleRate = DEFAULT_RATE, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

/** Reads the sample rate from a mime type such as "audio/L16;codec=pcm;rate=24000". */
export function sampleRateFrom(mimeType) {
  const m = /rate=(\d+)/i.exec(String(mimeType || ""));
  return m ? Number(m[1]) : DEFAULT_RATE;
}

/** Asks Gemini to read the clue. Returns { pcm, rate }. */
export async function synthesizeClue(ai, text, { models = [DEFAULT_MODEL], voice = DEFAULT_VOICE } = {}) {
  const prompt =
    "Say in a warm, natural American English voice, speaking slowly and clearly for a beginner learner: " + text;
  let lastErr = null;
  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      });
      const part = response?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data);
      if (!part) throw new Error("No audio returned");
      return {
        pcm: Buffer.from(part.inlineData.data, "base64"),
        rate: sampleRateFrom(part.inlineData.mimeType),
      };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Voice unavailable");
}

function allowRequest(ip, now = Date.now()) {
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= RATE_LIMIT_PER_MINUTE;
}

function remember(key, value) {
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
  cache.set(key, value);
}

export function createVoiceRouter({ getClient = getGeminiClient, models, voice } = {}) {
  const router = express.Router();
  const modelList = models || [process.env.GEMINI_TTS_MODEL || DEFAULT_MODEL];
  const voiceName = voice || process.env.GEMINI_TTS_VOICE || DEFAULT_VOICE;

  router.post("/api/voice/clue", async (req, res) => {
    const text = String(req.body?.text || "").replace(/\s+/g, " ").trim();
    if (!text) return res.status(400).json({ ok: false, error: "Missing text." });
    if (text.length > MAX_CHARS) return res.status(400).json({ ok: false, error: "Text is too long." });

    if (!allowRequest(req.ip || "unknown")) {
      return res.status(429).json({ ok: false, error: "Too many requests. Try again in a minute." });
    }

    const key = crypto.createHash("sha256").update(modelList.join(",") + "|" + voiceName + "|" + text).digest("hex");
    if (cache.has(key)) return res.json({ ok: true, mime: "audio/wav", audio: cache.get(key), cached: true });

    const ai = getClient();
    if (!ai) return res.status(503).json({ ok: false, error: "Voice needs GEMINI_API_KEY on the server." });

    try {
      const { pcm, rate } = await synthesizeClue(ai, text, { models: modelList, voice: voiceName });
      const audio = pcmToWav(pcm, rate).toString("base64");
      remember(key, audio);
      return res.json({ ok: true, mime: "audio/wav", audio, cached: false });
    } catch (err) {
      console.error("[voice] clue failed:", err?.message || err);
      return res.status(502).json({ ok: false, error: "Voice could not be generated right now." });
    }
  });

  return router;
}

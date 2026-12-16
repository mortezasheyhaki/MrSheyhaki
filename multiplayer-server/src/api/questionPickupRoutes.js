import express from "express";
import { GoogleGenAI } from "@google/genai";

// Separate from the existing AI assistants: this route only checks Question Pickup answers.

function getGeminiClient() {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey, httpOptions: { headers: { "User-Agent": "aistudio-build" } } });
}

const MODELS = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];
const RETRIES = 2;

function isBusy(err) {
  const code = Number(err?.status || err?.code || err?.error?.code || 0);
  return code === 503 || code === 429 || /UNAVAILABLE|high demand|RESOURCE_EXHAUSTED/i.test(String(err?.message || ""));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generate(ai, request) {
  let lastErr;
  for (const model of MODELS) {
    for (let attempt = 0; attempt <= RETRIES; attempt++) {
      try {
        return await ai.models.generateContent({ ...request, model });
      } catch (err) {
        lastErr = err;
        if (!isBusy(err)) throw err;
        if (attempt < RETRIES) await sleep(1500 * (attempt + 1));
      }
    }
  }
  throw lastErr;
}

function buildPrompt(question, answer, topic) {
  const topicKey = String(topic || "").toLowerCase();
  let topicGuide;
  if (topicKey === "was-were") {
    topicGuide = [
      "Topic: past of 'be' (was / were) with places and times.",
      "Accept answers like 'Yes, I was.' or 'No, I wasn't. I was at home.'; extra information is welcome but optional.",
      "Check was / were / wasn't / weren't and the prepositions in, at, on."
    ].join("\n");
  } else if (topicKey === "simple-present") {
    topicGuide = [
      "Topic: Simple Present Vocabulary ('Do you...?' everyday verb phrases such as live, like, drink, eat, listen to, speak, have, watch, study, read, work, need, want, go).",
      "Accept natural Simple Present responses such as 'Yes, I do. I live in an apartment.', 'No, I don't like fish.', 'Yes, I drink coffee every morning.', or concise natural short answers like 'Yes, I do.' / 'No, I don't.'",
      "Check for Simple Present verb form errors (e.g. 'I am live', 'I no like', 'I listening to music', missing 'to' after listen/go) and vocabulary usage."
    ].join("\n");
  } else if (topicKey === "would-you-like") {
    topicGuide = [
      "Topic: 'Would you like to...?' Vocabulary & Speaking (with 'Why?' / 'Why not?').",
      "The student must BOTH answer whether they would like to do it (e.g. 'Yes, I would love to...', 'Yes, I'd like to...', 'No, I wouldn't like to...') AND explain why or why not (for example with 'because...').",
      "If the student only says 'Yes, I would' or 'No, I wouldn't' without giving a reason (Why / Why not), set accepted to false and add a friendly mistake asking them to explain why or why not.",
      "Check for 'would like + to + base verb' errors (e.g. 'I would like travel' missing 'to', 'I want to would like', etc.)."
    ].join("\n");
  } else {
    topicGuide = [
      "Topic: Simple Present and Present Continuous Vocabulary & Speaking.",
      "Pay special attention to habits/routines (Simple Present: 'I usually...') vs actions happening right now (Present Continuous: 'I am / I'm ...ing')."
    ].join("\n");
  }

  return [
    "You are a friendly English teacher AI Assistant checking a student's spoken or written answer.",
    topicGuide,
    "The student answers a personal question about themselves or their life. Accept any answer that",
    "is a sensible, grammatically reasonable response to the question, even if the facts are the student's own.",
    "Reject only if the answer does not respond to the question, is unclear, or contains grammar or vocabulary",
    "mistakes. Point out each mistake with the exact wrong words, a corrected version, and a short tip.",
    "Keep feedback short and encouraging, suitable for teenagers and adults.",
    "",
    `Question: ${question}`,
    `Student answer: ${answer}`,
    "",
    "Respond ONLY with JSON in this shape, with no markdown:",
    '{"accepted": true or false, "feedback": "one short sentence", "mistakes": [{"wrong": "...", "fix": "...", "tip": "..."}]}',
    "mistakes must be an empty array when accepted is true."
  ].join("\n");
}

export function createQuestionPickupRouter() {
  const router = express.Router();

  router.post("/api/question-pickup/check", async (req, res) => {
    const question = String(req.body?.question || "").trim().slice(0, 300);
    const answer = String(req.body?.answer || "").trim().slice(0, 800);
    const topic = String(req.body?.topic || "").trim().slice(0, 80);
    if (!question) return res.status(400).json({ ok: false, error: "Missing question" });
    if (!answer) return res.status(400).json({ ok: false, error: "Type or say an answer first." });

    const ai = getGeminiClient();
    if (!ai) return res.status(503).json({ ok: false, error: "The AI assistant is not configured." });

    try {
      const response = await generate(ai, {
        contents: buildPrompt(question, answer, topic),
        config: { responseMimeType: "application/json" }
      });
      const text = response?.text;
      let data;
      try {
        data = JSON.parse(String(text || "").replace(/```json|```/g, "").trim());
      } catch (e) {
        return res.status(502).json({ ok: false, error: "The AI answer could not be read. Please try again." });
      }
      const mistakes = Array.isArray(data.mistakes)
        ? data.mistakes.slice(0, 5).map((m) => ({
            wrong: String(m?.wrong || "").slice(0, 120),
            fix: String(m?.fix || "").slice(0, 120),
            tip: String(m?.tip || "").slice(0, 200)
          }))
        : [];
      const accepted = data.accepted === true && mistakes.length === 0;
      return res.json({
        ok: true,
        accepted,
        feedback: String(data.feedback || (accepted ? "Great answer!" : "Let's fix a few things.")).slice(0, 240),
        mistakes: accepted ? [] : mistakes
      });
    } catch (err) {
      console.error("[question-pickup/check] Gemini error:", err?.message || err);
      if (isBusy(err)) {
        return res.status(503).json({ ok: false, error: "The AI is busy right now. Please try again in a minute." });
      }
      return res.status(502).json({ ok: false, error: "The AI could not check this answer. Please try again." });
    }
  });

  return router;
}

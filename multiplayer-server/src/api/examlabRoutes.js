import express from "express";
import ExcelJS from "exceljs";

const EXAMLAB_MODEL = "gemini-helium";
const ALLOWED_PAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_PAGES = 6;
const MAX_PAGE_BYTES = 5 * 1024 * 1024; // 5 MB per decoded page

// Official MrSheyhaki 6-point scoring scale: Excellent (6), Good (5), Fair (4), Needs Improvement (1-3)
export const WRITING_RUBRIC_6 = [
  {
    name: "Task response",
    maxPoints: 6,
    descriptor: "Excellent (6): Fully addressed task with strong ideas. Good (5): Addresses task with good development. Fair (4): Partially addresses task. Needs Improvement (1-3): Fails to address the task effectively.",
  },
  {
    name: "Coherence & cohesion",
    maxPoints: 6,
    descriptor: "Excellent (6): Ideas flow logically, good use of linking. Good (5): Mostly logical with good transitions. Fair (4): Some organization issues. Needs Improvement (1-3): Disorganized, hard to follow.",
  },
  {
    name: "Grammar range & accuracy",
    maxPoints: 6,
    descriptor: "Excellent (6): Wide range, mostly accurate. Good (5): Some errors but good variety. Fair (4): Limited range, frequent mistakes. Needs Improvement (1-3): Major grammar issues.",
  },
  {
    name: "Vocabulary",
    maxPoints: 6,
    descriptor: "Excellent (6): Precise, varied word choice. Good (5): Adequate variety, mostly correct usage. Fair (4): Basic vocabulary. Needs Improvement (1-3): Repetitive or inaccurate word use.",
  },
  {
    name: "Spelling & mechanics",
    maxPoints: 6,
    descriptor: "Excellent (6): No/minimal errors in spelling/punctuation. Good (5): Few minor errors. Fair (4): Some errors, don't interfere much. Needs Improvement (1-3): Frequent or distracting errors.",
  },
  {
    name: "Format & structure",
    maxPoints: 6,
    descriptor: "Excellent (6): Well-structured (intro/body/conclusion). Good (5): Mostly well structured. Fair (4): Some structural issues. Needs Improvement (1-3): Lacks clear structure.",
  },
];

export const SPEAKING_RUBRIC_6 = [
  {
    name: "Fluency & coherence",
    maxPoints: 6,
    descriptor: "Excellent (6): Speaks smoothly with minimal hesitation. Good (5): Minor pauses, mostly fluent. Fair (4): Noticeable hesitation, some repetition. Needs Improvement (1-3): Frequent pauses, hard to follow.",
  },
  {
    name: "Pronunciation",
    maxPoints: 6,
    descriptor: "Excellent (6): Clear and natural, easily understood. Good (5): Mostly clear with minor errors. Fair (4): Some mispronunciations, affects clarity. Needs Improvement (1-3): Difficult to understand at times.",
  },
  {
    name: "Grammar range & accuracy",
    maxPoints: 6,
    descriptor: "Excellent (6): Wide range, mostly error-free. Good (5): Some variety, few errors. Fair (4): Limited range, several errors. Needs Improvement (1-3): Frequent grammar mistakes.",
  },
  {
    name: "Vocabulary",
    maxPoints: 6,
    descriptor: "Excellent (6): Varied and precise vocabulary. Good (5): Adequate vocabulary, some repetition. Fair (4): Limited vocabulary. Needs Improvement (1-3): Very basic vocabulary, often inaccurate.",
  },
  {
    name: "Task achievement",
    maxPoints: 6,
    descriptor: "Excellent (6): Fully addressed the prompt in detail. Good (5): Mostly addresses prompt with good support. Fair (4): Partially addresses prompt. Needs Improvement (1-3): Off-topic or poorly developed ideas.",
  },
];

function getScoreBand(score, maxPoints) {
  const s = Number(score) || 0;
  const m = Number(maxPoints) || 6;
  if (m === 6) {
    if (s >= 6) return "Excellent (6)";
    if (s >= 5) return "Good (5)";
    if (s >= 4) return "Fair (4)";
    if (s >= 1) return "Needs Improvement (1–3)";
    return "No attempt (0)";
  }
  const pct = m > 0 ? s / m : 0;
  if (pct >= 0.92) return "Excellent";
  if (pct >= 0.78) return "Good";
  if (pct >= 0.62) return "Fair";
  if (s > 0) return "Needs Improvement";
  return "No attempt";
}

// Simple in-memory per-IP rate limiter
function makeRateLimiter(maxPerMin) {
  const buckets = new Map();
  let lastSweep = Date.now();
  return function check(ip) {
    const now = Date.now();
    if (now - lastSweep > 120_000 || buckets.size > 1000) {
      for (const [k, v] of buckets.entries()) {
        if (now > v.reset) buckets.delete(k);
      }
      lastSweep = now;
    }
    const key = String(ip || "unknown").slice(0, 64);
    const cur = buckets.get(key);
    if (!cur || now > cur.reset) {
      buckets.set(key, { count: 1, reset: now + 60_000 });
      return true;
    }
    if (cur.count >= maxPerMin) return false;
    cur.count += 1;
    return true;
  };
}

function getClientIp(req) {
  return String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
}

function clamp(n, min, max) {
  const v = Number(n);
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function roundScore(n) {
  return Math.round(n * 100) / 100;
}

function safeCell(val) {
  const s = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  return s;
}

// ── Levenshtein distance for spelling tolerance ──────────────────────────────
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

function normalizeAnswer(raw, opts = {}) {
  let s = String(raw ?? "");
  if (opts.trimCollapseSpaces !== false) {
    s = s.trim().replace(/\s+/g, " ");
  }
  if (!opts.caseSensitive) {
    s = s.toLowerCase();
  }
  if (opts.ignorePunctuation !== false) {
    s = s.replace(/[.,!?;:"'`’“”()\[\]{}]/g, "").replace(/\s+/g, " ").trim();
  }
  return s;
}

// ── Module A: Deterministic Objective Grading ────────────────────────────────
export function gradeObjectiveDeterministic(question, studentText) {
  const maxPoints = clamp(question?.maxPoints ?? 1, 0.25, 500);
  const key = question?.answerKey && typeof question.answerKey === "object" ? question.answerKey : {};
  const acceptedRaw = Array.isArray(key.acceptedAnswers)
    ? key.acceptedAnswers.map((x) => String(x || "").trim()).filter(Boolean)
    : [];
  const primary = String(key.correctAnswer || "").trim();
  const candidates = primary ? [primary, ...acceptedRaw.filter((a) => a !== primary)] : acceptedRaw;

  const opts = {
    caseSensitive: Boolean(key.caseSensitive),
    ignorePunctuation: key.ignorePunctuation !== false,
    trimCollapseSpaces: key.trimCollapseSpaces !== false,
    spellingTolerance: clamp(key.spellingTolerance ?? 0, 0, 2),
    partialCredit: Boolean(key.partialCredit),
    partialCreditRatio: clamp(key.partialCreditRatio ?? 0.5, 0.1, 0.9),
  };

  const keySnapshot = {
    type: String(question?.type || "short_answer"),
    correctAnswer: primary,
    acceptedAnswers: candidates.slice(0, 12),
    caseSensitive: opts.caseSensitive,
    ignorePunctuation: opts.ignorePunctuation,
    spellingTolerance: opts.spellingTolerance,
    partialCredit: opts.partialCredit,
  };

  const rawStudent = String(studentText ?? "").trim();
  if (!rawStudent) {
    return {
      score: 0,
      maxPoints,
      matched: false,
      matchType: "blank",
      feedback: "No answer provided.",
      keySnapshot,
    };
  }

  if (candidates.length === 0) {
    return {
      score: 0,
      maxPoints,
      matched: false,
      matchType: "no_key",
      feedback: "No answer key configured for this question. Please grade manually.",
      keySnapshot,
    };
  }

  const normStudent = normalizeAnswer(rawStudent, opts);

  // Special handling for True/False synonyms
  if (question?.type === "true_false") {
    const tfMap = { true: "true", t: "true", yes: "true", "درست": "true", "صحیح": "true", false: "false", f: "false", no: "false", "غلط": "false" };
    const sBool = tfMap[normStudent];
    const kBool = tfMap[normalizeAnswer(candidates[0], opts)];
    if (sBool && kBool && sBool === kBool) {
      return {
        score: maxPoints,
        maxPoints,
        matched: true,
        matchType: "exact",
        feedback: `Correct (${candidates[0]}).`,
        keySnapshot,
      };
    }
    return {
      score: 0,
      maxPoints,
      matched: false,
      matchType: "incorrect",
      feedback: `Expected "${candidates[0]}", student wrote "${rawStudent}".`,
      keySnapshot,
    };
  }

  // Exact match check (also handles MCQ choice letters like "B", "b)", "B.")
  for (const cand of candidates) {
    const normCand = normalizeAnswer(cand, opts);
    if (normStudent === normCand) {
      return {
        score: maxPoints,
        maxPoints,
        matched: true,
        matchType: "exact",
        feedback: `Exact match with accepted answer ("${cand}").`,
        keySnapshot,
      };
    }
    if (question?.type === "mcq") {
      const mS = normStudent.match(/^([a-z])(?:\)|\.|\s|$)/i);
      const mC = normCand.match(/^([a-z])(?:\)|\.|\s|$)/i);
      if (mS && mC && mS[1].toLowerCase() === mC[1].toLowerCase() && normStudent.length <= 3) {
        return {
          score: maxPoints,
          maxPoints,
          matched: true,
          matchType: "mcq_letter",
          feedback: `Correct choice (${cand}).`,
          keySnapshot,
        };
      }
    }
  }

  // Spelling tolerance check (skip for single-letter MCQ)
  if (opts.spellingTolerance > 0 && question?.type !== "mcq") {
    let bestDist = Infinity;
    let bestCand = "";
    for (const cand of candidates) {
      const normCand = normalizeAnswer(cand, opts);
      if (normCand.length < 3) continue;
      const dist = levenshtein(normStudent, normCand);
      if (dist < bestDist) {
        bestDist = dist;
        bestCand = cand;
      }
    }
    if (bestDist <= opts.spellingTolerance) {
      const awarded = opts.partialCredit ? roundScore(maxPoints * opts.partialCreditRatio) : maxPoints;
      return {
        score: awarded,
        maxPoints,
        matched: true,
        matchType: opts.partialCredit ? "spelling_partial" : "spelling_accepted",
        feedback: opts.partialCredit
          ? `Close match to "${bestCand}" (${bestDist} spelling difference${bestDist === 1 ? "" : "s"}). Partial credit applied.`
          : `Accepted with minor spelling difference from "${bestCand}".`,
        keySnapshot,
      };
    }
  }

  return {
    score: 0,
    maxPoints,
    matched: false,
    matchType: "incorrect",
    feedback: `Expected "${candidates[0]}". Student wrote "${rawStudent}".`,
    keySnapshot,
  };
}

// ── JSON Extraction Schemas ──────────────────────────────────────────────────
const IMPORT_PAPER_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    level: { type: "string" },
    instructions: { type: "string" },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          section: { type: "string" },
          type: {
            type: "string",
            enum: ["mcq", "true_false", "fill_blank", "short_answer", "open_ended", "writing"],
          },
          prompt: { type: "string" },
          maxPoints: { type: "number" },
          correctAnswer: { type: "string" },
          acceptedAnswers: { type: "array", items: { type: "string" } },
          rubric: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                maxPoints: { type: "number" },
                descriptor: { type: "string" },
              },
              required: ["name", "maxPoints", "descriptor"],
            },
          },
        },
        required: ["section", "type", "prompt", "maxPoints", "correctAnswer", "acceptedAnswers", "rubric"],
      },
    },
  },
  required: ["title", "level", "instructions", "questions"],
};

const EXTRACT_SCHEMA = {
  type: "object",
  properties: {
    detectedStudentName: {
      type: "string",
      description: "Student name read from the top of the exam paper, or empty string if unreadable/absent.",
    },
    answers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          questionId: { type: "string" },
          extractedText: { type: "string" },
          confidence: { type: "string", enum: ["high", "medium", "low"] },
          flagReason: { type: "string" },
          blank: { type: "boolean" },
        },
        required: ["questionId", "extractedText", "confidence", "flagReason", "blank"],
      },
    },
    overallNotes: { type: "string" },
  },
  required: ["detectedStudentName", "answers", "overallNotes"],
};

const OPEN_GRADE_SCHEMA = {
  type: "object",
  properties: {
    suggestedScore: { type: "number" },
    contentFeedback: { type: "string" },
    languageFeedback: { type: "string" },
    howToFixErrors: { type: "string" },
    feedback: { type: "string" },
    confidence: { type: "string", enum: ["high", "medium", "low"] },
  },
  required: ["suggestedScore", "contentFeedback", "languageFeedback", "howToFixErrors", "feedback", "confidence"],
};

const WRITING_GRADE_SCHEMA = {
  type: "object",
  properties: {
    criterionScores: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          score: { type: "number" },
          rationale: { type: "string" },
        },
        required: ["name", "score", "rationale"],
      },
    },
    summaryFeedback: { type: "string" },
    strengths: { type: "string" },
    improvements: { type: "string" },
    howToFixErrors: { type: "string" },
  },
  required: ["criterionScores", "summaryFeedback", "strengths", "improvements", "howToFixErrors"],
};

const PAPER_FEEDBACK_SCHEMA = {
  type: "object",
  properties: {
    constructiveFeedback: { type: "string" },
    strengths: { type: "string" },
    errorFixes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          questionLabel: { type: "string" },
          errorFound: { type: "string" },
          howToFix: { type: "string" },
        },
        required: ["questionLabel", "errorFound", "howToFix"],
      },
    },
    nextSteps: { type: "string" },
  },
  required: ["constructiveFeedback", "strengths", "errorFixes", "nextSteps"],
};

const ANSWER_KEY_IMPORT_SCHEMA = {
  type: "object",
  properties: {
    keys: {
      type: "array",
      items: {
        type: "object",
        properties: {
          questionId: { type: "string" },
          correctAnswer: { type: "string" },
          acceptedAnswers: { type: "array", items: { type: "string" } },
          gradingNotes: { type: "string" },
        },
        required: ["questionId", "correctAnswer", "acceptedAnswers", "gradingNotes"],
      },
    },
  },
  required: ["keys"],
};

function parseInteractionJson(interaction) {
  const raw = String(interaction?.output_text || "").trim();
  if (!raw) throw new Error("AI returned an empty response.");
  return JSON.parse(raw);
}

function handleAiError(res, err, fallbackMsg) {
  const status = Number(err?.status || err?.code || 0);
  const msg = String(err?.message || "");
  if (status === 403 || status === 401 || /API_KEY_INVALID/i.test(msg)) {
    return res.status(502).json({ ok: false, error: "Gemini API key was rejected. Check Settings > Secrets." });
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
    return res.status(429).json({ ok: false, error: "AI rate limit or quota reached. Please wait briefly and try again." });
  }
  return res.status(500).json({ ok: false, error: fallbackMsg || "AI request failed." });
}

export function createExamLabRouter({ getAi, requireAdmin, getSupabaseAdmin }) {
  const router = express.Router();
  const limitAi = makeRateLimiter(30);
  const limitExport = makeRateLimiter(20);
  const authGuard = typeof requireAdmin === "function" ? requireAdmin : (_req, _res, next) => next();

  // Status endpoint (never exposes secrets)
  router.get("/api/examlab/status", (_req, res) => {
    const ai = getAi?.();
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      dbConfigured: Boolean(getSupabaseAdmin?.()),
      model: EXAMLAB_MODEL,
      storageMode: "supabase",
      maxPages: MAX_PAGES,
    });
  });

  // ── Phase 1B: Import Master Exam Paper (PDF/Photo -> Questions + Keys) ──────
  router.post("/api/examlab/import-paper", authGuard, express.json({ limit: "16mb" }), async (req, res) => {
    if (!limitAi(getClientIp(req))) {
      return res.status(429).json({ ok: false, error: "Too many import requests. Please wait a minute." });
    }
    const ai = getAi?.();
    if (!ai) {
      return res.status(503).json({
        ok: false,
        error: "AI paper import is disconnected because GEMINI_API_KEY is not configured on the server.",
      });
    }

    const pages = Array.isArray(req.body?.pages) ? req.body.pages.slice(0, MAX_PAGES) : [];
    if (!pages.length) {
      return res.status(400).json({ ok: false, error: "Upload at least one image or PDF page of your exam paper." });
    }

    const contentBlocks = [];
    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      const rawMime = String(p?.mimeType || "").toLowerCase().trim();
      const mime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
      if (!ALLOWED_PAGE_MIMES.has(mime)) {
        return res.status(400).json({ ok: false, error: `Unsupported file type on page ${i + 1}: ${rawMime || "unknown"}.` });
      }
      const b64 = String(p?.data || "").replace(/^data:[^;]+;base64,/, "").trim();
      if (!b64) {
        return res.status(400).json({ ok: false, error: `Page ${i + 1} is empty.` });
      }
      const approxBytes = Math.floor((b64.length * 3) / 4);
      if (approxBytes > MAX_PAGE_BYTES) {
        return res.status(413).json({ ok: false, error: `Page ${i + 1} exceeds the 5 MB limit.` });
      }
      contentBlocks.push({
        type: mime === "application/pdf" ? "document" : "image",
        mime_type: mime,
        data: b64,
      });
    }

    contentBlocks.push({
      type: "text",
      text:
        "Examine every attached exam paper page (Pages 1 to " + pages.length + ").\n" +
        "Extract the exam title (if shown), level (if shown), general instructions (if shown), and EVERY question in order.\n" +
        "Rules:\n" +
        "- Keep MCQ options inside the prompt text so the teacher can read them clearly.\n" +
        "- Choose the best type: mcq, true_false, fill_blank, short_answer, open_ended, or writing.\n" +
        "- Use the point value written on the exam paper when present; otherwise pick a sensible default (1 for objective, 3-5 for open_ended, 10-20 for writing).\n" +
        "- If an answer key / circled / marked answer is visible on the paper, put it in correctAnswer; otherwise leave correctAnswer empty for the teacher to fill or verify.\n" +
        "- For writing prompts without a printed rubric, propose 2-4 concise default rubric criteria whose maxPoints sum to the question's maxPoints.\n" +
        "- For non-writing questions, return rubric as an empty array [].\n" +
        "- Never invent questions that are not on the paper.",
    });

    try {
      const interaction = await ai.interactions.create({
        model: EXAMLAB_MODEL,
        store: false,
        system_instruction:
          "You are an expert English assessment assistant helping a teacher digitize their exam paper into structured questions, answer keys, and writing rubrics. Be faithful to the printed paper and never fabricate missing questions.",
        generation_config: { thinking_level: "low" },
        input: contentBlocks,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: IMPORT_PAPER_SCHEMA,
        },
      });

      const parsed = parseInteractionJson(interaction);
      const validTypes = new Set(["mcq", "true_false", "fill_blank", "short_answer", "open_ended", "writing"]);
      const questions = (Array.isArray(parsed.questions) ? parsed.questions : [])
        .slice(0, 60)
        .map((q) => {
          const type = validTypes.has(q?.type) ? q.type : "short_answer";
          const rawRubric = Array.isArray(q?.rubric)
            ? q.rubric.slice(0, 10).map((r) => ({
                name: String(r?.name || "").trim().slice(0, 80),
                maxPoints: roundScore(clamp(r?.maxPoints ?? 6, 0.5, 100)),
                descriptor: String(r?.descriptor || "").trim().slice(0, 400),
              })).filter((r) => r.name)
            : [];
          const rubric = type === "writing"
            ? (rawRubric.length ? rawRubric : WRITING_RUBRIC_6.map((c) => ({ ...c })))
            : [];
          const rawMax = clamp(q?.maxPoints ?? (type === "writing" ? 36 : 1), 0.25, 500);
          const maxPoints = type === "writing" && rubric.length
            ? roundScore(rubric.reduce((s, r) => s + r.maxPoints, 0))
            : roundScore(rawMax);
          return {
            section: String(q?.section || "General").trim().slice(0, 80) || "General",
            type,
            prompt: String(q?.prompt || "").trim().slice(0, 1500),
            maxPoints,
            correctAnswer: String(q?.correctAnswer || "").trim().slice(0, 1000),
            acceptedAnswers: Array.isArray(q?.acceptedAnswers)
              ? q.acceptedAnswers.map((a) => String(a || "").trim().slice(0, 200)).filter(Boolean).slice(0, 8)
              : [],
            rubric: type === "writing" ? rubric : [],
          };
        })
        .filter((q) => q.prompt);

      return res.json({
        ok: true,
        title: String(parsed.title || "").trim().slice(0, 160),
        level: String(parsed.level || "").trim().slice(0, 60),
        instructions: String(parsed.instructions || "").trim().slice(0, 1500),
        questions,
      });
    } catch (err) {
      return handleAiError(res, err, "Could not read questions from the uploaded exam paper.");
    }
  });

  // ── Phase 2: Multi-page OCR & Handwriting Extraction ────────────────────────
  router.post("/api/examlab/extract", authGuard, express.json({ limit: "16mb" }), async (req, res) => {
    if (!limitAi(getClientIp(req))) {
      return res.status(429).json({ ok: false, error: "Too many extraction requests. Please wait a minute." });
    }
    const ai = getAi?.();
    if (!ai) {
      return res.status(503).json({
        ok: false,
        error: "AI extraction is disconnected because GEMINI_API_KEY is not configured on the server.",
      });
    }

    const pages = Array.isArray(req.body?.pages) ? req.body.pages.slice(0, MAX_PAGES) : [];
    const questions = Array.isArray(req.body?.questions) ? req.body.questions.slice(0, 80) : [];

    if (!pages.length) {
      return res.status(400).json({ ok: false, error: "Upload at least one image or PDF page." });
    }
    if (!questions.length) {
      return res.status(400).json({ ok: false, error: "Add at least one question to the exam before extracting." });
    }

    const contentBlocks = [];
    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      const rawMime = String(p?.mimeType || "").toLowerCase().trim();
      const mime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
      if (!ALLOWED_PAGE_MIMES.has(mime)) {
        return res.status(400).json({ ok: false, error: `Unsupported file type on page ${i + 1}: ${rawMime || "unknown"}.` });
      }
      const b64 = String(p?.data || "").replace(/^data:[^;]+;base64,/, "").trim();
      if (!b64) {
        return res.status(400).json({ ok: false, error: `Page ${i + 1} is empty.` });
      }
      const approxBytes = Math.floor((b64.length * 3) / 4);
      if (approxBytes > MAX_PAGE_BYTES) {
        return res.status(413).json({ ok: false, error: `Page ${i + 1} exceeds the 5 MB limit.` });
      }
      contentBlocks.push({
        type: mime === "application/pdf" ? "document" : "image",
        mime_type: mime,
        data: b64,
      });
    }

    const qListText = questions
      .map((q, idx) => `${idx + 1}. [id="${String(q.id)}"] (${String(q.section || "General")} · ${String(q.type || "short_answer")}): ${String(q.prompt || "").slice(0, 400)}`)
      .join("\n");

    contentBlocks.push({
      type: "text",
      text:
        "Examine every attached exam page carefully (Pages 1 to " + pages.length + ").\n" +
        "1. Read the student's name if written/typed at the top.\n" +
        "2. Transcribe the student's exact answer verbatim for EVERY question below — do NOT correct spelling or grammar errors.\n" +
        "3. Mark confidence='low' and explain briefly in flagReason whenever handwriting is unclear, crossed out, smudged, ambiguous, or missing.\n" +
        "4. Return exactly one entry per questionId.\n\nQUESTIONS:\n" +
        qListText,
    });

    try {
      const interaction = await ai.interactions.create({
        model: EXAMLAB_MODEL,
        store: false,
        system_instruction:
          "You are a precise exam transcription assistant for an English teacher. Never invent text, never silently fix student mistakes, and flag uncertain handwriting honestly.",
        generation_config: { thinking_level: "low" },
        input: contentBlocks,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: EXTRACT_SCHEMA,
        },
      });

      const parsed = parseInteractionJson(interaction);
      const validIds = new Set(questions.map((q) => String(q.id)));
      const mapped = new Map();
      for (const item of Array.isArray(parsed.answers) ? parsed.answers : []) {
        const qid = String(item?.questionId || "");
        if (!validIds.has(qid)) continue;
        const conf = ["high", "medium", "low"].includes(item?.confidence) ? item.confidence : "low";
        mapped.set(qid, {
          questionId: qid,
          extractedText: String(item?.extractedText || "").slice(0, 6000),
          confidence: conf,
          flagReason: String(item?.flagReason || "").slice(0, 400),
          blank: Boolean(item?.blank) || !String(item?.extractedText || "").trim(),
        });
      }

      const normalizedAnswers = questions.map((q) => {
        const qid = String(q.id);
        return (
          mapped.get(qid) || {
            questionId: qid,
            extractedText: "",
            confidence: "low",
            flagReason: "Not found on uploaded pages — please check manually.",
            blank: true,
          }
        );
      });

      return res.json({
        ok: true,
        detectedStudentName: String(parsed.detectedStudentName || "").slice(0, 120),
        answers: normalizedAnswers,
        overallNotes: String(parsed.overallNotes || "").slice(0, 1000),
      });
    } catch (err) {
      return handleAiError(res, err, "Could not extract answers from the uploaded pages.");
    }
  });

  // ── Phase 3A: Deterministic Objective Grading (No AI) ───────────────────────
  router.post("/api/examlab/grade-objective", authGuard, (req, res) => {
    const question = req.body?.question;
    const studentText = req.body?.studentText;
    if (!question || typeof question !== "object") {
      return res.status(400).json({ ok: false, error: "Missing question object." });
    }
    const result = gradeObjectiveDeterministic(question, studentText);
    return res.json({ ok: true, ...result, isSuggestion: true, gradingSource: "deterministic" });
  });

  // ── Phase 3B: AI Open-Ended Grading ─────────────────────────────────────────
  router.post("/api/examlab/grade-open", authGuard, async (req, res) => {
    if (!limitAi(getClientIp(req))) {
      return res.status(429).json({ ok: false, error: "Too many grading requests. Please wait a minute." });
    }
    const ai = getAi?.();
    if (!ai) {
      return res.status(503).json({
        ok: false,
        error: "AI grading is disconnected because GEMINI_API_KEY is not configured on the server.",
      });
    }

    const question = req.body?.question;
    const studentText = String(req.body?.studentText || "").trim().slice(0, 4000);
    const maxPoints = clamp(question?.maxPoints ?? 5, 0.5, 500);
    const promptText = String(question?.prompt || "").trim().slice(0, 1500);
    const modelAnswer = String(question?.answerKey?.correctAnswer || "").trim().slice(0, 1500);
    const guidelines = String(question?.answerKey?.gradingNotes || "").trim().slice(0, 1200);

    if (!promptText) {
      return res.status(400).json({ ok: false, error: "Missing question prompt." });
    }
    if (!studentText) {
      return res.json({
        ok: true,
        suggestedScore: 0,
        maxPoints,
        contentFeedback: "Blank response.",
        languageFeedback: "",
        feedback: "No answer provided.",
        confidence: "high",
        isSuggestion: true,
        gradingSource: "ai_open",
        keySnapshot: { prompt: promptText, modelAnswer, guidelines, maxPoints },
      });
    }

    try {
      const interaction = await ai.interactions.create({
        model: EXAMLAB_MODEL,
        store: false,
        system_instruction:
          "You are a warm, experienced English teacher assistant proposing a FAIR suggested score and constructive feedback for an open-ended exam answer.\n" +
          "Rules:\n" +
          "- Never award below 0 or above maxPoints.\n" +
          "- Accept valid paraphrases and alternative correct expressions.\n" +
          "- Clearly distinguish content accuracy vs. language/grammar errors.\n" +
          "- In howToFixErrors, give concise, actionable corrections showing the mistake and the better version.\n" +
          "- Never invent mistakes or reward copied prompt text or irrelevant filler.\n" +
          "- Remember your output is a SUGGESTION for the teacher to review.",
        generation_config: { thinking_level: "low" },
        input:
          `Question (Max ${maxPoints} points): ${promptText}\n` +
          (modelAnswer ? `Expected/Model answer: ${modelAnswer}\n` : "") +
          (guidelines ? `Teacher guidance: ${guidelines}\n` : "") +
          `Student answer: """${studentText}"""`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: OPEN_GRADE_SCHEMA,
        },
      });

      const parsed = parseInteractionJson(interaction);
      const score = roundScore(clamp(parsed.suggestedScore, 0, maxPoints));
      const confidence = ["high", "medium", "low"].includes(parsed.confidence) ? parsed.confidence : "medium";
      const howToFixErrors = String(parsed.howToFixErrors || "").slice(0, 900);

      return res.json({
        ok: true,
        suggestedScore: score,
        maxPoints,
        band: getScoreBand(score, maxPoints),
        contentFeedback: String(parsed.contentFeedback || "").slice(0, 800),
        languageFeedback: String(parsed.languageFeedback || "").slice(0, 800),
        howToFixErrors,
        feedback: String(parsed.feedback || "").slice(0, 1500),
        confidence,
        isSuggestion: true,
        gradingSource: "ai_open",
        keySnapshot: { prompt: promptText, modelAnswer, guidelines, maxPoints },
      });
    } catch (err) {
      return handleAiError(res, err, "Could not evaluate the open-ended answer.");
    }
  });

  // ── Phase 3C: AI Rubric Writing Evaluation ──────────────────────────────────
  router.post("/api/examlab/grade-writing", authGuard, async (req, res) => {
    if (!limitAi(getClientIp(req))) {
      return res.status(429).json({ ok: false, error: "Too many grading requests. Please wait a minute." });
    }
    const ai = getAi?.();
    if (!ai) {
      return res.status(503).json({
        ok: false,
        error: "AI writing evaluation is disconnected because GEMINI_API_KEY is not configured on the server.",
      });
    }

    const question = req.body?.question;
    const studentText = String(req.body?.studentText || "").trim().slice(0, 6000);
    const promptText = String(question?.prompt || "").trim().slice(0, 1500);
    const rawRubric = Array.isArray(question?.rubric) ? question.rubric.slice(0, 20) : [];

    const rubric = rawRubric
      .map((c) => ({
        name: String(c?.name || "").trim().slice(0, 80),
        maxPoints: clamp(c?.maxPoints ?? 5, 0.5, 100),
        descriptor: String(c?.descriptor || "").trim().slice(0, 500),
      }))
      .filter((c) => c.name);

    if (!rubric.length) {
      return res.status(400).json({ ok: false, error: "Add at least one rubric criterion before running writing evaluation." });
    }

    const maxTotal = roundScore(rubric.reduce((sum, c) => sum + c.maxPoints, 0));

    if (!studentText) {
      return res.json({
        ok: true,
        suggestedScore: 0,
        maxPoints: maxTotal,
        criterionScores: rubric.map((c) => ({ name: c.name, score: 0, maxPoints: c.maxPoints, rationale: "Blank response." })),
        summaryFeedback: "No writing submitted.",
        strengths: "",
        improvements: "",
        feedback: "No writing submitted.",
        isSuggestion: true,
        gradingSource: "ai_writing",
        keySnapshot: { prompt: promptText, rubric },
      });
    }

    const rubricText = rubric
      .map((c, i) => `${i + 1}. "${c.name}" (max ${c.maxPoints} pts)${c.descriptor ? `: ${c.descriptor}` : ""}`)
      .join("\n");

    try {
      const interaction = await ai.interactions.create({
        model: EXAMLAB_MODEL,
        store: false,
        system_instruction:
          "You are a warm, supportive English assessment assistant.\n" +
          "Evaluate the student's work STRICTLY using ONLY the teacher's rubric criteria provided.\n" +
          "For 6-point criteria use this exact scale: Excellent = 6, Good = 5, Fair = 4, Needs Improvement = 1-3 (0 only if blank/completely irrelevant).\n" +
          "Rules:\n" +
          "- Return one score entry for EVERY criterion using its exact name.\n" +
          "- Never award below 0 or above a criterion's maxPoints.\n" +
          "- Accept valid alternative phrasing.\n" +
          "- Distinguish content/task issues from language/grammar issues.\n" +
          "- Provide encouraging constructive feedback in summaryFeedback.\n" +
          "- In howToFixErrors, list specific mistakes from the student's writing and show exactly how to fix them.\n" +
          "- Never reward copied prompt sentences or off-topic filler.\n" +
          "- Your scores are suggestions for teacher review.",
        generation_config: { thinking_level: "medium" },
        input:
          `Writing Prompt: ${promptText}\n\nRUBRIC CRITERIA:\n${rubricText}\n\n` +
          `Student Writing:\n"""${studentText}"""`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: WRITING_GRADE_SCHEMA,
        },
      });

      const parsed = parseInteractionJson(interaction);
      const aiMap = new Map();
      for (const item of Array.isArray(parsed.criterionScores) ? parsed.criterionScores : []) {
        aiMap.set(String(item?.name || "").trim().toLowerCase(), item);
      }

      // Clamp every criterion score, assign band label, and sum deterministically in code
      const criterionScores = rubric.map((c) => {
        const match = aiMap.get(c.name.toLowerCase());
        const score = match ? roundScore(clamp(match.score, 0, c.maxPoints)) : 0;
        return {
          name: c.name,
          score,
          maxPoints: c.maxPoints,
          band: getScoreBand(score, c.maxPoints),
          rationale: String(match?.rationale || "Needs manual review.").slice(0, 600),
        };
      });

      const totalScore = roundScore(criterionScores.reduce((sum, c) => sum + c.score, 0));
      const summary = String(parsed.summaryFeedback || "").slice(0, 1200);
      const strengths = String(parsed.strengths || "").slice(0, 600);
      const improvements = String(parsed.improvements || "").slice(0, 600);
      const howToFixErrors = String(parsed.howToFixErrors || "").slice(0, 900);
      const combinedFeedback = [
        summary,
        strengths ? `Strengths: ${strengths}` : "",
        howToFixErrors ? `How to fix errors: ${howToFixErrors}` : "",
        improvements ? `Next step: ${improvements}` : "",
      ].filter(Boolean).join("\n");

      return res.json({
        ok: true,
        suggestedScore: totalScore,
        maxPoints: maxTotal,
        criterionScores,
        summaryFeedback: summary,
        strengths,
        improvements,
        howToFixErrors,
        feedback: combinedFeedback.slice(0, 2000),
        isSuggestion: true,
        gradingSource: "ai_writing",
        keySnapshot: { prompt: promptText, rubric },
      });
    } catch (err) {
      return handleAiError(res, err, "Could not evaluate writing against the rubric.");
    }
  });

  // ── Whole-Paper AI Constructive Feedback & Error-Fix Suggestions ────────────
  router.post("/api/examlab/paper-feedback", authGuard, async (req, res) => {
    if (!limitAi(getClientIp(req))) {
      return res.status(429).json({ ok: false, error: "Too many feedback requests. Please wait a minute." });
    }
    const ai = getAi?.();
    if (!ai) {
      return res.status(503).json({
        ok: false,
        error: "AI feedback is disconnected because GEMINI_API_KEY is not configured on the server.",
      });
    }

    const examTitle = String(req.body?.examTitle || "Exam").slice(0, 160);
    const studentName = String(req.body?.studentName || "the student").slice(0, 120);
    const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 60) : [];
    if (!items.length) {
      return res.status(400).json({ ok: false, error: "Grade or enter at least one answer before generating feedback." });
    }

    const summaryText = items
      .map((it, i) => {
        const label = `Q${i + 1} (${String(it.section || "General")} · ${String(it.type || "")})`;
        const score = `${Number(it.finalScore ?? 0)}/${Number(it.maxPoints ?? 0)}`;
        return (
          `${label} [${score}]\n` +
          `Prompt: ${String(it.prompt || "").slice(0, 280)}\n` +
          (it.correctAnswer ? `Answer key: ${String(it.correctAnswer).slice(0, 200)}\n` : "") +
          `Student answer: ${String(it.studentAnswer || "(blank)").slice(0, 400)}\n` +
          (it.note ? `Notes: ${String(it.note).slice(0, 280)}\n` : "")
        );
      })
      .join("\n");

    try {
      const interaction = await ai.interactions.create({
        model: EXAMLAB_MODEL,
        store: false,
        system_instruction:
          "You are a warm, encouraging English teacher assistant analyzing a complete graded exam paper.\n" +
          "1. Start with clear, supportive constructiveFeedback summarizing performance.\n" +
          "2. Highlight genuine strengths.\n" +
          "3. In errorFixes, list the most important mistakes actually made on the paper (questionLabel, errorFound, howToFix with a corrected example and short plain-English tip).\n" +
          "4. End with practical nextSteps for the student to improve before the next test.\n" +
          "Keep language friendly, respectful, and easy for learners to act on. Never invent mistakes that aren't in the paper.",
        generation_config: { thinking_level: "low" },
        input: `Exam: ${examTitle}\nStudent: ${studentName}\n\n${summaryText}`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: PAPER_FEEDBACK_SCHEMA,
        },
      });

      const parsed = parseInteractionJson(interaction);
      const errorFixes = (Array.isArray(parsed.errorFixes) ? parsed.errorFixes : [])
        .slice(0, 12)
        .map((e) => ({
          questionLabel: String(e?.questionLabel || "").slice(0, 40),
          errorFound: String(e?.errorFound || "").slice(0, 300),
          howToFix: String(e?.howToFix || "").slice(0, 400),
        }))
        .filter((e) => e.errorFound || e.howToFix);

      return res.json({
        ok: true,
        constructiveFeedback: String(parsed.constructiveFeedback || "").slice(0, 1200),
        strengths: String(parsed.strengths || "").slice(0, 700),
        errorFixes,
        nextSteps: String(parsed.nextSteps || "").slice(0, 700),
      });
    } catch (err) {
      return handleAiError(res, err, "Could not generate constructive feedback for this paper.");
    }
  });

  // ── Import Answer Key Sheet (PDF/Photo -> Map onto Existing Questions) ──────
  router.post("/api/examlab/import-answer-key", authGuard, express.json({ limit: "16mb" }), async (req, res) => {
    if (!limitAi(getClientIp(req))) {
      return res.status(429).json({ ok: false, error: "Too many import requests. Please wait a minute." });
    }
    const ai = getAi?.();
    if (!ai) {
      return res.status(503).json({
        ok: false,
        error: "AI answer key import is disconnected because GEMINI_API_KEY is not configured on the server.",
      });
    }

    const pages = Array.isArray(req.body?.pages) ? req.body.pages.slice(0, MAX_PAGES) : [];
    const questions = Array.isArray(req.body?.questions) ? req.body.questions.slice(0, 80) : [];
    if (!pages.length) {
      return res.status(400).json({ ok: false, error: "Upload at least one image or PDF page of your answer key." });
    }
    if (!questions.length) {
      return res.status(400).json({ ok: false, error: "Add questions to this exam before importing an answer key." });
    }

    const contentBlocks = [];
    for (let i = 0; i < pages.length; i++) {
      const p = pages[i];
      const rawMime = String(p?.mimeType || "").toLowerCase().trim();
      const mime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
      if (!ALLOWED_PAGE_MIMES.has(mime)) {
        return res.status(400).json({ ok: false, error: `Unsupported file type on page ${i + 1}.` });
      }
      const b64 = String(p?.data || "").replace(/^data:[^;]+;base64,/, "").trim();
      if (!b64) return res.status(400).json({ ok: false, error: `Page ${i + 1} is empty.` });
      if (Math.floor((b64.length * 3) / 4) > MAX_PAGE_BYTES) {
        return res.status(413).json({ ok: false, error: `Page ${i + 1} exceeds the 5 MB limit.` });
      }
      contentBlocks.push({ type: mime === "application/pdf" ? "document" : "image", mime_type: mime, data: b64 });
    }

    const qList = questions
      .map((q, i) => `${i + 1}. [id="${String(q.id)}"] (${String(q.type)}): ${String(q.prompt || "").slice(0, 300)}`)
      .join("\n");

    contentBlocks.push({
      type: "text",
      text:
        "Match every answer from the uploaded answer key sheet to the exam questions below.\n" +
        "Return one entry per questionId where an answer key is visible. Include acceptable alternatives if listed.\n\nQUESTIONS:\n" +
        qList,
    });

    try {
      const interaction = await ai.interactions.create({
        model: EXAMLAB_MODEL,
        store: false,
        system_instruction: "You extract official teacher answer keys and match them precisely to existing exam question IDs. Never invent answers not shown on the key sheet.",
        generation_config: { thinking_level: "low" },
        input: contentBlocks,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: ANSWER_KEY_IMPORT_SCHEMA,
        },
      });
      const parsed = parseInteractionJson(interaction);
      const validIds = new Set(questions.map((q) => String(q.id)));
      const keys = (Array.isArray(parsed.keys) ? parsed.keys : [])
        .filter((k) => validIds.has(String(k?.questionId || "")))
        .map((k) => ({
          questionId: String(k.questionId),
          correctAnswer: String(k.correctAnswer || "").trim().slice(0, 1000),
          acceptedAnswers: Array.isArray(k.acceptedAnswers)
            ? k.acceptedAnswers.map((a) => String(a || "").trim().slice(0, 200)).filter(Boolean).slice(0, 10)
            : [],
          gradingNotes: String(k.gradingNotes || "").trim().slice(0, 800),
        }));
      return res.json({ ok: true, keys });
    } catch (err) {
      return handleAiError(res, err, "Could not read the answer key sheet.");
    }
  });

  // ── Phase 4: Real Excel (.xlsx) Report Export ───────────────────────────────
  router.post("/api/examlab/export-xlsx", authGuard, express.json({ limit: "4mb" }), async (req, res) => {
    if (!limitExport(getClientIp(req))) {
      return res.status(429).json({ ok: false, error: "Too many export requests." });
    }
    const exam = req.body?.exam || {};
    const questions = Array.isArray(req.body?.questions) ? req.body.questions : [];
    const submissions = Array.isArray(req.body?.submissions) ? req.body.submissions : [];

    try {
      const wb = new ExcelJS.Workbook();
      wb.creator = "MrSheyhaki ExamLab";
      wb.created = new Date();

      const summary = wb.addWorksheet("Summary");
      summary.columns = [
        { header: "Student", key: "student", width: 28 },
        { header: "Status", key: "status", width: 16 },
        { header: "Suggested Score", key: "suggested", width: 16 },
        { header: "Final Score", key: "final", width: 14 },
        { header: "Max Points", key: "max", width: 14 },
        { header: "Percentage", key: "pct", width: 14 },
        { header: "Low-Confidence Flags", key: "flags", width: 20 },
        { header: "Teacher Note", key: "note", width: 38 },
      ];
      summary.getRow(1).font = { bold: true };

      for (const s of submissions) {
        const max = Number(s.maxPoints || exam.totalPoints || 0);
        const fin = Number(s.totalFinal || 0);
        const pct = max > 0 ? roundScore((fin / max) * 100) + "%" : "—";
        summary.addRow({
          student: safeCell(s.studentName || s.detectedStudentName || "Unassigned"),
          status: safeCell(s.status || "unassigned"),
          suggested: Number(s.totalSuggested || 0),
          final: fin,
          max,
          pct,
          flags: Number(s.lowConfidenceCount || 0),
          note: safeCell(s.teacherNote || ""),
        });
      }

      const detail = wb.addWorksheet("Question Breakdown");
      detail.columns = [
        { header: "Student", key: "student", width: 24 },
        { header: "Section", key: "section", width: 16 },
        { header: "Question", key: "prompt", width: 34 },
        { header: "Extracted Answer", key: "answer", width: 32 },
        { header: "Confidence", key: "conf", width: 12 },
        { header: "Suggested", key: "suggested", width: 12 },
        { header: "Final", key: "final", width: 12 },
        { header: "Max", key: "max", width: 10 },
        { header: "Source", key: "source", width: 14 },
        { header: "Approved", key: "approved", width: 12 },
        { header: "Teacher Comment", key: "comment", width: 34 },
      ];
      detail.getRow(1).font = { bold: true };

      const qMap = new Map(questions.map((q) => [String(q.id), q]));
      for (const s of submissions) {
        const sName = safeCell(s.studentName || s.detectedStudentName || "Unassigned");
        const results = Array.isArray(s.results) ? s.results : [];
        for (const r of results) {
          const q = qMap.get(String(r.questionId)) || {};
          detail.addRow({
            student: sName,
            section: safeCell(q.section || ""),
            prompt: safeCell(q.prompt || ""),
            answer: safeCell(r.extractedText || ""),
            conf: safeCell(r.confidence || ""),
            suggested: Number(r.suggestedScore || 0),
            final: Number(r.finalScore || 0),
            max: Number(r.maxPoints || q.maxPoints || 0),
            source: safeCell(r.gradingSource || ""),
            approved: r.approved ? "Yes" : "No",
            comment: safeCell(r.teacherComment || ""),
          });
        }
      }

      const buf = await wb.xlsx.writeBuffer();
      const safeName = String(exam.title || "examlab-report").replace(/[^a-z0-9\-_]+/gi, "-").replace(/^-|-$/g, "") || "examlab-report";
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${safeName}.xlsx"`);
      return res.send(Buffer.from(buf));
    } catch (err) {
      return res.status(500).json({ ok: false, error: "Could not build Excel report." });
    }
  });

  return router;
}

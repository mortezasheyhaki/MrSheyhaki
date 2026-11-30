import express from "express";
import { GoogleGenAI, Type } from "@google/genai";

function getGeminiClient() {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const WRITING_1_PROMPTS = [
  {
    id: "w1-1",
    q: "Are you a student?",
    model: "Yes, I am. / No, I'm not.",
    subject: "I",
    topic: "student",
  },
  {
    id: "w1-2",
    q: "Is it your birthday tomorrow?",
    model: "Yes, it is. / No, it isn't.",
    subject: "it",
    topic: "birthday",
  },
  {
    id: "w1-3",
    q: "Are you from Mexico?",
    model: "Yes, I am. / No, I'm not.",
    subject: "I",
    topic: "origin",
  },
  {
    id: "w1-4",
    q: "Are you Miguel?",
    model: "Yes, I am. / No, I'm not.",
    subject: "I",
    topic: "name",
  },
  {
    id: "w1-5",
    q: "Are you in a classroom?",
    model: "Yes, I am. / No, I'm not.",
    subject: "I",
    topic: "location",
  },
];

const WRITING_2_PROMPTS = [
  {
    id: "w2-1",
    q: "What's her first name?",
    model: "Her first name is Junko.",
    fact: "Junko",
  },
  {
    id: "w2-2",
    q: "What's her last name?",
    model: "Her last name is Tanaka.",
    fact: "Tanaka",
  },
  {
    id: "w2-3",
    q: "Where is she from?",
    model: "She's from Japan.",
    fact: "Japan",
  },
  {
    id: "w2-4",
    q: "Is she from China?",
    model: "No, she isn't. / No, she's not.",
    fact: "No (from Japan)",
  },
  {
    id: "w2-5",
    q: "Is she from Japan?",
    model: "Yes, she is.",
    fact: "Yes (from Japan)",
  },
];

function cleanAnswer(raw) {
  return String(raw || "")
    .replace(/[\u2018\u2019\u02BC`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}

function normLower(s) {
  return cleanAnswer(s)
    .toLowerCase()
    .replace(/[.!?]+$/g, "")
    .replace(/\s*,\s*/g, ", ")
    .trim();
}

function capTip(text) {
  const t = cleanAnswer(text);
  if (!t) return "";
  const first = t.charAt(0);
  const needsCap = first >= "a" && first <= "z";
  const needsPeriod = !/[.!?]$/.test(t);
  if (needsCap && needsPeriod) return "Tip: Start with a capital letter and end with a period.";
  if (needsCap) return "Tip: Remember to start with a capital letter.";
  if (needsPeriod) return "Tip: Remember to end your sentence with a period.";
  return "";
}

function hasBeVerb(low) {
  return /\b(i'm|im|i am|you're|youre|you are|it's|its|it is|isn't|isnt|is not|she's|shes|she is|her first name's|her last name's|name is|name's|my name is|my name's|tomorrow is|tomorrow's|am not|are not|aren't|arent)\b/.test(
    low
  );
}

function gradeWriting1Rule(index, rawText) {
  const prompt = WRITING_1_PROMPTS[index];
  const text = cleanAnswer(rawText);
  const low = normLower(text);

  if (!text) {
    return {
      score: 0,
      ok: false,
      feedback: `No answer written. Write a complete sentence such as "${prompt.model}".`,
      modelAnswer: prompt.model,
    };
  }

  // Reject single-word yes/no
  if (/^(yes|no|yeah|yep|nope|nah)$/.test(low)) {
    return {
      score: 0,
      ok: false,
      feedback: `Write a complete sentence, not just "${text}". Example: "${prompt.model}"`,
      modelAnswer: prompt.model,
    };
  }

  // Q2 expects "it" (or birthday/tomorrow)
  if (index === 1) {
    if (/^(yes|no),?\s*i('m| am)\b/.test(low)) {
      return {
        score: 0,
        ok: false,
        feedback: `Check the subject! The question asks "Is it your birthday tomorrow?" — use "it": "Yes, it is." or "No, it isn't."`,
        modelAnswer: prompt.model,
      };
    }
    const shortOk = /^(yes,\s*it is|no,\s*(it isn't|it isnt|it's not|its not|it is not))$/.test(low);
    const fullOk =
      hasBeVerb(low) &&
      (/\bit\b/.test(low) || /\bbirthday\b/.test(low) || /\btomorrow\b/.test(low));
    if (shortOk || fullOk) {
      const tip = capTip(text);
      return {
        score: 1,
        ok: true,
        feedback: tip ? `Correct complete sentence! ${tip}` : "Correct complete sentence!",
        modelAnswer: prompt.model,
      };
    }
    return {
      score: 0,
      ok: false,
      feedback: `Use a complete sentence answering with "it". Example: "${prompt.model}"`,
      modelAnswer: prompt.model,
    };
  }

  // Q1, Q3, Q4, Q5 expect "I" / "my"
  if (/^(yes|no),?\s*it('s| is| isn't| isnt)\b/.test(low)) {
    return {
      score: 0,
      ok: false,
      feedback: `Check the subject! The question asks "Are you...?" — answer with "I": "${prompt.model}"`,
      modelAnswer: prompt.model,
    };
  }

  const shortIOk = /^(yes,\s*i am|no,\s*(i'm not|im not|i am not))$/.test(low);
  if (shortIOk) {
    const tip = capTip(text);
    return {
      score: 1,
      ok: true,
      feedback: tip ? `Correct complete sentence! ${tip}` : "Correct complete sentence!",
      modelAnswer: prompt.model,
    };
  }

  // Variable complete personal sentences for Q1, Q3, Q4, Q5
  const validFull =
    (index === 0 && hasBeVerb(low) && /\b(i|i'm|im)\b/.test(low) && /\b(student|teacher|worker|engineer|doctor|pupil|not)\b/.test(low)) ||
    (index === 2 && hasBeVerb(low) && /\b(i|i'm|im)\b/.test(low) && /\bfrom\b/.test(low)) ||
    (index === 3 && hasBeVerb(low) && (/\b(i|i'm|im|my name)\b/.test(low))) ||
    (index === 4 && hasBeVerb(low) && /\b(i|i'm|im)\b/.test(low) && /\b(classroom|class|room|home|work|school|library|house|office|car|not)\b/.test(low));

  if (validFull) {
    const tip = capTip(text);
    return {
      score: 1,
      ok: true,
      feedback: tip ? `Good complete sentence! ${tip}` : "Good complete sentence!",
      modelAnswer: prompt.model,
    };
  }

  return {
    score: 0,
    ok: false,
    feedback: `Answer with a complete sentence using "I am / I'm not". Example: "${prompt.model}"`,
    modelAnswer: prompt.model,
  };
}

function gradeWriting2Rule(index, rawText) {
  const prompt = WRITING_2_PROMPTS[index];
  const text = cleanAnswer(rawText);
  const low = normLower(text);

  if (!text) {
    return {
      score: 0,
      ok: false,
      feedback: `No answer written. Model answer: "${prompt.model}"`,
      modelAnswer: prompt.model,
    };
  }

  if (/\b(he|he's|hes|his)\b/.test(low)) {
    return {
      score: 0,
      ok: false,
      feedback: `Junko is a woman — use "she / her", not "he / his". Model answer: "${prompt.model}"`,
      modelAnswer: prompt.model,
    };
  }

  const tip = capTip(text);

  if (index === 0) {
    if (!/\bjunko\b/.test(low)) {
      return { score: 0, ok: false, feedback: `Check the ID card: her first name is Junko. Model: "${prompt.model}"`, modelAnswer: prompt.model };
    }
    const ok = hasBeVerb(low) && /\b(her|first name|she|it)\b/.test(low);
    return ok
      ? { score: 1, ok: true, feedback: tip ? `Correct! ${tip}` : "Correct complete sentence!", modelAnswer: prompt.model }
      : { score: 0, ok: false, feedback: `Write a complete sentence, not just "Junko". Model: "${prompt.model}"`, modelAnswer: prompt.model };
  }

  if (index === 1) {
    if (!/\btanaka\b/.test(low)) {
      return { score: 0, ok: false, feedback: `Check the ID card: her last name is Tanaka. Model: "${prompt.model}"`, modelAnswer: prompt.model };
    }
    const ok = hasBeVerb(low) && /\b(her|last name|she|it)\b/.test(low);
    return ok
      ? { score: 1, ok: true, feedback: tip ? `Correct! ${tip}` : "Correct complete sentence!", modelAnswer: prompt.model }
      : { score: 0, ok: false, feedback: `Write a complete sentence, not just "Tanaka". Model: "${prompt.model}"`, modelAnswer: prompt.model };
  }

  if (index === 2) {
    if (!/\bjapan\b/.test(low)) {
      return { score: 0, ok: false, feedback: `Check the ID card: she is from Japan. Model: "${prompt.model}"`, modelAnswer: prompt.model };
    }
    const ok = hasBeVerb(low) && /\bshe\b|\bshe's\b|\bshes\b/.test(low) && /\bfrom\b/.test(low);
    return ok
      ? { score: 1, ok: true, feedback: tip ? `Correct! ${tip}` : "Correct complete sentence!", modelAnswer: prompt.model }
      : { score: 0, ok: false, feedback: `Write a complete sentence: "${prompt.model}"`, modelAnswer: prompt.model };
  }

  if (index === 3) {
    if (/^yes\b/.test(low)) {
      return { score: 0, ok: false, feedback: `She is from Japan, not China. Model: "${prompt.model}"`, modelAnswer: prompt.model };
    }
    const ok = /^(no,\s*(she isn't|she isnt|she's not|shes not|she is not)(\s+from china)?|she (isn't|isnt|is not) from china|she's not from china)$/.test(low);
    return ok
      ? { score: 1, ok: true, feedback: tip ? `Correct! ${tip}` : "Correct complete sentence!", modelAnswer: prompt.model }
      : { score: 0, ok: false, feedback: `Write a complete negative sentence with "she". Model: "${prompt.model}"`, modelAnswer: prompt.model };
  }

  // index === 4: Is she from Japan?
  if (/^no\b/.test(low)) {
    return { score: 0, ok: false, feedback: `Check the ID card: she IS from Japan. Model: "${prompt.model}"`, modelAnswer: prompt.model };
  }
  const ok = /^(yes,\s*she is(\s+from japan)?|she('s| is) from japan)$/.test(low);
  return ok
    ? { score: 1, ok: true, feedback: tip ? `Correct! ${tip}` : "Correct complete sentence!", modelAnswer: prompt.model }
    : { score: 0, ok: false, feedback: `Write a complete sentence with "she". Model: "${prompt.model}"`, modelAnswer: prompt.model };
}

async function gradeWithGemini(w1Answers, w2Answers) {
  const ai = getGeminiClient();
  if (!ai) return null;

  const w1Lines = WRITING_1_PROMPTS.map(
    (p, i) => `${i + 1}. Question: "${p.q}" | Student answer: ${JSON.stringify(w1Answers[i] || "")}`
  ).join("\n");

  const w2Lines = WRITING_2_PROMPTS.map(
    (p, i) => `${i + 1}. Question: "${p.q}" (Expected fact: ${p.fact}) | Student answer: ${JSON.stringify(w2Answers[i] || "")}`
  ).join("\n");

  const prompt = `You are a supportive American English File Starter (CEFR A0/A1) teacher grading File Test 1 Writing (10 points total, 1 point per item).

Section 1 (5 pts) — "Answer the questions about yourself with complete sentences."
Example shown to student: "Are you from the US?" -> "No, I'm not."
Rules for Section 1:
- Answers are personal and variable! Either affirmative or negative or a truthful personal full sentence (e.g. "No, I'm from Iran.", "No, my name is Ali.", "Yes, I am a student.", "No, it isn't.") is VALID.
- MUST be a complete sentence with subject + verb "be" (am/is/are/'m/'s/'re/isn't).
- Single-word fragments like "yes", "no", "student", "Iran" get score 0 (not a complete sentence).
- Wrong subject pronoun (e.g., answering "Is it your birthday tomorrow?" with "No, I'm not") gets score 0.
- Small missing period or lowercase initial is still score 1 if the sentence is grammatically complete, but include a friendly 1-sentence tip.

Section 2 (5 pts) — "Answer the questions about Junko with complete sentences."
ID Card facts: First name: Junko | Last name: Tanaka | Country: Japan
Rules for Section 2:
- Must match the ID card facts AND be a complete sentence using she/her (NOT he/his).
- Accept valid complete variations (e.g., "Her first name is Junko.", "Her first name's Junko.", "She is from Japan.", "She's from Japan.", "No, she isn't.", "No, she's not.", "Yes, she is.").
- Single-word fragments ("Junko", "Tanaka", "Japan", "Yes", "No") or wrong facts/pronouns get score 0.

Student submissions:
SECTION 1:
${w1Lines}

SECTION 2:
${w2Lines}

Return valid JSON matching the schema with exactly 5 items in writing1 and 5 items in writing2. Keep feedback concise (1 short sentence for A0 learners).`;

  const itemSchema = {
    type: Type.OBJECT,
    properties: {
      score: { type: Type.INTEGER },
      ok: { type: Type.BOOLEAN },
      feedback: { type: Type.STRING },
      modelAnswer: { type: Type.STRING },
    },
    required: ["score", "ok", "feedback", "modelAnswer"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            writing1: { type: Type.ARRAY, items: itemSchema },
            writing2: { type: Type.ARRAY, items: itemSchema },
          },
          required: ["writing1", "writing2"],
        },
      },
    });

    const parsed = JSON.parse(response?.text || "{}");
    if (
      !Array.isArray(parsed.writing1) ||
      !Array.isArray(parsed.writing2) ||
      parsed.writing1.length !== 5 ||
      parsed.writing2.length !== 5
    ) {
      return null;
    }

    const sanitizeList = (list, rawArr, prompts, ruleFn) =>
      list.map((item, idx) => {
        const raw = cleanAnswer(rawArr[idx]);
        if (!raw) return ruleFn(idx, "");
        const sc = item && (Number(item.score) >= 1 || item.ok === true) ? 1 : 0;
        return {
          score: sc,
          ok: sc === 1,
          feedback: String(item?.feedback || (sc ? "Correct!" : `Try: ${prompts[idx].model}`)).slice(0, 220),
          modelAnswer: String(item?.modelAnswer || prompts[idx].model).slice(0, 120),
        };
      });

    return {
      gradedBy: "ai",
      writing1: sanitizeList(parsed.writing1, w1Answers, WRITING_1_PROMPTS, gradeWriting1Rule),
      writing2: sanitizeList(parsed.writing2, w2Answers, WRITING_2_PROMPTS, gradeWriting2Rule),
    };
  } catch (err) {
    console.error("[unit1-exam/grade-writing] Gemini error:", err?.message || err);
    return null;
  }
}

export function createUnit1ExamRouter() {
  const router = express.Router();

  router.post("/api/tests/starter-unit1/grade-writing", async (req, res) => {
    const body = req.body || {};
    const rawW1 = Array.isArray(body.writing1) ? body.writing1 : [];
    const rawW2 = Array.isArray(body.writing2) ? body.writing2 : [];

    const w1Answers = WRITING_1_PROMPTS.map((_, i) => cleanAnswer(rawW1[i]));
    const w2Answers = WRITING_2_PROMPTS.map((_, i) => cleanAnswer(rawW2[i]));

    const hasAnyAnswer = w1Answers.some(Boolean) || w2Answers.some(Boolean);
    let graded = null;

    if (hasAnyAnswer) {
      graded = await gradeWithGemini(w1Answers, w2Answers);
    }

    if (!graded) {
      graded = {
        gradedBy: "rules",
        writing1: w1Answers.map((ans, idx) => gradeWriting1Rule(idx, ans)),
        writing2: w2Answers.map((ans, idx) => gradeWriting2Rule(idx, ans)),
      };
    }

    const w1Score = graded.writing1.reduce((sum, item) => sum + item.score, 0);
    const w2Score = graded.writing2.reduce((sum, item) => sum + item.score, 0);

    return res.json({
      ok: true,
      gradedBy: graded.gradedBy,
      writing1: graded.writing1,
      writing2: graded.writing2,
      totals: {
        writing1: w1Score,
        writing2: w2Score,
        total: w1Score + w2Score,
        max: 10,
      },
    });
  });

  return router;
}

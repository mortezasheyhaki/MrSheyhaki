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

function cleanAnswer(raw) {
  return String(raw || "")
    .replace(/[\u2018\u2019\u02BC`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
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

const UNIT_PROMPTS = {
  "unit-2": {
    title: "Unit 2 Writing — About Yourself & a Male Friend",
    instructions:
      "Student answers personal questions in Part 1 (about themselves) and Part 2 (about a male friend using he/his). Answers are personal and variable. Every answer MUST be a complete sentence with subject + verb be/live (not a single word/number fragment).",
    items: [
      {
        id: "w1_1",
        q: "How old are you?",
        model: "I'm 22 years old.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "I\'m 22 years old."' };
          if (!/\b(i'm|im|i am)\b/.test(low)) return { ok: false, fb: 'Write a complete sentence starting with "I\'m..." or "I am...".' };
          if (!/(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)/.test(low)) {
            return { ok: false, fb: 'Include your age in a complete sentence, e.g. "I\'m 22 years old."' };
          }
          return { ok: true, fb: capTip(raw) ? `Good complete sentence! ${capTip(raw)}` : "Good complete sentence!" };
        },
      },
      {
        id: "w1_2",
        q: "Where are you from?",
        model: "I'm from Iran.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "I\'m from Iran."' };
          const ok = /\b(i'm|im|i am)\s+from\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good complete sentence! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Use a complete sentence: "I\'m from [country/city]."' };
        },
      },
      {
        id: "w1_3",
        q: "What's your phone number?",
        model: "It's 555-302-4190.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "It\'s 555-302-4190."' };
          const hasSubj = /\b(it's|its|it is|my phone number is|my number is|my cell phone number is|my number's|my phone number's)\b/.test(low);
          const hasVal = /\d{3,}/.test(low) || /\b(zero|one|two|three|four|five|six|seven|eight|nine|oh)\b/.test(low);
          if (hasSubj && hasVal) return { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" };
          return { ok: false, fb: 'Write a complete sentence with your phone number, e.g. "It\'s 555-302-4190."' };
        },
      },
      {
        id: "w1_4",
        q: "What's your zip code?",
        model: "It's 10025.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "It\'s 10025."' };
          const hasSubj = /\b(it's|its|it is|my zip code is|my zip code's|my postal code is)\b/.test(low);
          const hasVal = /[a-z0-9]{3,}/.test(low.replace(/it's|its|it is|my zip code is|my postal code is/g, "").trim());
          if (hasSubj && hasVal) return { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" };
          return { ok: false, fb: 'Write a complete sentence, e.g. "It\'s 10025."' };
        },
      },
      {
        id: "w1_5",
        q: "What's your email address?",
        model: "It's sara@mail.com.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "It\'s sara@mail.com."' };
          const hasSubj = /\b(it's|its|it is|my email is|my email's|my email address is|my email address's)\b/.test(low);
          if (hasSubj && /@/.test(low)) return { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" };
          return { ok: false, fb: 'Write a complete sentence with an email address, e.g. "It\'s sara@mail.com."' };
        },
      },
      {
        id: "w2_1",
        q: "What's his name?",
        model: "His name is Ali.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "His name is Ali."' };
          if (/\b(her|she|she's)\b/.test(low)) return { ok: false, fb: 'Remember: the question asks about a man ("his name"), not "her/she".' };
          const ok = /\b(his name is|his name's|he's|hes|he is)\s+[a-z]{2,}/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence using "His name is..." or "He\'s...".' };
        },
      },
      {
        id: "w2_2",
        q: "Where is he from?",
        model: "He's from Mexico.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "He\'s from Mexico."' };
          if (/\b(she|she's|her)\b/.test(low)) return { ok: false, fb: 'Use "He\'s from...", not "she".' };
          const ok = /\b(he's|hes|he is)\s+from\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence: "He\'s from [place]."' };
        },
      },
      {
        id: "w2_3",
        q: "How old is he?",
        model: "He's 28 years old.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "He\'s 28 years old."' };
          if (/\b(she|she's|her)\b/.test(low)) return { ok: false, fb: 'Use "He\'s...", not "she".' };
          const hasHe = /\b(he's|hes|he is)\b/.test(low);
          const hasNum = /(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)/.test(low);
          if (hasHe && hasNum) return { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" };
          return { ok: false, fb: 'Write a complete sentence with his age: "He\'s 28 years old."' };
        },
      },
      {
        id: "w2_4",
        q: "Is he married?",
        model: "Yes, he is. / No, he isn't.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "Yes, he is." or "No, he isn\'t."' };
          const ok = /^(yes,?\s*he is|no,?\s*(he isn't|he isnt|he's not|hes not|he is not)|he (is|'s|isn't|isnt|is not) married)$/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Correct! ${capTip(raw)}` : "Correct complete sentence!" }
            : { ok: false, fb: 'Answer with a complete sentence: "Yes, he is." or "No, he isn\'t."' };
        },
      },
      {
        id: "w2_5",
        q: "What's his address?",
        model: "His address is 14 Oak Street.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "His address is 14 Oak Street."' };
          if (/\b(her|she|she's)\b/.test(low)) return { ok: false, fb: 'Use "His address is..." or "He lives...", not "her/she".' };
          const ok = /\b(his address is|his address's|he lives|it's|its|it is)\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence, e.g. "His address is 14 Oak Street."' };
        },
      },
    ],
  },
  "unit-3": {
    title: "Unit 3 Writing — Everyday Objects",
    instructions:
      "Student answers personal questions about their everyday possessions using complete sentences. Pay special attention to singular 'It's...' vs plural 'They're...' for keys, and naming three things for Q1.",
    items: [
      {
        id: "w1_1",
        q: "What are three things in your bag or pocket?",
        model: "I have a phone, keys, and a wallet in my bag.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "I have a phone, keys, and a wallet in my bag."' };
          const startsOk = /\b(i have|i've got|there are|in my bag|in my pocket)\b/.test(low);
          const words = low.split(/\s+/).length;
          if (startsOk && words >= 5) {
            return { ok: true, fb: capTip(raw) ? `Good complete sentence! ${capTip(raw)}` : "Good complete sentence!" };
          }
          return { ok: false, fb: 'Write a complete sentence listing three things, e.g. "I have a phone, keys, and a wallet in my bag."' };
        },
      },
      {
        id: "w1_2",
        q: "How much is a Coke at a restaurant?",
        model: "It's two dollars.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "It\'s two dollars."' };
          const ok = /\b(it's|its|it is|a coke is|coke is|a coke costs)\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence with the price: "It\'s two dollars."' };
        },
      },
      {
        id: "w1_3",
        q: "Where is your phone charger?",
        model: "It's in my bag.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "It\'s in my bag."' };
          if (/^they('re| are)\b/.test(low)) return { ok: false, fb: '"Phone charger" is singular — use "It\'s...", not "They\'re...".' };
          const ok = /\b(it's|its|it is|my phone charger is|my charger is)\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence using "It\'s...", e.g. "It\'s in my bag."' };
        },
      },
      {
        id: "w1_4",
        q: "Where are your keys?",
        model: "They're in my pocket.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "They\'re in my pocket."' };
          if (/^(it's|its|it is)\b/.test(low)) return { ok: false, fb: '"Keys" is plural — use "They\'re...", not "It\'s...".' };
          const ok = /\b(they're|theyre|they are|my keys are)\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence using "They\'re...", e.g. "They\'re in my pocket."' };
        },
      },
      {
        id: "w1_5",
        q: "Where is your ID card?",
        model: "It's in my wallet.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "It\'s in my wallet."' };
          if (/^they('re| are)\b/.test(low)) return { ok: false, fb: '"ID card" is singular — use "It\'s...".' };
          const ok = /\b(it's|its|it is|my id card is|my id is)\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence using "It\'s...", e.g. "It\'s in my wallet."' };
        },
      },
    ],
  },
  "unit-4": {
    title: "Unit 4 Writing — Family Questions",
    instructions:
      "Part 1 is about a man in the student's family (must use he/his). Part 2 is about a woman in the student's family (must use she/her). Answers are personal and variable, and must be complete sentences.",
    items: [
      {
        id: "w1_1",
        q: "Who is he?",
        model: "He's my brother.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "He\'s my brother."' };
          if (/\b(she|she's|her)\b/.test(low)) return { ok: false, fb: 'Part 1 is about a man — use "He\'s my...".' };
          const ok = /\b(he's|hes|he is)\s+(my|our)?\s*(brother|father|dad|husband|son|uncle|grandfather|grandpa|granddad|cousin|nephew|friend|stepfather)\b/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence with a male family member: "He\'s my brother / father / son."' };
        },
      },
      {
        id: "w1_2",
        q: "What's his name?",
        model: "His name is David.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "His name is David."' };
          if (/\b(she|she's|her)\b/.test(low)) return { ok: false, fb: 'Use "His name is...", not "her/she".' };
          const ok = /\b(his name is|his name's|he's|hes|he is)\s+[a-z]{2,}/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence: "His name is..."' };
        },
      },
      {
        id: "w1_3",
        q: "Where is he from?",
        model: "He's from Tehran.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "He\'s from Tehran."' };
          if (/\b(she|she's|her)\b/.test(low)) return { ok: false, fb: 'Use "He\'s from...", not "she".' };
          const ok = /\b(he's|hes|he is)\s+from\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence: "He\'s from [place]."' };
        },
      },
      {
        id: "w1_4",
        q: "How old is he?",
        model: "He's 40 years old.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "He\'s 40 years old."' };
          if (/\b(she|she's|her)\b/.test(low)) return { ok: false, fb: 'Use "He\'s...", not "she".' };
          const ok = /\b(he's|hes|he is)\b/.test(low) && /\d+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence with his age: "He\'s 40 years old."' };
        },
      },
      {
        id: "w1_5",
        q: "Is he married?",
        model: "Yes, he is. / No, he isn't.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "Yes, he is." or "No, he isn\'t."' };
          const ok = /^(yes,?\s*he is|no,?\s*(he isn't|he isnt|he's not|hes not|he is not)|he (is|'s|isn't|isnt|is not) married)$/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Correct! ${capTip(raw)}` : "Correct complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence: "Yes, he is." or "No, he isn\'t."' };
        },
      },
      {
        id: "w2_1",
        q: "Who is she?",
        model: "She's my sister.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "She\'s my sister."' };
          if (/\b(he|he's|his)\b/.test(low)) return { ok: false, fb: 'Part 2 is about a woman — use "She\'s my...".' };
          const ok = /\b(she's|shes|she is)\s+(my|our)?\s*(sister|mother|mom|mum|wife|daughter|aunt|grandmother|grandma|cousin|niece|friend|stepmother)\b/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence with a female family member: "She\'s my sister / mother / daughter."' };
        },
      },
      {
        id: "w2_2",
        q: "What's her name?",
        model: "Her name is Sara.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "Her name is Sara."' };
          if (/\b(he|he's|his)\b/.test(low)) return { ok: false, fb: 'Use "Her name is...", not "his/he".' };
          const ok = /\b(her name is|her name's|she's|shes|she is)\s+[a-z]{2,}/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence: "Her name is..."' };
        },
      },
      {
        id: "w2_3",
        q: "Where is she from?",
        model: "She's from Shiraz.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "She\'s from Shiraz."' };
          if (/\b(he|he's|his)\b/.test(low)) return { ok: false, fb: 'Use "She\'s from...", not "he".' };
          const ok = /\b(she's|shes|she is)\s+from\s+\S+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence: "She\'s from [place]."' };
        },
      },
      {
        id: "w2_4",
        q: "How old is she?",
        model: "She's 35 years old.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "She\'s 35 years old."' };
          if (/\b(he|he's|his)\b/.test(low)) return { ok: false, fb: 'Use "She\'s...", not "he".' };
          const ok = /\b(she's|shes|she is)\b/.test(low) && /\d+/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Good! ${capTip(raw)}` : "Good complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence with her age: "She\'s 35 years old."' };
        },
      },
      {
        id: "w2_5",
        q: "Is she married?",
        model: "Yes, she is. / No, she isn't.",
        rule: (raw) => {
          const low = normLower(raw);
          if (!raw) return { ok: false, fb: 'No answer written. Example: "Yes, she is." or "No, she isn\'t."' };
          const ok = /^(yes,?\s*she is|no,?\s*(she isn't|she isnt|she's not|shes not|she is not)|she (is|'s|isn't|isnt|is not) married)$/.test(low);
          return ok
            ? { ok: true, fb: capTip(raw) ? `Correct! ${capTip(raw)}` : "Correct complete sentence!" }
            : { ok: false, fb: 'Write a complete sentence: "Yes, she is." or "No, she isn\'t."' };
        },
      },
    ],
  },
};

function ruleGradeUnit(spec, answerMap) {
  return spec.items.map((item) => {
    const raw = cleanAnswer(answerMap.get(item.id) || "");
    const res = item.rule(raw);
    return {
      id: item.id,
      score: res.ok ? 1 : 0,
      ok: Boolean(res.ok),
      feedback: res.fb,
      modelAnswer: item.model,
    };
  });
}

async function gradeWithGemini(spec, answerMap) {
  const ai = getGeminiClient();
  if (!ai) return null;

  const lines = spec.items
    .map(
      (item, idx) =>
        `${idx + 1}. [id=${item.id}] Question: "${item.q}" | Model example: "${item.model}" | Student answer: ${JSON.stringify(
          cleanAnswer(answerMap.get(item.id) || "")
        )}`
    )
    .join("\n");

  const prompt = `You are a supportive American English File Starter (CEFR A0/A1) teacher grading ${spec.title}.
Context: ${spec.instructions}

Grading rules:
- Each item is worth 1 point (score: 1 or 0).
- Answers are personal and variable! Accept truthful personal variations if they use a complete sentence with proper subject/verb agreement matching the prompt.
- Single-word fragments (e.g., "22", "Iran", "Yes", "No", "Brother", "Sara") get score 0 because the instruction asks for complete sentences.
- Wrong pronoun gender (using he/his for a female or she/her for a male) or singular/plural mismatch (using "It's" for "keys") gets score 0.
- Minor capitalization or missing period should still earn score 1 if the sentence is grammatically complete, with a short friendly reminder in feedback.
- Keep feedback concise (1 short sentence for Starter learners).

Submissions:
${lines}

Return valid JSON matching the schema with exactly ${spec.items.length} results in the same order.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            results: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  ok: { type: Type.BOOLEAN },
                  feedback: { type: Type.STRING },
                  modelAnswer: { type: Type.STRING },
                },
                required: ["id", "score", "ok", "feedback", "modelAnswer"],
              },
            },
          },
          required: ["results"],
        },
      },
    });

    const parsed = JSON.parse(response?.text || "{}");
    if (!Array.isArray(parsed.results) || parsed.results.length !== spec.items.length) {
      return null;
    }

    const mapped = spec.items.map((specItem, idx) => {
      const raw = cleanAnswer(answerMap.get(specItem.id) || "");
      if (!raw) {
        const fallback = specItem.rule("");
        return {
          id: specItem.id,
          score: 0,
          ok: false,
          feedback: fallback.fb,
          modelAnswer: specItem.model,
        };
      }
      const aiItem = parsed.results[idx] || {};
      const sc = Number(aiItem.score) >= 1 || aiItem.ok === true ? 1 : 0;
      return {
        id: specItem.id,
        score: sc,
        ok: sc === 1,
        feedback: String(aiItem.feedback || (sc ? "Correct!" : `Model: ${specItem.model}`)).slice(0, 220),
        modelAnswer: String(aiItem.modelAnswer || specItem.model).slice(0, 140),
      };
    });

    return { gradedBy: "ai", results: mapped };
  } catch (err) {
    console.error("[starter-exam/grade-writing] Gemini error:", err?.message || err);
    return null;
  }
}

export function createStarterExamRouter() {
  const router = express.Router();

  router.post("/api/tests/starter/grade-writing", async (req, res) => {
    const unitId = String(req.body?.unitId || "").trim();
    const spec = UNIT_PROMPTS[unitId];
    if (!spec) {
      return res.status(400).json({ ok: false, error: "Unsupported Starter unit writing exam." });
    }

    const incoming = Array.isArray(req.body?.answers) ? req.body.answers : [];
    const answerMap = new Map();
    for (const entry of incoming.slice(0, 25)) {
      if (!entry || typeof entry !== "object") continue;
      const id = String(entry.id || "").trim();
      if (!id) continue;
      answerMap.set(id, cleanAnswer(entry.text || ""));
    }

    const hasAny = spec.items.some((item) => Boolean(answerMap.get(item.id)));
    let graded = null;
    if (hasAny) {
      graded = await gradeWithGemini(spec, answerMap);
    }

    if (!graded) {
      graded = {
        gradedBy: "rules",
        results: ruleGradeUnit(spec, answerMap),
      };
    }

    const total = graded.results.reduce((sum, r) => sum + r.score, 0);
    return res.json({
      ok: true,
      unitId,
      gradedBy: graded.gradedBy,
      results: graded.results,
      totals: {
        total,
        max: spec.items.length,
      },
    });
  });

  return router;
}

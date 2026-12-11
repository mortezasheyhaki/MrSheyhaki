import { GoogleGenAI, Type } from "@google/genai";

const MODEL_PRIMARY = "gemini-4-hydrogen";
const RETRIES_ON_BUSY = 2;

function getGeminiClient() {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function isBusyError(err) {
  const code = Number(err?.status || err?.code || err?.error?.code || 0);
  const msg = String(err?.message || "");
  return code === 503 || code === 429 || /UNAVAILABLE|high demand|RESOURCE_EXHAUSTED/i.test(msg);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function evaluateQuestionPickupAnswer({ question, tenseHint, answerText, inputMode }) {
  const cleanAnswer = String(answerText || "").trim().slice(0, 500);
  if (!cleanAnswer) {
    return {
      ok: false,
      error: "Please write or speak your answer before checking.",
    };
  }

  const ai = getGeminiClient();
  if (!ai) {
    return {
      ok: false,
      error: "Sam AI requires GEMINI_API_KEY to be configured on the server.",
    };
  }

  const modeNote =
    inputMode === "voice"
      ? "The student spoke aloud using a microphone (speech-to-text). Ignore missing periods, commas, or capitalization caused by voice transcription."
      : "The student typed their answer in text.";

  const prompt = `You are Sam, the warm, clear English teacher AI Assistant on Mr. Sheyhaki's learning website, evaluating a student's answer in a Starter/A1 speaking & grammar game (American English File Starter Unit 9B: Simple Present vs Present Continuous).

Question asked to the student: "${question}"
Target grammar focus: ${tenseHint || "Simple Present vs Present Continuous"}
Input method: ${modeNote}
Student's answer: "${cleanAnswer}"

Evaluate carefully:
1. Relevance: Does the student actually answer the question meaningfully? (If it is gibberish, unrelated, or just repeats the question without answering, reject it.)
2. Grammar & Tense: Does the answer use correct A1/Starter English grammar?
   - Pay special attention to Simple Present (routines/habits: "I usually go...", "I speak...", "She studies...") vs Present Continuous (happening right now / wearing / sitting: "I am studying...", "I'm wearing...", "He is sitting...").
   - Watch for missing "be" verb in Present Continuous (e.g., "I wearing" instead of "I'm wearing" -> reject and explain!), wrong subject-verb agreement ("He are" -> reject and explain!), or missing -ing ("She is read" -> reject and explain!).
   - Be encouraging and fair for A1 beginners: if the sentence is grammatically sound and clearly answers the question (even short natural answers like "By bus." or "I usually go to class by bus."), ACCEPT it! Minor spelling typos in typed text can still be pointed out in mistakes, or accepted with a quick tip if minor, whereas real tense/grammar errors or non-answers should be rejected ("accepted": false) with clear mistake explanations.

Return ONLY valid JSON matching the schema:
- accepted: true if acceptable as a correct answer, false if it has clear grammar/tense/meaning mistakes or doesn't answer the question.
- summary: 1-2 short, friendly A1-level sentences from Sam praising what worked or kindly explaining why it needs fixing.
- mistakes: array of specific mistakes found (empty array [] if accepted with no errors). Each item has:
  - issue: short label like "Missing verb 'be'", "Wrong tense", "Missing -ing", "Word order", "Off-topic"
  - wrong: the exact part that was wrong
  - fix: the corrected words
  - explanation: 1 simple sentence telling the student clearly where the mistake is and how to fix it.
- correctedAnswer: a clean, natural A1 corrected sentence (or model example if off-topic).`;

  let lastErr;
  for (let attempt = 0; attempt <= RETRIES_ON_BUSY; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_PRIMARY,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              accepted: { type: Type.BOOLEAN },
              summary: { type: Type.STRING },
              mistakes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    issue: { type: Type.STRING },
                    wrong: { type: Type.STRING },
                    fix: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["issue", "wrong", "fix", "explanation"],
                },
              },
              correctedAnswer: { type: Type.STRING },
            },
            required: ["accepted", "summary", "mistakes", "correctedAnswer"],
          },
        },
      });

      const raw = response?.text;
      if (!raw) {
        return { ok: false, error: "Empty response from Sam AI." };
      }
      const parsed = JSON.parse(raw);
      return {
        ok: true,
        result: {
          accepted: Boolean(parsed.accepted),
          summary: String(parsed.summary || "").trim(),
          mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes.slice(0, 5) : [],
          correctedAnswer: String(parsed.correctedAnswer || "").trim(),
        },
      };
    } catch (err) {
      lastErr = err;
      if (!isBusyError(err) || attempt === RETRIES_ON_BUSY) break;
      await sleep(1200 * (attempt + 1));
    }
  }

  console.error("[question-pickup/ai] Gemini error:", lastErr?.message || lastErr);
  return {
    ok: false,
    error: isBusyError(lastErr)
      ? "Sam AI is busy right now. Please tap Check Answer again in a moment."
      : "Could not check your answer with Sam AI right now.",
  };
}

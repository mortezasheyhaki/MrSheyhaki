import express from "express";
import { GoogleGenAI } from "@google/genai";

function getGeminiClient() {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}

const CELEBS = [
  {
    id: 1,
    name: "Salma Hayek",
    country: "Mexico",
    gender: "she",
    regionTags: ["North America", "Latin America"],
    uncertainRegions: ["South America"],
    aliases: ["mexico", "mexican"],
    clues: [
      "She is from North America, south of the United States.",
      "People speak Spanish in her country.",
      "She is a famous actress. Her country starts with the letter M."
    ]
  },
  {
    id: 2,
    name: "Mark Zuckerberg",
    country: "the United States",
    gender: "he",
    regionTags: ["North America"],
    uncertainRegions: [],
    aliases: ["the united states", "united states", "usa", "the usa", "us", "the us", "america", "u s", "u s a", "american"],
    clues: [
      "He is from North America.",
      "People speak English in his country. Think of New York and California.",
      "He started Facebook. His country is the U..."
    ]
  },
  {
    id: 3,
    name: "Ken Watanabe",
    country: "Japan",
    gender: "he",
    regionTags: ["Asia", "East Asia"],
    uncertainRegions: [],
    aliases: ["japan", "japanese"],
    clues: [
      "He is from Asia — an island country in East Asia.",
      "Tokyo is the capital city of his country.",
      "He is a famous actor. His country starts with J."
    ]
  },
  {
    id: 4,
    name: "Eugene Trinh",
    country: "Vietnam",
    gender: "he",
    regionTags: ["Asia", "Southeast Asia"],
    uncertainRegions: [],
    aliases: ["vietnam", "viet nam", "vietnamese"],
    clues: [
      "He is from Southeast Asia.",
      "Hanoi and Ho Chi Minh City are in his country.",
      "He was a NASA astronaut. His country starts with V."
    ]
  },
  {
    id: 5,
    name: "Isabel Allende",
    country: "Chile",
    gender: "she",
    regionTags: ["South America", "Latin America"],
    uncertainRegions: [],
    aliases: ["chile", "chilean"],
    clues: [
      "She is from South America.",
      "Her country is long and narrow on the Pacific coast. People speak Spanish there.",
      "She is a famous writer. Her country starts with C."
    ]
  },
  {
    id: 6,
    name: "Wang Hao",
    country: "China",
    gender: "he",
    regionTags: ["Asia", "East Asia"],
    uncertainRegions: [],
    aliases: ["china", "chinese", "prc"],
    clues: [
      "He is from East Asia.",
      "Beijing and Shanghai are in his country.",
      "He is a table tennis champion. His country starts with C."
    ]
  },
  {
    id: 7,
    name: "Pedro Almodóvar",
    country: "Spain",
    gender: "he",
    regionTags: ["Europe"],
    uncertainRegions: [],
    aliases: ["spain", "spanish"],
    clues: [
      "He is from Europe.",
      "Madrid and Barcelona are in his country. People speak Spanish there.",
      "He is a famous film director. His country starts with S."
    ]
  },
  {
    id: 8,
    name: "Ryan Reynolds",
    country: "Canada",
    gender: "he",
    regionTags: ["North America"],
    uncertainRegions: [],
    aliases: ["canada", "canadian"],
    clues: [
      "He is from North America, north of the United States.",
      "Toronto and Vancouver are in his country. The flag has a red maple leaf.",
      "He is a famous actor. His country starts with C."
    ]
  },
  {
    id: 9,
    name: "Chee-Yun",
    country: "South Korea",
    gender: "she",
    regionTags: ["Asia", "East Asia"],
    uncertainRegions: [],
    aliases: ["south korea", "korea", "korean", "south korean", "republic of korea"],
    clues: [
      "She is from East Asia.",
      "Seoul is the capital city of her country.",
      "She is a famous violinist. Her country is South K..."
    ]
  },
  {
    id: 10,
    name: "Emma Watson",
    country: "England",
    gender: "she",
    regionTags: ["Europe"],
    uncertainRegions: [],
    aliases: ["england", "english", "uk", "the uk", "united kingdom", "britain", "great britain", "british"],
    clues: [
      "She is from Europe.",
      "London is the capital city of her country.",
      "She played Hermione in Harry Potter. Her country starts with E."
    ]
  },
  {
    id: 11,
    name: "Orhan Pamuk",
    country: "Turkey",
    gender: "he",
    regionTags: ["Middle East"],
    uncertainRegions: ["Europe", "Asia"],
    aliases: ["turkey", "turkiye", "turkish"],
    clues: [
      "He is from a country between Europe and Asia.",
      "Istanbul is the most famous city in his country.",
      "He won the Nobel Prize for Literature. His country starts with T."
    ]
  },
  {
    id: 12,
    name: "Gisele Bündchen",
    country: "Brazil",
    gender: "she",
    regionTags: ["South America", "Latin America"],
    uncertainRegions: [],
    aliases: ["brazil", "brasil", "brazilian"],
    clues: [
      "She is from South America.",
      "Rio de Janeiro is in her country. People speak Portuguese there.",
      "She is a famous supermodel. Her country starts with B."
    ]
  }
];

function norm(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findCelebByName(name) {
  const n = norm(name);
  if (!n) return null;
  return CELEBS.find((c) => norm(c.name) === n) || null;
}

function detectPronoun(text) {
  const n = " " + norm(text) + " ";
  const hasShe = /\b(she|she's|shes|her|hers|woman|girl|female|actress)\b/.test(n);
  const hasHe = /\b(he|he's|hes|him|his|man|boy|male|actor)\b/.test(n);
  if (hasShe && !hasHe) return "she";
  if (hasHe && !hasShe) return "he";
  if (hasShe && hasHe) return "both";
  return "";
}

function parseAnswerType(text) {
  const n = " " + norm(text) + " ";
  if (!n.trim()) return "UNCLEAR";
  const hasNo = /\b(no|nope|nah|not|isn't|isnt|aren't|arent|never|wrong|false)\b/.test(n);
  const hasYes = /\b(yes|yeah|yep|yup|ya|correct|right|true|sure|of course|definitely)\b/.test(n) ||
    (/\b(he is|she is|it is|from there)\b/.test(n) && !/\b(isn't|isnt|not)\b/.test(n));
  if (hasNo && !hasYes) return "NO";
  if (hasYes && !hasNo) return "YES";
  if (hasNo) return "NO";
  if (hasYes) return "YES";
  return "UNCLEAR";
}

function matchCountryFromText(text) {
  const n = norm(text);
  if (!n) return null;
  // Longest alias first so "south korea" wins before "korea", "united states" before "us"
  const pairs = [];
  for (const c of CELEBS) {
    for (const alias of c.aliases) {
      pairs.push({ alias: norm(alias), celeb: c });
    }
  }
  pairs.sort((a, b) => b.alias.length - a.alias.length);
  for (const p of pairs) {
    const escaped = p.alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`);
    if (re.test(n)) return p.celeb;
  }
  return null;
}

function enforceGenderInQuestion(q, g) {
  const gender = g === "she" ? "she" : "he";
  let text = String(q || "").trim();
  if (!text) return "";
  if (gender === "she") {
    text = text
      .replace(/\bIs he\b/g, "Is she")
      .replace(/\bis he\b/g, "is she")
      .replace(/\bHe is\b/g, "She is")
      .replace(/\bhe is\b/g, "she is")
      .replace(/\bHe's\b/g, "She's")
      .replace(/\bhe's\b/g, "she's")
      .replace(/\bHe\b/g, "She")
      .replace(/\bhe\b/g, "she")
      .replace(/\bHis\b/g, "Her")
      .replace(/\bhis\b/g, "her")
      .replace(/\bHim\b/g, "Her")
      .replace(/\bhim\b/g, "her")
      .replace(/\ba man\b/gi, "a woman");
  } else {
    text = text
      .replace(/\bIs she\b/g, "Is he")
      .replace(/\bis she\b/g, "is he")
      .replace(/\bShe is\b/g, "He is")
      .replace(/\bshe is\b/g, "he is")
      .replace(/\bShe's\b/g, "He's")
      .replace(/\bshe's\b/g, "he's")
      .replace(/\bShe\b/g, "He")
      .replace(/\bshe\b/g, "he")
      .replace(/\bHer\b/g, "His")
      .replace(/\bher\b/g, "his")
      .replace(/\ba woman\b/gi, "a man");
  }
  if (!text.endsWith("?")) text += "?";
  return text;
}

const REGION_QUESTIONS = [
  { key: "region:europe", region: "Europe", q: (g) => `Is ${g} from Europe?` },
  { key: "region:asia", region: "Asia", q: (g) => `Is ${g} from Asia?` },
  { key: "region:north america", region: "North America", q: (g) => `Is ${g} from North America?` },
  { key: "region:south america", region: "South America", q: (g) => `Is ${g} from South America?` }
];

function filterCandidates(candidates, genderHint, answerType, lastQuestionKind, lastTargetCountry, lastGuessedName, lastQuestion) {
  let list = candidates.filter((c) => !genderHint || c.gender === genderHint);

  if (answerType === "YES") {
    if (lastQuestionKind === "COUNTRY" && lastTargetCountry) {
      const target = norm(lastTargetCountry);
      list = list.filter((c) => norm(c.country) === target);
    } else if (lastQuestionKind === "REGION") {
      const qNorm = norm(lastQuestion);
      const reg = REGION_QUESTIONS.find((r) => qNorm.includes(norm(r.region)));
      if (reg) {
        list = list.filter((c) => c.regionTags.includes(reg.region) || c.uncertainRegions.includes(reg.region));
      }
    }
  } else if (answerType === "NO") {
    if (lastQuestionKind === "COUNTRY" && lastTargetCountry) {
      const target = norm(lastTargetCountry);
      list = list.filter((c) => norm(c.country) !== target);
    } else if (lastQuestionKind === "NAME" && lastGuessedName) {
      const gName = norm(lastGuessedName);
      list = list.filter((c) => norm(c.name) !== gName);
    } else if (lastQuestionKind === "REGION") {
      const qNorm = norm(lastQuestion);
      const reg = REGION_QUESTIONS.find((r) => qNorm.includes(norm(r.region)));
      if (reg) {
        list = list.filter((c) => !c.regionTags.includes(reg.region));
      }
    }
  }
  return list;
}

function buildAskedSets(history, askedQuestions, askedKeys, excludedRegions, excludedCountries, excludedNames) {
  const textSet = new Set((Array.isArray(askedQuestions) ? askedQuestions : []).map(norm).filter(Boolean));
  const keySet = new Set((Array.isArray(askedKeys) ? askedKeys : []).map((k) => String(k || "").toLowerCase()).filter(Boolean));
  const exReg = new Set((Array.isArray(excludedRegions) ? excludedRegions : []).map(norm).filter(Boolean));
  const exCountry = new Set((Array.isArray(excludedCountries) ? excludedCountries : []).map(norm).filter(Boolean));
  const exName = new Set((Array.isArray(excludedNames) ? excludedNames : []).map(norm).filter(Boolean));

  if (Array.isArray(history)) {
    for (const h of history) {
      if (h && h.q) textSet.add(norm(h.q));
      if (h && h.key) keySet.add(String(h.key).toLowerCase());
    }
  }
  return { textSet, keySet, exReg, exCountry, exName };
}

function pickClassicQuestion(remaining, gender, sets) {
  const g = gender === "she" ? "she" : "he";

  if (remaining.length === 1) {
    const only = remaining[0];
    const nameKey = `name:${norm(only.name)}`;
    const nameQ = `Is ${g} ${only.name}?`;
    if (!sets.keySet.has(nameKey) && !sets.textSet.has(norm(nameQ)) && !sets.exName.has(norm(only.name))) {
      return {
        nextQuestion: nameQ,
        questionKind: "NAME",
        questionKey: nameKey,
        targetCountry: only.country,
        guessedName: only.name
      };
    }
  }

  // Try best region split first (must split strictly > 0 on both sides and never repeat)
  if (remaining.length > 2) {
    let bestReg = null;
    let bestScore = Infinity;
    for (const r of REGION_QUESTIONS) {
      if (sets.keySet.has(r.key) || sets.exReg.has(norm(r.region))) continue;
      const qText = r.q(g);
      if (sets.textSet.has(norm(qText))) continue;

      const definiteYes = remaining.filter((c) => c.regionTags.includes(r.region)).length;
      const definiteNo = remaining.filter((c) => !c.regionTags.includes(r.region) && !c.uncertainRegions.includes(r.region)).length;
      if (definiteYes > 0 && definiteNo > 0) {
        const diff = Math.abs(definiteYes - definiteNo);
        if (diff < bestScore) {
          bestScore = diff;
          bestReg = {
            nextQuestion: qText,
            questionKind: "REGION",
            questionKey: r.key,
            targetCountry: "",
            guessedName: ""
          };
        }
      }
    }
    if (bestReg) return bestReg;
  }

  // Next, pick an unasked country among remaining candidates
  for (const c of remaining) {
    const cKey = `country:${norm(c.country)}`;
    const cQ = `Is ${g} from ${c.country}?`;
    if (!sets.keySet.has(cKey) && !sets.exCountry.has(norm(c.country)) && !sets.textSet.has(norm(cQ))) {
      return {
        nextQuestion: cQ,
        questionKind: "COUNTRY",
        questionKey: cKey,
        targetCountry: c.country,
        guessedName: ""
      };
    }
  }

  // Finally, pick an unasked celebrity name among remaining candidates
  for (const c of remaining) {
    const nKey = `name:${norm(c.name)}`;
    const nQ = `Is ${g} ${c.name}?`;
    if (!sets.keySet.has(nKey) && !sets.exName.has(norm(c.name)) && !sets.textSet.has(norm(nQ))) {
      return {
        nextQuestion: nQ,
        questionKind: "NAME",
        questionKey: nKey,
        targetCountry: c.country,
        guessedName: c.name
      };
    }
  }

  return null;
}

const FREESTYLE_TREE = {
  he: [
    { key: "region:europe", region: "Europe", kind: "REGION", q: "Is he from Europe?" },
    { key: "region:north america", region: "North America", kind: "REGION", q: "Is he from North America?" },
    { key: "region:south america", region: "South America", kind: "REGION", q: "Is he from South America?" },
    { key: "region:asia", region: "Asia", kind: "REGION", q: "Is he from Asia?" },
    { key: "attr:actor", kind: "ATTRIBUTE", q: "Is he an actor?" },
    { key: "attr:music", kind: "ATTRIBUTE", q: "Is he a singer or musician?" },
    { key: "attr:sport", kind: "ATTRIBUTE", q: "Is he a sports player?" },
    { key: "country:the united states", targetCountry: "the United States", kind: "COUNTRY", q: "Is he from the United States?" },
    { key: "country:england", targetCountry: "England", kind: "COUNTRY", q: "Is he from England?" },
    { key: "country:spain", targetCountry: "Spain", kind: "COUNTRY", q: "Is he from Spain?" },
    { key: "country:brazil", targetCountry: "Brazil", kind: "COUNTRY", q: "Is he from Brazil?" },
    { key: "country:argentina", targetCountry: "Argentina", kind: "COUNTRY", q: "Is he from Argentina?" },
    { key: "country:canada", targetCountry: "Canada", kind: "COUNTRY", q: "Is he from Canada?" },
    { key: "country:portugal", targetCountry: "Portugal", kind: "COUNTRY", q: "Is he from Portugal?" },
    { key: "country:france", targetCountry: "France", kind: "COUNTRY", q: "Is he from France?" },
    { key: "country:south korea", targetCountry: "South Korea", kind: "COUNTRY", q: "Is he from South Korea?" },
    { key: "country:japan", targetCountry: "Japan", kind: "COUNTRY", q: "Is he from Japan?" },
    { key: "country:iran", targetCountry: "Iran", kind: "COUNTRY", q: "Is he from Iran?" }
  ],
  she: [
    { key: "region:north america", region: "North America", kind: "REGION", q: "Is she from North America?" },
    { key: "region:europe", region: "Europe", kind: "REGION", q: "Is she from Europe?" },
    { key: "region:south america", region: "South America", kind: "REGION", q: "Is she from South America?" },
    { key: "region:asia", region: "Asia", kind: "REGION", q: "Is she from Asia?" },
    { key: "attr:music", kind: "ATTRIBUTE", q: "Is she a singer or musician?" },
    { key: "attr:actor", kind: "ATTRIBUTE", q: "Is she an actor?" },
    { key: "attr:sport", kind: "ATTRIBUTE", q: "Is she a sports player?" },
    { key: "country:the united states", targetCountry: "the United States", kind: "COUNTRY", q: "Is she from the United States?" },
    { key: "country:england", targetCountry: "England", kind: "COUNTRY", q: "Is she from England?" },
    { key: "country:colombia", targetCountry: "Colombia", kind: "COUNTRY", q: "Is she from Colombia?" },
    { key: "country:brazil", targetCountry: "Brazil", kind: "COUNTRY", q: "Is she from Brazil?" },
    { key: "country:mexico", targetCountry: "Mexico", kind: "COUNTRY", q: "Is she from Mexico?" },
    { key: "country:canada", targetCountry: "Canada", kind: "COUNTRY", q: "Is she from Canada?" },
    { key: "country:spain", targetCountry: "Spain", kind: "COUNTRY", q: "Is she from Spain?" },
    { key: "country:south korea", targetCountry: "South Korea", kind: "COUNTRY", q: "Is she from South Korea?" },
    { key: "country:iran", targetCountry: "Iran", kind: "COUNTRY", q: "Is she from Iran?" }
  ]
};

const FREESTYLE_STARS = [
  { name: "Taylor Swift", gender: "she", region: "North America", country: "the United States", attr: "music" },
  { name: "Beyoncé", gender: "she", region: "North America", country: "the United States", attr: "music" },
  { name: "Billie Eilish", gender: "she", region: "North America", country: "the United States", attr: "music" },
  { name: "Ariana Grande", gender: "she", region: "North America", country: "the United States", attr: "music" },
  { name: "Zendaya", gender: "she", region: "North America", country: "the United States", attr: "actor" },
  { name: "Emma Watson", gender: "she", region: "Europe", country: "England", attr: "actor" },
  { name: "Adele", gender: "she", region: "Europe", country: "England", attr: "music" },
  { name: "Dua Lipa", gender: "she", region: "Europe", country: "England", attr: "music" },
  { name: "Shakira", gender: "she", region: "South America", country: "Colombia", attr: "music" },
  { name: "Gisele Bündchen", gender: "she", region: "South America", country: "Brazil", attr: "actor" },
  { name: "Salma Hayek", gender: "she", region: "North America", country: "Mexico", attr: "actor" },
  { name: "Celine Dion", gender: "she", region: "North America", country: "Canada", attr: "music" },
  { name: "Penélope Cruz", gender: "she", region: "Europe", country: "Spain", attr: "actor" },
  { name: "Jennie", gender: "she", region: "Asia", country: "South Korea", attr: "music" },
  { name: "Googoosh", gender: "she", region: "Asia", country: "Iran", attr: "music" },
  { name: "Brad Pitt", gender: "he", region: "North America", country: "the United States", attr: "actor" },
  { name: "Tom Cruise", gender: "he", region: "North America", country: "the United States", attr: "actor" },
  { name: "LeBron James", gender: "he", region: "North America", country: "the United States", attr: "sport" },
  { name: "Ed Sheeran", gender: "he", region: "Europe", country: "England", attr: "music" },
  { name: "Harry Styles", gender: "he", region: "Europe", country: "England", attr: "music" },
  { name: "Cristiano Ronaldo", gender: "he", region: "Europe", country: "Portugal", attr: "sport" },
  { name: "Kylian Mbappé", gender: "he", region: "Europe", country: "France", attr: "sport" },
  { name: "Lionel Messi", gender: "he", region: "South America", country: "Argentina", attr: "sport" },
  { name: "Neymar", gender: "he", region: "South America", country: "Brazil", attr: "sport" },
  { name: "Ryan Reynolds", gender: "he", region: "North America", country: "Canada", attr: "actor" },
  { name: "Justin Bieber", gender: "he", region: "North America", country: "Canada", attr: "music" },
  { name: "Pedro Almodóvar", gender: "he", region: "Europe", country: "Spain", attr: "actor" },
  { name: "Jungkook", gender: "he", region: "Asia", country: "South Korea", attr: "music" },
  { name: "Ken Watanabe", gender: "he", region: "Asia", country: "Japan", attr: "actor" },
  { name: "Jackie Chan", gender: "he", region: "Asia", country: "China", attr: "actor" },
  { name: "Ali Daei", gender: "he", region: "Asia", country: "Iran", attr: "sport" }
];

function pickFreestyleFallback(gender, sets, confirmedRegion, confirmedCountry, confirmedAttr) {
  const g = gender === "she" ? "she" : "he";
  const pool = FREESTYLE_TREE[g];
  const regCountryMap = {
    "europe": ["England", "Spain", "France", "Portugal", "Italy", "Germany"],
    "north america": ["the United States", "Canada", "Mexico"],
    "south america": ["Brazil", "Argentina", "Colombia", "Chile"],
    "asia": ["South Korea", "Japan", "China", "Vietnam", "India", "Iran"]
  };

  // If we know country (and ideally attr), try guessing matching celebrities first
  if (confirmedCountry) {
    const matchingStars = FREESTYLE_STARS.filter((s) =>
      s.gender === g &&
      norm(s.country) === norm(confirmedCountry) &&
      (!confirmedAttr || s.attr === confirmedAttr) &&
      !sets.exName.has(norm(s.name)) &&
      !sets.keySet.has(`name:${norm(s.name)}`) &&
      !sets.textSet.has(norm(`Is ${g} ${s.name}?`))
    );
    if (matchingStars.length) {
      const star = matchingStars[0];
      return {
        nextQuestion: `Is ${g} ${star.name}?`,
        questionKind: "NAME",
        questionKey: `name:${norm(star.name)}`,
        targetCountry: star.country,
        guessedName: star.name
      };
    }
  }

  if (confirmedRegion && regCountryMap[norm(confirmedRegion)] && !confirmedCountry) {
    for (const cName of regCountryMap[norm(confirmedRegion)]) {
      const key = `country:${norm(cName)}`;
      const q = `Is ${g} from ${cName}?`;
      if (!sets.keySet.has(key) && !sets.exCountry.has(norm(cName)) && !sets.textSet.has(norm(q))) {
        return { nextQuestion: q, questionKind: "COUNTRY", questionKey: key, targetCountry: cName, guessedName: "" };
      }
    }
  }

  for (const item of pool) {
    if (confirmedRegion && item.kind === "REGION") continue;
    if (confirmedCountry && (item.kind === "REGION" || item.kind === "COUNTRY")) continue;
    if (confirmedAttr && item.kind === "ATTRIBUTE") continue;
    if (item.region && sets.exReg.has(norm(item.region))) continue;
    if (item.targetCountry && sets.exCountry.has(norm(item.targetCountry))) continue;
    if (sets.keySet.has(item.key) || sets.textSet.has(norm(item.q))) continue;
    return {
      nextQuestion: item.q,
      questionKind: item.kind,
      questionKey: item.key,
      targetCountry: item.targetCountry || "",
      guessedName: ""
    };
  }

  const remainingStars = FREESTYLE_STARS.filter((s) =>
    s.gender === g &&
    (!confirmedRegion || norm(s.region) === norm(confirmedRegion)) &&
    (!confirmedAttr || s.attr === confirmedAttr) &&
    !sets.exCountry.has(norm(s.country)) &&
    !sets.exName.has(norm(s.name)) &&
    !sets.keySet.has(`name:${norm(s.name)}`) &&
    !sets.textSet.has(norm(`Is ${g} ${s.name}?`))
  );
  if (remainingStars.length) {
    const s = remainingStars[0];
    return {
      nextQuestion: `Is ${g} ${s.name}?`,
      questionKind: "NAME",
      questionKey: `name:${norm(s.name)}`,
      targetCountry: s.country,
      guessedName: s.name
    };
  }

  return {
    nextQuestion: `Is ${g} famous around the world?`,
    questionKind: "ATTRIBUTE",
    questionKey: `attr:world-${sets.textSet.size}`,
    targetCountry: "",
    guessedName: ""
  };
}

async function callGeminiJson(promptText) {
  const ai = getGeminiClient();
  if (!ai) return null;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: promptText,
      config: {
        responseMimeType: "application/json"
      }
    });
    const raw = response?.text;
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error("[is-he-she/part2] Gemini JSON error:", err?.message || err);
    return null;
  }
}

export function createIsHeSheRouter() {
  const router = express.Router();

  router.post("/api/unit1a/tts", async (req, res) => {
    const text = String(req.body?.text || "").trim().slice(0, 300);
    if (!text) return res.status(400).json({ ok: false, error: "Missing text" });
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({ ok: false, useBrowserTts: true });
    }
    try {
      const style = req.body?.speed === "slow"
        ? "Speak slowly, warmly, and clearly for an A0 beginner English student"
        : "Warm, friendly, clear natural American English teacher";
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text,
                speechMetadata: { style }
              }
            ]
          }
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Puck" }
            }
          }
        }
      });
      const inline = response?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inline?.data) {
        return res.json({
          ok: true,
          mimeType: inline.mimeType || "audio/wav",
          audioBase64: inline.data
        });
      }
      return res.status(502).json({ ok: false, error: "Empty audio response", useBrowserTts: true });
    } catch (err) {
      console.error("[unit1a/tts] Gemini TTS error:", err?.message || err);
      return res.status(502).json({ ok: false, error: "TTS request failed", useBrowserTts: true });
    }
  });

  router.post("/api/unit1b/is-he-she/part1", async (req, res) => {
    const body = req.body || {};
    const celeb = findCelebByName(body.secretName) || CELEBS.find((c) => norm(c.country) === norm(body.secretCountry)) || CELEBS[0];
    const g = celeb.gender; // Strictly locked to secret celebrity's true gender
    const gCap = g === "she" ? "She" : "He";
    const personWord = g === "she" ? "a woman" : "a man";
    const guessesCount = Math.max(0, Number(body.guessesCount) || 0);

    if (body.requestClue) {
      const clueIdx = Math.min(celeb.clues.length - 1, guessesCount);
      return res.json({
        ok: true,
        result: {
          isGuess: false,
          isCorrect: false,
          guessedCountry: "",
          aiReply: `Here is a clue!`,
          clueText: celeb.clues[clueIdx],
          grammarTip: `Remember: ask "Is ${g} from …?"`
        }
      });
    }

    const userText = String(body.userText || "").trim();
    const matched = matchCountryFromText(userText);
    const usedPronoun = detectPronoun(userText);
    const wrongPronoun = (usedPronoun === "he" && g === "she") || (usedPronoun === "she" && g === "he") || usedPronoun === "both";

    if (!matched) {
      const tip = wrongPronoun
        ? `Careful! ${celeb.name} is ${personWord} — use "${g}": "Is ${g} from Mexico?"`
        : `Try asking: "Is ${g} from Brazil?" or tap a country below.`;
      return res.json({
        ok: true,
        result: {
          isGuess: false,
          isCorrect: false,
          guessedCountry: "",
          aiReply: `I didn't catch a country from the list. Ask "Is ${g} from …?"`,
          clueText: "",
          grammarTip: tip
        }
      });
    }

    const isCorrect = norm(matched.country) === norm(celeb.country);
    let grammarTip = "";
    if (wrongPronoun) {
      grammarTip = `Watch the pronoun! ${celeb.name} is ${personWord} — use "${g}": "Is ${g} from ${matched.country}?"`;
    } else if (!/^is\s+(he|she)\s+from\b/i.test(userText)) {
      grammarTip = `Nice! Full question: "Is ${g} from ${matched.country}?"`;
    }

    if (isCorrect) {
      return res.json({
        ok: true,
        result: {
          isGuess: true,
          isCorrect: true,
          guessedCountry: matched.country,
          aiReply: `Yes, ${g} is!`,
          clueText: "",
          grammarTip
        }
      });
    }

    const nextClue = guessesCount >= 1 ? celeb.clues[Math.min(celeb.clues.length - 1, guessesCount - 1)] : "";
    return res.json({
      ok: true,
      result: {
        isGuess: true,
        isCorrect: false,
        guessedCountry: matched.country,
        aiReply: `No, ${g} isn't from ${matched.country}. ${gCap} is not from there!`,
        clueText: nextClue,
        grammarTip
      }
    });
  });

  router.post("/api/unit1b/is-he-she/part2", async (req, res) => {
    const body = req.body || {};
    const mode = body.mode === "freestyle" ? "freestyle" : "classic";
    const action = body.action === "start" ? "start" : "answer";
    let genderHint = body.genderHint === "she" ? "she" : body.genderHint === "he" ? "he" : "";
    const userText = String(body.userText || "").trim();
    const lastQuestion = String(body.lastQuestion || "").trim();
    const lastQuestionKind = String(body.lastQuestionKind || "REGION").toUpperCase();
    const lastQuestionKey = String(body.lastQuestionKey || "").toLowerCase();
    const lastTargetCountry = String(body.lastTargetCountry || "");
    const lastGuessedName = String(body.lastGuessedName || "");
    const confirmedRegion = String(body.confirmedRegion || "");
    const confirmedCountry = String(body.confirmedCountry || "");

    const sets = buildAskedSets(
      body.history,
      body.askedQuestions,
      body.askedKeys,
      body.excludedRegions,
      body.excludedCountries,
      body.excludedNames
    );
    if (lastQuestion) sets.textSet.add(norm(lastQuestion));
    if (lastQuestionKey) sets.keySet.add(lastQuestionKey);

    // Classic mode
    if (mode === "classic") {
      let candidates = Array.isArray(body.remainingCandidates) && body.remainingCandidates.length
        ? body.remainingCandidates.map(findCelebByName).filter(Boolean)
        : CELEBS.slice();

      if (genderHint) {
        candidates = candidates.filter((c) => c.gender === genderHint);
      }

      if (action === "start") {
        const g = genderHint || "he";
        const picked = pickClassicQuestion(candidates, g, sets);
        return res.json({
          ok: true,
          result: {
            done: false,
            detectedGender: g,
            answerType: "START",
            remainingCandidates: candidates.map((c) => c.name),
            nextQuestion: picked.nextQuestion,
            questionKind: picked.questionKind,
            questionKey: picked.questionKey,
            targetCountry: picked.targetCountry,
            guessedName: picked.guessedName,
            aiReaction: "",
            coachingTip: ""
          }
        });
      }

      const answerType = parseAnswerType(userText);
      const userPronoun = detectPronoun(userText);
      let coachingTip = "";
      if (genderHint && ((userPronoun === "he" && genderHint === "she") || (userPronoun === "she" && genderHint === "he"))) {
        coachingTip = `Watch he/she! Use "${genderHint}" — say "${answerType === "YES" ? `Yes, ${genderHint} is.` : `No, ${genderHint} isn't.`}"`;
      }

      if (answerType === "UNCLEAR") {
        const g = genderHint || "he";
        return res.json({
          ok: true,
          result: {
            done: false,
            detectedGender: g,
            answerType: "UNCLEAR",
            remainingCandidates: candidates.map((c) => c.name),
            nextQuestion: lastQuestion || pickClassicQuestion(candidates, g, sets)?.nextQuestion || `Is ${g} from Europe?`,
            questionKind: lastQuestionKind,
            questionKey: lastQuestionKey,
            targetCountry: lastTargetCountry,
            guessedName: lastGuessedName,
            aiReaction: `Please answer "Yes, ${g} is." or "No, ${g} isn't."`,
            coachingTip
          }
        });
      }

      const g = genderHint || "he";

      if (answerType === "YES" && lastQuestionKind === "NAME" && lastGuessedName) {
        const won = findCelebByName(lastGuessedName);
        return res.json({
          ok: true,
          result: {
            done: true,
            wonName: won ? won.name : lastGuessedName,
            wonCountry: won ? won.country : "",
            detectedGender: g,
            answerType: "YES",
            remainingCandidates: [won ? won.name : lastGuessedName],
            coachingTip
          }
        });
      }

      // Record rejection so it can NEVER be repeated
      if (answerType === "NO") {
        if (lastQuestionKind === "COUNTRY" && lastTargetCountry) sets.exCountry.add(norm(lastTargetCountry));
        if (lastQuestionKind === "NAME" && lastGuessedName) sets.exName.add(norm(lastGuessedName));
        if (lastQuestionKind === "REGION") {
          const reg = REGION_QUESTIONS.find((r) => norm(lastQuestion).includes(norm(r.region)));
          if (reg) sets.exReg.add(norm(reg.region));
        }
      }

      const nextCandidates = filterCandidates(
        candidates,
        g,
        answerType,
        lastQuestionKind,
        lastTargetCountry,
        lastGuessedName,
        lastQuestion
      );

      if (nextCandidates.length === 0) {
        return res.json({
          ok: true,
          result: {
            done: false,
            exhausted: true,
            detectedGender: g,
            answerType,
            remainingCandidates: [],
            nextQuestion: "",
            questionKind: "NONE",
            questionKey: "",
            targetCountry: "",
            guessedName: "",
            aiReaction: "Hmm! Every star on the board was ruled out — check your secret card and try again!",
            coachingTip
          }
        });
      }

      const nextPick = pickClassicQuestion(nextCandidates, g, sets);
      if (!nextPick) {
        const fallbackCeleb = nextCandidates[0];
        return res.json({
          ok: true,
          result: {
            done: true,
            wonName: fallbackCeleb.name,
            wonCountry: fallbackCeleb.country,
            detectedGender: g,
            answerType,
            remainingCandidates: [fallbackCeleb.name],
            coachingTip
          }
        });
      }

      const reaction = answerType === "YES"
        ? `Great — ${g === "she" ? "she" : "he"} is!`
        : `Okay, not there.`;

      return res.json({
        ok: true,
        result: {
          done: false,
          detectedGender: g,
          answerType,
          remainingCandidates: nextCandidates.map((c) => c.name),
          nextQuestion: nextPick.nextQuestion,
          questionKind: nextPick.questionKind,
          questionKey: nextPick.questionKey,
          targetCountry: nextPick.targetCountry,
          guessedName: nextPick.guessedName,
          aiReaction: reaction,
          coachingTip
        }
      });
    }

    // Freestyle mode
    if (action === "start" && !genderHint) {
      return res.json({
        ok: true,
        result: {
          done: false,
          detectedGender: "",
          answerType: "START",
          nextQuestion: "Is your star a man (he) or a woman (she)?",
          questionKind: "GENDER",
          questionKey: "gender:choose",
          targetCountry: "",
          guessedName: "",
          aiReaction: "Think of any famous person in the world!",
          coachingTip: ""
        }
      });
    }

    if (!genderHint) {
      const detected = detectPronoun(userText);
      if (detected === "he" || detected === "she") {
        genderHint = detected;
      } else {
        return res.json({
          ok: true,
          result: {
            done: false,
            detectedGender: "",
            answerType: "UNCLEAR",
            nextQuestion: "Is your star a man (he) or a woman (she)?",
            questionKind: "GENDER",
            questionKey: "gender:choose",
            targetCountry: "",
            guessedName: "",
            aiReaction: "First tell me: He (a man) or She (a woman)!",
            coachingTip: ""
          }
        });
      }
    }

    const g = genderHint;
    if (action === "start" || lastQuestionKind === "GENDER") {
      const firstQ = pickFreestyleFallback(g, sets, "", "");
      return res.json({
        ok: true,
        result: {
          done: false,
          detectedGender: g,
          answerType: action === "start" ? "START" : "YES",
          nextQuestion: firstQ.nextQuestion,
          questionKind: firstQ.questionKind,
          questionKey: firstQ.questionKey,
          targetCountry: firstQ.targetCountry,
          guessedName: "",
          aiReaction: `Got it — ${g === "she" ? "a woman (she)" : "a man (he)"}!`,
          coachingTip: ""
        }
      });
    }

    const answerType = parseAnswerType(userText);
    const userPronoun = detectPronoun(userText);
    let coachingTip = "";
    if ((userPronoun === "he" && g === "she") || (userPronoun === "she" && g === "he")) {
      coachingTip = `Watch he/she! Use "${g}" — "${answerType === "YES" ? `Yes, ${g} is.` : `No, ${g} isn't.`}"`;
    }

    if (answerType === "UNCLEAR") {
      return res.json({
        ok: true,
        result: {
          done: false,
          detectedGender: g,
          answerType: "UNCLEAR",
          nextQuestion: lastQuestion,
          questionKind: lastQuestionKind,
          questionKey: lastQuestionKey,
          targetCountry: lastTargetCountry,
          guessedName: lastGuessedName,
          aiReaction: `Please answer "Yes, ${g} is." or "No, ${g} isn't."`,
          coachingTip
        }
      });
    }

    if (answerType === "YES" && lastQuestionKind === "NAME" && lastGuessedName) {
      return res.json({
        ok: true,
        result: {
          done: true,
          wonName: lastGuessedName,
          wonCountry: confirmedCountry || "",
          detectedGender: g,
          answerType: "YES",
          coachingTip
        }
      });
    }

    let nextConfirmedReg = confirmedRegion;
    let nextConfirmedCountry = confirmedCountry;
    let nextConfirmedAttr = String(body.confirmedAttr || "");
    if (answerType === "YES") {
      if (lastQuestionKind === "REGION") {
        const reg = REGION_QUESTIONS.find((r) => norm(lastQuestion).includes(norm(r.region)));
        if (reg) nextConfirmedReg = reg.region;
      } else if (lastQuestionKind === "COUNTRY" && lastTargetCountry) {
        nextConfirmedCountry = lastTargetCountry;
      } else if (lastQuestionKind === "ATTRIBUTE") {
        if (/actor/i.test(lastQuestion)) nextConfirmedAttr = "actor";
        else if (/singer|musician/i.test(lastQuestion)) nextConfirmedAttr = "music";
        else if (/sport/i.test(lastQuestion)) nextConfirmedAttr = "sport";
      }
    } else if (answerType === "NO") {
      if (lastQuestionKind === "COUNTRY" && lastTargetCountry) sets.exCountry.add(norm(lastTargetCountry));
      if (lastQuestionKind === "NAME" && lastGuessedName) sets.exName.add(norm(lastGuessedName));
      if (lastQuestionKind === "REGION") {
        const reg = REGION_QUESTIONS.find((r) => norm(lastQuestion).includes(norm(r.region)));
        if (reg) sets.exReg.add(norm(reg.region));
      }
    }

    // Try Gemini for smart Freestyle celebrity narrowing if GEMINI_API_KEY is present
    const historyLines = (Array.isArray(body.history) ? body.history : [])
      .map((h) => `- Q: ${h.q} | A: ${h.a}`)
      .concat([`- Q: ${lastQuestion} | A: ${answerType === "YES" ? `Yes, ${g} is.` : `No, ${g} isn't.`}`])
      .join("\n");

    const prompt = `You are Sam playing 20 Questions for A0 English learners.
Locked pronoun: "${g}" (${g === "she" ? "woman — ALWAYS use she/her, NEVER he/his/him" : "man — ALWAYS use he/his/him, NEVER she/her"}).
Q&A history so far:
${historyLines}

Already asked questions (NEVER repeat or paraphrase any of these):
${Array.from(sets.textSet).join(" | ")}
Excluded regions: ${Array.from(sets.exReg).join(", ") || "none"}
Excluded countries: ${Array.from(sets.exCountry).join(", ") || "none"}
Excluded names: ${Array.from(sets.exName).join(", ") || "none"}

Ask ONE short beginner English Yes/No question starting with "Is ${g}..." to narrow down the famous person's region, country, job, or exact name.
Return strict JSON:
{
  "nextQuestion": "Is ${g} ...?",
  "questionKind": "REGION" | "COUNTRY" | "ATTRIBUTE" | "NAME",
  "targetCountry": "",
  "guessedName": "",
  "aiReaction": "short 2-5 word reaction"
}`;

    const ai = await callGeminiJson(prompt);
    if (ai && ai.nextQuestion) {
      const cleanedQ = enforceGenderInQuestion(ai.nextQuestion, g);
      const qNorm = norm(cleanedQ);
      const kind = String(ai.questionKind || "ATTRIBUTE").toUpperCase();
      const targetCountry = String(ai.targetCountry || "");
      const guessedName = String(ai.guessedName || "");
      const candidateKey = kind === "COUNTRY" && targetCountry
        ? `country:${norm(targetCountry)}`
        : kind === "NAME" && guessedName
          ? `name:${norm(guessedName)}`
          : `q:${qNorm}`;

      const isDup = !cleanedQ ||
        sets.textSet.has(qNorm) ||
        sets.keySet.has(candidateKey) ||
        (targetCountry && sets.exCountry.has(norm(targetCountry))) ||
        (guessedName && sets.exName.has(norm(guessedName))) ||
        Array.from(sets.exReg).some((r) => qNorm.includes(r));

      if (!isDup) {
        return res.json({
          ok: true,
          result: {
            done: false,
            detectedGender: g,
            answerType,
            confirmedRegion: nextConfirmedReg,
            confirmedCountry: nextConfirmedCountry,
            nextQuestion: cleanedQ,
            questionKind: kind,
            questionKey: candidateKey,
            targetCountry,
            guessedName,
            aiReaction: String(ai.aiReaction || (answerType === "YES" ? `Okay, ${g} is!` : "Got it.")),
            coachingTip
          }
        });
      }
    }

    // Deterministic non-repeating fallback
    const fb = pickFreestyleFallback(g, sets, nextConfirmedReg, nextConfirmedCountry, nextConfirmedAttr);
    return res.json({
      ok: true,
      result: {
        done: false,
        detectedGender: g,
        answerType,
        confirmedRegion: nextConfirmedReg,
        confirmedCountry: nextConfirmedCountry,
        confirmedAttr: nextConfirmedAttr,
        nextQuestion: fb.nextQuestion,
        questionKind: fb.questionKind,
        questionKey: fb.questionKey,
        targetCountry: fb.targetCountry,
        guessedName: fb.guessedName,
        aiReaction: answerType === "YES" ? `Got it — yes, ${g} is!` : `Okay, not that.`,
        coachingTip
      }
    });
  });

  return router;
}

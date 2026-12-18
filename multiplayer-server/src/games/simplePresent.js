/**
 * Simple Present — Multiplayer Grammar Arena (up to 10 players)
 *
 * Selectable parts:
 *   Part 1: Positive Sentences     (10 items · chip buttons)
 *   Part 2: Negative Sentences     (10 items · chip buttons)
 *   Part 3: Questions + Short Ans. (10 Q&A pairs · chip buttons)
 *   Part 4: Write the Verb         (12 items; 4 Q&A pairs · typed blanks)
 *
 * Questions reveal their completed sentence and then immediately show ONE
 * follow-up short answer (Yes or No) underneath while the question remains visible.
 */

export const SP_MAX_PLAYERS = 10;
export const SP_DEFAULT_TIME_LIMIT = 15; // base seconds per chip prompt
export const SP_MIN_TIME_LIMIT = 8;
export const SP_MAX_TIME_LIMIT = 30;
export const SP_TYPE_TIME_BONUS = 10; // extra seconds for typing questions
export const SP_TYPE_FOLLOWUP_BONUS = 5; // extra seconds for typing 1-blank short answers
export const SP_MAX_TYPE_TIME_LIMIT = 45;

const POINTS_BASE = 100;
const POINTS_SPEED_MAX = 50;
const POINTS_STREAK_STEP = 10;
const POINTS_STREAK_CAP = 50;

export const SP_STAGES = [
  {
    id: "positive",
    part: 1,
    mode: "chips",
    title: "Positive Sentences",
    shortTitle: "Positive",
    instruction: "Choose the base or third-person verb to complete the sentence.",
    items: [
      { before: "I ", after: " at 6:45 and have breakfast.", options: ["get up", "gets up"], answer: "get up", form: "base" },
      { before: "My mother ", after: " in a hospital.", options: ["work", "works"], answer: "works", form: "third-person" },
      { before: "The factory worker ", after: " to work by bus.", options: ["go", "goes"], answer: "goes", form: "third-person" },
      { before: "We ", after: " lunch at 1:00.", options: ["have", "has"], answer: "have", form: "base" },
      { before: "The receptionist ", after: " economics in college.", options: ["study", "studies"], answer: "studies", form: "third-person" },
      { before: "They ", after: " TV in the evening.", options: ["watch", "watches"], answer: "watch", form: "base" },
      { before: "The salesperson ", after: " shopping after work.", options: ["go", "goes"], answer: "goes", form: "third-person" },
      { before: "You ", after: " a shower in the morning.", options: ["take", "takes"], answer: "take", form: "base" },
      { before: "My father ", after: " dinner at home.", options: ["make", "makes"], answer: "makes", form: "third-person" },
      { before: "The nurse ", after: " in a hospital.", options: ["work", "works"], answer: "works", form: "third-person" },
    ],
  },
  {
    id: "negative",
    part: 2,
    mode: "chips",
    title: "Negative Sentences",
    shortTitle: "Negative",
    instruction: "Choose don't or doesn't with the verb to complete the sentence.",
    items: [
      { before: "I ", after: " at 6:45.", options: ["don't get up", "doesn't get up"], answer: "don't get up", form: "base" },
      { before: "My brother ", after: " in a store.", options: ["don't work", "doesn't work"], answer: "doesn't work", form: "third-person" },
      { before: "They ", after: " breakfast at home.", options: ["don't have", "doesn't have"], answer: "don't have", form: "base" },
      { before: "The journalist ", after: " to work by train.", options: ["don't go", "doesn't go"], answer: "doesn't go", form: "third-person" },
      { before: "We ", after: " in the morning.", options: ["don't study", "doesn't study"], answer: "don't study", form: "base" },
      { before: "The policewoman ", after: " TV in the afternoon.", options: ["don't watch", "doesn't watch"], answer: "doesn't watch", form: "third-person" },
      { before: "You ", after: " to the gym in the evening.", options: ["don't go", "doesn't go"], answer: "don't go", form: "base" },
      { before: "The taxi driver ", after: " a bath at night.", options: ["don't take", "doesn't take"], answer: "doesn't take", form: "third-person" },
      { before: "They ", after: " dinner at home.", options: ["don't make", "doesn't make"], answer: "don't make", form: "base" },
      { before: "The waiter ", after: " on the street.", options: ["don't work", "doesn't work"], answer: "doesn't work", form: "third-person" },
    ],
  },
  {
    id: "questions",
    part: 3,
    mode: "chips",
    title: "Questions & Short Answers",
    shortTitle: "Questions",
    instruction: "Complete the question first, then complete its short answer.",
    items: [
      { before: "", after: " you get up at 6:45?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "I", form: "base" } },
      { before: "", after: " the doctor work in a hospital?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "she", form: "third-person" } },
      { before: "", after: " they have breakfast in the morning?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "they", form: "base" } },
      { before: "", after: " the salesman go to work by car?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "he", form: "third-person" } },
      { before: "", after: " you study economics?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "I", form: "base" } },
      { before: "", after: " the taxi driver watch TV in the evening?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "he", form: "third-person" } },
      { before: "", after: " they go shopping in the afternoon?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "they", form: "base" } },
      { before: "", after: " the factory worker take a shower in the morning?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "he", form: "third-person" } },
      { before: "", after: " you make dinner at home?", options: ["Do", "Does"], answer: "Do", form: "base", followUp: { subject: "I", form: "base" } },
      { before: "", after: " the receptionist work in an office?", options: ["Do", "Does"], answer: "Does", form: "third-person", followUp: { subject: "she", form: "third-person" } },
    ],
  },
  {
    id: "write-verbs",
    part: 4,
    mode: "type",
    title: "Write the Verb",
    shortTitle: "Write Verb",
    instruction: "Type the verb in parentheses. Questions follow with one short answer.",
    items: [
      {
        label: "Positive · Base",
        segments: ["I ", " at 6:45 and ", " breakfast."],
        blanks: [
          { hint: "get up", answer: "get up", accept: ["get up"] },
          { hint: "have", answer: "have", accept: ["have"] },
        ],
      },
      {
        label: "Positive · Third-person",
        segments: ["My sister ", " in a hospital."],
        blanks: [
          { hint: "work", answer: "works", accept: ["works"] },
        ],
      },
      {
        label: "Negative · Base",
        segments: ["They ", " to work by bus."],
        blanks: [
          { hint: "not go", answer: "don't go", accept: ["don't go", "do not go"] },
        ],
      },
      {
        label: "Negative · Third-person",
        segments: ["The factory worker ", " lunch at 1:00."],
        blanks: [
          { hint: "not have", answer: "doesn't have", accept: ["doesn't have", "does not have"] },
        ],
      },
      {
        label: "Question · Base",
        segments: ["", " you ", " a shower in the morning?"],
        blanks: [
          { hint: "do", answer: "Do", accept: ["do"] },
          { hint: "take", answer: "take", accept: ["take"] },
        ],
        followUp: { subject: "I", form: "base" },
      },
      {
        label: "Question · Third-person",
        segments: ["", " the receptionist ", " in an office?"],
        blanks: [
          { hint: "do", answer: "Does", accept: ["does"] },
          { hint: "work", answer: "work", accept: ["work"] },
        ],
        followUp: { subject: "she", form: "third-person" },
      },
      {
        label: "Positive · Third-person",
        segments: ["The taxi driver ", " to work by car and ", " TV in the evening."],
        blanks: [
          { hint: "go", answer: "goes", accept: ["goes"] },
          { hint: "watch", answer: "watches", accept: ["watches"] },
        ],
      },
      {
        label: "Negative · Base",
        segments: ["We ", " in the afternoon."],
        blanks: [
          { hint: "not study", answer: "don't study", accept: ["don't study", "do not study"] },
        ],
      },
      {
        label: "Negative · Third-person",
        segments: ["My father ", " dinner at home."],
        blanks: [
          { hint: "not make", answer: "doesn't make", accept: ["doesn't make", "does not make"] },
        ],
      },
      {
        label: "Question · Base",
        segments: ["", " they ", " shopping after work?"],
        blanks: [
          { hint: "do", answer: "Do", accept: ["do"] },
          { hint: "go", answer: "go", accept: ["go"] },
        ],
        followUp: { subject: "they", form: "base" },
      },
      {
        label: "Question · Third-person",
        segments: ["", " the nurse ", " a bath at night?"],
        blanks: [
          { hint: "do", answer: "Does", accept: ["does"] },
          { hint: "take", answer: "take", accept: ["take"] },
        ],
        followUp: { subject: "she", form: "third-person" },
      },
      {
        label: "Positive · Base",
        segments: ["You ", " in a store and ", " a coffee in the morning."],
        blanks: [
          { hint: "work", answer: "work", accept: ["work"] },
          { hint: "have", answer: "have", accept: ["have"] },
        ],
      },
    ],
  },
  {
    id: "spelling",
    part: 5,
    mode: "chips",
    variant: "spell",
    shuffleItems: true,
    itemsPerGame: 20,
    title: "Third-Person Spelling",
    shortTitle: "Spelling",
    instruction: "20 random verbs from a 40-verb pool. Pick the correct he / she / it form.",
    items: [
      // Regular -s (11)
      { base: "work", options: ["works", "workes", "work"], answer: "works", rule: "Regular verb → add -s" },
      { base: "take", options: ["takes", "takies", "takees"], answer: "takes", rule: "Regular verb → add -s" },
      { base: "make", options: ["makes", "makies", "makees"], answer: "makes", rule: "Regular verb → add -s" },
      { base: "live", options: ["lives", "livies", "livees"], answer: "lives", rule: "Regular verb → add -s" },
      { base: "like", options: ["likes", "likies", "likees"], answer: "likes", rule: "Regular verb → add -s" },
      { base: "read", options: ["reads", "reades", "readies"], answer: "reads", rule: "Regular verb → add -s" },
      { base: "sleep", options: ["sleeps", "sleepes", "sleep"], answer: "sleeps", rule: "Regular verb → add -s" },
      { base: "speak", options: ["speaks", "speakes", "speak"], answer: "speaks", rule: "Regular verb → add -s" },
      { base: "start", options: ["starts", "startes", "start"], answer: "starts", rule: "Regular verb → add -s" },
      { base: "stop", options: ["stops", "stopes", "stopps"], answer: "stops", rule: "Regular verb → just add -s" },
      { base: "visit", options: ["visits", "visites", "visitts"], answer: "visits", rule: "Regular verb → just add -s" },
      // -o → -es (2)
      { base: "go", options: ["goes", "gos", "goies"], answer: "goes", rule: "Ends in -o → add -es" },
      { base: "do", options: ["does", "dos", "doies"], answer: "does", rule: "Ends in -o → add -es" },
      // Consonant + y → -ies (6)
      { base: "study", options: ["studies", "studys", "studyes"], answer: "studies", rule: "Consonant + y → -ies" },
      { base: "try", options: ["tries", "trys", "tryes"], answer: "tries", rule: "Consonant + y → -ies" },
      { base: "carry", options: ["carries", "carrys", "carryes"], answer: "carries", rule: "Consonant + y → -ies" },
      { base: "fly", options: ["flies", "flys", "flyes"], answer: "flies", rule: "Consonant + y → -ies" },
      { base: "cry", options: ["cries", "crys", "cryes"], answer: "cries", rule: "Consonant + y → -ies" },
      { base: "hurry", options: ["hurries", "hurrys", "hurryes"], answer: "hurries", rule: "Consonant + y → -ies" },
      // -ch / -sh / -x / -ss → -es (11)
      { base: "watch", options: ["watches", "watchs", "watchies"], answer: "watches", rule: "Ends in -ch → add -es" },
      { base: "teach", options: ["teaches", "teachs", "teachies"], answer: "teaches", rule: "Ends in -ch → add -es" },
      { base: "wash", options: ["washes", "washs", "washies"], answer: "washes", rule: "Ends in -sh → add -es" },
      { base: "finish", options: ["finishes", "finishs", "finishies"], answer: "finishes", rule: "Ends in -sh → add -es" },
      { base: "fix", options: ["fixes", "fixs", "fixies"], answer: "fixes", rule: "Ends in -x → add -es" },
      { base: "relax", options: ["relaxes", "relaxs", "relaxxes"], answer: "relaxes", rule: "Ends in -x → add -es" },
      { base: "pass", options: ["passes", "passs", "passies"], answer: "passes", rule: "Ends in -ss → add -es" },
      { base: "miss", options: ["misses", "misss", "missies"], answer: "misses", rule: "Ends in -ss → add -es" },
      { base: "kiss", options: ["kisses", "kisss", "kissies"], answer: "kisses", rule: "Ends in -ss → add -es" },
      { base: "dress", options: ["dresses", "dresss", "dressies"], answer: "dresses", rule: "Ends in -ss → add -es" },
      { base: "mix", options: ["mixes", "mixs", "mixxes"], answer: "mixes", rule: "Ends in -x → add -es" },
      // -w → -s (4)
      { base: "know", options: ["knows", "knowes", "knowies"], answer: "knows", rule: "Ends in -w → just add -s" },
      { base: "show", options: ["shows", "showes", "showies"], answer: "shows", rule: "Ends in -w → just add -s" },
      { base: "draw", options: ["draws", "drawes", "drawies"], answer: "draws", rule: "Ends in -w → just add -s" },
      { base: "blow", options: ["blows", "blowes", "blowies"], answer: "blows", rule: "Ends in -w → just add -s" },
      // Vowel + y → -ys (4)
      { base: "play", options: ["plays", "plaies", "playes"], answer: "plays", rule: "Vowel + y → just add -s" },
      { base: "buy", options: ["buys", "buies", "buyes"], answer: "buys", rule: "Vowel + y → just add -s" },
      { base: "say", options: ["says", "saies", "sayes"], answer: "says", rule: "Vowel + y → just add -s" },
      { base: "enjoy", options: ["enjoys", "enjoies", "enjoyes"], answer: "enjoys", rule: "Vowel + y → just add -s" },
      // Irregular (2)
      { base: "be", options: ["is", "be", "bes"], answer: "is", rule: "Irregular verb (be → is)" },
      { base: "have", options: ["has", "have", "haves"], answer: "has", rule: "Irregular verb (have → has)" },
    ],
  },
];

export const SP_ALL_STAGE_IDS = SP_STAGES.map((s) => s.id);

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shufflePair(pair) {
  return Math.random() < 0.5 ? [pair[0], pair[1]] : [pair[1], pair[0]];
}

function buildPolarities(count) {
  const list = [];
  for (let i = 0; i < count; i++) list.push(i % 2 === 0 ? "yes" : "no");
  return shuffle(list);
}

function buildChipFollowUp(spec, polarity) {
  const isYes = polarity === "yes";
  const prefix = isYes ? "Yes, " + spec.subject + " " : "No, " + spec.subject + " ";
  const options = isYes
    ? shufflePair(["do", "does"])
    : shufflePair(["don't", "doesn't"]);
  const answer = isYes
    ? (spec.form === "third-person" ? "does" : "do")
    : (spec.form === "third-person" ? "doesn't" : "don't");
  return {
    mode: "chips",
    polarity,
    before: prefix,
    after: ".",
    options,
    answer,
    correctIndex: options.indexOf(answer),
    form: spec.form,
  };
}

function buildTypeFollowUp(spec, polarity) {
  const isYes = polarity === "yes";
  const prefix = isYes ? "Yes, " + spec.subject + " " : "No, " + spec.subject + " ";
  const hint = isYes ? "do" : "not do";
  const answer = isYes
    ? (spec.form === "third-person" ? "does" : "do")
    : (spec.form === "third-person" ? "doesn't" : "don't");
  const accept = isYes
    ? [answer]
    : (spec.form === "third-person" ? ["doesn't", "does not"] : ["don't", "do not"]);
  return {
    mode: "type",
    polarity,
    label: "Short Answer · " + (spec.form === "third-person" ? "Third-person" : "Base"),
    segments: [prefix, "."],
    blanks: [
      {
        hint,
        answer,
        accept: accept.map(normalizeTypedAnswer),
      },
    ],
  };
}

export function normalizeSpTimeLimit(raw) {
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n)) return SP_DEFAULT_TIME_LIMIT;
  return Math.min(SP_MAX_TIME_LIMIT, Math.max(SP_MIN_TIME_LIMIT, n));
}

export function normalizeSpStageIds(raw) {
  if (!Array.isArray(raw)) return SP_ALL_STAGE_IDS.slice();
  const wanted = new Set(raw.map((id) => String(id || "").trim()));
  const filtered = SP_ALL_STAGE_IDS.filter((id) => wanted.has(id));
  return filtered.length > 0 ? filtered : SP_ALL_STAGE_IDS.slice();
}

export function stageTimeLimitFor(baseLimit, stage, step = "question") {
  const lim = normalizeSpTimeLimit(baseLimit);
  if (stage && stage.mode === "type") {
    const bonus = step === "followup" ? SP_TYPE_FOLLOWUP_BONUS : SP_TYPE_TIME_BONUS;
    return Math.min(SP_MAX_TYPE_TIME_LIMIT, lim + bonus);
  }
  return lim;
}

export function normalizeTypedAnswer(raw) {
  return String(raw == null ? "" : raw)
    .replace(/[\u2018\u2019\u02BC`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.!?]+$/, "")
    .toLowerCase();
}

function emptyScore(stageCount) {
  return {
    totalPoints: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 0,
    bestStreak: 0,
    stagePoints: Array.from({ length: stageCount }, () => 0),
    stageCorrect: Array.from({ length: stageCount }, () => 0),
    stageAnswered: Array.from({ length: stageCount }, () => 0),
  };
}

function pickStageItems(st, excludeBasesSet) {
  const pool = st.items;
  const count = st.itemsPerGame ? Math.min(st.itemsPerGame, pool.length) : pool.length;
  if (!st.shuffleItems && count === pool.length) return pool;
  if (!excludeBasesSet || excludeBasesSet.size === 0 || !st.variant || st.variant !== "spell") {
    return shuffle(pool).slice(0, count);
  }
  const unseen = [];
  const seen = [];
  for (const it of pool) {
    if (excludeBasesSet.has(it.base)) seen.push(it);
    else unseen.push(it);
  }
  const picked = shuffle(unseen);
  if (picked.length < count) {
    picked.push(...shuffle(seen).slice(0, count - picked.length));
  }
  return shuffle(picked.slice(0, count));
}

export function createSimplePresentState(
  playerIds,
  { timeLimit = SP_DEFAULT_TIME_LIMIT, stageIds = SP_ALL_STAGE_IDS, excludeSpellingBases = [] } = {}
) {
  const limit = normalizeSpTimeLimit(timeLimit);
  const selectedIds = normalizeSpStageIds(stageIds);
  const selectedSet = new Set(selectedIds);
  const excludeSet = new Set(
    Array.isArray(excludeSpellingBases) ? excludeSpellingBases.map((b) => String(b || "")) : []
  );
  let usedSpellingBases = null;

  const stages = SP_STAGES.filter((st) => selectedSet.has(st.id)).map((st) => {
    const rawItems = pickStageItems(st, excludeSet);
    if (st.variant === "spell") {
      usedSpellingBases = rawItems.map((it) => it.base);
    }
    const followUpCount = rawItems.filter((it) => !!it.followUp).length;
    const polarities = buildPolarities(followUpCount);
    let pIdx = 0;

    const questions = rawItems.map((it) => {
      const followUp = it.followUp
        ? (st.mode === "type"
            ? buildTypeFollowUp(it.followUp, polarities[pIdx++])
            : buildChipFollowUp(it.followUp, polarities[pIdx++]))
        : null;

      if (st.mode === "type") {
        return {
          mode: "type",
          label: it.label || "",
          segments: it.segments.slice(),
          blanks: it.blanks.map((b) => ({
            hint: b.hint,
            answer: b.answer,
            accept: (b.accept || [b.answer]).map(normalizeTypedAnswer),
          })),
          followUp,
        };
      }
      const options = it.options.length === 2 ? shufflePair(it.options) : shuffle(it.options);
      return {
        mode: "chips",
        variant: st.variant || null,
        base: it.base || null,
        rule: it.rule || null,
        before: it.before || "",
        after: it.after || "",
        options,
        answer: it.answer,
        correctIndex: options.indexOf(it.answer),
        form: it.form || null,
        followUp,
      };
    });

    return {
      id: st.id,
      part: st.part,
      mode: st.mode,
      variant: st.variant || null,
      title: st.title,
      shortTitle: st.shortTitle,
      instruction: st.instruction,
      maxCorrect: questions.reduce((acc, q) => acc + 1 + (q.followUp ? 1 : 0), 0),
      questions,
    };
  });

  const scores = {};
  playerIds.forEach((id) => {
    scores[id] = emptyScore(stages.length);
  });

  const firstStage = stages[0];
  const firstLimit = stageTimeLimitFor(limit, firstStage, "question");
  const now = Date.now();
  return {
    type: "simple-present",
    phase: "playing", // playing | reveal | stage-summary | finished
    step: "question", // question | followup
    status: "playing", // playing | finished
    timeLimit: limit,
    currentTimeLimit: firstLimit,
    selectedStageIds: selectedIds,
    usedSpellingBases,
    stages,
    stageIndex: 0,
    questionIndex: 0,
    totalQuestionsInGame: stages.reduce((acc, s) => acc + s.questions.length, 0),
    totalPromptsInGame: stages.reduce((acc, s) => acc + s.maxCorrect, 0),
    answers: {},
    scores,
    qStartedAt: now,
    qEndsAt: now + firstLimit * 1000,
    revealAnswer: null,
  };
}

function currentStageObj(game) {
  return game.stages[game.stageIndex] || game.stages[0];
}

function currentQuestionObj(game) {
  const st = game.stages[game.stageIndex];
  if (!st) return null;
  return st.questions[game.questionIndex] || null;
}

function activePromptObj(game) {
  const q = currentQuestionObj(game);
  if (!q) return null;
  if (game.step === "followup" && q.followUp) return q.followUp;
  return q;
}

function completedParentText(q) {
  if (!q) return "";
  if (q.mode === "type") {
    let out = "";
    for (let i = 0; i < q.segments.length; i++) {
      out += q.segments[i];
      if (i < q.blanks.length) out += q.blanks[i].answer;
    }
    return out;
  }
  return (q.before || "") + q.answer + (q.after || "");
}

export function publicRankings(game, players, stageIndex = game.stageIndex) {
  const stageCount = game.stages.length;
  const rows = players.map((p) => {
    const s = game.scores[p.id] || emptyScore(stageCount);
    return {
      playerId: p.id,
      displayName: p.displayName || p.username || "Player",
      connected: p.connected !== false,
      totalPoints: s.totalPoints,
      totalCorrect: s.totalCorrect,
      totalAnswered: s.totalAnswered,
      stagePoints: s.stagePoints[stageIndex] || 0,
      stageCorrect: s.stageCorrect[stageIndex] || 0,
      streak: s.streak,
      bestStreak: s.bestStreak,
      answered: !!game.answers[p.id],
      lastCorrect: game.answers[p.id] ? !!game.answers[p.id].correct : null,
      lastPoints: game.answers[p.id] ? game.answers[p.id].points : 0,
    };
  });

  if (game.phase === "stage-summary") {
    rows.sort(
      (a, b) =>
        b.stagePoints - a.stagePoints ||
        b.totalPoints - a.totalPoints ||
        b.stageCorrect - a.stageCorrect ||
        a.displayName.localeCompare(b.displayName)
    );
  } else {
    rows.sort(
      (a, b) =>
        b.totalPoints - a.totalPoints ||
        b.totalCorrect - a.totalCorrect ||
        b.bestStreak - a.bestStreak ||
        a.displayName.localeCompare(b.displayName)
    );
  }

  return rows.map((row, idx) => ({ ...row, rank: idx + 1 }));
}

export function publicSimplePresentState(game, players) {
  const stage = currentStageObj(game);
  const q = currentQuestionObj(game);
  const prompt = activePromptObj(game);
  const showAnswer = game.phase === "reveal";
  const isFollowUp = game.step === "followup" && !!(q && q.followUp);

  let pubQ = null;
  if (prompt) {
    if (prompt.mode === "type") {
      pubQ = {
        mode: "type",
        step: isFollowUp ? "followup" : "question",
        label: prompt.label,
        segments: prompt.segments,
        blanks: prompt.blanks.map((b) => ({
          hint: b.hint,
          answer: showAnswer ? b.answer : undefined,
        })),
        hasFollowUp: !!(q && q.followUp),
        parentQuestion: isFollowUp ? completedParentText(q) : null,
      };
    } else {
      pubQ = {
        mode: "chips",
        variant: prompt.variant || null,
        base: prompt.base || null,
        rule: showAnswer ? (prompt.rule || null) : undefined,
        step: isFollowUp ? "followup" : "question",
        before: prompt.before,
        after: prompt.after,
        options: prompt.options,
        form: prompt.form,
        answer: showAnswer ? prompt.answer : undefined,
        hasFollowUp: !!(q && q.followUp),
        parentQuestion: isFollowUp ? completedParentText(q) : null,
      };
    }
  }

  return {
    type: "simple-present",
    phase: game.phase,
    step: isFollowUp ? "followup" : "question",
    status: game.status,
    timeLimit: game.currentTimeLimit || stageTimeLimitFor(game.timeLimit, stage, game.step),
    baseTimeLimit: game.timeLimit,
    selectedStageIds: game.selectedStageIds || SP_ALL_STAGE_IDS.slice(),
    stageIndex: game.stageIndex,
    totalStages: game.stages.length,
    totalQuestionsInGame: game.totalQuestionsInGame || game.stages.reduce((a, s) => a + s.questions.length, 0),
    totalPromptsInGame: game.totalPromptsInGame || game.stages.reduce((a, s) => a + (s.maxCorrect || s.questions.length), 0),
    stage: {
      id: stage.id,
      part: stage.part,
      mode: stage.mode,
      title: stage.title,
      shortTitle: stage.shortTitle,
      instruction: stage.instruction,
      totalQuestions: stage.questions.length,
      maxCorrect: stage.maxCorrect || stage.questions.length,
    },
    questionIndex: game.questionIndex,
    totalQuestions: stage.questions.length,
    question: pubQ,
    qStartedAt: game.qStartedAt,
    qEndsAt: game.qEndsAt,
    rankings: publicRankings(game, players, game.stageIndex),
    answeredCount: Object.keys(game.answers).length,
    connectedCount: players.filter((p) => p.connected !== false).length,
    hasNextStage: game.stageIndex + 1 < game.stages.length,
    nextStageTitle:
      game.stageIndex + 1 < game.stages.length
        ? game.stages[game.stageIndex + 1].title
        : null,
    nextStagePart:
      game.stageIndex + 1 < game.stages.length
        ? game.stages[game.stageIndex + 1].part
        : null,
  };
}

export function submitSpAnswer(game, playerId, payload) {
  if (game.status !== "playing" || game.phase !== "playing") {
    return { ok: false, error: "Question is not open right now" };
  }
  const prompt = activePromptObj(game);
  if (!prompt) return { ok: false, error: "No active sentence" };
  if (game.answers[playerId]) {
    return { ok: false, error: "Already answered this prompt" };
  }

  if (!game.scores[playerId]) game.scores[playerId] = emptyScore(game.stages.length);
  const sc = game.scores[playerId];
  const now = Date.now();
  const ms = Math.max(0, now - game.qStartedAt);
  const activeLimit = game.currentTimeLimit || stageTimeLimitFor(game.timeLimit, currentStageObj(game), game.step);
  const windowMs = Math.max(1000, activeLimit * 1000);

  let correct = false;
  let resultDetail = {};

  if (prompt.mode === "type") {
    const rawInputs = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.inputs)
        ? payload.inputs
        : null;
    if (!rawInputs || rawInputs.length !== prompt.blanks.length) {
      return { ok: false, error: "Please fill in every blank" };
    }
    const cleanInputs = rawInputs.map((v) => String(v == null ? "" : v).slice(0, 60));
    const blankResults = prompt.blanks.map((b, idx) => {
      const norm = normalizeTypedAnswer(cleanInputs[idx]);
      return norm.length > 0 && b.accept.includes(norm);
    });
    correct = blankResults.every(Boolean);
    resultDetail = {
      mode: "type",
      step: game.step,
      inputs: cleanInputs,
      blankResults,
      answers: prompt.blanks.map((b) => b.answer),
      answer: prompt.blanks.map((b) => b.answer).join(" / "),
    };
  } else {
    const rawChoice = typeof payload === "object" && payload !== null ? payload.choice : payload;
    const pick = Number(rawChoice);
    if (!Number.isInteger(pick) || pick < 0 || pick >= prompt.options.length) {
      return { ok: false, error: "Choose one of the options" };
    }
    correct = pick === prompt.correctIndex;
    resultDetail = {
      mode: "chips",
      variant: prompt.variant || null,
      rule: prompt.rule || null,
      step: game.step,
      choice: pick,
      answer: prompt.answer,
      chosen: prompt.options[pick],
      form: prompt.form,
    };
  }

  let points = 0;
  sc.totalAnswered += 1;
  sc.stageAnswered[game.stageIndex] += 1;

  if (correct) {
    sc.streak += 1;
    if (sc.streak > sc.bestStreak) sc.bestStreak = sc.streak;
    const speedRatio = Math.max(0, 1 - Math.min(ms, windowMs) / windowMs);
    const speedBonus = Math.round(POINTS_SPEED_MAX * speedRatio);
    const streakBonus = Math.min(POINTS_STREAK_CAP, (sc.streak - 1) * POINTS_STREAK_STEP);
    points = POINTS_BASE + speedBonus + streakBonus;
    sc.totalPoints += points;
    sc.totalCorrect += 1;
    sc.stagePoints[game.stageIndex] += points;
    sc.stageCorrect[game.stageIndex] += 1;
  } else {
    sc.streak = 0;
  }

  game.answers[playerId] = {
    correct,
    points,
    streak: sc.streak,
    ms,
    ...resultDetail,
  };

  return {
    ok: true,
    correct,
    points,
    streak: sc.streak,
    ...resultDetail,
  };
}

export function allSpAnswered(game, connectedPlayerIds) {
  if (!connectedPlayerIds.length) return false;
  return connectedPlayerIds.every((id) => !!game.answers[id]);
}

export function enterSpReveal(game) {
  if (game.status !== "playing" || game.phase !== "playing") return { ok: false };
  const prompt = activePromptObj(game);
  game.phase = "reveal";
  game.revealAnswer = prompt
    ? (prompt.mode === "type" ? prompt.blanks.map((b) => b.answer).join(" / ") : prompt.answer)
    : null;
  return { ok: true, answer: game.revealAnswer };
}

export function advanceSpQuestion(game) {
  if (game.status !== "playing") return { ok: false, done: true };
  const stage = game.stages[game.stageIndex];
  if (!stage) {
    game.phase = "finished";
    game.status = "finished";
    return { ok: true, state: "finished" };
  }

  const curQ = currentQuestionObj(game);

  // If this question has a follow-up short answer, transition straight to it!
  if (game.step === "question" && curQ && curQ.followUp) {
    game.step = "followup";
    game.answers = {};
    game.revealAnswer = null;
    game.phase = "playing";
    const activeLimit = stageTimeLimitFor(game.timeLimit, stage, "followup");
    game.currentTimeLimit = activeLimit;
    const now = Date.now();
    game.qStartedAt = now;
    game.qEndsAt = now + activeLimit * 1000;
    return { ok: true, state: "playing", step: "followup" };
  }

  game.step = "question";
  game.answers = {};
  game.revealAnswer = null;

  if (game.questionIndex + 1 < stage.questions.length) {
    game.questionIndex += 1;
    game.phase = "playing";
    const activeLimit = stageTimeLimitFor(game.timeLimit, stage, "question");
    game.currentTimeLimit = activeLimit;
    const now = Date.now();
    game.qStartedAt = now;
    game.qEndsAt = now + activeLimit * 1000;
    return { ok: true, state: "playing", step: "question" };
  }

  if (game.stageIndex + 1 < game.stages.length) {
    game.phase = "stage-summary";
    return { ok: true, state: "stage-summary" };
  }

  game.phase = "finished";
  game.status = "finished";
  return { ok: true, state: "finished" };
}

export function startSpNextStage(game) {
  if (game.status !== "playing" || game.phase !== "stage-summary") {
    return { ok: false, error: "Not waiting between parts" };
  }
  if (game.stageIndex + 1 >= game.stages.length) {
    game.phase = "finished";
    game.status = "finished";
    return { ok: true, state: "finished" };
  }
  game.stageIndex += 1;
  game.questionIndex = 0;
  game.step = "question";
  game.answers = {};
  game.revealAnswer = null;
  game.phase = "playing";
  const nextStage = currentStageObj(game);
  const activeLimit = stageTimeLimitFor(game.timeLimit, nextStage, "question");
  game.currentTimeLimit = activeLimit;
  const now = Date.now();
  game.qStartedAt = now;
  game.qEndsAt = now + activeLimit * 1000;
  return { ok: true, state: "playing", step: "question" };
}

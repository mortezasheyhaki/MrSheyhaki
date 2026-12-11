/**
 * Tic-Tac-Toe (Should) — 2-player server-authoritative game logic.
 *
 * Flow:
 * 1. phase = "rps": Both players choose rock | paper | scissors.
 *    - Tie -> bump rps.round, show reveal + rpsNote, let both pick again.
 *    - Win -> set xId = winner, symbols = { winner: "X", loser: "O" },
 *      show reveal briefly, then move to phase = "turn".
 * 2. phase = "turn":
 *    - stage = "answer": activeId answers a Should question (choice or order) or skips (ttt:cant).
 *      Correct -> markBy = activeId. Wrong / pass -> markBy = opponentId.
 *    - stage = "mark": markBy places their symbol on an empty board cell (0..8).
 *      Win line -> phase = "over", winnerId = markBy, winLine = [...].
 *      Board full -> phase = "over", winnerId = "draw".
 *      Otherwise -> next turn, alternating activeId.
 */

const HANDS = ["rock", "paper", "scissors"];
const BEATS = {
  rock: "scissors",
  paper: "rock",
  scissors: "paper",
};

export const LINES_WIN = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const CHOICE_QUESTIONS = [
  {
    type: "choice",
    subject: "She has a bad headache.",
    note: "advice",
    q: "Should she take some medicine?",
    hint: "Yes, …",
    options: ["Yes, she should.", "No, she shouldn't."],
    correct: 0,
  },
  {
    type: "choice",
    subject: "He has a math exam tomorrow.",
    note: "advice",
    q: "Should he play video games all night?",
    hint: "No, …",
    options: ["Yes, he should.", "No, he shouldn't."],
    correct: 1,
  },
  {
    type: "choice",
    subject: "It's raining outside.",
    note: "advice",
    q: "Should I take an umbrella?",
    hint: "Yes, …",
    options: ["Yes, you should.", "No, you shouldn't."],
    correct: 0,
  },
  {
    type: "choice",
    subject: "Your friend is very tired.",
    note: "advice",
    q: "Should she go to bed early?",
    hint: "Yes, …",
    options: ["Yes, she should.", "No, she shouldn't."],
    correct: 0,
  },
  {
    type: "choice",
    subject: "I want to learn English faster.",
    note: "advice",
    q: "Should I practice speaking every day?",
    hint: "Yes, …",
    options: ["Yes, you should.", "No, you shouldn't."],
    correct: 0,
  },
  {
    type: "choice",
    subject: "My brother has a toothache.",
    note: "advice",
    q: "Should he eat lots of candy?",
    hint: "No, …",
    options: ["Yes, he should.", "No, he shouldn't."],
    correct: 1,
  },
  {
    type: "choice",
    subject: "The traffic light is red.",
    note: "safety",
    q: "Should cars cross the street now?",
    hint: "No, …",
    options: ["Yes, they should.", "No, they shouldn't."],
    correct: 1,
  },
  {
    type: "choice",
    subject: "We are going to the airport soon.",
    note: "travel",
    q: "Should we check our passports before we leave?",
    hint: "Yes, …",
    options: ["Yes, we should.", "No, we shouldn't."],
    correct: 0,
  },
  {
    type: "choice",
    subject: "Tom forgot his coat on a cold day.",
    note: "advice",
    q: "Should he stay outside for two hours without a jacket?",
    hint: "No, …",
    options: ["Yes, he should.", "No, he shouldn't."],
    correct: 1,
  },
  {
    type: "choice",
    subject: "You want to stay healthy.",
    note: "health",
    q: "Should you drink plenty of water every day?",
    hint: "Yes, …",
    options: ["Yes, I should.", "No, I shouldn't."],
    correct: 0,
  },
];

const ORDER_QUESTIONS = [
  {
    type: "order",
    b: "Yes, you should see a doctor.",
    words: ["Should", "I", "see", "a", "doctor?"],
  },
  {
    type: "order",
    b: "You should wear a warm coat.",
    words: ["What", "should", "I", "wear", "today?"],
  },
  {
    type: "order",
    b: "No, she shouldn't go to school.",
    words: ["Should", "she", "go", "to", "school?"],
  },
  {
    type: "order",
    b: "He should study harder for the test.",
    words: ["What", "should", "he", "do", "now?"],
  },
  {
    type: "order",
    b: "Yes, we should leave at 7 o'clock.",
    words: ["Should", "we", "leave", "at", "7?"],
  },
  {
    type: "order",
    b: "You shouldn't eat fast food every day.",
    words: ["You", "shouldn't", "eat", "fast", "food."],
  },
  {
    type: "order",
    b: "No, they shouldn't shout in the library.",
    words: ["Should", "they", "be", "quiet", "here?"],
  },
  {
    type: "order",
    b: "She should drink some warm tea.",
    words: ["She", "should", "drink", "warm", "tea."],
  },
];

const PC_VS_SP_QUESTIONS = [
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Situation: ",
    subject: "I can't talk right now.",
    note: "happening now",
    q: "Because I ______ lunch at the moment.",
    hint: "happening right now",
    options: ["am having", "have"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Routine: ",
    subject: "Every Wednesday after school.",
    note: "habit",
    q: "Which sentence is correct?",
    hint: "weekly routine",
    options: [
      "I usually play football after school on Wednesdays.",
      "I'm usually playing football after school on Wednesdays.",
    ],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Time words: ",
    subject: "always · never · now",
    note: "grammar rule",
    q: "Which word is NOT used with the Simple Present?",
    hint: "right now",
    options: ["now", "always"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Time words: ",
    subject: "Today · Sometimes · Now",
    note: "grammar rule",
    q: "Which word is NOT used with the Present Continuous?",
    hint: "frequency",
    options: ["Today", "Sometimes"],
    correct: 1,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Compare: ",
    subject: "Routine vs. today",
    note: "contrast",
    q: "I usually ______ jeans, but today I ______ a suit.",
    hint: "usually vs. today",
    options: ["wear / am wearing", "am wearing / wear"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Fix the mistake: ",
    subject: "I'm not knowing how to cook.",
    note: "stative verb",
    q: "Choose the correct sentence:",
    hint: "'know' is not continuous",
    options: ["I don't know how to cook.", "I'm not know how to cook."],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Fix the mistake: ",
    subject: "Sarah and Michael watching a film.",
    note: "plural subject",
    q: "Choose the correct sentence:",
    hint: "Sarah and Michael = they",
    options: ["Sarah and Michael are watching a film.", "Sarah and Michael is watching a film."],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Fact: ",
    subject: "Lilly hates cake, except today.",
    note: "contrast",
    q: "Lilly doesn't usually eat cake, but today she ______ chocolate cake.",
    hint: "today = now",
    options: ["is eating", "eats"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Fix the mistake: ",
    subject: "Who are George live with?",
    note: "question",
    q: "Choose the correct question:",
    hint: "George = he",
    options: ["Who does George live with?", "Who is George live with?"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Context: ",
    subject: "Look! Listen! Right now!",
    note: "now",
    q: "Emma and Jack ______ for their exam at the moment.",
    hint: "happening now",
    options: ["are studying", "study"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Permanent vs. Temporary: ",
    subject: "I live in a small city in France.",
    note: "meaning",
    q: "Why does this sentence use Simple Present?",
    hint: "always true",
    options: ["It's a permanent fact / routine.", "It's happening only right now."],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Present Continuous vs Simple Present",
    subjectPrefix: "Finish the sentence: ",
    subject: "I'm not in the office today because...",
    note: "temporary",
    q: "Choose the best ending:",
    hint: "today",
    options: ["... I'm visiting my aunt.", "... I visiting my aunt."],
    correct: 0,
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Order the question about right now.",
    bPrefix: "B: ",
    b: "I'm doing my homework right now.",
    words: ["What", "are", "you", "doing", "now?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Order the daily routine question.",
    bPrefix: "B: ",
    b: "She goes to school near downtown.",
    words: ["Where", "does", "Lana", "go", "daily?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Order the Present Continuous sentence.",
    bPrefix: "Context: ",
    b: "Look! The children are in the kitchen.",
    words: ["They", "are", "making", "dinner", "now."],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Order the Present Continuous question.",
    bPrefix: "B: ",
    b: "They are going to the library.",
    words: ["Where", "are", "your", "friends", "going?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Order the Simple Present negative sentence.",
    bPrefix: "Context: ",
    b: "A daily habit",
    words: ["I", "don't", "watch", "TV", "daily."],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Order the Present Continuous contrast sentence.",
    bPrefix: "Context: ",
    b: "Today is different from normal.",
    words: ["She", "is", "wearing", "jeans", "today."],
  },
];

const SIMPLE_PRESENT_QUESTIONS = [
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ in a small apartment?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "place to stay",
    options: ["live", "drink"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ tea in the evening?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "tea or coffee",
    options: ["eat", "drink"],
    correct: 1,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ fruit every day?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "healthy food",
    options: ["eat", "listen"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ to rock or pop music?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "with headphones",
    options: ["watch", "listen"],
    correct: 1,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ English and Spanish?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "languages",
    options: ["speak", "need"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ breakfast with your family?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "meals / pets / things",
    options: ["have", "work"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ shows on Netflix or YouTube videos?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "screen / TV",
    options: ["read", "watch"],
    correct: 1,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ the news or magazines?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "newspapers / books",
    options: ["read", "eat"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ to a gym or English class?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "travel to a place",
    options: ["go", "like"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Verb phrases",
    subjectPrefix: "Question: ",
    subject: "Do you ______ a new phone or new clothes?",
    note: "5.13 vocab",
    q: "Choose the right verb:",
    hint: "something necessary",
    options: ["need", "listen"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Questions",
    subjectPrefix: "Complete: ",
    subject: "______ your sister work in a bank?",
    note: "she",
    q: "Choose Do or Does:",
    hint: "your sister = she",
    options: ["Does", "Do"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Simple Present · Negatives",
    subjectPrefix: "Complete: ",
    subject: "I ______ study on Saturday afternoons.",
    note: "negative",
    q: "Choose don't or doesn't:",
    hint: "subject = I",
    options: ["don't", "doesn't"],
    correct: 0,
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Make a 'Do you...?' question.",
    bPrefix: "B: ",
    b: "Yes, I live in a small apartment.",
    words: ["Do", "you", "live", "near", "here?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Make a 'Do you...?' question.",
    bPrefix: "B: ",
    b: "Yes, I drink coffee in the morning.",
    words: ["Do", "you", "drink", "coffee", "daily?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Make a 'Do you...?' question.",
    bPrefix: "B: ",
    b: "Yes, I speak three languages.",
    words: ["Do", "you", "speak", "three", "languages?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Make a 'Do you...?' question.",
    bPrefix: "B: ",
    b: "No, I don't work on weekends.",
    words: ["Do", "you", "work", "on", "weekends?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Make a 'Do you...?' question.",
    bPrefix: "B: ",
    b: "Yes, I have a blue car.",
    words: ["Do", "you", "have", "a", "car?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Make a 'Do you...?' question.",
    bPrefix: "B: ",
    b: "Yes, I watch shows on Netflix.",
    words: ["Do", "you", "watch", "Netflix", "shows?"],
  },
];

const WOULD_YOU_QUESTIONS = [
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to travel around the world?",
    note: "Why?",
    q: "Choose the natural answer with a reason:",
    hint: "travel around the world",
    options: [
      "Yes, I'd love to because I love seeing new countries.",
      "Yes, I am travel because I like.",
    ],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to play in a rock band?",
    note: "Why / Why not?",
    q: "Choose the correct negative reply:",
    hint: "I wouldn't...",
    options: [
      "No, I wouldn't, because I can't play an instrument.",
      "No, I don't would, because music.",
    ],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to write a book?",
    note: "grammar",
    q: "Complete: ______ you like to write a book? Why?",
    hint: "polite question",
    options: ["Would", "Are"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like ______ in a movie?",
    note: "Why or why not?",
    q: "Choose the right verb form:",
    hint: "like + to + verb",
    options: ["to be", "being"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to work in a restaurant? Why not?",
    note: "reason",
    q: "Choose the best reason for 'No, I wouldn't':",
    hint: "Why not?",
    options: [
      "Because the work is too fast and stressful.",
      "Because I love eating fast food.",
    ],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to have a big, fast car?",
    note: "Why / Why not?",
    q: "Choose the correct answer + reason:",
    hint: "Why?",
    options: [
      "Yes, I would, because driving fast is exciting!",
      "Yes, I like, so I wouldn't.",
    ],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to go to painting classes?",
    note: "follow-up",
    q: "After your partner answers Yes or No, what do you ask?",
    hint: "ask for a reason",
    options: ["Why? / Why not?", "Where do you live?"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to learn to play a musical instrument?",
    note: "Why?",
    q: "Yes, I would love to ______ I really enjoy music.",
    hint: "connector for reasons",
    options: ["because", "but"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to be a journalist?",
    note: "Why?",
    q: "Choose the matching reason:",
    hint: "journalist job",
    options: [
      "Yes, because I like interviewing people and writing news.",
      "Yes, because I hate reading articles.",
    ],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to meet a famous person? Why?",
    note: "short answer",
    q: "B: Yes, ______! Because I want a selfie with them.",
    hint: "short reply",
    options: ["I would", "I do"],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to play soccer for the New England Revolution?",
    note: "Why?",
    q: "Choose the right answer:",
    hint: "soccer team",
    options: [
      "Yes, I would! Because soccer is my favorite sport.",
      "No, I would, because I love soccer.",
    ],
    correct: 0,
  },
  {
    type: "choice",
    metaLabel: "Would you like to...? & Why",
    subjectPrefix: "A: ",
    subject: "Would you like to work for a computer company or take cooking lessons?",
    note: "grammar",
    q: "Would you like ______ Chinese or live in a different country?",
    hint: "to + base verb",
    options: ["to learn", "learning"],
    correct: 0,
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Build the 'Would you like to...?' question.",
    bPrefix: "Follow-up: ",
    b: "Yes, I would! Because I want to see the world.",
    words: ["Would", "you", "like", "to", "travel?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Build the 'Would you like to...?' question.",
    bPrefix: "Follow-up: ",
    b: "Why? Because I love reading and stories!",
    words: ["Would", "you", "write", "a", "book?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Build the 'Would you like to...?' question.",
    bPrefix: "Follow-up: ",
    b: "Yes, I would love to learn Chinese!",
    words: ["Would", "you", "like", "to", "learn?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Build the 'Would you like to...?' question.",
    bPrefix: "Follow-up: ",
    b: "No, I wouldn't! Why not? It looks difficult.",
    words: ["Would", "you", "be", "a", "journalist?"],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Put the 'Why?' reason answer in order.",
    bPrefix: "Question: ",
    b: "Would you like to take cooking lessons? Why?",
    words: ["Yes,", "because", "I", "love", "cooking."],
  },
  {
    type: "order",
    metaLabel: "Put the words in order",
    promptHint: "Put the 'Why not?' reason answer in order.",
    bPrefix: "Question: ",
    b: "Would you like to live in a different country? Why not?",
    words: ["No,", "because", "I", "miss", "home."],
  },
];

export const TTT_DEFAULT_TOPIC = "should";

export const TTT_TOPICS = {
  should: {
    id: "should",
    title: "Should",
    questions: [...CHOICE_QUESTIONS, ...ORDER_QUESTIONS],
  },
  "present-continuous-vs-simple-present": {
    id: "present-continuous-vs-simple-present",
    title: "Present Continuous vs Simple Present",
    questions: PC_VS_SP_QUESTIONS,
  },
  "simple-present": {
    id: "simple-present",
    title: "Simple Present",
    questions: SIMPLE_PRESENT_QUESTIONS,
  },
  "would-you": {
    id: "would-you",
    title: "Would You",
    questions: WOULD_YOU_QUESTIONS,
  },
};

export const TTT_TOPIC_LIST = Object.values(TTT_TOPICS).map((t) => ({
  id: t.id,
  title: t.title,
  count: t.questions.length,
}));

export function normalizeTttTopicId(topic) {
  return topic && TTT_TOPICS[topic] ? topic : TTT_DEFAULT_TOPIC;
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestion(raw) {
  if (raw.type === "choice") {
    return {
      type: "choice",
      metaLabel: raw.metaLabel || null,
      subjectPrefix: raw.subjectPrefix != null ? raw.subjectPrefix : "A: ",
      subject: raw.subject,
      note: raw.note || "",
      q: raw.q,
      hint: raw.hint,
      options: raw.options.slice(),
      correct: raw.correct,
      revealText: raw.options[raw.correct],
    };
  }
  // Word order question: guarantee chips are shuffled differently from solved order when length > 1
  let chips = shuffle(raw.words);
  if (raw.words.length > 1 && chips.join(" ") === raw.words.join(" ")) {
    chips = raw.words.slice(1).concat(raw.words[0]);
  }
  const answerText = raw.words.join(" ");
  return {
    type: "order",
    metaLabel: raw.metaLabel || null,
    promptHint: raw.promptHint || null,
    bPrefix: raw.bPrefix != null ? raw.bPrefix : "B: ",
    b: raw.b,
    chips,
    answerText,
    revealText: answerText,
  };
}

function createDeck(topicId) {
  const bank = TTT_TOPICS[normalizeTttTopicId(topicId)].questions;
  return shuffle(bank).map(buildQuestion);
}

function publicQuestion(q, number, total) {
  if (!q) return null;
  if (q.type === "choice") {
    return {
      type: "choice",
      number,
      total,
      metaLabel: q.metaLabel || null,
      subjectPrefix: q.subjectPrefix != null ? q.subjectPrefix : "A: ",
      subject: q.subject,
      note: q.note,
      q: q.q,
      hint: q.hint,
      options: q.options,
    };
  }
  return {
    type: "order",
    number,
    total,
    metaLabel: q.metaLabel || null,
    promptHint: q.promptHint || null,
    bPrefix: q.bPrefix != null ? q.bPrefix : "B: ",
    b: q.b,
    chips: q.chips,
  };
}

export function createTttShouldState(playerIds, topic = TTT_DEFAULT_TOPIC) {
  if (!Array.isArray(playerIds) || playerIds.length !== 2) {
    throw new Error("Tic-Tac-Toe needs exactly 2 players");
  }
  const topicId = normalizeTttTopicId(topic);
  const meta = TTT_TOPICS[topicId];
  const deck = createDeck(topicId);
  return {
    type: "tictactoe-should",
    topic: topicId,
    topicTitle: meta.title,
    playerIds: playerIds.slice(0, 2),
    phase: "rps", // rps | turn | over
    symbols: {}, // playerId -> "X" | "O"
    xId: null,
    board: Array(9).fill(null),
    winLine: null,
    winnerId: null,
    rps: {
      round: 1,
      choices: {}, // internal secret map: playerId -> rock|paper|scissors
      reveal: null, // populated once both lock in
    },
    rpsNote: "",
    deck,
    qIndex: 0,
    turnNumber: 1,
    totalQuestions: deck.length,
    turn: null,
  };
}

export function publicTttState(game) {
  if (!game || game.type !== "tictactoe-should") return null;
  const chosen = {};
  game.playerIds.forEach((id) => {
    chosen[id] = !!game.rps.choices[id];
  });

  let turn = null;
  if (game.turn) {
    turn = {
      number: game.turn.number,
      total: game.turn.total,
      stage: game.turn.stage,
      activeId: game.turn.activeId,
      markBy: game.turn.markBy,
      result: game.turn.result,
      reveal: game.turn.reveal,
      question: publicQuestion(game.turn.questionFull, game.turn.number, game.turn.total),
    };
  }

  const topicId = normalizeTttTopicId(game.topic);
  return {
    type: game.type,
    topic: topicId,
    topicTitle: game.topicTitle || TTT_TOPICS[topicId].title,
    phase: game.phase,
    symbols: { ...game.symbols },
    xId: game.xId,
    board: game.board.slice(),
    winLine: game.winLine ? game.winLine.slice() : null,
    winnerId: game.winnerId,
    rps: {
      round: game.rps.round,
      chosen,
      reveal: game.rps.reveal ? { ...game.rps.reveal } : null,
    },
    rpsNote: game.rpsNote,
    turn,
  };
}

export function submitRps(game, playerId, choice) {
  if (!game || game.phase !== "rps") {
    return { ok: false, error: "Rock Paper Scissors is not active" };
  }
  if (!game.playerIds.includes(playerId)) {
    return { ok: false, error: "You are not a player in this match" };
  }
  if (game.xId) {
    return { ok: false, error: "First player already decided" };
  }
  if (!HANDS.includes(choice)) {
    return { ok: false, error: "Choose rock, paper, or scissors" };
  }
  if (game.rps.choices[playerId]) {
    return { ok: false, error: "You already locked in" };
  }

  // Starting a fresh round clears the previous tie reveal
  if (Object.keys(game.rps.choices).length === 0) {
    game.rps.reveal = null;
    game.rpsNote = "";
  }

  game.rps.choices[playerId] = choice;

  const [p1, p2] = game.playerIds;
  const c1 = game.rps.choices[p1];
  const c2 = game.rps.choices[p2];

  if (!c1 || !c2) {
    return { ok: true, resolved: false, tie: false };
  }

  const reveal = { [p1]: c1, [p2]: c2 };
  if (c1 === c2) {
    game.rps.round += 1;
    game.rps.choices = {};
    game.rps.reveal = reveal;
    game.rpsNote = "Tie! Choose again.";
    return { ok: true, resolved: true, tie: true };
  }

  const winner = BEATS[c1] === c2 ? p1 : p2;
  const loser = winner === p1 ? p2 : p1;
  game.xId = winner;
  game.symbols = { [winner]: "X", [loser]: "O" };
  game.rps.reveal = reveal;
  game.rpsNote = "";
  return { ok: true, resolved: true, tie: false, winner };
}

function getNextQuestion(game) {
  if (game.qIndex >= game.deck.length) {
    game.deck = createDeck(game.topic);
    game.qIndex = 0;
  }
  const q = game.deck[game.qIndex];
  game.qIndex += 1;
  return q;
}

export function startTurnPhase(game) {
  if (!game || game.phase !== "rps" || !game.xId) {
    return { ok: false, error: "Cannot start turns yet" };
  }
  game.phase = "turn";
  game.turnNumber = 1;
  game.turn = {
    number: 1,
    total: game.totalQuestions,
    stage: "answer",
    activeId: game.xId,
    markBy: null,
    result: null,
    reveal: null,
    questionFull: getNextQuestion(game),
  };
  return { ok: true };
}

function opponentOf(game, playerId) {
  return game.playerIds[0] === playerId ? game.playerIds[1] : game.playerIds[0];
}

export function submitAnswer(game, playerId, payload = {}) {
  if (!game || game.phase !== "turn" || !game.turn) {
    return { ok: false, error: "No active turn" };
  }
  if (game.turn.stage !== "answer") {
    return { ok: false, error: "Waiting for a mark on the board" };
  }
  if (game.turn.activeId !== playerId) {
    return { ok: false, error: "Not your turn to answer" };
  }

  const q = game.turn.questionFull;
  let correct = false;
  if (q.type === "choice") {
    const idx = Number(payload.choice);
    if (!Number.isInteger(idx) || idx < 0 || idx >= q.options.length) {
      return { ok: false, error: "Choose an answer option" };
    }
    correct = idx === q.correct;
  } else {
    const order = Array.isArray(payload.order) ? payload.order : null;
    if (!order || order.length !== q.chips.length) {
      return { ok: false, error: "Put all words in order" };
    }
    const seen = new Set(order.map(Number));
    if (seen.size !== q.chips.length) {
      return { ok: false, error: "Invalid word selection" };
    }
    const built = order
      .map((idx) => q.chips[Number(idx)])
      .filter((w) => typeof w === "string")
      .join(" ");
    correct = built === q.answerText;
  }

  game.turn.stage = "mark";
  game.turn.result = correct ? "correct" : "wrong";
  game.turn.reveal = q.revealText;
  game.turn.markBy = correct ? playerId : opponentOf(game, playerId);
  return { ok: true, correct };
}

export function cantAnswer(game, playerId) {
  if (!game || game.phase !== "turn" || !game.turn) {
    return { ok: false, error: "No active turn" };
  }
  if (game.turn.stage !== "answer") {
    return { ok: false, error: "Waiting for a mark on the board" };
  }
  if (game.turn.activeId !== playerId) {
    return { ok: false, error: "Not your turn to answer" };
  }
  game.turn.stage = "mark";
  game.turn.result = "pass";
  game.turn.reveal = game.turn.questionFull.revealText;
  game.turn.markBy = opponentOf(game, playerId);
  return { ok: true };
}

export function markCell(game, playerId, cellRaw) {
  if (!game || game.phase !== "turn" || !game.turn) {
    return { ok: false, error: "No active turn" };
  }
  if (game.turn.stage !== "mark") {
    return { ok: false, error: "Answer the question first" };
  }
  if (game.turn.markBy !== playerId) {
    return { ok: false, error: "Not your turn to mark" };
  }
  const cell = Number(cellRaw);
  if (!Number.isInteger(cell) || cell < 0 || cell > 8) {
    return { ok: false, error: "Invalid square" };
  }
  if (game.board[cell] !== null) {
    return { ok: false, error: "Square is already taken" };
  }

  const sym = game.symbols[playerId];
  game.board[cell] = sym;

  const winLine = LINES_WIN.find(
    ([a, b, c]) => game.board[a] && game.board[a] === game.board[b] && game.board[a] === game.board[c]
  );
  if (winLine) {
    game.phase = "over";
    game.winnerId = playerId;
    game.winLine = winLine;
    return { ok: true, over: true };
  }

  if (game.board.every((v) => v !== null)) {
    game.phase = "over";
    game.winnerId = "draw";
    game.winLine = null;
    return { ok: true, over: true };
  }

  const nextActive = opponentOf(game, game.turn.activeId);
  game.turnNumber += 1;
  game.turn = {
    number: game.turnNumber,
    total: game.totalQuestions,
    stage: "answer",
    activeId: nextActive,
    markBy: null,
    result: null,
    reveal: null,
    questionFull: getNextQuestion(game),
  };
  return { ok: true, over: false };
}

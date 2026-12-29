/*
 * COURSE DATA
 * -----------
 * This is the ONLY file you need to edit to add or change units,
 * lessons, audio tracks, worksheets, or games.
 *
 * The resources/american-english-file/ folder tree is generated
 * FROM this file by tools/generate-resources.js — you never hand-edit
 * the generated index.html files.
 *
 * Teen2Teen data lives under COURSE_DATA["teen2teen"] (levels 1–2).
 * Unit pages under resources/teen-2-teen/ are currently hand-built;
 * keep this file in sync when adding games / worksheets / audio.
 *
 * HOW TO ADD AN AUDIO TRACK
 *   Find the lesson (or Practical English entry) below and add a line
 *   to its `audio` array, e.g.:
 *     { track: "2.02", url: "https://your-host.com/file.mp3" }
 *
 * HOW TO ADD A WORKSHEET OR GAME
 *   Same idea, in the `worksheets` or `games` array:
 *     { title: "Unit 2A Worksheet", url: "https://your-host.com/file.pdf" }
 *     { title: "Vocabulary Match", url: "https://your-host.com/game/" }
 *
 * HOW TO ADD A NEW UNIT
 *   Copy one of the existing unit blocks (e.g. unit 12) and change the
 *   number. Give lessons "a" and "b" a name and empty resource arrays. (Level 1 also has "c".)
 *
 * After editing this file, run:
 *   node tools/generate-resources.js
 * and commit the regenerated files along with this one.
 */

function emptyLesson(name) {
  return { name: name || "", audio: [], games: [], worksheets: [] };
}

function makeUnits(count) {
  const units = {};
  for (let i = 1; i <= count; i++) {
    units[i] = {
      name: "",
      lessons: {
        a: emptyLesson(""),
        b: emptyLesson(""),
      },
    };
  }
  return units;
}

function makePracticalEnglish(count) {
  const pe = {};
  for (let i = 1; i <= count; i++) {
    pe[i] = emptyLesson("");
  }
  return pe;
}

const COURSE_DATA = {
  "american-english-file": {
    label: "American English File",
    edition: "3rd Edition.",
    lockedLevels: ["2", "3", "4", "5"],
    levels: {
      starter: {
        label: "Starter",
        units: makeUnits(12),
        practicalEnglish: makePracticalEnglish(6),
      },
      "1": {
        label: "1",
        units: makeUnits(12),
        practicalEnglish: makePracticalEnglish(6),
      },
    },
  },
};

// Real data carried over from the existing site (Starter, Unit 1, Lesson A audio).
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.a.audio = [
  { track: "1.02", url: "https://cdn.imgurl.ir/uploads/w71668_AEF3e_Starter_SB_1.02.mp3" },
  { track: "1.03", url: "https://cdn.imgurl.ir/uploads/m951975_AEF3e_Starter_SB_1.03.mp3" },
  { track: "1.04", url: "https://cdn.imgurl.ir/uploads/z820121_AEF3e_Starter_SB_1.04.mp3" },
  { track: "1.05", url: "https://cdn.imgurl.ir/uploads/f290301_AEF3e_Starter_SB_1.05.mp3" },
  { track: "1.06", url: "https://cdn.imgurl.ir/uploads/f820759_AEF3e_Starter_SB_1.06.mp3" },
  { track: "1.07", url: "https://cdn.imgurl.ir/uploads/d211558_AEF3e_Starter_SB_1.07.mp3" },
  { track: "1.08", url: "https://cdn.imgurl.ir/uploads/v77740_AEF3e_Starter_SB_1.08.mp3" },
  { track: "1.09", url: "https://cdn.imgurl.ir/uploads/u785010_AEF3e_Starter_SB_1.09.mp3" },
  { track: "1.10", url: "https://cdn.imgurl.ir/uploads/j73093_AEF3e_Starter_SB_1.10.mp3" },
  { track: "1.11", url: "https://cdn.imgurl.ir/uploads/i255101_AEF3e_Starter_SB_1.11.mp3" },
  { track: "1.12", url: "https://cdn.imgurl.ir/uploads/p740968_AEF3e_Starter_SB_1.12.mp3" },
  { track: "1.13", url: "https://cdn.imgurl.ir/uploads/h225688_AEF3e_Starter_SB_1.13.mp3" },
  { track: "1.14", url: "https://cdn.imgurl.ir/uploads/n71037_AEF3e_Starter_SB_1.14.mp3" },
  { track: "1.15", url: "https://cdn.imgurl.ir/uploads/u890290_AEF3e_Starter_SB_1.15.mp3" },
  { track: "1.1", url: "https://cdn.imgurl.ir/uploads/s8989_.mp3", title: "Unit 1 practice", label: "Workbook" },
  { track: "1.2", url: "https://cdn.imgurl.ir/uploads/m814225_.mp3", title: "Unit 1 practice", label: "Workbook" },
];

// Unit 1A – Games
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.a.games = [
  { title: "I am / I'm · You are / You're", url: "be-i-you/", label: "Grammar" },
  { title: "Sentence Builder · be", url: "sentence-builder-be/", label: "Grammar" },
  { title: "Type the Sentence · be", url: "type-sentences-be/", label: "Grammar" },
  { title: "Listen & Write the Numbers", url: "listen-write-numbers/", label: "Vocabulary" },
  { title: "Select the Day You Hear", url: "listen-select-day/", label: "Vocabulary" },
  { title: "Listen & Write (Days)", url: "listen-write-days/", label: "Vocabulary" },
  { title: "Make Questions", url: "make-questions/", label: "Grammar" },
  { title: "Complete the Dialogues", url: "complete-dialogues/", label: "Grammar" },
  { title: "Order the Days", url: "order-days/", label: "Vocabulary" },
  { title: "Listen & Repeat (Days)", url: "listen-repeat-days/", label: "Pronunciation" },
  { title: "Word Search · Numbers & Days", url: "wordsearch-days-numbers/", label: "Vocabulary" },
  { title: "Complete the Conversations", url: "complete-conversations/", label: "Grammar" },
  { title: "Are you…?", url: "are-you/", label: "Grammar" },
  { title: "AI Hello Chat · Speak & Type", url: "ai-hello-chat/", label: "Speaking" },
];

// Unit 1A – Worksheets
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.a.worksheets = [
  { title: "Grammar · verb be (I and you)", url: "1a-grammar-verb-be.pdf" },
  { title: "Vocabulary · Numbers 0–10 and days", url: "1a-vocabulary-numbers-days.pdf" },
  { title: "Communicative · Are you…?", url: "1a-communicative-are-you.pdf" },
];

// Unit 1B – Audio (World music)
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.b.audio = [
  { track: "1.16", url: "https://cdn.imgurl.ir/uploads/n952521_AEF3e_Starter_SB_1.16.mp3" },
  { track: "1.17", url: "https://cdn.imgurl.ir/uploads/k492163_AEF3e_Starter_SB_1.17.mp3" },
  { track: "1.18", url: "https://cdn.imgurl.ir/uploads/p047886_AEF3e_Starter_SB_1.18.mp3" },
  { track: "1.19", url: "https://cdn.imgurl.ir/uploads/e4847_AEF3e_Starter_SB_1.19.mp3" },
  { track: "1.20", url: "https://cdn.imgurl.ir/uploads/b793850_AEF3e_Starter_SB_1.20.mp3" },
  { track: "1.21", url: "https://cdn.imgurl.ir/uploads/v649303_AEF3e_Starter_SB_1.21.mp3" },
  { track: "1.22", url: "https://cdn.imgurl.ir/uploads/l480825_AEF3e_Starter_SB_1.22.mp3" },
  { track: "1.23", url: "https://cdn.imgurl.ir/uploads/q9154_AEF3e_Starter_SB_1.23.mp3" },
  { track: "1.24", url: "https://cdn.imgurl.ir/uploads/l096219_AEF3e_Starter_SB_1.24.mp3" },
  { track: "1.25", url: "https://cdn.imgurl.ir/uploads/d757857_AEF3e_Starter_SB_1.25.mp3" },
  { track: "1.26", url: "https://cdn.imgurl.ir/uploads/i000553_AEF3e_Starter_SB_1.26.mp3" },
  { track: "1.27", url: "https://cdn.imgurl.ir/uploads/q8379_AEF3e_Starter_SB_1.27.mp3" },
  { track: "1.28", url: "https://cdn.imgurl.ir/uploads/d413480_AEF3e_Starter_SB_1.28.mp3" },
  { track: "1.29", url: "https://cdn.imgurl.ir/uploads/r208663_AEF3e_Starter_SB_1.29.mp3" },
  { track: "1.30", url: "https://cdn.imgurl.ir/uploads/g784419_AEF3e_Starter_SB_1.30.mp3" },
  { track: "1.31", url: "https://cdn.imgurl.ir/uploads/l648651_AEF3e_Starter_SB_1.31.mp3" },
];

// Unit 1B – Games (World music)
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.b.games = [
  { title: "Match the Songs", url: "match-songs-countries/", label: "Vocabulary" },
  { title: "Match Countries", url: "match-countries/", label: "Vocabulary" },
  { title: "Listen & Write (Countries)", url: "listen-write/", label: "Vocabulary" },
  { title: "Listen & Find (Countries)", url: "listen-find-countries/", label: "Vocabulary" },
  { title: "Unscramble Countries", url: "unscramble-countries/", label: "Vocabulary" },
  { title: "He is / She is / It is", url: "he-she-it-forms/", label: "Grammar" },
  { title: "Complete with be", url: "complete-be-forms/", label: "Grammar" },
  { title: "Listen & Choose · He / She", url: "listen-choose-he-she/", label: "Vocabulary" },
  { title: "Listen & Write · He / She", url: "listen-write-he-she/", label: "Vocabulary" },
  { title: "Is he / she…?", url: "is-he-she/", label: "Grammar" },
  { title: "Where is he / she from?", url: "where-is-he-she-from/", label: "Grammar" },
  { title: "Where from? · Dialogues", url: "where-from-dialogues/", label: "Grammar" },
];

// Unit 2A – Audio (Are you on vacation?)
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.a.audio = [
  { track: "2.01", url: "https://cdn.imgurl.ir/uploads/p666344_AEF3e_Starter_SB_2.01.mp3" },
  { track: "2.02", url: "https://cdn.imgurl.ir/uploads/u449823_AEF3e_Starter_SB_2.02.mp3" },
  { track: "2.03", url: "https://cdn.imgurl.ir/uploads/j881081_AEF3e_Starter_SB_2.03.mp3" },
  { track: "2.04", url: "https://cdn.imgurl.ir/uploads/k50569_AEF3e_Starter_SB_2.04.mp3" },
  { track: "2.05", url: "https://cdn.imgurl.ir/uploads/v941688_AEF3e_Starter_SB_2.05.mp3" },
  { track: "2.06", url: "https://cdn.imgurl.ir/uploads/w563274_AEF3e_Starter_SB_2.06.mp3" },
  { track: "2.07", url: "https://cdn.imgurl.ir/uploads/i21078_AEF3e_Starter_SB_2.07.mp3" },
  { track: "2.08", url: "https://cdn.imgurl.ir/uploads/l364368_AEF3e_Starter_SB_2.08.mp3" },
  { track: "2.09", url: "https://cdn.imgurl.ir/uploads/c295446_AEF3e_Starter_SB_2.09.mp3" },
  { track: "2.10", url: "https://cdn.imgurl.ir/uploads/e272463_AEF3e_Starter_SB_2.10.mp3" },
  { track: "2.11", url: "https://cdn.imgurl.ir/uploads/o21008_AEF3e_Starter_SB_2.11.mp3" },
  { track: "2.12", url: "https://cdn.imgurl.ir/uploads/f62993_AEF3e_Starter_SB_2.12.mp3" },
];

// Unit 2A – Games (Are you on vacation?)
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.a.games = [
  { title: "Sentence Builder · be + nationality", url: "sentence-builder-nationality/", label: "Grammar" },
  { title: "Sentence Builder · be not + nationality", url: "sentence-builder-nationality-negative/", label: "Grammar" },
  { title: "Question Builder · be", url: "sentence-builder-be-questions/", label: "Grammar" },
  { title: "Complete with be", url: "complete-be/", label: "Grammar" },
  { title: "Are you on vacation? · Reading", url: "conversation-reading/", label: "Reading" },
  { title: "I'm from…", url: "from-nationality/", label: "Vocabulary" },
  { title: "Listen Nationalities", url: "listen-nationalities/", label: "Listening" },
  { title: "Match Nationalities", url: "match-nationalities/", label: "Vocabulary" },
  { title: "Nationalities · be", url: "nationality-be/", label: "Grammar" },
  { title: "Pronouns & be · Practice", url: "pronouns-be-practice/", label: "Grammar" },
  { title: "Sentence Builder · be + −", url: "sentence-builder/", label: "Grammar" },
  { title: "Sentence Match", url: "sentence-match/", label: "Grammar" },
  { title: "Statement → Question", url: "statement-to-question/", label: "Grammar" },
  { title: "You / We / They · Forms", url: "you-we-they-forms/", label: "Grammar" },
];

// Unit 2B – Audio
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.b.audio = [
  { track: "2.13", url: "https://cdn.imgurl.ir/uploads/h445566_AEF3e_Starter_SB_2.13.mp3" },
  { track: "2.14", url: "https://cdn.imgurl.ir/uploads/s08327_AEF3e_Starter_SB_2.14.mp3" },
  { track: "2.15", url: "https://cdn.imgurl.ir/uploads/c2971_AEF3e_Starter_SB_2.15.mp3" },
  { track: "2.16", url: "https://cdn.imgurl.ir/uploads/v944972_AEF3e_Starter_SB_2.16.mp3" },
  { track: "2.17", url: "https://cdn.imgurl.ir/uploads/x355115_AEF3e_Starter_SB_2.17.mp3" },
  { track: "2.18", url: "https://cdn.imgurl.ir/uploads/t409180_AEF3e_Starter_SB_2.18.mp3" },
  { track: "2.19", url: "https://cdn.imgurl.ir/uploads/l795459_AEF3e_Starter_SB_2.19.mp3" },
  { track: "2.20", url: "https://cdn.imgurl.ir/uploads/e83035_AEF3e_Starter_SB_2.20.mp3" },
  { track: "2.21", url: "https://cdn.imgurl.ir/uploads/q414893_AEF3e_Starter_SB_2.21.mp3" },
  { track: "2.22", url: "https://cdn.imgurl.ir/uploads/e04192_AEF3e_Starter_SB_2.22.mp3" },
  { track: "2.23", url: "https://cdn.imgurl.ir/uploads/o337724_AEF3e_Starter_SB_2.23.mp3" },
  { track: "2.24", url: "https://cdn.imgurl.ir/uploads/459_AEF3e_Starter_SB_2.24.mp3" },
  { track: "2.25", url: "https://cdn.imgurl.ir/uploads/j252759_AEF3e_Starter_SB_2.25.mp3" },
  { track: "2.26", url: "https://cdn.imgurl.ir/uploads/d22159_AEF3e_Starter_SB_2.26.mp3" },
  { track: "2.27", url: "https://cdn.imgurl.ir/uploads/n08936_AEF3e_Starter_SB_2.27.mp3" },
  { track: "2.28", url: "https://cdn.imgurl.ir/uploads/l32460_AEF3e_Starter_SB_2.28.mp3" },
];

// Unit 2B – Games (That's my bus!)
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.b.games = [
  { title: "Complete the Questions", url: "complete-questions/", label: "Grammar" },
  { title: "Credit Card Form", url: "credit-card-form/", label: "Vocabulary" },
  { title: "Listen & Choose", url: "listen-choose/", label: "Listening" },
  { title: "Listen & Repeat · Question Words", url: "listen-repeat-qw/", label: "Pronunciation" },
  { title: "Listen & Write Numbers", url: "listen-write-numbers/", label: "Vocabulary" },
  { title: "Match Conversations", url: "match-conversations/", label: "Listening" },
  { title: "Match Number 1", url: "match-number-1/", label: "Vocabulary" },
  { title: "Match Number 2", url: "match-number-2/", label: "Vocabulary" },
  { title: "Number Flashcards", url: "number-flashcards/", label: "Vocabulary" },
  { title: "Numbers Practice", url: "numbers-practice/", label: "Vocabulary" },
  { title: "Personal Info", url: "personal-info/", label: "Speaking" },
  { title: "Personal Interview", url: "personal-interview/", label: "Speaking" },
  { title: "Phone Numbers · 3 Parts", url: "phone-3parts/", label: "Vocabulary" },
  { title: "Phone Number", url: "phone-number/", label: "Vocabulary" },
  { title: "Question Words", url: "question-words/", label: "Grammar" },
  { title: "Student Card", url: "student-card/", label: "Vocabulary" },
  { title: "Word Order Questions", url: "word-order-questions/", label: "Grammar" },
  { title: "Choose the question word", url: "question-word-chips/", label: "Grammar" },
];

// Unit 3A – Games (Where are my keys?)
COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.a.games = [
  { title: "Pictures + Words Match", url: "pictures-words-match/", label: "Vocabulary" },
  { title: "A or An Swipe", url: "a-an-swipe/", label: "Grammar" },
  { title: "Plural -s Sound Match", url: "plural-s-sound-match/", label: "Pronunciation" },
  { title: "Say & Snap!", url: "say-and-snap/", label: "Pronunciation" },
  { title: "Plurals Match", url: "plural-match/", label: "Vocabulary" },
  { title: "Singular ↔ Plural Sentences", url: "sing-plur-sentences/", label: "Grammar" },
  { title: "Make Plurals", url: "make-plurals/", label: "Grammar" },
  { title: "What is it?", url: "what-is-it/", label: "Speaking" },
  { title: "Ask & Answer", url: "q-and-a/", label: "Speaking" },
  { title: "What's in Your Bag?", url: "whats-in-your-bag/", label: "Speaking" },
  { title: "Listen & Write", url: "listen-and-write/", label: "Listening" },
  { title: "Listen & Number", url: "listen-number/", label: "Listening" },
  { title: "Listen and Say the Plural", url: "listen-say-plural/", label: "Speaking" },
  { title: "Look & Listen Write", url: "look-listen-write/", label: "Listening" },
  { title: "Unscramble", url: "unscramble/", label: "Vocabulary" },
  { title: "Singular ↔ Plural", url: "sing-plur-match/", label: "Vocabulary" }
];

// Unit 3B – Games (Souvenirs)
COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.b.games = [
  { title: "Souvenirs Match", url: "souvenirs-match/", label: "Vocabulary" },
  { title: "Souvenirs Listen & Choose", url: "souvenirs-listen-choose/", label: "Listening" },
  { title: "Souvenirs Listen & Write", url: "souvenirs-listen-write/", label: "Listening" },
  { title: "Souvenirs Unscramble", url: "souvenirs-unscramble/", label: "Vocabulary" },
  { title: "Listen & Match", url: "listen-match/", label: "Listening" },
  { title: "Sentence Unscramble", url: "sentence-unscramble/", label: "Grammar" },
  { title: "This / That Sentences", url: "this-that-sentences/", label: "Grammar" },
  { title: "Question Builder", url: "question-builder/", label: "Grammar" },
  { title: "This / That Mix", url: "this-that-mix/", label: "Grammar" },
  { title: "Dialogue Completer", url: "dialogue-completer/", label: "Grammar" },
  { title: "Listen & Complete", url: "listen-complete/", label: "Listening" },
  { title: "Souvenirs Shop", url: "souvenirs-shop/", label: "Speaking" },
];

// Unit 4A – People & Family / Possessives
COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.a.games = [ 
  { title: "Possessives Chart", url: "possessives-chart/", label: "Grammar" },
  { title: "Three Sounds Match", url: "three-sounds-match/", label: "Pronunciation" },
  { title: "Parents & Grandparents", url: "parents-grandparents/", label: "Vocabulary" },
  { title: "Listen & Write / Say", url: "listen-write-say/", label: "Vocabulary" },
  { title: "Family Tree", url: "family-tree/" },
  { title: "Family Match Rush", url: "match-rush/" },
  { title: "People Words", url: "people-words/" },
  { title: "Family Roleplay", url: "family-roleplay/", label: "Speaking" },
  { title: "Flashcards", url: "flashcards/", label: "Vocabulary" },
  { title: "It's or Its", url: "its-or-its/", label: "Vocabulary" },
  { title: "Kayla's Family", url: "kaylas-family/", label: "Vocabulary" },
  { title: "Possessive Match", url: "possessive-match/", label: "Vocabulary" },
  { title: "Possessive 's", url: "possessive-s/", label: "Vocabulary" },
  { title: "Possessive Sentences", url: "possessive-sentences/", label: "Writing" },
  { title: "Possessive Sentences 2", url: "possessive-sentences-2/", label: "Writing" },
  { title: "Who are the people?", url: "who-are-the-people/", label: "Vocabulary" }
];

// Unit 5A – Games (A big breakfast? · food vocabulary)
// Unit 5A – Audio (Student's Book and Workbook)
COURSE_DATA["american-english-file"].levels.starter.units[5].lessons.a.audio = [
  { track: "5.1", url: "https://cdn.imgurl.ir/uploads/s622_.mp3" },
  { track: "5.2", url: "https://cdn.imgurl.ir/uploads/u23436_.mp3" },
  { track: "5.3", url: "https://cdn.imgurl.ir/uploads/m53336_.mp3" },
  { track: "5.4", url: "https://cdn.imgurl.ir/uploads/34864_.mp3" },
  { track: "5.5", url: "https://cdn.imgurl.ir/uploads/y698933_.mp3" },
  { track: "5.6", url: "https://cdn.imgurl.ir/uploads/l139995_.mp3" },
  { track: "5.7", url: "https://cdn.imgurl.ir/uploads/i79875_.mp3" },
  { track: "5.8", url: "https://cdn.imgurl.ir/uploads/o89533_.mp3" },
  { track: "5.9", url: "https://cdn.imgurl.ir/uploads/k203368_.mp3" },
  { track: "5.1", url: "https://cdn.imgurl.ir/uploads/r623170_.mp3", title: "Unit 5 practice", label: "Workbook" },
  { track: "5.2", url: "https://cdn.imgurl.ir/uploads/j335165_.mp3", title: "Unit 5 practice", label: "Workbook" },
];

COURSE_DATA["american-english-file"].levels.starter.units[5].lessons.a.games = [
  { title: "Food Flashcards", url: "food-flashcards/", label: "Vocabulary" },
  { title: "Food Verb Match", url: "food-verb-match/", label: "Vocabulary" },
  { title: "Food Match", url: "food-match/", label: "Vocabulary" },
  { title: "Sound Match Picture", url: "food-sound-match-picture/", label: "Vocabulary" },
  { title: "Food Type", url: "food-type/", label: "Vocabulary" },
  { title: "Meal Sentences", url: "food-meal-sentences/", label: "Grammar" },
  { title: "Picture Sentences", url: "picture-sentences/", label: "Grammar" },
  { title: "Breakfast Stories", url: "breakfast-listen/", label: "Listening" },
  { title: "Favorite Meals", url: "favorite-meals-listen/", label: "Listening" },
  { title: "Breakfast Builder", url: "breakfast-builder/", label: "Grammar" },
  { title: "Sentence Unscramble", url: "breakfast-sentence-unscramble/", label: "Grammar" },
  { title: "Listen & Write", url: "breakfast-listen-write/", label: "Listening" },
  { title: "Food & Drinks Sort", url: "food-drinks-sort/", label: "Vocabulary" }
];

// Unit 5B – Games (A very long flight · verb phrases)
COURSE_DATA["american-english-file"].levels.starter.units[5].lessons.b.games = [
  { title: "Verb Phrases Flashcards", url: "verb-phrases-flashcards/", label: "Vocabulary" },
  { title: "Verb Phrases Match", url: "verb-phrases-match/", label: "Vocabulary" },
  { title: "Sound Match Picture", url: "verb-phrases-sound-match-picture/", label: "Listening" },
  { title: "Complete the Phrase", url: "verb-phrases-complete/", label: "Vocabulary" },
  { title: "Listen & Write", url: "verb-phrases-listen-write/", label: "Listening" },
  { title: "Sentence Builder", url: "verb-phrases-sentences/", label: "Grammar" },
  { title: "Question Builder", url: "verb-phrases-questions/", label: "Grammar" },
  { title: "About You", url: "verb-phrases-preferences/", label: "Speaking" },
];

// Unit 6A – Games
COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.a.games = [
  { title: "Jobs Flashcards", url: "jobs-flashcards/", label: "Vocabulary" },
  { title: "Places of Work Flashcards", url: "places-flashcards/", label: "Vocabulary" },
  { title: "Jobs Match", url: "jobs-match/", label: "Vocabulary" },
  { title: "Sound Match Picture · Jobs", url: "jobs-sound-match-picture/", label: "Listening" },
  { title: "Listen & Write · Jobs", url: "jobs-listen-write/", label: "Listening" },
  { title: "Listen & Write · Places of Work", url: "places-listen-write/", label: "Listening" },
  { title: "What does he / she do?", url: "what-does-he-she-do/", label: "Grammar" },
  { title: "Where do they work?", url: "where-do-they-work/", label: "Grammar" },
  { title: "Make Third Person", url: "make-third-person/", label: "Grammar" },
  { title: "Listen & Complete", url: "listen-and-complete/", label: "Listening" },
  { title: "Listen & Write", url: "listen-and-write/", label: "Listening" },
  { title: "Wheel Sound Match", url: "wheel-sound-match/", label: "Listening" },
  { title: "Listen & Select · Places of Work", url: "places-of-work-listen-select/", label: "Listening" },
];

// Unit 7A – Games
COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.a.games = [
  { title: "Free-Time Flashcards", url: "free-time-flashcards/", label: "Vocabulary" },
  { title: "Free-Time Match", url: "free-time-match/", label: "Vocabulary" },
  { title: "Free-Time Verbs", url: "free-time-verbs/", label: "Vocabulary" },
  { title: "Free-Time Listen & Write", url: "free-time-listen-write/", label: "Listening" },
  { title: "Question Builder", url: "question-builder/", label: "Grammar" },
  { title: "Build the Question", url: "build-the-question/", label: "Grammar" },
  { title: "Write the Questions", url: "write-the-questions/", label: "Grammar" },
  { title: "Complete the Questions", url: "complete-the-questions/", label: "Grammar" },
  { title: "Ask & Answer (AI)", url: "ask-and-answer/", label: "Speaking" },
  { title: "Amelia's Days", url: "amelias-days/", label: "Listening" }
];

// Unit 7B – Games
COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.b.games = [
  { title: "Object Pronouns (15 Sentences)", url: "object-pronouns-chips/", label: "Grammar" },
  { title: "Swap the Noun", url: "swap-the-noun/", label: "Grammar" },
  { title: "Movie Night Quiz", url: "movie-night-quiz/", label: "Vocabulary" },
  { title: "Fix the Mistake", url: "fix-the-mistake/", label: "Grammar" },
  { title: "Do You Like...?", url: "answer-builder/", label: "Speaking" },
  { title: "Listen & Catch", url: "listen-and-catch/", label: "Listening" },
  { title: "Memory Match", url: "memory-match/", label: "Vocabulary" },
  { title: "Pronoun Sorter", url: "pronoun-sorter/", label: "Grammar" },
  { title: "Movie Genres", url: "movie-genres/", label: "Vocabulary" },
  { title: "Subject vs Object Pronouns", url: "subject-object-pronouns/" },
  { title: "Subject vs Object · Sentences", url: "subject-object-pronouns/sentences/", label: "Grammar" },
  { title: "Subject vs Object · Words", url: "subject-object-pronouns/words/", label: "Grammar" },
];

// Unit 9A – Present continuous + travel + messages
COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.a.games = [
  { title: "Travel Match", url: "travel-match/", label: "Vocabulary" },
  { title: "Listen & Write", url: "listen-and-write/" },
  { title: "Picture Sentences", url: "picture-sentences/", label: "Grammar" },
  { title: "Write the Sentences", url: "write-sentences/", label: "Grammar" },
  { title: "Dialogue Complete", url: "continuous-dialogues/", label: "Vocabulary" },
  { title: "Present Continuous −", url: "continuous-negative/", label: "Vocabulary" },
  { title: "Picture Sentences", url: "continuous-pictures/", label: "Vocabulary" },
  { title: "Present Continuous +", url: "continuous-positive/", label: "Vocabulary" },
  { title: "Present Continuous ?", url: "continuous-questions/", label: "Vocabulary" },
  { title: "Listen & Repeat", url: "listen-repeat-conversation/", label: "Listening" },
  { title: "Order the Messages", url: "order-the-messages/", label: "Vocabulary" },
  { title: "Travel Conversations", url: "travel-conversations/", label: "Vocabulary" },
  { title: "Travel Phrase Chips", url: "travel-phrase/", label: "Vocabulary" },
  { title: "What's he/she doing?", url: "travel-whats-doing/", label: "Vocabulary" },
  { title: "Interactive Video", url: "video-listening/", label: "Listening" }
];

// Unit 4B – Adjectives (moved from Vocabulary Arcade)
COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.b.games = [
  { title: "Opposite Snap", url: "opposite-snap/" },
  { title: "Match Adjectives", url: "match-adjectives/" },
  { title: "Sound Match Picture", url: "sound-match-picture/" },
  { title: "Listen and Write", url: "listen-and-write/" },
  { title: "Adjective Sentences", url: "adjective-sentences/" },
  { title: "Car Adjectives", url: "car-adjectives/", label: "Vocabulary" },
  { title: "Listen & Say", url: "listen-and-say/", label: "Listening" },
  { title: "Listen & Write Adjectives", url: "listen-write-adjectives/", label: "Listening" },
  { title: "Listen & Write the Plural", url: "listen-write-plural/", label: "Listening" },
  { title: "The Perfect Car", url: "perfect-car/", label: "Vocabulary" },
  { title: "Sentence Builder", url: "sentence-builder/", label: "Writing" },
  { title: "Two Sounds Match", url: "two-sounds-match/", label: "Listening" },
  { title: "Unscramble Adjectives", url: "unscramble-adjectives/", label: "Writing" },
  { title: "Where is it from?", url: "where-is-it-from/", label: "Vocabulary" }
];

// Level 1 – Unit 9A – Food games (from Vocabulary Arcade)
COURSE_DATA["american-english-file"].levels["1"].units[9].lessons.a.games = [
  { title: "Listen & Write", url: "listen-and-write/", label: "Listening" },
  { title: "Listen & Match", url: "listen-match/", label: "Listening" },
  { title: "Food Match Rush", url: "/learningarcade/vocabulary/food/match-rush/", label: "Vocabulary" },
  { title: "A · An · Some", url: "/learningarcade/vocabulary/food/a-an-some/", label: "Grammar" },
  { title: "Food Flashcards", url: "/learningarcade/vocabulary/food/flashcards/", label: "Vocabulary" },
  { title: "Food Memory Match", url: "/learningarcade/vocabulary/food/memory/", label: "Vocabulary" },
];

// Ensure Level 1 units have lesson C
(function () {
  const units = COURSE_DATA["american-english-file"].levels["1"].units;
  for (const k of Object.keys(units)) {
    if (!units[k].lessons.c) units[k].lessons.c = emptyLesson("");
  }
})();

// Level 1 – Unit & lesson titles (from Student's Book TOC)
COURSE_DATA["american-english-file"].levels["1"].units[1].name = "Welcome & introductions";
COURSE_DATA["american-english-file"].levels["1"].units[1].lessons.a.name = "Welcome to the class";
COURSE_DATA["american-english-file"].levels["1"].units[1].lessons.b.name = "One world";
COURSE_DATA["american-english-file"].levels["1"].units[1].lessons.c.name = "What's your email?";
COURSE_DATA["american-english-file"].levels["1"].units[2].name = "Personality & routines";
COURSE_DATA["american-english-file"].levels["1"].units[2].lessons.a.name = "Are you neat or messy?";
COURSE_DATA["american-english-file"].levels["1"].units[2].lessons.b.name = "Made in America";
COURSE_DATA["american-english-file"].levels["1"].units[2].lessons.c.name = "Slow down!";
COURSE_DATA["american-english-file"].levels["1"].units[3].name = "America & work routines";
COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.a.name = "America: the good and the bad";
COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.b.name = "9 to 5";
COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.c.name = "Love me, love my dog";
COURSE_DATA["american-english-file"].levels["1"].units[4].name = "Family & daily life";
COURSE_DATA["american-english-file"].levels["1"].units[4].lessons.a.name = "Family photos";
COURSE_DATA["american-english-file"].levels["1"].units[4].lessons.b.name = "From morning to night";
COURSE_DATA["american-english-file"].levels["1"].units[4].lessons.c.name = "Blue Zones";
COURSE_DATA["american-english-file"].levels["1"].units[5].name = "Opinions & lifestyle";
COURSE_DATA["american-english-file"].levels["1"].units[5].lessons.a.name = "Vote for me!";
COURSE_DATA["american-english-file"].levels["1"].units[5].lessons.b.name = "A quiet life?";
COURSE_DATA["american-english-file"].levels["1"].units[5].lessons.c.name = "A city for all seasons";
COURSE_DATA["american-english-file"].levels["1"].units[6].name = "Stories & celebrations";
COURSE_DATA["american-english-file"].levels["1"].units[6].lessons.a.name = "A North African story";
COURSE_DATA["american-english-file"].levels["1"].units[6].lessons.b.name = "The second Friday in July";
COURSE_DATA["american-english-file"].levels["1"].units[6].lessons.c.name = "Making music";
COURSE_DATA["american-english-file"].levels["1"].units[7].name = "Selfies & travel";
COURSE_DATA["american-english-file"].levels["1"].units[7].lessons.a.name = "Selfies";
COURSE_DATA["american-english-file"].levels["1"].units[7].lessons.b.name = "Wrong name, wrong place";
COURSE_DATA["american-english-file"].levels["1"].units[7].lessons.c.name = "Happy New Year?";
COURSE_DATA["american-english-file"].levels["1"].units[8].name = "Mysteries & places";
COURSE_DATA["american-english-file"].levels["1"].units[8].lessons.a.name = "A murder mystery";
COURSE_DATA["american-english-file"].levels["1"].units[8].lessons.b.name = "A house with a history";
COURSE_DATA["american-english-file"].levels["1"].units[8].lessons.c.name = "Haunted rooms";
COURSE_DATA["american-english-file"].levels["1"].units[9].name = "Food & facts";
COURSE_DATA["american-english-file"].levels["1"].units[9].lessons.a.name = "#mydinnerlastnight";
COURSE_DATA["american-english-file"].levels["1"].units[9].lessons.b.name = "White gold";
COURSE_DATA["american-english-file"].levels["1"].units[9].lessons.c.name = "Facts and figures";
COURSE_DATA["american-english-file"].levels["1"].units[10].name = "Travel & fortune";
COURSE_DATA["american-english-file"].levels["1"].units[10].lessons.a.name = "The most dangerous place...";
COURSE_DATA["american-english-file"].levels["1"].units[10].lessons.b.name = "Five continents in a day";
COURSE_DATA["american-english-file"].levels["1"].units[10].lessons.c.name = "The fortune-teller";

// Level 1 – Unit 10A – Place names
COURSE_DATA["american-english-file"].levels["1"].units[10].lessons.a.games = [
  { title: "Place Names", url: "place-names/", label: "Vocabulary" },
  { title: "Places Flashcards", url: "places-flashcards/", label: "Vocabulary" },
  { title: "Places Match", url: "places-match/", label: "Vocabulary" },
  { title: "Sound Match Picture", url: "places-sound-match-picture/", label: "Listening" },
  { title: "Places Memory", url: "places-memory/", label: "Vocabulary" },
  { title: "Places Spelling Bee", url: "places-spelling-bee/", label: "Vocabulary" },
  { title: "Superlatives", url: "superlatives/", label: "Grammar" },
  { title: "Write Superlatives", url: "superlatives-write/", label: "Writing" },
  { title: "Question Builder", url: "question-builder/", label: "Grammar" },
  { title: "Listen & Write", url: "listen-and-write/", label: "Listening" },
];

// Level 1 – Unit 10B – be going to (plans)
COURSE_DATA["american-english-file"].levels["1"].units[10].lessons.b.games = [
  { title: "Choose am / is / are", url: "choose-am-is-are/", label: "Grammar" },
  { title: "be + going to (2 parts)", url: "write-going-to/", label: "Grammar" },
  { title: "Choose the verb", url: "choose-going-to-verb/", label: "Grammar" },
  { title: "Negative going to", url: "going-to-negative/", label: "Grammar" },
  { title: "Going to Questions", url: "going-to-questions/", label: "Grammar" },
  { title: "Choose Are / Is", url: "choose-are-is/", label: "Grammar" },
  { title: "Going to Short Answers", url: "going-to-short-answers/", label: "Grammar" },
  { title: "Write Your Answers", url: "going-to-write-answers/", label: "Writing" },
  { title: "Going to — About You", url: "going-to-about-you/", label: "Speaking" },
  { title: "Hotel Email Challenge", url: "hotel-email-challenge/", label: "Writing" },
];

COURSE_DATA["american-english-file"].levels["1"].units[11].name = "Culture & experiences";
COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.a.name = "Culture shock";

// Level 1 – Unit 11A – Culture shock
COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.a.audio = [
  { track: "11.01", url: "https://cdn.imgurl.ir/uploads/h08708_AEF3e_Level_1_SB_11.01.mp3", label: "Student's Book" },
  { track: "11.02", url: "https://cdn.imgurl.ir/uploads/z64004_AEF3e_Level_1_SB_11.02.mp3", label: "Student's Book" },
  { track: "11.03", url: "https://cdn.imgurl.ir/uploads/s785321_AEF3e_Level_1_SB_11.03.mp3", label: "Student's Book" },
  { track: "11.04", url: "https://cdn.imgurl.ir/uploads/i950917_AEF3e_Level_1_SB_11.04.mp3", label: "Student's Book" },
  { track: "11.05", url: "https://cdn.imgurl.ir/uploads/r85575_AEF3e_Level_1_SB_11.05.mp3", label: "Student's Book" },
  { track: "11.1", url: "https://cdn.imgurl.ir/uploads/c208844_AEF3e_Level_1_WB_11.1.mp3", title: "Unit 11 practice", label: "Workbook" },
];

COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.b.name = "Experiences or things?";

// Level 1 – Unit 11B – Experiences or things?
COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.b.audio = [
  { track: "11.06", url: "https://cdn.imgurl.ir/uploads/n19745_AEF3e_Level_1_SB_11.06.mp3", label: "Student's Book" },
  { track: "11.07", url: "https://cdn.imgurl.ir/uploads/j22192_AEF3e_Level_1_SB_11.07.mp3", label: "Student's Book" },
  { track: "11.08", url: "https://cdn.imgurl.ir/uploads/z19050_AEF3e_Level_1_SB_11.08.mp3", label: "Student's Book" },
  { track: "11.2", url: "https://cdn.imgurl.ir/uploads/b66219_AEF3e_Level_1_WB_11.2.mp3", title: "Unit 11 practice", label: "Workbook" },
];

COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.c.name = "How smart is your phone?";

// Level 1 – Unit 11C – How smart is your phone?
COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.c.audio = [
  { track: "11.09", url: "https://cdn.imgurl.ir/uploads/q686456_AEF3e_Level_1_SB_11.09.mp3", label: "Student's Book" },
  { track: "11.10", url: "https://cdn.imgurl.ir/uploads/m690584_AEF3e_Level_1_SB_11.10.mp3", label: "Student's Book" },
  { track: "11.11", url: "https://cdn.imgurl.ir/uploads/d68507_AEF3e_Level_1_SB_11.11.mp3", label: "Student's Book" },
  { track: "11.12", url: "https://cdn.imgurl.ir/uploads/n93832_AEF3e_Level_1_SB_11.12.mp3", label: "Student's Book" },
  { track: "11.13", url: "https://cdn.imgurl.ir/uploads/c15797_AEF3e_Level_1_SB_11.13.mp3", label: "Student's Book" },
  { track: "11.3", url: "https://cdn.imgurl.ir/uploads/k20768_AEF3e_Level_1_WB_11.3.mp3", title: "Unit 11 practice", label: "Workbook" },
];

COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.c.games = [
  { title: "Phone Interviews", url: "phone-interviews/", label: "Listening" },
  { title: "The or No The", url: "the-or-no-the/", label: "Grammar" },
  { title: "Circle the Article", url: "circle-the-article/", label: "Grammar" },
  { title: "Phones & the Internet", url: "phones-internet-vocab/", label: "Vocabulary" },
];


// Level 1 – Practical English 6 – Going home
COURSE_DATA["american-english-file"].levels["1"].practicalEnglish[6].name = "Going home";
COURSE_DATA["american-english-file"].levels["1"].practicalEnglish[6].games = [
  { title: "Going Home · True or False", url: "going-home-tf/", label: "Listening" },
  { title: "Match the Transport", url: "transport-match/", label: "Vocabulary" },
];
COURSE_DATA["american-english-file"].levels["1"].practicalEnglish[6].audio = [
  { track: "11.14", url: "https://cdn.imgurl.ir/uploads/l0144_AEF3e_Level_1_SB_11.14.mp3", title: "Practical English 6", label: "Student's Book" },
  { track: "11.15", url: "https://cdn.imgurl.ir/uploads/o902523_AEF3e_Level_1_SB_11.15.mp3", title: "Listening", label: "Student's Book" },
  { track: "11.16", url: "https://cdn.imgurl.ir/uploads/v39738_AEF3e_Level_1_SB_11.16.mp3", title: "Dialogue", label: "Student's Book" },
  { track: "11.17", url: "https://cdn.imgurl.ir/uploads/j4353_AEF3e_Level_1_SB_11.17.mp3", title: "Practice", label: "Student's Book" },
  { track: "11.18", url: "https://cdn.imgurl.ir/uploads/s956785_AEF3e_Level_1_SB_11.18.mp3", title: "Pronunciation", label: "Student's Book" },
  { track: "11.19", url: "https://cdn.imgurl.ir/uploads/d77578_AEF3e_Level_1_SB_11.19.mp3", title: "Review", label: "Student's Book" },
];

// Level 1 – Unit 11A – Culture shock / Adjectives & adverbs
COURSE_DATA["american-english-file"].levels["1"].units[11].lessons.a.games = [
  { title: "Adjectives → Adverbs Match", url: "adj-adv-match/", label: "Grammar" },
  { title: "Adjective or Adverb?", url: "adj-adv-swipe/", label: "Grammar" },
  { title: "Adverbs · Listen & Complete", url: "adverbs-listen-complete/", label: "Listening" },
  { title: "Adverbs · Listen & Write", url: "adverbs-listen-write/", label: "Listening" },
  { title: "Culture Shock · Listen & Complete", url: "culture-shock-listen-complete/", label: "Listening" },
];
COURSE_DATA["american-english-file"].levels["1"].units[12].name = "Entertainment & interview";
COURSE_DATA["american-english-file"].levels["1"].units[12].lessons.a.name = "I've seen it ten times!";
COURSE_DATA["american-english-file"].levels["1"].units[12].lessons.b.name = "He's been everywhere!";
COURSE_DATA["american-english-file"].levels["1"].units[12].lessons.c.name = "The American English File interview";

// Level 1 – Unit 12A – I've seen it ten times!
COURSE_DATA["american-english-file"].levels["1"].units[12].lessons.a.audio = [
  { track: "12.01", url: "https://cdn.imgurl.ir/uploads/s22203_AEF3e_Level_1_SB_12.01.mp3", label: "Student's Book" },
  { track: "12.02", url: "https://cdn.imgurl.ir/uploads/w718535_AEF3e_Level_1_SB_12.02.mp3", label: "Student's Book" },
  { track: "12.03", url: "https://cdn.imgurl.ir/uploads/q484679_AEF3e_Level_1_SB_12.03.mp3", label: "Student's Book" },
  { track: "12.04", url: "https://cdn.imgurl.ir/uploads/m838894_AEF3e_Level_1_SB_12.04.mp3", label: "Student's Book" },
  { track: "12.05", url: "https://cdn.imgurl.ir/uploads/w94323_AEF3e_Level_1_SB_12.05.mp3", label: "Student's Book" },
  { track: "12.06", url: "https://cdn.imgurl.ir/uploads/g694939_AEF3e_Level_1_SB_12.06.mp3", label: "Student's Book" },
  { track: "12.1", url: "https://cdn.imgurl.ir/uploads/b837800_AEF3e_Level_1_WB_12.1.mp3", title: "Unit 12 practice", label: "Workbook" },
  { track: "12.2", url: "https://cdn.imgurl.ir/uploads/g657520_AEF3e_Level_1_WB_12.2.mp3", title: "Unit 12 practice", label: "Workbook" },
];

// Level 1 – Unit 12B – He's been everywhere!
COURSE_DATA["american-english-file"].levels["1"].units[12].lessons.b.audio = [
  { track: "12.07", url: "https://cdn.imgurl.ir/uploads/h10008_AEF3e_Level_1_SB_12.07.mp3", label: "Student's Book" },
  { track: "12.08", url: "https://cdn.imgurl.ir/uploads/p36690_AEF3e_Level_1_SB_12.08.mp3", label: "Student's Book" },
  { track: "12.09", url: "https://cdn.imgurl.ir/uploads/z30892_AEF3e_Level_1_SB_12.09.mp3", label: "Student's Book" },
  { track: "12.10", url: "https://cdn.imgurl.ir/uploads/i16499_AEF3e_Level_1_SB_12.10.mp3", label: "Student's Book" },
  { track: "12.11", url: "https://cdn.imgurl.ir/uploads/w72368_AEF3e_Level_1_SB_12.11.mp3", label: "Student's Book" },
  { track: "12.12", url: "https://cdn.imgurl.ir/uploads/o832458_AEF3e_Level_1_SB_12.12.mp3", label: "Student's Book" },
  { track: "12.3", url: "https://cdn.imgurl.ir/uploads/x686396_AEF3e_Level_1_WB_12.3.mp3", title: "Unit 12 practice", label: "Workbook" },
];

// Level 1 – Unit 12C – The American English File interview
COURSE_DATA["american-english-file"].levels["1"].units[12].lessons.c.audio = [
  { track: "12.13", url: "https://cdn.imgurl.ir/uploads/b947326_AEF3e_Level_1_SB_12.13.mp3", label: "Student's Book" },
  { track: "12.14", url: "https://cdn.imgurl.ir/uploads/g367289_AEF3e_Level_1_SB_12.14.mp3", label: "Student's Book" },
  { track: "12.4", url: "https://cdn.imgurl.ir/uploads/r11411_AEF3e_Level_1_WB_12.4.mp3", title: "Unit 12 practice", label: "Workbook" },
  { track: "12.5", url: "https://cdn.imgurl.ir/uploads/c917352_AEF3e_Level_1_WB_12.5.mp3", title: "Unit 12 practice", label: "Workbook" },
];


// Level 1 – Unit 3A – Match the Sounds (verb phrases)
COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.a.games = [
  { title: "Match the Sounds", url: "match-sounds/", label: "Listening" },
  { title: "Match Rush", url: "match-rush/", label: "Vocabulary" },
  { title: "Listen & Write", url: "listen-and-write/", label: "Listening" },
  { title: "Flashcards", url: "flashcards/", label: "Vocabulary" },
  { title: "Listen and Complete", url: "listen-and-complete/", label: "Listening" },
  { title: "Complete the Article", url: "complete-the-article/", label: "Reading" },
  { title: "Change the Sentences", url: "change-the-sentences/", label: "Grammar" },
  { title: "Listen & Change", url: "listen-and-change/", label: "Listening" },
  { title: "Who Said It?", url: "who-said-it/", label: "Reading" },
  { title: "Write Their Routine", url: "write-their-routine/", label: "Writing" },
];

COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.a.audio = [
  { track: "3.01", url: "3.01.mp3", title: "Sounds / listening warm-up" },
  { track: "3.02", url: "3.02.mp3", title: "Verb phrases" },
  { track: "3.03", url: "3.03.mp3", title: "Verb phrases · endings" },
  { track: "3.04", url: "3.04.mp3", title: "My name's Keela" },
  { track: "3.05", url: "3.05.mp3", title: "Simple present · examples" },
  { track: "3.06", url: "3.06.mp3", title: "He / she / it forms" },
  { track: "3.07", url: "3.07.mp3", title: "Change the subject" },
];

COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.a.worksheets = [
  { title: "Grammar · Simple Present + and −", url: "3a-grammar-simple-present.pdf" },
  { title: "Vocabulary · Verb Phrases", url: "3a-vocabulary-verb-phrases.pdf" },
  { title: "Communicative · I work… He works…", url: "3a-communicative-i-work-he-works.pdf" },
];

COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.b.games = [
  { title: "Match the Questions", url: "match-the-questions/", label: "Grammar" },
  { title: "Do or Does?", url: "do-or-does/", label: "Grammar" },
  { title: "Make Questions", url: "make-questions/", label: "Grammar" },
  { title: "Jobs Match", url: "jobs-match/", label: "Vocabulary" },
  { title: "Jobs Flashcards", url: "jobs-flashcards/", label: "Vocabulary" },
  { title: "Listen & Write · Jobs", url: "jobs-listen-write/", label: "Listening" },
  { title: "Look & Write · Jobs", url: "jobs-look-write/", label: "Writing" },
  { title: "Jobs Crossword", url: "jobs-crossword/", label: "Vocabulary" },
  { title: "His Job, Her Job", url: "his-job-her-job/", label: "Reading" },
];

COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.b.audio = [
  { track: "3.08", url: "3.08.mp3", title: "Jess & her husband · jobs and hours" },
  { track: "3.09", url: "3.09.mp3", title: "Do / Does questions" },
  { track: "3.10", url: "3.10.mp3", title: "Jobs vocabulary" },
  { track: "3.11", url: "3.11.mp3", title: "What do you do?" },
  { track: "3.12", url: "3.12.mp3", title: "Pronunciation · /ɜː/" },
  { track: "3.13", url: "3.13.mp3", title: "Jobs sentences" },
  { track: "3.14", url: "3.14.mp3", title: "His Job, Her Job · Part 1" },
  { track: "3.15", url: "3.15.mp3", title: "His Job, Her Job · Part 2" },
  { track: "3.16", url: "3.16.mp3", title: "His Job, Her Job · Answers" },
];

COURSE_DATA["american-english-file"].levels["1"].units[3].lessons.b.worksheets = [
  { title: "Grammar · Simple Present +, −, and ?", url: "3b-grammar-simple-present.pdf" },
  { title: "Vocabulary · Jobs", url: "3b-vocabulary-jobs.pdf" },
  { title: "Communicative · Simple Present Questionnaire", url: "3b-communicative-questionnaire.pdf" },
];


// Starter – Unit & lesson titles (from Student's Book TOC)
COURSE_DATA["american-english-file"].levels.starter.units[1].name = "Introductions & music";
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.a.name = "A cappuccino, please";
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.b.name = "World music";
COURSE_DATA["american-english-file"].levels.starter.units[2].name = "Vacations & transport";
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.a.name = "Are you on vacation?";
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.b.name = "That's my bus!";
COURSE_DATA["american-english-file"].levels.starter.units[3].name = "Possessions & souvenirs";
COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.a.name = "Where are my keys?";
COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.b.name = "Souvenirs";
COURSE_DATA["american-english-file"].levels.starter.units[4].name = "Family & cars";
COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.a.name = "Meet the family";
COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.b.name = "The perfect car";
COURSE_DATA["american-english-file"].levels.starter.units[5].name = "Food & travel";
COURSE_DATA["american-english-file"].levels.starter.units[5].lessons.a.name = "A big breakfast?";
COURSE_DATA["american-english-file"].levels.starter.units[5].lessons.b.name = "A very long flight";
COURSE_DATA["american-english-file"].levels.starter.units[6].name = "Reunions & daily routines";
COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.a.name = "A school reunion";
COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.b.name = "Good morning, goodnight";

COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.b.games = [
  { title: "Listen & Write", url: "listen-and-write/", label: "Listening" },
  { title: "Listen & Answer · Morning Routine", url: "listen-and-answer/", label: "Listening" },
];
COURSE_DATA["american-english-file"].levels.starter.units[7].name = "Weekends & film";
COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.a.name = "Have a nice weekend!";
COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.b.name = "Lights, camera, action!";
COURSE_DATA["american-english-file"].levels.starter.units[8].name = "Parking & cooking";
COURSE_DATA["american-english-file"].levels.starter.units[8].lessons.a.name = "Can I park here?";
COURSE_DATA["american-english-file"].levels.starter.units[8].lessons.b.name = "I ❤️ cooking";
COURSE_DATA["american-english-file"].levels.starter.units[9].name = "Problems & work";
COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.a.name = "Everything's fine!";

COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.b.games = [
  { title: "Clothes Bingo", url: "clothes-bingo/", label: "Vocabulary" },
  { title: "Clothes Flashcards", url: "clothes-flashcards/", label: "Vocabulary" },
  { title: "Clothes Match", url: "clothes-match/", label: "Vocabulary" },
  { title: "Clothes Sentence Challenge", url: "clothes-sentence-challenge/", label: "Writing" },
  { title: "Communication Time", url: "communication-time/", label: "Vocabulary" },
  { title: "Fix the Mistake", url: "fix-the-mistake/", label: "Vocabulary" },
  { title: "Sentence Speaking", url: "sentence-speaking/", label: "Speaking" },
  { title: "Sound Match Picture", url: "sound-match-picture/", label: "Listening" },
  { title: "Sound Wheel", url: "sound-wheel/", label: "Listening" },
  { title: "Unscramble Clothes", url: "unscramble-clothes/", label: "Writing" },
  { title: "Choose the Verb", url: "verb-choice/", label: "Vocabulary" },
  { title: "Write the Clothes", url: "write-the-clothes/", label: "Writing" },
  { title: "Write the Verb", url: "write-the-verb/", label: "Writing" }
];
COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.b.name = "Working undercover";
COURSE_DATA["american-english-file"].levels.starter.units[10].name = "Hotels & the past";
COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.a.name = "A room with a view";
COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.b.name = "Where were you?";
COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.b.games = [
  { title: "At, in or on?", url: "at-in-on/", label: "Vocabulary" },
  { title: "Was or were?", url: "was-were-positive/", label: "Grammar" },
  { title: "Wasn’t or weren’t?", url: "wasnt-werent-negative/", label: "Grammar" },
  { title: "Was or were? (questions)", url: "was-were-questions/", label: "Grammar" },
  { title: "Short answers", url: "short-answers/", label: "Grammar" },
  { title: "Write the verb", url: "write-was-were/", label: "Writing" },
  { title: "Conversations", url: "conversations-was-were/", label: "Writing" },
  { title: "Listen and write", url: "listen-and-write/", label: "Listening" },
  { title: "Rewrite in the past", url: "rewrite-in-past/", label: "Writing" },
  { title: "Questions and answers", url: "questions-and-answers/", label: "Writing" },
  { title: "Conversations 2", url: "conversations-2/", label: "Writing" },
  { title: "Listen and complete", url: "listen-and-complete/", label: "Listening" },
  { title: "Missing words", url: "missing-words/", label: "Vocabulary" }
];

COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.a.games = [
  { title: "Hotel Flashcards", url: "hotel-flashcards/", label: "Vocabulary" },
  { title: "Match Hotel", url: "match-hotel/", label: "Vocabulary" },
  { title: "Sound Match Picture", url: "sound-match-picture/", label: "Listening" },
  { title: "Unscramble Hotel Room", url: "unscramble-hotel-room/", label: "Writing" },
  { title: "There is / There are", url: "there-is-are/", label: "Grammar" },
  { title: "Negative forms", url: "negative-forms/", label: "Grammar" },
  { title: "Questions", url: "questions/", label: "Grammar" },
  { title: "Mixed grammar", url: "mixed-grammar/", label: "Grammar" },
  { title: "Type a / an / some / any", url: "type-a-an-some-any/", label: "Grammar" },
  { title: "Write Negative Sentences", url: "write-negative-sentences/", label: "Grammar" },
  { title: "Write Hotel Room Sentences", url: "write-hotel-room/", label: "Writing" },
  { title: "Questions and Short Answers", url: "write-questions-answers/", label: "Writing" },
  { title: "Reading: The Cave Hostel", url: "reading-cave-hostel/", label: "Reading" },
  { title: "Writing: Dream Hotel Room", url: "writing-dream-hotel-room/", label: "Writing" },
  { title: "Writing: Hotel Review", url: "writing-hotel-review/", label: "Writing" }
];

COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.a.games = [
  { title: "Dominic’s move abroad", url: "dominic-listening/", label: "Listening" },
  { title: "Simple past writing", url: "simple-past-writing/", label: "Writing" },
  { title: "Simple past dialogues", url: "simple-past-dialogues/", label: "Grammar" },
  { title: "Regular Past Verbs", url: "regular-past-verbs/", label: "Grammar" },
  { title: "Listen & Repeat", url: "listen-and-repeat/", label: "Speaking" },
  { title: "Ending Sound Sorter", url: "ending-sound-sorter/", label: "Pronunciation" },
  { title: "Yesterday's Timeline", url: "yesterdays-timeline/", label: "Grammar" },
  { title: "Beat the Clock", url: "beat-the-clock/", label: "Grammar" },
  { title: "Story Chain (AI)", url: "story-chain/", label: "Speaking" },
  { title: "Listening Dictation", url: "listening-dictation/", label: "Listening" },
  { title: "Listen and complete", url: "listen-and-complete/", label: "Listening" },
  { title: "Reading and listening", url: "reading-listening/", label: "Reading" },
  { title: "Speak with Sam", url: "speaking-chat/", label: "Speaking" }
];

COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.b.games = [
  { title: "Irregular Past Verbs", url: "irregular-past-verbs/", label: "Grammar" },
  { title: "Listen & Repeat", url: "listen-and-repeat/", label: "Speaking" },
  { title: "Memory Match", url: "memory-match/", label: "Vocabulary" },
  { title: "Beat the Clock", url: "beat-the-clock/", label: "Grammar" },
  { title: "Past or Mistake?", url: "past-or-mistake/", label: "Grammar" },
  { title: "Vowel Sound Sorter", url: "vowel-sound-sorter/", label: "Pronunciation" },
  { title: "Listen & Complete", url: "listen-and-complete/", label: "Listening" },
  { title: "Yesterday's Story Builder", url: "yesterdays-story/", label: "Reading" },
  { title: "Reverse Challenge", url: "reverse-challenge/", label: "Grammar" }
];

COURSE_DATA["american-english-file"].levels.starter.units[11].name = "Life in the US & daily life";
COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.a.name = "A new life in the US";
COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.b.name = "How was your day?";
COURSE_DATA["american-english-file"].levels.starter.units[12].name = "Travel & the past";
COURSE_DATA["american-english-file"].levels.starter.units[12].lessons.a.name = "Strangers on a train";
COURSE_DATA["american-english-file"].levels.starter.units[12].lessons.b.name = "Review the past";

// Practical English 1 – Starter
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[1].name = "How do you spell it?";
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[1].games = [
  { title: "Alphabet Flashcards", url: "alphabet-flashcards/", label: "Vocabulary" },
  { title: "Classroom Flashcards", url: "classroom-flashcards/", label: "Vocabulary" },
  { title: "Classroom Language", url: "classroom-language-flashcards/", label: "Vocabulary" },
  { title: "What's this?", url: "classroom-whats-this/", label: "Vocabulary" },
  { title: "Match Classroom Objects", url: "match-classroom-objects/", label: "Vocabulary" },
  { title: "Unscramble Classroom Objects", url: "unscramble-classroom-objects/", label: "Vocabulary" },
  { title: "Classroom Bingo", url: "classroom-bingo/", label: "Vocabulary" },
  { title: "Classroom Language Write", url: "classroom-language-write/", label: "Writing" },
  { title: "Classroom Write", url: "classroom-write/", label: "Writing" },
  { title: "Listen & Choose", url: "listen-choose/", label: "Listening" },
  { title: "Meet Jenny", url: "meet-jenny/", label: "Listening" },
  { title: "Meet Rob", url: "meet-rob/", label: "Listening" },
  { title: "Order the Dialogue", url: "order-the-dialogue/", label: "Listening" },
  { title: "Complete the Conversation", url: "complete-conversation/", label: "Grammar" },
  { title: "Hotel Role-Play", url: "hotel-roleplay/", label: "Speaking" },
  { title: "Restaurant Role-Play", url: "restaurant-roleplay/", label: "Speaking" },
  { title: "Restaurant Booking", url: "restaurant-booking/", label: "Listening" },
  { title: "Word Wheel Match", url: "word-wheel-match/", label: "Vocabulary" }
];

COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[2].name = "How much is it?";
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[2].games = [
  { title: "Be Rob", url: "be-rob/", label: "Vocabulary" },
  { title: "How much is it?", url: "how-much-is-it/", label: "Vocabulary" },
  { title: "What do they buy?", url: "jenny-amy-buy/", label: "Vocabulary" },
  { title: "Jenny's Lunch", url: "jennys-lunch/", label: "Vocabulary" },
  { title: "Listen & Complete", url: "listen-complete/", label: "Listening" },
  { title: "Money Flashcards", url: "money-flashcards/", label: "Vocabulary" },
  { title: "Price Match", url: "price-match/", label: "Vocabulary" },
  { title: "What does Rob order?", url: "rob-orders/", label: "Vocabulary" },
  { title: "Three Sounds Match", url: "three-sounds-match/", label: "Listening" }
];

// Practical English 3 – Starter
// Games sit at practical-english-3/games/<game>/ (linked from the games page, so no "../").
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[3].name = "What time is it?";
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[3].games = [
  { title: "Clock Match", url: "clock-match/", label: "Vocabulary" },
  { title: "Listen & Set", url: "listen-set-time/", label: "Listening" },
  { title: "Set the Clock", url: "set-the-clock/", label: "Vocabulary" },
  { title: "Silent Letters", url: "silent-letters/", label: "Listening" },
  { title: "What time is it?", url: "what-time-is-it/", label: "Listening" }
];

// Practical English 6 – Starter
// Existing two games sit at practical-english-6/<game>/ (one level above games/, hence "../").
// Newer games sit at practical-english-6/games/<game>/ (no "../").
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[6].games = [
  { title: "Bob's City Directions", url: "../bob-city/", label: "Speaking" },
  { title: "Where Is It?", url: "../where-is-it/", label: "Speaking" },
  { title: "Follow the Directions", url: "follow-directions/", label: "Listening" },
  { title: "Prepositions Chips", url: "prepositions-chips/", label: "Grammar" },
  { title: "Excuse Me! Order", url: "excuse-me-order/", label: "Speaking" }
];



// ============================================================
// TEEN2TEEN
// ============================================================
// Structure: levels 1–2 (T2T1, T2T2), each with 12 units.
// Units are flat (no lesson a/b) — games / worksheets / audio
// live directly on the unit object.
// Parts: A (1–3), B (4–6), C (7–9), D (10–12)

function makeT2TUnits(names) {
  const units = {};
  const parts = { 1: "A", 2: "A", 3: "A", 4: "B", 5: "B", 6: "B", 7: "C", 8: "C", 9: "C", 10: "D", 11: "D", 12: "D" };
  for (let i = 1; i <= 12; i++) {
    units[i] = {
      name: names[i - 1] || "",
      part: parts[i],
      games: [],
      worksheets: [],
      audio: [],
    };
  }
  return units;
}

COURSE_DATA["teen2teen"] = {
  label: "Teen2Teen",
  edition: "",
  lockedLevels: ["3", "4"],
  levels: {
    "1": {
      label: "T2T1",
      fullLabel: "Teen2Teen 1",
      cefr: "A1",
      units: makeT2TUnits([
        "Welcome to English class.",
        "Is she your mom?",
        "Where are you from?",
        "Are we late?",
        "The new girl is very cute!",
        "Today's my birthday!",
        "Here. Use my phone.",
        "It's really sunny now!",
        "There's a school next door.",
        "Look at those black jeans!",
        "I can do that!",
        "You should visit Brazil!",
      ]),
    },
    "2": {
      label: "T2T2",
      fullLabel: "Teen2Teen 2",
      cefr: "A2",
      units: makeT2TUnits([
        "We're wearing our new uniform!",
        "Are you doing your homework?",
        "What are you doing this year?",
        "Are there any eggs?",
        "We need a box of rice.",
        "Do you eat dinner late?",
        "How do you get there?",
        "What do your parents do?",
        "Feel better!",
        "The key rings? I love them!",
        "Can I borrow your charger?",
        "She's smarter than me!",
      ]),
    },
  },
};

// T2T1 Unit 10 – Clothes games
COURSE_DATA["teen2teen"].levels["1"].units[10].games = [
  { title: "Clothes Flashcards", url: "games/clothes-flashcards/", label: "Vocabulary" },
  { title: "Color Flashcards", url: "games/color-flashcards/", label: "Vocabulary" },
  { title: "Color Match", url: "games/color-match/", label: "Vocabulary" },
  { title: "Clothes Match", url: "games/clothes-match/", label: "Vocabulary" },
  { title: "A / No A", url: "games/clothes-a-no-a/", label: "Vocabulary" },
  { title: "Sound Match Picture · Clothes", url: "games/clothes-sound-match-picture/", label: "Listening" },
  { title: "Sound Match Picture · Colors", url: "games/color-sound-match-picture/", label: "Listening" },
  { title: "Plural -s Sound Match", url: "games/plural-s-sound-match/", label: "Pronunciation" },
  { title: "Clothes Bingo", url: "games/clothes-bingo/", label: "Listening" },
  { title: "Unscramble Clothes", url: "games/unscramble-clothes/", label: "Vocabulary" },
  { title: "Listen & Write", url: "games/listen-write-clothes/", label: "Listening" },
];


// T2T1 Unit 11 – Abilities (I can do that!)
COURSE_DATA["teen2teen"].levels["1"].units[11].games = [
  { title: "Abilities Flashcards", url: "games/abilities-flashcards/", label: "Vocabulary" },
  { title: "Abilities Match", url: "games/abilities-match/", label: "Vocabulary" },
  { title: "Sound Match Picture · Abilities", url: "games/abilities-sound-match-picture/", label: "Listening" },
  { title: "Abilities Bingo", url: "games/abilities-bingo/", label: "Listening" },
  { title: "Unscramble Abilities", url: "games/abilities-unscramble/", label: "Vocabulary" },
  { title: "Listen & Write", url: "games/abilities-listen-write/", label: "Listening" },
];

// T2T2 Unit 1 – Present continuous
COURSE_DATA["teen2teen"].levels["2"].units[1].games = [
  { title: "Am / Is / Are", url: "games/am-is-are/", label: "Grammar" },
  { title: "Verb + -ing", url: "games/verb-ing/", label: "Grammar" },
  { title: "Add -ing", url: "games/add-ing/", label: "Grammar" },
  { title: "Correct Sentence", url: "games/choose-sentence/", label: "Grammar" },
  { title: "Picture Sentences", url: "games/picture-sentences/", label: "Grammar" },
  { title: "Write the Sentences", url: "games/write-sentences/", label: "Grammar" },
  { title: "Speak the Sentences", url: "games/voice-sentences/", label: "Grammar" },
];


// ---- Workbook audio (AEF Starter), label: Workbook ----
// Unit 1B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[1].lessons.b.audio || []).concat([
    { track: "1.3", url: "https://cdn.imgurl.ir/uploads/a078916_.mp3", title: "Unit 1 practice", label: "Workbook" },
]);

// Practical English 1
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[1].audio = (COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[1].audio || []).concat([
    { track: "1.4", url: "https://cdn.imgurl.ir/uploads/y384884_.mp3", title: "Practical English 1 practice", label: "Workbook" },
    { track: "1.5", url: "https://cdn.imgurl.ir/uploads/u979306_.mp3", title: "Practical English 1 practice", label: "Workbook" },
    { track: "1.6", url: "https://cdn.imgurl.ir/uploads/j196869_.mp3", title: "Practical English 1 practice", label: "Workbook" },
    { track: "1.7", url: "https://cdn.imgurl.ir/uploads/b231479_.mp3", title: "Practical English 1 practice", label: "Workbook" },
]);

// Unit 2A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.a.audio || []).concat([
    { track: "2.1", url: "https://cdn.imgurl.ir/uploads/b563952_.mp3", title: "Unit 2 practice", label: "Workbook" },
    { track: "2.2", url: "https://cdn.imgurl.ir/uploads/g73219_.mp3", title: "Unit 2 practice", label: "Workbook" },
]);

// Unit 2B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[2].lessons.b.audio || []).concat([
    { track: "2.3", url: "https://cdn.imgurl.ir/uploads/c78875_.mp3", title: "Unit 2 practice", label: "Workbook" },
    { track: "2.4", url: "https://cdn.imgurl.ir/uploads/i613285_.mp3", title: "Unit 2 practice", label: "Workbook" },
]);

// Unit 3A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.a.audio || []).concat([
    { track: "3.1", url: "https://cdn.imgurl.ir/uploads/a475462_.mp3", title: "Unit 3 practice", label: "Workbook" },
    { track: "3.2", url: "https://cdn.imgurl.ir/uploads/o454520_.mp3", title: "Unit 3 practice", label: "Workbook" },
]);

// Unit 3B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[3].lessons.b.audio || []).concat([
    { track: "3.3", url: "https://cdn.imgurl.ir/uploads/r87758_.mp3", title: "Unit 3 practice", label: "Workbook" },
]);

// Practical English 2
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[2].audio = (COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[2].audio || []).concat([
    { track: "3.4", url: "https://cdn.imgurl.ir/uploads/u744623_.mp3", title: "Practical English 2 practice", label: "Workbook" },
    { track: "3.5", url: "https://cdn.imgurl.ir/uploads/k14060_.mp3", title: "Practical English 2 practice", label: "Workbook" },
]);

// Unit 4A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.a.audio || []).concat([
    { track: "4.1", url: "https://cdn.imgurl.ir/uploads/a806796_.mp3", title: "Unit 4 practice", label: "Workbook" },
]);

// Unit 4B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[4].lessons.b.audio || []).concat([
    { track: "4.2", url: "https://cdn.imgurl.ir/uploads/e21742_.mp3", title: "Unit 4 practice", label: "Workbook" },
    { track: "4.3", url: "https://cdn.imgurl.ir/uploads/y80986_.mp3", title: "Unit 4 practice", label: "Workbook" },
]);

// Unit 5B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[5].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[5].lessons.b.audio || []).concat([
    { track: "5.3", url: "https://cdn.imgurl.ir/uploads/o809529_.mp3", title: "Unit 5 practice", label: "Workbook" },
    { track: "5.4", url: "https://cdn.imgurl.ir/uploads/f72912_.mp3", title: "Unit 5 practice", label: "Workbook" },
]);

// Practical English 3
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[3].audio = (COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[3].audio || []).concat([
    { track: "5.5", url: "https://cdn.imgurl.ir/uploads/z30239_.mp3", title: "Practical English 3 practice", label: "Workbook" },
    { track: "5.6", url: "https://cdn.imgurl.ir/uploads/j78391_.mp3", title: "Practical English 3 practice", label: "Workbook" },
    { track: "5.7", url: "https://cdn.imgurl.ir/uploads/t641401_.mp3", title: "Practical English 3 practice", label: "Workbook" },
]);

// Unit 6A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.a.audio || []).concat([
    { track: "6.1", url: "https://cdn.imgurl.ir/uploads/j75363_.mp3", title: "Unit 6 practice", label: "Workbook" },
    { track: "6.2", url: "https://cdn.imgurl.ir/uploads/z161562_.mp3", title: "Unit 6 practice", label: "Workbook" },
]);

// Unit 6B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[6].lessons.b.audio || []).concat([
    { track: "6.3", url: "https://cdn.imgurl.ir/uploads/m54434_.mp3", title: "Unit 6 practice", label: "Workbook" },
    { track: "6.4", url: "https://cdn.imgurl.ir/uploads/a54641_.mp3", title: "Unit 6 practice", label: "Workbook" },
    { track: "6.5", url: "https://cdn.imgurl.ir/uploads/0522_.mp3", title: "Unit 6 practice", label: "Workbook" },
]);

// Unit 7A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.a.audio || []).concat([
    { track: "7.1", url: "https://cdn.imgurl.ir/uploads/o040399_.mp3", title: "Unit 7 practice", label: "Workbook" },
]);

// Unit 7B (lesson b) – Student's Book audio
COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.b.audio || []).concat([
    { track: "7.10", url: "https://cdn.imgurl.ir/uploads/q474014_.mp3", label: "Student's Book" },
    { track: "7.11", url: "https://cdn.imgurl.ir/uploads/y033137_.mp3", label: "Student's Book" },
    { track: "7.12", url: "https://cdn.imgurl.ir/uploads/i863602_.mp3", label: "Student's Book" },
    { track: "7.13", url: "https://cdn.imgurl.ir/uploads/r72772_.mp3", label: "Student's Book" },
    { track: "7.14", url: "https://cdn.imgurl.ir/uploads/y685042_.mp3", label: "Student's Book" },
    { track: "7.15", url: "https://cdn.imgurl.ir/uploads/y11530_.mp3", label: "Student's Book" },
    { track: "7.16", url: "https://cdn.imgurl.ir/uploads/u02911_.mp3", label: "Student's Book" },
    { track: "7.17", url: "https://cdn.imgurl.ir/uploads/a2218_.mp3", label: "Student's Book" },
    { track: "7.18", url: "https://cdn.imgurl.ir/uploads/b656745_.mp3", label: "Student's Book" },
    { track: "7.19", url: "https://cdn.imgurl.ir/uploads/n706864_.mp3", label: "Student's Book" },
]);

// Unit 7B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[7].lessons.b.audio || []).concat([
    { track: "7.2", url: "https://cdn.imgurl.ir/uploads/y2413_.mp3", title: "Unit 7 practice", label: "Workbook" },
]);

// Unit 8A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[8].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[8].lessons.a.audio || []).concat([
    { track: "8.1", url: "https://cdn.imgurl.ir/uploads/e550624_.mp3", title: "Unit 8 practice", label: "Workbook" },
]);

// Unit 8B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[8].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[8].lessons.b.audio || []).concat([
    { track: "8.2", url: "https://cdn.imgurl.ir/uploads/t925867_.mp3", title: "Unit 8 practice", label: "Workbook" },
    { track: "8.3", url: "https://cdn.imgurl.ir/uploads/a03427_.mp3", title: "Unit 8 practice", label: "Workbook" },
    { track: "8.4", url: "https://cdn.imgurl.ir/uploads/q4717_.mp3", title: "Unit 8 practice", label: "Workbook" },
]);

// Unit 9A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.a.audio || []).concat([
    { track: "9.1", url: "https://cdn.imgurl.ir/uploads/u013901_.mp3", title: "Unit 9 practice", label: "Workbook" },
]);

// Unit 9A – Student's Book audio (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.a.audio || []).concat([
    { track: "9.1", url: "https://cdn.imgurl.ir/uploads/q627439_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.2", url: "https://cdn.imgurl.ir/uploads/o605714_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.3", url: "https://cdn.imgurl.ir/uploads/j904268_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.4", url: "https://cdn.imgurl.ir/uploads/373841_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.5", url: "https://cdn.imgurl.ir/uploads/n763294_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.6", url: "https://cdn.imgurl.ir/uploads/m498510_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.7", url: "https://cdn.imgurl.ir/uploads/10858_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.8", url: "https://cdn.imgurl.ir/uploads/g12552_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
    { track: "9.9", url: "https://cdn.imgurl.ir/uploads/h25882_.mp3", title: "Unit 9A Student's Book", label: "Student's Book" },
]);

// Unit 9B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[9].lessons.b.audio || []).concat([
    { track: "9.2", url: "https://cdn.imgurl.ir/uploads/j53100_.mp3", title: "Unit 9 practice", label: "Workbook" },
    { track: "9.3", url: "https://cdn.imgurl.ir/uploads/e629361_.mp3", title: "Unit 9 practice", label: "Workbook" },
    { track: "9.4", url: "https://cdn.imgurl.ir/uploads/m2081_.mp3", title: "Unit 9 practice", label: "Workbook" },
]);

// Unit 10A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.a.audio || []).concat([
    { track: "10.1", url: "https://cdn.imgurl.ir/uploads/r569590_.mp3", title: "Unit 10 practice", label: "Workbook" },
]);

// Unit 10B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[10].lessons.b.audio || []).concat([
    { track: "10.2", url: "https://cdn.imgurl.ir/uploads/x25415_.mp3", title: "Unit 10 practice", label: "Workbook" },
]);

// Unit 11A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.a.audio || []).concat([
    { track: "11.1", url: "https://cdn.imgurl.ir/uploads/x113765_.mp3", title: "Unit 11 practice", label: "Workbook" },
    { track: "11.2", url: "https://cdn.imgurl.ir/uploads/k8717_.mp3", title: "Unit 11 practice", label: "Workbook" },
]);

// Unit 11B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[11].lessons.b.audio || []).concat([
    { track: "11.3", url: "https://cdn.imgurl.ir/uploads/i978158_.mp3", title: "Unit 11 practice", label: "Workbook" },
]);

// Unit 12A (lesson a)
COURSE_DATA["american-english-file"].levels.starter.units[12].lessons.a.audio = (COURSE_DATA["american-english-file"].levels.starter.units[12].lessons.a.audio || []).concat([
    { track: "12.1", url: "https://cdn.imgurl.ir/uploads/t7406_.mp3", title: "Unit 12 practice", label: "Workbook" },
]);

// Unit 12B (lesson b)
COURSE_DATA["american-english-file"].levels.starter.units[12].lessons.b.audio = (COURSE_DATA["american-english-file"].levels.starter.units[12].lessons.b.audio || []).concat([
    { track: "12.2", url: "https://cdn.imgurl.ir/uploads/r494336_.mp3", title: "Unit 12 practice", label: "Workbook" },
    { track: "12.3", url: "https://cdn.imgurl.ir/uploads/b26167_.mp3", title: "Unit 12 practice", label: "Workbook" },
]);

// Practical English 4 and 5 (starter): workbook audio. Names to be added later.
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[4] = COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[4] || { name: "", audio: [], games: [], worksheets: [] };
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[5] = COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[5] || { name: "", audio: [], games: [], worksheets: [] };
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[4].audio = (COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[4].audio || []).concat([
    { track: "7.21", url: "https://cdn.imgurl.ir/uploads/f152132_.mp3", label: "Student's Book" },
    { track: "7.22", url: "https://cdn.imgurl.ir/uploads/g26995_.mp3", label: "Student's Book" },
    { track: "7.23", url: "https://cdn.imgurl.ir/uploads/k8973_.mp3", label: "Student's Book" },
    { track: "7.24", url: "https://cdn.imgurl.ir/uploads/t5863_.mp3", label: "Student's Book" },
    { track: "7.25", url: "https://cdn.imgurl.ir/uploads/k638857_.mp3", label: "Student's Book" },
    { track: "7.26", url: "https://cdn.imgurl.ir/uploads/h326734_.mp3", label: "Student's Book" },
    { track: "7.27", url: "https://cdn.imgurl.ir/uploads/c639912_.mp3", label: "Student's Book" },
    { track: "7.28", url: "https://cdn.imgurl.ir/uploads/e72733_.mp3", label: "Student's Book" },
    { track: "7.29", url: "https://cdn.imgurl.ir/uploads/y278734_.mp3", label: "Student's Book" },
    { track: "7.30", url: "https://cdn.imgurl.ir/uploads/v519126_.mp3", label: "Student's Book" },
    { track: "7.31", url: "https://cdn.imgurl.ir/uploads/m30441_.mp3", label: "Student's Book" },
    { track: "7.3", url: "https://cdn.imgurl.ir/uploads/t16235_.mp3", title: "Practical English 4 practice", label: "Workbook" },
]);
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[5].audio = (COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[5].audio || []).concat([
    { track: "9.5", url: "https://cdn.imgurl.ir/uploads/c082_.mp3", title: "Practical English 5 practice", label: "Workbook" },
]);

// Practical English 4–6 (starter) names, from the book's contents (Episodes 4–6)
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[4].name = "Saying the date, talking on the phone";
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[5].name = "Inviting and offering";
COURSE_DATA["american-english-file"].levels.starter.practicalEnglish[6].name = "Asking for and giving directions";

// Node (generator script) and browser (rendered pages) both need this object.
if (typeof module !== "undefined" && module.exports) {
  module.exports = COURSE_DATA;
}

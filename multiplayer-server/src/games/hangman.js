/**
 * Hangman — topic based, 1 to 4 players.
 *
 * A secret word is shown as blanks. Players take turns guessing a letter or the whole word.
 * A correct letter scores points and the same player keeps the turn. A wrong letter adds a
 * part to the hangman and passes the turn. The round ends when the word is solved or the
 * hangman is complete. Games last a set number of rounds, and the highest score wins.
 *
 * The server keeps the secret word and only reveals it when a round ends.
 */

export const HM_MIN_PLAYERS = 2;   // online
export const HM_MAX_PLAYERS = 4;
export const HM_MAX_STRIKES = 6;
export const HM_ROUND_OPTIONS = [3, 5];

import { sanitizeCustomSetItems } from "../api/customSetsRoutes.js";

export const HM_TOPICS = {
  food: {
    id: "food",
    title: "Food",
    words: ["apple", "orange", "onion", "egg", "mango", "banana", "peach",
            "strawberry", "tomato", "potato", "pepper", "bean", "sandwich", "salad"]
  },
  animals: {
    id: "animals",
    title: "Animals",
    words: ["tiger", "zebra", "giraffe", "monkey", "rabbit", "dolphin", "elephant",
            "penguin", "turtle", "hamster", "parrot", "kangaroo", "panda", "donkey"]
  },
  school: {
    id: "school",
    title: "School",
    words: ["pencil", "eraser", "notebook", "teacher", "student", "library", "science",
            "history", "English", "backpack", "homework", "classroom", "markers", "schedule"].map((w) => w.toLowerCase())
  }
};

export function hmTopic(id) {
  return HM_TOPICS[id] || null;
}

function pickWord(topic, used) {
  const free = topic.words.filter((w) => !used.includes(w));
  const pool = free.length ? free : topic.words;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function createHangmanState(playerIds, settings = {}) {
  if (!playerIds || playerIds.length < 1 || playerIds.length > HM_MAX_PLAYERS) {
    throw new Error(`Hangman needs 1 to ${HM_MAX_PLAYERS} players`);
  }
  let topicId = "food";
  let topicTitle = HM_TOPICS.food.title;
  let topicWords = HM_TOPICS.food.words.slice();
  let wordHints = {};
  let isCustom = false;
  let customSetId = null;

  if (settings.customSet && Array.isArray(settings.customSet.items || settings.customSet.words)) {
    const raw = settings.customSet.items || settings.customSet.words;
    const clean = sanitizeCustomSetItems("hangman", raw);
    if (clean.ok) {
      isCustom = true;
      customSetId = settings.customSet.id ? String(settings.customSet.id).slice(0, 64) : null;
      topicId = "custom";
      topicTitle = String(settings.customSet.title || "Custom List").replace(/\s+/g, " ").trim().slice(0, 80) || "Custom List";
      topicWords = clean.items.map((x) => x.word);
      clean.items.forEach((x) => { if (x.hint) wordHints[x.word] = x.hint; });
    }
  }
  if (!isCustom) {
    const topic = hmTopic(settings.topic) || HM_TOPICS.food;
    topicId = topic.id;
    topicTitle = topic.title;
    topicWords = topic.words.slice();
  }

  const rounds = HM_ROUND_OPTIONS.includes(Number(settings.rounds)) ? Number(settings.rounds) : 3;
  const scores = {};
  playerIds.forEach((id) => { scores[id] = 0; });
  const game = {
    type: "hangman",
    status: "playing",          // playing | finished
    topicId,
    topicTitle,
    topicWords,
    wordHints,
    isCustom,
    customSetId,
    rounds,
    round: 0,
    playerIds: playerIds.slice(0, HM_MAX_PLAYERS),
    scores,
    usedWords: [],
    word: "",
    hint: "",
    guessed: [],
    strikes: 0,
    roundStatus: "idle",        // idle | active | solved | hanged
    turnIndex: 0,
    lastEvent: null,
    winnerIds: [],
    log: [],
    updatedAt: Date.now()
  };
  startRound(game);
  return game;
}

function log(game, text) {
  game.log.push(text);
  if (game.log.length > 6) game.log.shift();
}

function startRound(game) {
  game.round += 1;
  game.word = pickWord({ words: game.topicWords }, game.usedWords);
  game.hint = (game.wordHints && game.wordHints[game.word]) || "";
  game.usedWords.push(game.word);
  game.guessed = [];
  game.strikes = 0;
  game.roundStatus = "active";
  game.turnIndex = (game.round - 1) % game.playerIds.length;
  game.lastEvent = null;
  game.updatedAt = Date.now();
  log(game, `Round ${game.round} · ${game.word.length} letters`);
}

function turnId(game) {
  return game.playerIds[game.turnIndex];
}

function advanceTurn(game) {
  game.turnIndex = (game.turnIndex + 1) % game.playerIds.length;
}

function allRevealed(game) {
  return [...game.word].every((ch) => game.guessed.includes(ch));
}

function endRound(game, status) {
  game.roundStatus = status;
  if (status === "hanged") game.winnerIds = [];
  if (game.round >= game.rounds) {
    game.status = "finished";
    const top = Math.max(...game.playerIds.map((id) => game.scores[id]));
    game.winnerIds = game.playerIds.filter((id) => game.scores[id] === top);
  }
  game.updatedAt = Date.now();
}

function turnError(game, playerId) {
  if (!game || game.type !== "hangman") return "No Hangman game running";
  if (game.status !== "playing") return "Game over";
  if (game.roundStatus !== "active") return "Start the next round first";
  if (playerId !== turnId(game)) return "Not your turn";
  return null;
}

/** A single letter guess. Correct: points, same player goes again. Wrong: a body part, turn passes. */
export function guessLetter(game, playerId, rawLetter, playerName = "Player") {
  const err = turnError(game, playerId);
  if (err) return { ok: false, error: err };
  const letter = String(rawLetter || "").trim().toLowerCase();
  if (!/^[a-z]$/.test(letter)) return { ok: false, error: "Choose a letter from A to Z." };
  if (game.guessed.includes(letter)) return { ok: false, error: `${letter.toUpperCase()} was already guessed.` };

  game.guessed.push(letter);
  const hits = [...game.word].filter((ch) => ch === letter).length;
  game.updatedAt = Date.now();

  if (hits > 0) {
    game.scores[playerId] += hits;
    game.lastEvent = { type: "correct", playerId, letter, hits };
    log(game, `${playerName} found ${hits} × ${letter.toUpperCase()}`);
    if (allRevealed(game)) {
      game.scores[playerId] += 5;
      game.lastEvent = { type: "solved", playerId, word: game.word };
      log(game, `${playerName} saved the word: ${game.word}`);
      endRound(game, "solved");
    }
    return { ok: true, hits };
  }

  game.strikes += 1;
  game.lastEvent = { type: "wrong", playerId, letter, strikes: game.strikes };
  log(game, `${playerName}: no ${letter.toUpperCase()}`);
  if (game.strikes >= HM_MAX_STRIKES) {
    game.lastEvent = { type: "hanged", playerId, word: game.word };
    log(game, `Oh no! The word was ${game.word}`);
    endRound(game, "hanged");
  } else {
    advanceTurn(game);
  }
  return { ok: true, hits: 0 };
}

/** A whole-word guess. Right: the round is saved and the player gets the remaining letters as points. Wrong: two parts and the turn passes. */
export function guessWord(game, playerId, rawWord, playerName = "Player") {
  const err = turnError(game, playerId);
  if (err) return { ok: false, error: err };
  const word = String(rawWord || "").trim().toLowerCase();
  if (!/^[a-z]+$/.test(word)) return { ok: false, error: "Type the word using letters only." };
  game.updatedAt = Date.now();

  if (word === game.word) {
    const unknown = [...new Set([...game.word].filter((ch) => !game.guessed.includes(ch)))].length;
    game.scores[playerId] += 3 + unknown;
    game.guessed = [...new Set([...game.word])];
    game.lastEvent = { type: "solved", playerId, word: game.word };
    log(game, `${playerName} guessed ${game.word}!`);
    endRound(game, "solved");
    return { ok: true, correct: true };
  }

  game.strikes += 2;
  game.lastEvent = { type: "wrongword", playerId, word, strikes: game.strikes };
  log(game, `${playerName}: not ${word}`);
  if (game.strikes >= HM_MAX_STRIKES) {
    game.lastEvent = { type: "hanged", playerId, word: game.word };
    log(game, `Oh no! The word was ${game.word}`);
    endRound(game, "hanged");
  } else {
    advanceTurn(game);
  }
  return { ok: true, correct: false };
}

/** Starts the next round after the previous one ended. */
export function nextRound(game) {
  if (!game || game.type !== "hangman") return { ok: false, error: "No Hangman game running" };
  if (game.status !== "playing") return { ok: false, error: "The game is over" };
  if (game.roundStatus === "active") return { ok: false, error: "This round is still going" };
  startRound(game);
  return { ok: true };
}

function mask(game) {
  return [...game.word].map((ch) => (game.guessed.includes(ch) || game.roundStatus !== "active" ? ch : null));
}

/** What every client may see. The secret word is hidden until the round ends. */
export function publicHangmanState(game, players) {
  if (!game || game.type !== "hangman") return null;
  const names = {};
  (players || []).forEach((p) => { names[p.id] = p.displayName || p.username || "Player"; });
  const ended = game.roundStatus !== "active";
  return {
    type: game.type,
    status: game.status,
    topicId: game.topicId,
    topicTitle: game.topicTitle,
    isCustom: Boolean(game.isCustom),
    rounds: game.rounds,
    round: game.round,
    playerIds: game.playerIds,
    names,
    scores: game.scores,
    turnId: game.status === "playing" && game.roundStatus === "active" ? turnId(game) : null,
    roundStatus: game.roundStatus,
    length: game.word.length,
    hint: game.hint || "",
    mask: mask(game),
    guessed: game.guessed,
    strikes: game.strikes,
    maxStrikes: HM_MAX_STRIKES,
    word: ended ? game.word : null,
    lastEvent: game.lastEvent,
    winnerIds: game.status === "finished" ? game.winnerIds : [],
    log: game.log,
    updatedAt: game.updatedAt
  };
}

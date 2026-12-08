/**
 * Word Bridge — online cooperative word-ladder game (2–6 players).
 *
 * A start word and a goal word are chosen by the server. Players take turns,
 * one turn each per round, changing exactly ONE letter of the current word to
 * make a different real English word. The team wins when the goal word is
 * reached. The server is authoritative: every move is checked here.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const WB_MIN_PLAYERS = 2;
export const WB_MAX_PLAYERS = 6;
export const WB_LENGTHS = [4, 5, 6];
export const WB_LEVELS = ["A1", "A2", "B1", "B2"];
export const WB_DEFAULT_LEVEL = "A1";
export const WB_DEFAULT_LENGTH = 4;

/** Allowed number of one-letter steps between start and goal, per level. */
const STEP_RANGE = {
  A1: [3, 4],
  A2: [4, 5],
  B1: [4, 6],
  B2: [5, 7],
};

const DATA = JSON.parse(
  readFileSync(fileURLToPath(new URL("../data/wordBridgeWords.json", import.meta.url)), "utf8")
);

const VALID = {};
for (const len of WB_LENGTHS) VALID[len] = new Set(DATA.valid[len] || []);

const POOLS = {};
for (const lv of WB_LEVELS) {
  POOLS[lv] = {};
  for (const len of WB_LENGTHS) POOLS[lv][len] = (DATA.pools[lv] && DATA.pools[lv][len]) || [];
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

export function normalizeLevel(level) {
  const up = String(level || "").trim().toUpperCase();
  return WB_LEVELS.includes(up) ? up : WB_DEFAULT_LEVEL;
}

export function normalizeLength(length) {
  const n = Number(length);
  return WB_LENGTHS.includes(n) ? n : WB_DEFAULT_LENGTH;
}

export function isRealWord(word, length) {
  const set = VALID[length];
  return Boolean(set && set.has(word));
}

/** Real words that differ from `word` by exactly one letter. */
function neighbours(word, set) {
  const out = [];
  const chars = word.split("");
  for (let i = 0; i < chars.length; i++) {
    const original = chars[i];
    for (const ch of LETTERS) {
      if (ch === original) continue;
      chars[i] = ch;
      const candidate = chars.join("");
      if (set.has(candidate)) out.push(candidate);
    }
    chars[i] = original;
  }
  return out;
}

/** Shortest number of one-letter steps from start to goal, or -1 if none within maxDepth. */
function stepsBetween(start, goal, length, maxDepth) {
  const set = VALID[length];
  if (start === goal) return 0;
  const seen = new Set([start]);
  let frontier = [start];
  for (let depth = 1; depth <= maxDepth; depth++) {
    const next = [];
    for (const w of frontier) {
      for (const n of neighbours(w, set)) {
        if (seen.has(n)) continue;
        if (n === goal) return depth;
        seen.add(n);
        next.push(n);
      }
    }
    if (next.length === 0) break;
    if (seen.size > 20000) break; // keep the search cheap
    frontier = next;
  }
  return -1;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Chooses a start and goal word from the level's pool. A ladder is grown from a
 * random pool word by walking through real neighbouring words, so the goal is
 * always reachable. The shortest route is then checked against the level range.
 */
export function generatePuzzle(level, length) {
  const lv = normalizeLevel(level);
  const len = normalizeLength(length);
  const pool = POOLS[lv][len];
  const poolSet = new Set(pool);
  const set = VALID[len];
  const [minSteps, maxSteps] = STEP_RANGE[lv];

  for (let attempt = 0; attempt < 60; attempt++) {
    const start = pickRandom(pool);
    const walkLength = minSteps + Math.floor(Math.random() * (maxSteps - minSteps + 1));
    let word = start;
    const visited = new Set([start]);
    for (let s = 0; s < walkLength; s++) {
      const options = neighbours(word, set).filter((n) => !visited.has(n));
      if (options.length === 0) break;
      const preferred = options.filter((n) => poolSet.has(n));
      word = pickRandom(preferred.length && Math.random() < 0.8 ? preferred : options);
      visited.add(word);
    }
    const goal = word;
    if (goal === start || !poolSet.has(goal)) continue;
    const steps = stepsBetween(start, goal, len, maxSteps);
    if (steps >= minSteps && steps <= maxSteps) {
      return { level: lv, length: len, startWord: start, targetWord: goal, minSteps: steps };
    }
  }

  // Fallback: an easy, known-good ladder for the level.
  const fallback = POOLS.A1[len];
  return { level: lv, length: len, startWord: fallback[0], targetWord: fallback[fallback.length - 1], minSteps: null };
}

export function createWordBridgeState(playerIds, settings = {}) {
  if (!playerIds || playerIds.length < WB_MIN_PLAYERS) {
    throw new Error(`Word Bridge needs ${WB_MIN_PLAYERS} to ${WB_MAX_PLAYERS} players`);
  }
  const puzzle = generatePuzzle(settings.level, settings.length);
  return {
    type: "word-bridge",
    status: "playing", // playing | finished
    playerIds: playerIds.slice(0, WB_MAX_PLAYERS),
    level: puzzle.level,
    length: puzzle.length,
    startWord: puzzle.startWord,
    targetWord: puzzle.targetWord,
    minSteps: puzzle.minSteps,
    currentWord: puzzle.startWord,
    chain: [{ word: puzzle.startWord, playerId: null, type: "start" }],
    used: [puzzle.startWord],
    turnIndex: 0,
    round: 1,
    moves: 0,
    passes: 0,
    winnerId: null,
    lastChange: null, // index of the letter changed in the last move
    message: "Change one letter to reach the goal word.",
    updatedAt: Date.now(),
  };
}

function advanceTurn(game) {
  game.turnIndex = (game.turnIndex + 1) % game.playerIds.length;
  if (game.turnIndex === 0) game.round += 1;
}

function turnError(game, playerId) {
  if (!game || game.type !== "word-bridge") return "No Word Bridge game running";
  if (game.status !== "playing") return "Game over";
  if (playerId !== game.playerIds[game.turnIndex]) return "Not your turn";
  return null;
}

/** Applies one player's move. The word must differ by exactly one letter and be real and new. */
export function applyWordMove(game, playerId, rawWord) {
  const err = turnError(game, playerId);
  if (err) return { ok: false, error: err };

  const word = String(rawWord || "").trim().toLowerCase();
  if (!new RegExp(`^[a-z]{${game.length}}$`).test(word)) {
    return { ok: false, error: `Use a ${game.length}-letter word with no spaces or numbers.` };
  }

  const current = game.currentWord;
  let changedAt = -1;
  let diffs = 0;
  for (let i = 0; i < word.length; i++) {
    if (word[i] !== current[i]) {
      diffs += 1;
      changedAt = i;
    }
  }
  if (diffs !== 1) {
    return { ok: false, error: "Change exactly one letter." };
  }
  if (game.used.includes(word)) {
    return { ok: false, error: "That word is already in the chain." };
  }
  if (!isRealWord(word, game.length)) {
    return { ok: false, error: `"${word.toUpperCase()}" is not a real word.` };
  }

  game.chain.push({ word, playerId, type: "move", changedAt });
  game.used.push(word);
  game.currentWord = word;
  game.lastChange = changedAt;
  game.moves += 1;
  game.updatedAt = Date.now();

  if (word === game.targetWord) {
    game.status = "finished";
    game.winnerId = playerId;
    game.message = "Goal reached! Well done, team.";
    return { ok: true, reached: true, word, changedAt };
  }

  advanceTurn(game);
  game.message = "Next player, change one letter.";
  return { ok: true, reached: false, word, changedAt };
}

/** The current player passes their turn without changing the word. */
export function passWordTurn(game, playerId) {
  const err = turnError(game, playerId);
  if (err) return { ok: false, error: err };
  game.chain.push({ word: game.currentWord, playerId, type: "pass" });
  game.passes += 1;
  game.lastChange = null;
  game.updatedAt = Date.now();
  advanceTurn(game);
  game.message = "Turn passed.";
  return { ok: true };
}

/** The host skips a player who is away (e.g. disconnected). Recorded as a pass. */
export function skipWordTurn(game) {
  if (!game || game.type !== "word-bridge" || game.status !== "playing") {
    return { ok: false, error: "No active Word Bridge turn" };
  }
  const skippedId = game.playerIds[game.turnIndex];
  game.chain.push({ word: game.currentWord, playerId: skippedId, type: "skip" });
  game.passes += 1;
  game.lastChange = null;
  game.updatedAt = Date.now();
  advanceTurn(game);
  game.message = "Turn skipped by host.";
  return { ok: true };
}

/** What every client may see. Nothing secret is hidden here; the chain is public. */
export function publicWordBridgeState(game, players) {
  if (!game || game.type !== "word-bridge") return null;
  const names = {};
  (players || []).forEach((p) => {
    names[p.id] = p.displayName || p.username || "Player";
  });
  return {
    type: game.type,
    status: game.status,
    level: game.level,
    length: game.length,
    startWord: game.startWord,
    targetWord: game.targetWord,
    minSteps: game.minSteps,
    currentWord: game.currentWord,
    chain: game.chain.map((c) => ({
      word: c.word,
      type: c.type,
      playerId: c.playerId,
      playerName: c.playerId ? names[c.playerId] || "Player" : null,
      changedAt: typeof c.changedAt === "number" ? c.changedAt : null,
    })),
    playerIds: game.playerIds,
    turnIndex: game.turnIndex,
    turnId: game.status === "playing" ? game.playerIds[game.turnIndex] : null,
    round: game.round,
    moves: game.moves,
    passes: game.passes,
    winnerId: game.winnerId,
    lastChange: game.lastChange,
    message: game.message,
    names,
    updatedAt: game.updatedAt,
  };
}

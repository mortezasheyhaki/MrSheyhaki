/**
 * Bingo — 2 to 4 players server-authoritative game engine.
 *
 * Standard 75-ball Bingo:
 *   B: 1–15, I: 16–30, N: 31–45 (center FREE = 0), G: 46–60, O: 61–75
 *
 * Players mark called numbers on their own card and press BINGO! to claim.
 * Server verifies that the winning row, column, or diagonal is both marked and called.
 */

export const BINGO_MAX_PLAYERS = 4;
export const BINGO_MIN_PLAYERS = 2;
export const BINGO_LETTERS = ["B", "I", "N", "G", "O"];
export const BINGO_AUTO_OPTIONS = [0, 3, 4, 5, 7];

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function letterForNumber(num) {
  if (num >= 1 && num <= 15) return "B";
  if (num >= 16 && num <= 30) return "I";
  if (num >= 31 && num <= 45) return "N";
  if (num >= 46 && num <= 60) return "G";
  if (num >= 61 && num <= 75) return "O";
  return "";
}

export function generateBingoCard() {
  const cols = [];
  for (let c = 0; c < 5; c++) {
    const start = c * 15 + 1;
    const pool = [];
    for (let n = start; n < start + 15; n++) pool.push(n);
    cols.push(shuffle(pool).slice(0, 5));
  }
  // Row-major 5×5 grid
  const grid = Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) => (r === 2 && c === 2 ? 0 : cols[c][r]))
  );
  return grid;
}

export function normalizeAutoSeconds(raw) {
  const n = Number(raw);
  return BINGO_AUTO_OPTIONS.includes(n) ? n : 4;
}

export function createBingoState(playerIds, options = {}) {
  const deck = shuffle(Array.from({ length: 75 }, (_, i) => i + 1));
  const cards = {};
  const marks = {};
  for (const id of playerIds) {
    cards[id] = generateBingoCard();
    marks[id] = Array.from({ length: 5 }, (_, r) =>
      Array.from({ length: 5 }, (_, c) => r === 2 && c === 2)
    );
  }

  return {
    type: "bingo",
    status: "playing", // playing | finished
    players: playerIds.slice(),
    cards,
    marks,
    deck,
    called: [],
    calledSet: new Set(),
    autoSeconds: normalizeAutoSeconds(options.autoSeconds),
    lastCallAt: null,
    winnerId: null,
    winningLine: [],
    startedAt: Date.now(),
    endedAt: null,
  };
}

export function callBingoNumber(state) {
  if (!state || state.status !== "playing") {
    return { ok: false, error: "Game is not running" };
  }
  if (state.deck.length === 0) {
    return { ok: false, error: "All 75 numbers have been called" };
  }
  const num = state.deck.pop();
  state.called.push(num);
  state.calledSet.add(num);
  state.lastCallAt = Date.now();
  return {
    ok: true,
    number: num,
    letter: letterForNumber(num),
    remaining: state.deck.length,
  };
}

export function markBingoCell(state, playerId, rRaw, cRaw) {
  if (!state || state.status !== "playing") {
    return { ok: false, error: "Game is not running" };
  }
  if (!state.cards[playerId]) {
    return { ok: false, error: "You are not a player in this game" };
  }
  const r = Number(rRaw);
  const c = Number(cRaw);
  if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r > 4 || c < 0 || c > 4) {
    return { ok: false, error: "Invalid cell" };
  }
  if (r === 2 && c === 2) {
    return { ok: true, marked: true, value: 0 };
  }
  const value = state.cards[playerId][r][c];
  if (!state.calledSet.has(value)) {
    return { ok: false, error: `${letterForNumber(value)}-${value} hasn't been called yet` };
  }
  state.marks[playerId][r][c] = !state.marks[playerId][r][c];
  return { ok: true, marked: state.marks[playerId][r][c], value };
}

function getAllLines() {
  const lines = [];
  for (let r = 0; r < 5; r++) lines.push([0, 1, 2, 3, 4].map((c) => [r, c]));
  for (let c = 0; c < 5; c++) lines.push([0, 1, 2, 3, 4].map((r) => [r, c]));
  lines.push([0, 1, 2, 3, 4].map((i) => [i, i]));
  lines.push([0, 1, 2, 3, 4].map((i) => [i, 4 - i]));
  return lines;
}

const ALL_LINES = getAllLines();

export function findVerifiedBingoLine(state, playerId) {
  const card = state.cards[playerId];
  const markGrid = state.marks[playerId];
  if (!card || !markGrid) return null;

  for (const line of ALL_LINES) {
    const ok = line.every(([r, c]) => {
      if (r === 2 && c === 2) return true;
      const num = card[r][c];
      return markGrid[r][c] && state.calledSet.has(num);
    });
    if (ok) return line;
  }
  return null;
}

export function claimBingo(state, playerId) {
  if (!state || state.status !== "playing") {
    return { ok: false, error: "Game is not running" };
  }
  if (!state.cards[playerId]) {
    return { ok: false, error: "You are not a player in this game" };
  }
  const line = findVerifiedBingoLine(state, playerId);
  if (!line) {
    return { ok: false, error: "Not a Bingo yet — mark a complete called line first!" };
  }
  state.status = "finished";
  state.winnerId = playerId;
  state.winningLine = line;
  state.endedAt = Date.now();
  return {
    ok: true,
    winnerId: playerId,
    winningLine: line,
    finished: true,
  };
}

export function markedCountFor(state, playerId) {
  const markGrid = state.marks[playerId];
  if (!markGrid) return 0;
  let total = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (markGrid[r][c]) total++;
    }
  }
  return total;
}

export function publicBingoState(state, roomPlayers = []) {
  const byId = new Map(roomPlayers.map((p) => [p.id, p]));
  const currentNum = state.called.length > 0 ? state.called[state.called.length - 1] : null;
  const seats = state.players.map((id, i) => {
    const p = byId.get(id);
    return {
      seat: i,
      id,
      displayName: p?.displayName || p?.username || `Player ${i + 1}`,
      markedCount: markedCountFor(state, id),
      connected: p ? p.connected !== false : true,
    };
  });
  return {
    type: "bingo",
    status: state.status,
    seats,
    currentNumber: currentNum,
    currentLetter: currentNum ? letterForNumber(currentNum) : null,
    called: state.called.slice(),
    remaining: state.deck.length,
    autoSeconds: state.autoSeconds,
    winnerId: state.winnerId,
    winningLine: state.winningLine,
    // Each player's private card is sent separately via bingo:card event.
    // On game finish we reveal winner's card for verification/celebration.
    winnerCard: state.winnerId ? state.cards[state.winnerId] : null,
  };
}

export function bingoCardFor(state, playerId) {
  if (!state || !state.cards[playerId]) return null;
  return {
    card: state.cards[playerId],
    marks: state.marks[playerId],
  };
}

export function bingoCardsMap(state) {
  const out = {};
  for (const id of state.players) {
    out[id] = bingoCardFor(state, id);
  }
  return out;
}

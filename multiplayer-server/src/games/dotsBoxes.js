/**
 * Dots and Boxes — 2-player server-authoritative game engine.
 *
 * Players alternate drawing horizontal or vertical edges between dots.
 * Completing one or more boxes scores a point per box and grants an extra turn.
 */

export const DB_MAX_PLAYERS = 2;
export const DB_MIN_PLAYERS = 2;
export const DB_ALLOWED_SIZES = [3, 4, 5];

export function normalizeDotsSize(raw) {
  const n = Number(raw);
  return DB_ALLOWED_SIZES.includes(n) ? n : 4;
}

export function createDotsBoxesState(playerIds, options = {}) {
  const size = normalizeDotsSize(options.size);
  const hEdges = Array.from({ length: size + 1 }, () => Array(size).fill(null));
  const vEdges = Array.from({ length: size }, () => Array(size + 1).fill(null));
  const boxes = Array.from({ length: size }, () => Array(size).fill(null));

  return {
    type: "dots-boxes",
    status: "playing", // playing | finished
    size,
    players: playerIds.slice(0, 2),
    turnIndex: 0,
    hEdges,
    vEdges,
    boxes,
    scores: [0, 0],
    totalEdges: 2 * size * (size + 1),
    edgesDrawn: 0,
    lastMove: null, // { kind, r, c, playerIndex, completed: [[r,c],...] }
    winnerIndex: null, // 0, 1, or "draw"
    startedAt: Date.now(),
    endedAt: null,
  };
}

function isBoxComplete(state, r, c) {
  return (
    state.hEdges[r][c] !== null &&
    state.hEdges[r + 1][c] !== null &&
    state.vEdges[r][c] !== null &&
    state.vEdges[r][c + 1] !== null
  );
}

export function applyDotsMove(state, playerId, move = {}) {
  if (!state || state.status !== "playing") {
    return { ok: false, error: "Game is not running" };
  }
  const pIdx = state.players.indexOf(playerId);
  if (pIdx === -1) return { ok: false, error: "You are not a player in this game" };
  if (pIdx !== state.turnIndex) return { ok: false, error: "Not your turn" };

  const kind = move.kind === "h" ? "h" : move.kind === "v" ? "v" : null;
  const r = Number(move.r);
  const c = Number(move.c);
  if (!kind || !Number.isInteger(r) || !Number.isInteger(c)) {
    return { ok: false, error: "Invalid edge" };
  }

  const size = state.size;
  if (kind === "h") {
    if (r < 0 || r > size || c < 0 || c >= size) return { ok: false, error: "Edge out of bounds" };
    if (state.hEdges[r][c] !== null) return { ok: false, error: "Edge already drawn" };
    state.hEdges[r][c] = pIdx;
  } else {
    if (r < 0 || r >= size || c < 0 || c > size) return { ok: false, error: "Edge out of bounds" };
    if (state.vEdges[r][c] !== null) return { ok: false, error: "Edge already drawn" };
    state.vEdges[r][c] = pIdx;
  }

  state.edgesDrawn += 1;
  const completed = [];

  if (kind === "h") {
    if (r > 0 && state.boxes[r - 1][c] === null && isBoxComplete(state, r - 1, c)) {
      state.boxes[r - 1][c] = pIdx;
      completed.push([r - 1, c]);
    }
    if (r < size && state.boxes[r][c] === null && isBoxComplete(state, r, c)) {
      state.boxes[r][c] = pIdx;
      completed.push([r, c]);
    }
  } else {
    if (c > 0 && state.boxes[r][c - 1] === null && isBoxComplete(state, r, c - 1)) {
      state.boxes[r][c - 1] = pIdx;
      completed.push([r, c - 1]);
    }
    if (c < size && state.boxes[r][c] === null && isBoxComplete(state, r, c)) {
      state.boxes[r][c] = pIdx;
      completed.push([r, c]);
    }
  }

  state.scores[pIdx] += completed.length;
  state.lastMove = { kind, r, c, playerIndex: pIdx, completed };

  const totalBoxes = size * size;
  if (state.scores[0] + state.scores[1] >= totalBoxes) {
    state.status = "finished";
    state.endedAt = Date.now();
    if (state.scores[0] > state.scores[1]) state.winnerIndex = 0;
    else if (state.scores[1] > state.scores[0]) state.winnerIndex = 1;
    else state.winnerIndex = "draw";
  } else if (completed.length === 0) {
    state.turnIndex = 1 - pIdx;
  }

  return {
    ok: true,
    completed,
    extraTurn: completed.length > 0 && state.status === "playing",
    finished: state.status === "finished",
    winnerIndex: state.winnerIndex,
  };
}

export function publicDotsBoxesState(state, roomPlayers = []) {
  const byId = new Map(roomPlayers.map((p) => [p.id, p]));
  const seats = state.players.map((id, i) => {
    const p = byId.get(id);
    return {
      seat: i,
      id,
      displayName: p?.displayName || p?.username || `Player ${i + 1}`,
      score: state.scores[i] || 0,
      connected: p ? p.connected !== false : true,
    };
  });
  return {
    type: "dots-boxes",
    status: state.status,
    size: state.size,
    seats,
    turnIndex: state.turnIndex,
    turnPlayerId: state.players[state.turnIndex] || null,
    hEdges: state.hEdges,
    vEdges: state.vEdges,
    boxes: state.boxes,
    scores: state.scores,
    edgesDrawn: state.edgesDrawn,
    totalEdges: state.totalEdges,
    lastMove: state.lastMove,
    winnerIndex: state.winnerIndex,
    winnerPlayerId:
      typeof state.winnerIndex === "number" ? state.players[state.winnerIndex] || null : null,
  };
}

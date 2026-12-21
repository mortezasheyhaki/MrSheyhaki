/**
 * Nine Men's Morris — 2-player server-authoritative game engine.
 *
 * Node numbering (24 points):
 *   Outer ring:  0(TL) 1(TM) 2(TR) 3(MR) 4(BR) 5(BM) 6(BL) 7(ML)
 *   Middle ring: 8(TL) 9(TM) 10(TR) 11(MR) 12(BR) 13(BM) 14(BL) 15(ML)
 *   Inner ring:  16(TL) 17(TM) 18(TR) 19(MR) 20(BR) 21(BM) 22(BL) 23(ML)
 *
 * Phases per player:
 *   - placing: 9 pieces placed one per turn onto empty points
 *   - moving:  slide one piece to an adjacent empty point
 *   - flying:  when a player has exactly 3 pieces left (and 0 unplaced), jump to any empty point
 *
 * Forming a mill (3 in a row along a line) sets pendingCapture = true.
 * You may remove any opponent piece NOT inside a mill (unless ALL opponent pieces are in mills).
 */

export const NMM_MAX_PLAYERS = 2;
export const NMM_MIN_PLAYERS = 2;
export const NMM_PIECES_PER_PLAYER = 9;

export const NMM_ADJ = [
  [1, 7],          // 0
  [0, 2, 9],       // 1
  [1, 3],          // 2
  [2, 4, 11],      // 3
  [3, 5],          // 4
  [4, 6, 13],      // 5
  [5, 7],          // 6
  [0, 6, 15],      // 7
  [9, 15],         // 8
  [1, 8, 10, 17],  // 9
  [9, 11],         // 10
  [3, 10, 12, 19], // 11
  [11, 13],        // 12
  [5, 12, 14, 21], // 13
  [13, 15],        // 14
  [7, 8, 14, 23],  // 15
  [17, 23],        // 16
  [9, 16, 18],     // 17
  [17, 19],        // 18
  [11, 18, 20],    // 19
  [19, 21],        // 20
  [13, 20, 22],    // 21
  [21, 23],        // 22
  [15, 16, 22],    // 23
];

export const NMM_MILLS = [
  // Outer
  [0, 1, 2], [2, 3, 4], [4, 5, 6], [6, 7, 0],
  // Middle
  [8, 9, 10], [10, 11, 12], [12, 13, 14], [14, 15, 8],
  // Inner
  [16, 17, 18], [18, 19, 20], [20, 21, 22], [22, 23, 16],
  // Cross lines
  [1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23],
];

export function isPartOfMill(board, pos, playerIdx) {
  return NMM_MILLS.some(
    (m) => m.includes(pos) && m.every((idx) => board[idx] === playerIdx)
  );
}

export function getMillsForPos(board, pos, playerIdx) {
  return NMM_MILLS.filter(
    (m) => m.includes(pos) && m.every((idx) => board[idx] === playerIdx)
  );
}

export function countOnBoard(board, playerIdx) {
  let count = 0;
  for (let i = 0; i < 24; i++) {
    if (board[i] === playerIdx) count++;
  }
  return count;
}

export function playerPhase(state, playerIdx) {
  if (state.unplaced[playerIdx] > 0) return "placing";
  const onBoard = countOnBoard(state.board, playerIdx);
  if (onBoard === 3) return "flying";
  return "moving";
}

export function capturablePositions(board, targetPlayerIdx) {
  const targetPositions = [];
  for (let i = 0; i < 24; i++) {
    if (board[i] === targetPlayerIdx) targetPositions.push(i);
  }
  const notInMill = targetPositions.filter((pos) => !isPartOfMill(board, pos, targetPlayerIdx));
  return notInMill.length > 0 ? notInMill : targetPositions;
}

export function hasAnyLegalMove(state, playerIdx) {
  const phase = playerPhase(state, playerIdx);
  if (phase === "placing") {
    return state.board.some((c) => c === null);
  }
  const onBoard = countOnBoard(state.board, playerIdx);
  if (onBoard < 3) return false;
  if (phase === "flying") {
    return state.board.some((c) => c === null);
  }
  for (let i = 0; i < 24; i++) {
    if (state.board[i] !== playerIdx) continue;
    if (NMM_ADJ[i].some((n) => state.board[n] === null)) return true;
  }
  return false;
}

export function createMorrisState(playerIds) {
  return {
    type: "nine-mens-morris",
    status: "playing", // playing | finished
    players: playerIds.slice(0, 2),
    board: Array(24).fill(null),
    unplaced: [NMM_PIECES_PER_PLAYER, NMM_PIECES_PER_PLAYER],
    captured: [0, 0],
    turnIndex: 0,
    pendingCapture: false,
    lastMill: [],
    lastMove: null, // { action, from, to, playerIndex }
    winnerIndex: null,
    winReason: null,
    startedAt: Date.now(),
    endedAt: null,
  };
}

function finishTurn(state, nextPlayerIdx) {
  const oppOnBoard = countOnBoard(state.board, nextPlayerIdx);
  const oppTotal = oppOnBoard + state.unplaced[nextPlayerIdx];
  if (state.unplaced[nextPlayerIdx] === 0 && oppTotal < 3) {
    state.status = "finished";
    state.winnerIndex = 1 - nextPlayerIdx;
    state.winReason = "pieces";
    state.endedAt = Date.now();
    return;
  }
  if (!hasAnyLegalMove(state, nextPlayerIdx)) {
    state.status = "finished";
    state.winnerIndex = 1 - nextPlayerIdx;
    state.winReason = "blocked";
    state.endedAt = Date.now();
    return;
  }
  state.turnIndex = nextPlayerIdx;
}

export function applyMorrisAction(state, playerId, action = {}) {
  if (!state || state.status !== "playing") {
    return { ok: false, error: "Game is not running" };
  }
  const pIdx = state.players.indexOf(playerId);
  if (pIdx === -1) return { ok: false, error: "You are not a player in this game" };
  if (pIdx !== state.turnIndex) return { ok: false, error: "Not your turn" };

  // Handle capture after forming a mill
  if (state.pendingCapture) {
    if (action.kind !== "capture") {
      return { ok: false, error: "Remove one of your opponent's pieces first" };
    }
    const pos = Number(action.pos);
    if (!Number.isInteger(pos) || pos < 0 || pos > 23) {
      return { ok: false, error: "Invalid point" };
    }
    const oppIdx = 1 - pIdx;
    const allowed = capturablePositions(state.board, oppIdx);
    if (!allowed.includes(pos)) {
      return { ok: false, error: "Cannot remove a piece inside a mill unless all opponent pieces are in mills" };
    }
    state.board[pos] = null;
    state.captured[pIdx] += 1;
    state.pendingCapture = false;
    state.lastMove = { action: "capture", from: pos, to: null, playerIndex: pIdx };
    state.lastMill = [];
    finishTurn(state, oppIdx);
    return {
      ok: true,
      event: "capture",
      finished: state.status === "finished",
      winnerIndex: state.winnerIndex,
    };
  }

  const phase = playerPhase(state, pIdx);

  if (phase === "placing") {
    if (action.kind !== "place") return { ok: false, error: "Place a piece on an empty point" };
    const pos = Number(action.pos);
    if (!Number.isInteger(pos) || pos < 0 || pos > 23) return { ok: false, error: "Invalid point" };
    if (state.board[pos] !== null) return { ok: false, error: "Point is already occupied" };

    state.board[pos] = pIdx;
    state.unplaced[pIdx] -= 1;
    state.lastMove = { action: "place", from: null, to: pos, playerIndex: pIdx };

    const mills = getMillsForPos(state.board, pos, pIdx);
    if (mills.length > 0 && capturablePositions(state.board, 1 - pIdx).length > 0) {
      state.pendingCapture = true;
      state.lastMill = mills[0];
      return { ok: true, event: "mill", pendingCapture: true, mill: mills[0] };
    }
    state.lastMill = [];
    finishTurn(state, 1 - pIdx);
    return {
      ok: true,
      event: "place",
      finished: state.status === "finished",
      winnerIndex: state.winnerIndex,
    };
  }

  // Moving or Flying
  if (action.kind !== "move") return { ok: false, error: "Select a piece and move it to an empty point" };
  const from = Number(action.from);
  const to = Number(action.to);
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 23 || to < 0 || to > 23) {
    return { ok: false, error: "Invalid move" };
  }
  if (state.board[from] !== pIdx) return { ok: false, error: "That is not your piece" };
  if (state.board[to] !== null) return { ok: false, error: "Destination is occupied" };
  if (phase === "moving" && !NMM_ADJ[from].includes(to)) {
    return { ok: false, error: "You can only slide to a connected point" };
  }

  state.board[from] = null;
  state.board[to] = pIdx;
  state.lastMove = { action: phase === "flying" ? "fly" : "move", from, to, playerIndex: pIdx };

  const mills = getMillsForPos(state.board, to, pIdx);
  if (mills.length > 0 && capturablePositions(state.board, 1 - pIdx).length > 0) {
    state.pendingCapture = true;
    state.lastMill = mills[0];
    return { ok: true, event: "mill", pendingCapture: true, mill: mills[0] };
  }
  state.lastMill = [];
  finishTurn(state, 1 - pIdx);
  return {
    ok: true,
    event: phase === "flying" ? "fly" : "move",
    finished: state.status === "finished",
    winnerIndex: state.winnerIndex,
  };
}

export function publicMorrisState(state, roomPlayers = []) {
  const byId = new Map(roomPlayers.map((p) => [p.id, p]));
  const seats = state.players.map((id, i) => {
    const p = byId.get(id);
    return {
      seat: i,
      id,
      displayName: p?.displayName || p?.username || `Player ${i + 1}`,
      unplaced: state.unplaced[i],
      onBoard: countOnBoard(state.board, i),
      captured: state.captured[i],
      phase: playerPhase(state, i),
      connected: p ? p.connected !== false : true,
    };
  });
  return {
    type: "nine-mens-morris",
    status: state.status,
    seats,
    board: state.board,
    unplaced: state.unplaced,
    captured: state.captured,
    turnIndex: state.turnIndex,
    turnPlayerId: state.players[state.turnIndex] || null,
    phase: playerPhase(state, state.turnIndex),
    pendingCapture: state.pendingCapture,
    capturable: state.pendingCapture ? capturablePositions(state.board, 1 - state.turnIndex) : [],
    lastMill: state.lastMill,
    lastMove: state.lastMove,
    winnerIndex: state.winnerIndex,
    winnerPlayerId:
      typeof state.winnerIndex === "number" ? state.players[state.winnerIndex] || null : null,
    winReason: state.winReason,
  };
}

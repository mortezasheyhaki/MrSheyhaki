/**
 * Connect Four — 2-player server-authoritative game engine.
 * Standard 7 columns × 6 rows board.
 */

export const C4_MAX_PLAYERS = 2;
export const C4_MIN_PLAYERS = 2;
export const C4_ROWS = 6;
export const C4_COLS = 7;

export function createConnectFourState(playerIds) {
  return {
    type: "connect-four",
    status: "playing", // playing | finished
    rows: C4_ROWS,
    cols: C4_COLS,
    players: playerIds.slice(0, 2),
    board: Array.from({ length: C4_ROWS }, () => Array(C4_COLS).fill(null)),
    turnIndex: 0,
    moves: 0,
    lastMove: null, // { row, col, playerIndex }
    winCells: [],
    winnerIndex: null, // 0, 1, or "draw"
    startedAt: Date.now(),
    endedAt: null,
  };
}

function findWinCells(board, row, col, playerIdx) {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (const [dr, dc] of dirs) {
    const line = [[row, col]];
    for (let step = 1; step < 4; step++) {
      const r = row + dr * step;
      const c = col + dc * step;
      if (r < 0 || r >= C4_ROWS || c < 0 || c >= C4_COLS || board[r][c] !== playerIdx) break;
      line.push([r, c]);
    }
    for (let step = 1; step < 4; step++) {
      const r = row - dr * step;
      const c = col - dc * step;
      if (r < 0 || r >= C4_ROWS || c < 0 || c >= C4_COLS || board[r][c] !== playerIdx) break;
      line.unshift([r, c]);
    }
    if (line.length >= 4) return line;
  }
  return [];
}

export function applyConnectFourMove(state, playerId, colRaw) {
  if (!state || state.status !== "playing") {
    return { ok: false, error: "Game is not running" };
  }
  const pIdx = state.players.indexOf(playerId);
  if (pIdx === -1) return { ok: false, error: "You are not a player in this game" };
  if (pIdx !== state.turnIndex) return { ok: false, error: "Not your turn" };

  const col = Number(colRaw);
  if (!Number.isInteger(col) || col < 0 || col >= C4_COLS) {
    return { ok: false, error: "Invalid column" };
  }

  let row = -1;
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    if (state.board[r][col] === null) {
      row = r;
      break;
    }
  }
  if (row === -1) return { ok: false, error: "That column is full" };

  state.board[row][col] = pIdx;
  state.moves += 1;
  state.lastMove = { row, col, playerIndex: pIdx };

  const winCells = findWinCells(state.board, row, col, pIdx);
  if (winCells.length >= 4) {
    state.status = "finished";
    state.winnerIndex = pIdx;
    state.winCells = winCells;
    state.endedAt = Date.now();
  } else if (state.moves >= C4_ROWS * C4_COLS) {
    state.status = "finished";
    state.winnerIndex = "draw";
    state.endedAt = Date.now();
  } else {
    state.turnIndex = 1 - pIdx;
  }

  return {
    ok: true,
    row,
    col,
    winCells,
    finished: state.status === "finished",
    winnerIndex: state.winnerIndex,
  };
}

export function publicConnectFourState(state, roomPlayers = []) {
  const byId = new Map(roomPlayers.map((p) => [p.id, p]));
  const seats = state.players.map((id, i) => {
    const p = byId.get(id);
    return {
      seat: i,
      id,
      displayName: p?.displayName || p?.username || `Player ${i + 1}`,
      color: i === 0 ? "red" : "yellow",
      connected: p ? p.connected !== false : true,
    };
  });
  return {
    type: "connect-four",
    status: state.status,
    rows: state.rows,
    cols: state.cols,
    seats,
    board: state.board,
    turnIndex: state.turnIndex,
    turnPlayerId: state.players[state.turnIndex] || null,
    moves: state.moves,
    lastMove: state.lastMove,
    winCells: state.winCells,
    winnerIndex: state.winnerIndex,
    winnerPlayerId:
      typeof state.winnerIndex === "number" ? state.players[state.winnerIndex] || null : null,
  };
}

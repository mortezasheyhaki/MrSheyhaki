/**
 * Quick Match queue (in memory).
 *
 * Players press "Quick match" for a game. The first player waits. The next
 * player who presses for the same game is paired with the longest-waiting
 * player. The socket layer then creates a room for the pair.
 *
 * The queue holds no secrets and resets when the server restarts; players
 * simply press the button again.
 */

export const QUICK_GAMES = {
  "snakes-ladders": "snakes-ladders",
  "penalty-shootout": "penalty-shootout",
  "tic-tac-toe": "tictactoe-should",
  "family-words": "family-words",
  "word-bridge": "word-bridge",
  "question-pickup": "question-pickup",
  "hangman": "hangman",
  "where-is-it": "where-is-it",
  "simple-present": "simple-present",
  "dots-boxes": "dots-boxes",
  "nine-mens-morris": "nine-mens-morris",
  "connect-four": "connect-four",
  "bingo": "bingo",
};

export const QUICK_TIMEOUT_MS = 60_000;

/** quickId -> array of waiting entries, oldest first */
const queues = new Map();

function queueFor(quickId) {
  if (!queues.has(quickId)) queues.set(quickId, []);
  return queues.get(quickId);
}

/** Returns the room game type for a quick-match id, or null if unknown. */
export function roomGameTypeFor(quickId) {
  return Object.prototype.hasOwnProperty.call(QUICK_GAMES, quickId) ? QUICK_GAMES[quickId] : null;
}

/** Removes any waiting entry for this player from every queue. */
export function removeFromQueues(playerId) {
  let removed = false;
  for (const [quickId, list] of queues) {
    const keep = list.filter((e) => {
      if (e.player.id !== playerId) return true;
      clearTimeout(e.timer);
      removed = true;
      return false;
    });
    queues.set(quickId, keep);
  }
  return removed;
}

/**
 * Adds a player to the queue for a game.
 * Returns { status: "waiting", position, entry } or
 *         { status: "matched", partner, entry }, where partner is the waiting entry.
 * `onTimeout(entry)` runs if nobody pairs with the player in time.
 */
export function enqueue(quickId, player, socketId, onTimeout) {
  removeFromQueues(player.id);
  const list = queueFor(quickId);

  const partner = list.find((e) => e.player.id !== player.id);
  if (partner) {
    list.splice(list.indexOf(partner), 1);
    clearTimeout(partner.timer);
    return { status: "matched", partner, entry: null };
  }

  const entry = { player, socketId, joinedAt: Date.now(), timer: null };
  entry.timer = setTimeout(() => {
    const current = queueFor(quickId);
    const idx = current.indexOf(entry);
    if (idx !== -1) current.splice(idx, 1);
    if (onTimeout) onTimeout(entry);
  }, QUICK_TIMEOUT_MS);
  list.push(entry);
  return { status: "waiting", position: list.indexOf(entry) + 1, entry };
}

/** Number of players currently waiting for a game (for display). */
export function waitingCount(quickId) {
  return queueFor(quickId).length;
}

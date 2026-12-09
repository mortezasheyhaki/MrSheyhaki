/**
 * Question Pickup — a classroom speaking game for 2 to 4 players.
 *
 * Each turn the active player draws a card. Question cards are answered out loud
 * or in writing; the group decides. Movement cards move the player one space.
 * Players advance one step for each answered question. First to FINISH_STEPS wins.
 *
 * The server is authoritative for online games. Offline play runs the same rules
 * in the browser (multiplayer/question-pickup/qp-core.js).
 */

export const QP_MIN_PLAYERS = 2;
export const QP_MAX_PLAYERS = 4;
export const QP_FINISH_STEPS = 10;

export const QP_QUESTIONS = [
  { id: 1, text: "Why are you studying English?" },
  { id: 2, text: "When do you usually do your English homework?" },
  { id: 3, text: "What color pen are you writing with?" },
  { id: 4, text: "What time do you start work / school?" },
  { id: 5, text: "What do you usually have in your bag?" },
  { id: 6, text: "Who's sitting on your right?" },
  { id: 7, text: "What do you do in your free time?" },
  { id: 8, text: "What's the teacher doing now?" },
  { id: 9, text: "Think of one person in your family. What's he / she doing now?" },
  { id: 10, text: "What book are you reading right now?" },
  { id: 11, text: "Do you know anybody who is in college? What are they studying?" },
  { id: 12, text: "When do you usually go on vacation?" },
  { id: 13, text: "How do you relax on vacation?" },
  { id: 14, text: "What do you usually do after work / school?" },
  { id: 15, text: "What's the person on your left doing now?" },
  { id: 16, text: "What language are you speaking now?" },
  { id: 17, text: "What language do you usually speak at home?" },
  { id: 18, text: "How do you usually go to class?" },
  { id: 19, text: "What are you wearing?" }
];

// Movement cards can come up again for any player.
export const QP_MOVES = [
  { id: "fwd", move: 1, text: "Move forward one space." },
  { id: "back", move: -1, text: "Go back one space." }
];

export function qpCardById(id) {
  return QP_QUESTIONS.find((q) => q.id === id) || QP_MOVES.find((m) => m.id === id) || null;
}

export function createQuestionPickupState(playerIds) {
  if (!playerIds || playerIds.length < QP_MIN_PLAYERS || playerIds.length > QP_MAX_PLAYERS) {
    throw new Error(`Question Pickup needs ${QP_MIN_PLAYERS} to ${QP_MAX_PLAYERS} players`);
  }
  const positions = {};
  const seen = {};
  playerIds.forEach((id) => { positions[id] = 0; seen[id] = []; });
  return {
    type: "question-pickup",
    status: "playing",       // playing | finished
    playerIds: playerIds.slice(0, QP_MAX_PLAYERS),
    turnIndex: 0,
    round: 1,
    positions,
    seen,                    // per player: question ids they have already handled
    current: null,           // { cardId, playerId } while a question is waiting for an answer
    winnerId: null,
    log: [],
    message: "Draw a card to begin.",
    updatedAt: Date.now()
  };
}

function turnId(game) { return game.playerIds[game.turnIndex]; }

function pushLog(game, text) {
  game.log.push(text);
  if (game.log.length > 8) game.log.shift();
}

function advanceTurn(game) {
  game.turnIndex = (game.turnIndex + 1) % game.playerIds.length;
  if (game.turnIndex === 0) game.round += 1;
  game.current = null;
}

function checkWin(game, playerId) {
  if (game.positions[playerId] >= QP_FINISH_STEPS) {
    game.status = "finished";
    game.winnerId = playerId;
    game.current = null;
    game.message = "We have a winner!";
    return true;
  }
  return false;
}

function turnError(game, playerId) {
  if (!game || game.type !== "question-pickup") return "No Question Pickup game running";
  if (game.status !== "playing") return "Game over";
  if (playerId !== turnId(game)) return "Not your turn";
  return null;
}

/** Draws a card for the active player. Movement cards apply at once; questions wait for an answer. */
export function drawCard(game, playerId, playerName = "Player") {
  const err = turnError(game, playerId);
  if (err) return { ok: false, error: err };
  if (game.current) return { ok: false, error: "Finish this question first." };

  const seen = new Set(game.seen[playerId]);
  const freeQuestions = QP_QUESTIONS.filter((q) => !seen.has(q.id));
  // Movement cards are always in the mix, so a player is never stuck with no card.
  const pool = [...freeQuestions, ...QP_MOVES];
  const card = pool[Math.floor(Math.random() * pool.length)];

  if (QP_MOVES.includes(card)) {
    game.positions[playerId] = Math.max(0, game.positions[playerId] + card.move);
    pushLog(game, `${playerName}: ${card.text}`);
    game.updatedAt = Date.now();
    if (checkWin(game, playerId)) return { ok: true, card };
    advanceTurn(game);
    game.message = "Next player, draw a card.";
    return { ok: true, card };
  }

  game.current = { cardId: card.id, playerId };
  game.updatedAt = Date.now();
  game.message = "Answer the question, then choose an option.";
  return { ok: true, card };
}

/**
 * Records the outcome for the question on the table.
 * outcome: "answered" (step forward), "pass" (turn goes on, card stays unseen for others),
 *          "skip" (draw a different question now), "stuck" (no step, turn ends).
 */
export function resolveCard(game, playerId, outcome, playerName = "Player") {
  const err = turnError(game, playerId);
  if (err) return { ok: false, error: err };
  if (!game.current || game.current.playerId !== playerId) {
    return { ok: false, error: "No question to answer" };
  }
  const cardId = game.current.cardId;
  const card = qpCardById(cardId);
  if (!["answered", "pass", "skip", "stuck"].includes(outcome)) {
    return { ok: false, error: "Unknown option" };
  }

  // Each player never sees a question again after they have handled it.
  if (!game.seen[playerId].includes(cardId)) game.seen[playerId].push(cardId);
  game.updatedAt = Date.now();

  if (outcome === "answered") {
    game.positions[playerId] += 1;
    pushLog(game, `${playerName} answered: ${card.text}`);
    if (checkWin(game, playerId)) return { ok: true };
    advanceTurn(game);
    game.message = "Next player, draw a card.";
    return { ok: true };
  }

  if (outcome === "skip") {
    pushLog(game, `${playerName} skipped a question.`);
    game.current = null;
    const left = QP_QUESTIONS.filter((q) => !game.seen[playerId].includes(q.id));
    if (left.length === 0) {
      advanceTurn(game);
      game.message = "No questions left for you, next player.";
      return { ok: true };
    }
    return drawCard(game, playerId, playerName);
  }

  // pass and stuck: the turn goes on with no step
  pushLog(game, outcome === "pass" ? `${playerName} passed.` : `${playerName} couldn't answer.`);
  advanceTurn(game);
  game.message = "Next player, draw a card.";
  return { ok: true };
}

/** What every client may see. */
export function publicQuestionPickupState(game, players) {
  if (!game || game.type !== "question-pickup") return null;
  const names = {};
  (players || []).forEach((p) => { names[p.id] = p.displayName || p.username || "Player"; });
  const current = game.current ? qpCardById(game.current.cardId) : null;
  return {
    type: game.type,
    status: game.status,
    playerIds: game.playerIds,
    names,
    turnIndex: game.turnIndex,
    turnId: game.status === "playing" ? turnId(game) : null,
    round: game.round,
    positions: game.positions,
    finishSteps: QP_FINISH_STEPS,
    current: current && game.current ? { id: current.id, text: current.text, playerId: game.current.playerId } : null,
    seenCounts: Object.fromEntries(Object.entries(game.seen).map(([k, v]) => [k, v.length])),
    questionsTotal: QP_QUESTIONS.length,
    winnerId: game.winnerId,
    log: game.log,
    message: game.message,
    updatedAt: game.updatedAt
  };
}

/**
 * Question Pickup — a classroom vocabulary & speaking race game for 2 to 4 players.
 *
 * Topics:
 *   - "simple-present-continuous": Simple Present and Present Continuous (19 vocabulary/speaking questions)
 *   - "simple-present": Simple Present (38 common verb-phrase "Do you...?" vocabulary questions)
 *   - "would-you-like": Would you like to...? Why? (Why not?) (15 vocabulary/speaking questions)
 *
 * Each turn the active player draws a card. Question cards are answered out loud
 * or checked with the AI Assistant. Movement cards move the player one space.
 * Players advance one step for each answered question. First to FINISH_STEPS wins.
 */

export const QP_MIN_PLAYERS = 2;
export const QP_MAX_PLAYERS = 4;
export const QP_FINISH_STEPS = 10;
export const QP_DEFAULT_TOPIC = "simple-present-continuous";

import { sanitizeCustomSetItems } from "../api/customSetsRoutes.js";

export const QP_TOPICS = {
  "was-were": {
    id: "was-were",
    title: "Was / Were",
    category: "Grammar",
    questions: [
      { id: 301, text: "Were you ___ the kitchen at eight o’clock yesterday morning?" },
      { id: 302, text: "Were you ___ bed yesterday at nine o’clock in the evening?" },
      { id: 303, text: "Were you ___ a bus at three o’clock yesterday afternoon?" },
      { id: 304, text: "Were you ___ work or school / college yesterday morning?" },
      { id: 305, text: "Were you ___ the street at ten o’clock last Friday evening?" },
      { id: 306, text: "Were you ___ a friend’s house on the weekend?" },
      { id: 307, text: "Were you ___ a café at ten o’clock yesterday morning?" },
      { id: 308, text: "Were you ___ class last week?" },
      { id: 309, text: "Were you ___ your town or city at six o’clock yesterday evening?" },
      { id: 310, text: "Were you ___ a train at eleven o’clock yesterday morning?" },
      { id: 311, text: "Were you ___ a shopping mall last Saturday?" },
      { id: 312, text: "Were you ___ home alone last night?" },
      { id: 313, text: "Were you ___ bed at nine o’clock yesterday morning?" },
      { id: 314, text: "Were you ___ a car at four o’clock yesterday afternoon?" }
    ]
  },
  "simple-present-continuous": {
    id: "simple-present-continuous",
    title: "Simple Present and Present Continuous",
    category: "Vocabulary",
    questions: [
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
    ]
  },
  "simple-present": {
    id: "simple-present",
    title: "Simple Present",
    category: "Vocabulary",
    questions: [
      { id: 101, text: "Do you live in a small apartment?" },
      { id: 102, text: "Do you live near here or near downtown?" },
      { id: 103, text: "Do you like fish?" },
      { id: 104, text: "Do you like oranges?" },
      { id: 105, text: "Do you like cats?" },
      { id: 106, text: "Do you have a dog or a cat?" },
      { id: 107, text: "Do you have brothers and sisters?" },
      { id: 108, text: "Do you have a blue car?" },
      { id: 109, text: "Do you have a tablet?" },
      { id: 110, text: "Do you have breakfast with your family?" },
      { id: 111, text: "Do you drink coffee in the morning?" },
      { id: 112, text: "Do you drink tea in the evening?" },
      { id: 113, text: "Do you drink orange juice?" },
      { id: 114, text: "Do you eat fruit every day?" },
      { id: 115, text: "Do you eat fast food?" },
      { id: 116, text: "Do you eat Chinese food?" },
      { id: 117, text: "Do you eat meat or a lot of chocolate?" },
      { id: 118, text: "Do you listen to rock music?" },
      { id: 119, text: "Do you listen to pop music or classical music?" },
      { id: 120, text: "Do you listen to the radio?" },
      { id: 121, text: "Do you listen to music in your car?" },
      { id: 122, text: "Do you watch TV in the morning?" },
      { id: 123, text: "Do you watch shows on Netflix or YouTube videos?" },
      { id: 124, text: "Do you read the news on your phone?" },
      { id: 125, text: "Do you read a newspaper or magazines?" },
      { id: 126, text: "Do you speak three languages?" },
      { id: 127, text: "Do you speak Chinese?" },
      { id: 128, text: "Do you speak Spanish or Arabic?" },
      { id: 129, text: "Do you work on weekends?" },
      { id: 130, text: "Do you work in a bank or an office?" },
      { id: 131, text: "Do you study on Saturday afternoons?" },
      { id: 132, text: "Do you study Spanish or English?" },
      { id: 133, text: "Do you go to English class on Tuesdays?" },
      { id: 134, text: "Do you go to a gym or to the movies on weekends?" },
      { id: 135, text: "Do you need new clothes?" },
      { id: 136, text: "Do you need a new car?" },
      { id: 137, text: "Do you want a new phone?" },
      { id: 138, text: "Do you want a new house or apartment?" }
    ]
  },
  "would-you-like": {
    id: "would-you-like",
    title: "Would you like to...?",
    category: "Vocabulary",
    questions: [
      { id: 201, text: "Would you like to travel around the world? Why? (Why not?)" },
      { id: 202, text: "Would you like to play in a rock band? Why? (Why not?)" },
      { id: 203, text: "Would you like to write a book? Why? (Why not?)" },
      { id: 204, text: "Would you like to be in a movie? Why? (Why not?)" },
      { id: 205, text: "Would you like to work in a restaurant? Why? (Why not?)" },
      { id: 206, text: "Would you like to have a big, fast car? Why? (Why not?)" },
      { id: 207, text: "Would you like to go to painting classes? Why? (Why not?)" },
      { id: 208, text: "Would you like to learn to play a musical instrument? Why? (Why not?)" },
      { id: 209, text: "Would you like to be a journalist? Why? (Why not?)" },
      { id: 210, text: "Would you like to meet a famous person? Why? (Why not?)" },
      { id: 211, text: "Would you like to learn Chinese? Why? (Why not?)" },
      { id: 212, text: "Would you like to play soccer for the New England Revolution? Why? (Why not?)" },
      { id: 213, text: "Would you like to work for a computer company? Why? (Why not?)" },
      { id: 214, text: "Would you like to live in a different country? Why? (Why not?)" },
      { id: 215, text: "Would you like to take cooking lessons? Why? (Why not?)" }
    ]
  }
};

export const QP_QUESTIONS = QP_TOPICS[QP_DEFAULT_TOPIC].questions;

export function normalizeQpTopicId(topic) {
  const clean = String(topic || "").trim().toLowerCase();
  if (clean && Object.prototype.hasOwnProperty.call(QP_TOPICS, clean)) return clean;
  return QP_DEFAULT_TOPIC;
}

export function qpTopicQuestions(topic) {
  return QP_TOPICS[normalizeQpTopicId(topic)].questions;
}

// Movement cards can come up again for any player.
export const QP_MOVES = [
  { id: "fwd", move: 1, text: "Move forward one space." },
  { id: "back", move: -1, text: "Go back one space." }
];

export function qpCardById(id, topic) {
  if (topic) {
    const q = qpTopicQuestions(topic).find((item) => item.id === id);
    if (q) return q;
  }
  for (const t of Object.values(QP_TOPICS)) {
    const q = t.questions.find((item) => item.id === id);
    if (q) return q;
  }
  return QP_MOVES.find((m) => m.id === id) || null;
}

export function createQuestionPickupState(playerIds, topic = QP_DEFAULT_TOPIC, customSet = null) {
  if (!playerIds || playerIds.length < QP_MIN_PLAYERS || playerIds.length > QP_MAX_PLAYERS) {
    throw new Error(`Question Pickup needs ${QP_MIN_PLAYERS} to ${QP_MAX_PLAYERS} players`);
  }
  const positions = {};
  const seen = {};
  playerIds.forEach((id) => { positions[id] = 0; seen[id] = []; });

  let customQuestions = null;
  let topicId = normalizeQpTopicId(topic);
  let customTitle = null;
  if (customSet && Array.isArray(customSet.items || customSet.questions)) {
    const clean = sanitizeCustomSetItems("question-pickup", customSet.items || customSet.questions);
    if (clean.ok) {
      customQuestions = clean.items.map((item, idx) => ({ id: 100000 + idx, text: item.text }));
      topicId = "custom";
      customTitle = String(customSet.title || "Custom Questions").replace(/\s+/g, " ").trim().slice(0, 80) || "Custom Questions";
    }
  }

  return {
    type: "question-pickup",
    topic: topicId,
    customTitle,
    customQuestions,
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

function getGameQuestions(game) {
  if (game && Array.isArray(game.customQuestions) && game.customQuestions.length) {
    return game.customQuestions;
  }
  return qpTopicQuestions(game?.topic);
}

function getGameCardById(game, id) {
  if (game && Array.isArray(game.customQuestions) && game.customQuestions.length) {
    const q = game.customQuestions.find((item) => item.id === id);
    if (q) return q;
  }
  return qpCardById(id, game?.topic);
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

  const topicQuestions = getGameQuestions(game);
  const seen = new Set(game.seen[playerId]);
  const freeQuestions = topicQuestions.filter((q) => !seen.has(q.id));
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
  const topicQuestions = getGameQuestions(game);
  const card = getGameCardById(game, cardId);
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
    const left = topicQuestions.filter((q) => !game.seen[playerId].includes(q.id));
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
  const isCustom = Array.isArray(game.customQuestions) && game.customQuestions.length > 0;
  const topicId = isCustom ? "custom" : normalizeQpTopicId(game.topic);
  const topicMeta = isCustom
    ? { title: game.customTitle || "Custom Questions", category: "Custom", questions: game.customQuestions }
    : QP_TOPICS[topicId];
  const topicQuestions = topicMeta.questions;
  const names = {};
  (players || []).forEach((p) => { names[p.id] = p.displayName || p.username || "Player"; });
  const current = game.current ? getGameCardById(game, game.current.cardId) : null;
  const qIndex = current ? topicQuestions.findIndex((q) => q.id === current.id) : -1;
  return {
    type: game.type,
    topic: topicId,
    topicTitle: topicMeta.title,
    isCustom,
    category: topicMeta.category,
    status: game.status,
    playerIds: game.playerIds,
    names,
    turnIndex: game.turnIndex,
    turnId: game.status === "playing" ? turnId(game) : null,
    round: game.round,
    positions: game.positions,
    finishSteps: QP_FINISH_STEPS,
    current: current && game.current
      ? {
          id: current.id,
          number: qIndex >= 0 ? qIndex + 1 : null,
          text: current.text,
          playerId: game.current.playerId
        }
      : null,
    seenCounts: Object.fromEntries(Object.entries(game.seen).map(([k, v]) => [k, v.length])),
    questionsTotal: topicQuestions.length,
    winnerId: game.winnerId,
    log: game.log,
    message: game.message,
    updatedAt: game.updatedAt
  };
}

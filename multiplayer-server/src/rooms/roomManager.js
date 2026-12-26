import { generateRoomCode, normalizeRoomCode } from "./roomCodes.js";
import { config } from "../config.js";
import {
  createGameState,
  publicQuestion,
  publicScoreboard,
  ensureScores,
  submitAnswer,
  advanceQuestion,
  allAnswered,
} from "../games/aAnSwipe.js";
import {
  createFamilyState,
  publicQuestion as fwPublicQuestion,
  publicScoreboard as fwPublicScoreboard,
  submitAnswer as fwSubmitAnswer,
  allAnswered as fwAllAnswered,
  advanceQuestion as fwAdvance,
  finishGame as fwFinish,
  normalizeTimeLimit,
  FW_DEFAULT_SECONDS,
} from "../games/familyWords.js";
import {
  createPluralState,
  publicQuestion as plPublicQuestion,
  submitAnswer as plSubmitAnswer,
  advanceQuestion as plAdvance,
  finishGame as plFinish,
} from "../games/pluralForms.js";
import {
  createSnakesLaddersState,
  publicSlState,
  rollDice as slRollDice,
  pickQuestion as slPickQuestion,
  answerQuestion as slAnswerQuestion,
} from "../games/snakesLadders.js";
import { TOPICS, normalizeTopicId } from "../games/slQuestions.js";
import {
  TTT_TOPICS,
  TTT_TOPIC_LIST,
  normalizeTttTopicId,
  createTttShouldState,
  publicTttState,
  submitRps as tttSubmitRps,
  startTurnPhase as tttStartTurnPhase,
  submitAnswer as tttSubmitAnswer,
  cantAnswer as tttCantAnswer,
  markCell as tttMarkCell,
} from "../games/tictactoeShould.js";
import {
  WB_MAX_PLAYERS,
  createWordBridgeState,
  applyWordMove,
  passWordTurn,
  skipWordTurn,
  publicWordBridgeState,
  normalizeLevel,
  normalizeLength,
} from "../games/wordBridge.js";
import {
  HM_MAX_PLAYERS,
  createHangmanState,
  guessLetter as hmGuessLetter,
  guessWord as hmGuessWord,
  nextRound as hmNextRound,
  publicHangmanState,
} from "../games/hangman.js";
import {
  WII_MAX_PLAYERS,
  createWhereIsItState,
  startRound as wiiStartRound,
  submitAnswer as wiiSubmitAnswer,
  skipQuestion as wiiSkipQuestion,
  nextRound as wiiNextRound,
  cardsFor as wiiCardsFor,
  cardFor as wiiCardFor,
  publicWhereIsItState,
} from "../games/whereIsIt.js";
import {
  QP_MAX_PLAYERS,
  QP_TOPICS,
  normalizeQpTopicId,
  createQuestionPickupState,
  drawCard,
  resolveCard,
  publicQuestionPickupState,
} from "../games/questionPickup.js";
import {
  SP_MAX_PLAYERS,
  SP_DEFAULT_TIME_LIMIT,
  SP_ALL_STAGE_IDS,
  normalizeSpTimeLimit,
  normalizeSpStageIds,
  createSimplePresentState,
  submitSpAnswer,
  allSpAnswered,
  enterSpReveal,
  advanceSpQuestion,
  startSpNextStage,
  publicSimplePresentState,
} from "../games/simplePresent.js";
import {
  DB_MAX_PLAYERS,
  normalizeDotsSize,
  createDotsBoxesState,
  applyDotsMove,
  publicDotsBoxesState,
} from "../games/dotsBoxes.js";
import {
  NMM_MAX_PLAYERS,
  createMorrisState,
  applyMorrisAction,
  publicMorrisState,
} from "../games/nineMensMorris.js";
import {
  C4_MAX_PLAYERS,
  createConnectFourState,
  applyConnectFourMove,
  publicConnectFourState,
} from "../games/connectFour.js";
import {
  BINGO_MAX_PLAYERS,
  BINGO_MIN_PLAYERS,
  normalizeAutoSeconds,
  createBingoState,
  callBingoNumber,
  markBingoCell,
  claimBingo,
  publicBingoState,
  bingoCardFor,
  bingoCardsMap,
} from "../games/bingo.js";

/** @type {Map<string, object>} */
const rooms = new Map();

function publicPlayer(p) {
  return {
    id: p.id,
    username: p.username,
    displayName: p.displayName,
    ready: !!p.ready,
    isHost: !!p.isHost,
    connected: p.connected !== false,
  };
}

function publicRoom(room) {
  const base = {
    code: room.code,
    hostId: room.hostId,
    maxPlayers: room.maxPlayers,
    players: room.players.map(publicPlayer),
    status: room.status, // lobby | playing | ended
    createdAt: room.createdAt,
    gameType: room.gameType || null,
    slTopic: room.slTopic || normalizeTopicId(null),
    slTopicTitle: TOPICS[normalizeTopicId(room.slTopic)].title,
    qpTopic: normalizeQpTopicId(room.qpTopic),
    qpTopicTitle: QP_TOPICS[normalizeQpTopicId(room.qpTopic)].title,
    tttTopic: normalizeTttTopicId(room.tttTopic),
    tttTopicTitle: TTT_TOPICS[normalizeTttTopicId(room.tttTopic)].title,
    tttTopics: TTT_TOPIC_LIST,
    familySettings: room.familySettings || { timeLimit: FW_DEFAULT_SECONDS, gameType: "family-words" },
    familyGames: FAMILY_GAME_CHOICES,
    spSettings: room.spSettings || { timeLimit: SP_DEFAULT_TIME_LIMIT, stageIds: SP_ALL_STAGE_IDS.slice() },
  };

  if (isFamilyGame(room.game)) {
    base.game = publicFamilyState(room.game, room.players);
    if (room.status !== "playing") base.status = room.status;
    return base;
  }

  if (room.game && room.game.type === "tictactoe-should") {
    base.game = publicTttState(room.game);
    return base;
  }

  if (room.game && room.game.type === "word-bridge") {
    base.game = publicWordBridgeState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "hangman") {
    base.game = publicHangmanState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "where-is-it") {
    base.game = publicWhereIsItState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "question-pickup") {
    base.game = publicQuestionPickupState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "simple-present") {
    base.game = publicSimplePresentState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "dots-boxes") {
    base.game = publicDotsBoxesState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "nine-mens-morris") {
    base.game = publicMorrisState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "connect-four") {
    base.game = publicConnectFourState(room.game, room.players);
    return base;
  }

  if (room.game && room.game.type === "bingo") {
    base.game = publicBingoState(room.game, room.players);
    return base;
  }

  if (room.game && room.status === "playing") {
    if (room.game.type === "snakes-ladders") {
      base.game = publicSlState(room.game, room.players);
    } else {
      base.game = {
        type: room.game.type,
        index: room.game.index,
        total: room.game.questions.length,
        question: publicQuestion(room.game),
        scoreboard: publicScoreboard(room.game, room.players),
      };
    }
  }

  if (room.game && (room.status === "ended" || room.game.status === "finished")) {
    if (room.game.type === "snakes-ladders") {
      base.game = publicSlState(room.game, room.players);
      base.status = room.status === "ended" ? "ended" : room.status;
    } else {
      base.game = {
        type: room.game.type,
        finished: true,
        scoreboard: publicScoreboard(room.game, room.players),
      };
    }
  }

  return base;
}

const FAMILY_GAMES = ["family-words", "plural-forms"];
const FAMILY_GAME_CHOICES = [
  { id: "family-words", title: "Picture Match" },
  { id: "plural-forms", title: "Singular & Plural" },
];

function isFamilyGame(game) {
  return !!game && FAMILY_GAMES.includes(game.type);
}

/** The engine functions for whichever Family Words game is running. */
function familyEngine(game) {
  if (game.type === "plural-forms") {
    return { question: plPublicQuestion, submit: plSubmitAnswer, advance: plAdvance, finish: plFinish };
  }
  return { question: fwPublicQuestion, submit: fwSubmitAnswer, advance: fwAdvance, finish: fwFinish };
}

function publicFamilyState(game, players) {
  return {
    type: game.type,
    status: game.status,
    timeLimit: game.timeLimit,
    endsAt: game.endsAt,
    index: game.index,
    total: game.questions.length,
    question: game.status === "playing" ? familyEngine(game).question(game) : null,
    scoreboard: fwPublicScoreboard(game, players),
  };
}

function findRoomByPlayerId(playerId) {
  for (const room of rooms.values()) {
    if (room.players.some((p) => p.id === playerId)) return room;
  }
  return null;
}

function removePlayerFromRoom(room, playerId) {
  const idx = room.players.findIndex((p) => p.id === playerId);
  if (idx === -1) return;
  room.players.splice(idx, 1);

  if (room.players.length === 0) {
    rooms.delete(room.code);
    return null;
  }

  // Transfer host if needed
  if (room.hostId === playerId) {
    const next = room.players.find((p) => p.connected !== false) || room.players[0];
    room.hostId = next.id;
    room.players.forEach((p) => {
      p.isHost = p.id === next.id;
    });
  }
  return room;
}

function connectedIds(room) {
  return room.players.filter((p) => p.connected !== false).map((p) => p.id);
}

export const roomManager = {
  createRoom(player, socketId) {
    const existing = findRoomByPlayerId(player.id);
    if (existing) {
      return { ok: false, error: "Already in a room. Leave first." };
    }

    let code = generateRoomCode(config.roomCodeLength);
    while (rooms.has(code)) {
      code = generateRoomCode(config.roomCodeLength);
    }

    const host = {
      id: player.id,
      username: player.username,
      displayName: player.displayName,
      socketId,
      ready: false,
      isHost: true,
      connected: true,
    };

    const room = {
      code,
      hostId: player.id,
      maxPlayers: config.maxPlayersPerRoom,
      players: [host],
      status: "lobby",
      createdAt: Date.now(),
      game: null,
      gameType: "a-an-swipe",
    };

    rooms.set(code, room);
    return { ok: true, room: publicRoom(room) };
  },

  joinRoom(rawCode, player, socketId) {
    const code = normalizeRoomCode(rawCode);
    if (code.length < 4) {
      return { ok: false, error: "Invalid room code" };
    }

    const existing = findRoomByPlayerId(player.id);
    if (existing) {
      if (existing.code === code) {
        const p = existing.players.find((x) => x.id === player.id);
        if (p) {
          p.socketId = socketId;
          p.connected = true;
          return { ok: true, room: publicRoom(existing), rejoined: true };
        }
      }
      return { ok: false, error: "Already in another room. Leave first." };
    }

    const room = rooms.get(code);
    if (!room) return { ok: false, error: "Room not found" };
    if (room.status !== "lobby") {
      return { ok: false, error: "Game already started" };
    }
    if (room.players.length >= room.maxPlayers) {
      return { ok: false, error: "Room is full" };
    }

    room.players.push({
      id: player.id,
      username: player.username,
      displayName: player.displayName,
      socketId,
      ready: false,
      isHost: false,
      connected: true,
    });

    return { ok: true, room: publicRoom(room) };
  },

  leaveRoom(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: true, room: null };
    const code = room.code;
    const updated = removePlayerFromRoom(room, playerId);
    return {
      ok: true,
      room: updated ? publicRoom(updated) : null,
      leftCode: code,
      roomClosed: !updated,
    };
  },

  setReady(playerId, ready) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.status !== "lobby") {
      return { ok: false, error: "Cannot change ready during a game" };
    }
    const p = room.players.find((x) => x.id === playerId);
    if (!p) return { ok: false, error: "Not in a room" };
    p.ready = !!ready;
    return { ok: true, room: publicRoom(room) };
  },

  getRoomForPlayer(playerId) {
    const room = findRoomByPlayerId(playerId);
    return room ? publicRoom(room) : null;
  },

  getRoomByCode(code) {
    const room = rooms.get(normalizeRoomCode(code));
    return room ? publicRoom(room) : null;
  },

  /** Internal: get raw room object (for game logic). */
  setGameType(playerId, gameType) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only host can set game type" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    room.gameType = gameType || "a-an-swipe";
    if (gameType === "snakes-ladders") room.maxPlayers = 4;
    else if (gameType === "tictactoe-should") room.maxPlayers = 2;
    else if (gameType === "word-bridge") room.maxPlayers = WB_MAX_PLAYERS;
    else if (gameType === "question-pickup") room.maxPlayers = QP_MAX_PLAYERS;
    else if (gameType === "where-is-it") room.maxPlayers = WII_MAX_PLAYERS;
    else if (gameType === "hangman") room.maxPlayers = HM_MAX_PLAYERS;
    else if (gameType === "simple-present") room.maxPlayers = SP_MAX_PLAYERS;
    else if (gameType === "dots-boxes") room.maxPlayers = DB_MAX_PLAYERS;
    else if (gameType === "nine-mens-morris") room.maxPlayers = NMM_MAX_PLAYERS;
    else if (gameType === "connect-four") room.maxPlayers = C4_MAX_PLAYERS;
    else if (gameType === "bingo") room.maxPlayers = BINGO_MAX_PLAYERS;
    else room.maxPlayers = config.maxPlayersPerRoom;
    return { ok: true, room: publicRoom(room) };
  },

  setSlTopic(playerId, topic) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only host can choose the topic" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    room.slTopic = normalizeTopicId(topic);
    return { ok: true, room: publicRoom(room) };
  },

  setQpTopic(playerId, topic) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only host can choose the topic" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    room.qpTopic = normalizeQpTopicId(topic);
    return { ok: true, room: publicRoom(room) };
  },

  setTttTopic(playerId, topic) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only host can choose the topic" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    room.tttTopic = normalizeTttTopicId(topic);
    return { ok: true, room: publicRoom(room) };
  },

  /** Host sets the Family Words time limit (seconds) in the lobby. */
  setFamilySettings(playerId, settings = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can change the game settings" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    const current = room.familySettings || { timeLimit: FW_DEFAULT_SECONDS, gameType: "family-words" };
    const gameType = FAMILY_GAMES.includes(settings.gameType) ? settings.gameType : current.gameType;
    const timeLimit = settings.timeLimit != null ? normalizeTimeLimit(settings.timeLimit) : current.timeLimit;
    room.familySettings = { timeLimit, gameType };
    return { ok: true, room: publicRoom(room) };
  },

  getRawRoomForPlayer(playerId) {
    return findRoomByPlayerId(playerId);
  },

  markDisconnected(socketId) {
    for (const room of rooms.values()) {
      const p = room.players.find((x) => x.socketId === socketId);
      if (!p) continue;
      p.connected = false;
      p.socketId = null;
      return { room: publicRoom(room), playerId: p.id, code: room.code };
    }
    return null;
  },

  reconnect(player, socketId) {
    const room = findRoomByPlayerId(player.id);
    if (!room) return { ok: false, error: "Not in a room" };
    const p = room.players.find((x) => x.id === player.id);
    if (!p) return { ok: false, error: "Not in a room" };
    p.socketId = socketId;
    p.connected = true;
    return { ok: true, room: publicRoom(room) };
  },

  // ─── Phase 3: Game ───────────────────────────────────────────────

  /**
   * Host starts the A or An Swipe game.
   * Requires at least 1 other player (or allow solo for testing).
   */
  startGame(playerId, settings = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) {
      return { ok: false, error: "Only the host can start the game" };
    }
    if (room.status !== "lobby") {
      return { ok: false, error: "Game already in progress or finished" };
    }
    if (room.players.length < 1) {
      return { ok: false, error: "Need at least one player" };
    }

    const gameType = settings.gameType || room.gameType || "a-an-swipe";

    if (FAMILY_GAMES.includes(gameType)) {
      const timeLimit = normalizeTimeLimit(
        settings.timeLimit || (room.familySettings && room.familySettings.timeLimit) || FW_DEFAULT_SECONDS
      );
      const ids = room.players.map((p) => p.id);
      const game = gameType === "plural-forms"
        ? createPluralState(ids, { timeLimit })
        : createFamilyState(ids, { timeLimit });
      room.game = game;
      room.gameType = gameType;
      room.status = "playing";
      room.players.forEach((p) => { p.ready = false; });
      return {
        ok: true,
        room: publicRoom(room),
        question: familyEngine(game).question(game),
        scoreboard: fwPublicScoreboard(game, room.players),
        endsAt: game.endsAt,
        timeLimit: game.timeLimit,
      };
    }

    if (gameType === "snakes-ladders") {
      if (room.players.length < 2) {
        return { ok: false, error: "Snakes & Ladders needs 2 to 4 players" };
      }
      const ids = room.players.slice(0, 4).map((p) => p.id);
      const topic = normalizeTopicId(settings.topic || room.slTopic);
      room.slTopic = topic;
      const game = createSnakesLaddersState(ids, settings.level, topic, settings.customSet || null);
      room.game = game;
      room.gameType = "snakes-ladders";
      room.maxPlayers = 4;
      room.status = "playing";
      room.players.forEach((p) => { p.ready = false; });
      return {
        ok: true,
        room: publicRoom(room),
        sl: publicSlState(game, room.players),
      };
    }

    const game = createGameState(settings);
    ensureScores(
      game,
      room.players.map((p) => p.id)
    );

    room.game = game;
    room.gameType = "a-an-swipe";
    room.status = "playing";
    room.players.forEach((p) => {
      p.ready = false;
    });

    return {
      ok: true,
      room: publicRoom(room),
      question: publicQuestion(game),
      scoreboard: publicScoreboard(game, room.players),
    };
  },

  /** Snakes & Ladders actions */
  slRoll(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "snakes-ladders") {
      return { ok: false, error: "No snakes-ladders game" };
    }
    const result = slRollDice(room.game, playerId);
    if (!result.ok) return result;
    if (room.game.status === "finished") room.status = "ended";
    return {
      ok: true,
      room: publicRoom(room),
      events: result.events,
      sl: publicSlState(room.game, room.players),
    };
  },

  slPick(playerId, questionId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "snakes-ladders") {
      return { ok: false, error: "No snakes-ladders game" };
    }
    const result = slPickQuestion(room.game, playerId, questionId);
    if (!result.ok) return result;
    return {
      ok: true,
      room: publicRoom(room),
      sl: publicSlState(room.game, room.players),
    };
  },

  slAnswer(playerId, payload) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "snakes-ladders") {
      return { ok: false, error: "No snakes-ladders game" };
    }
    const result = slAnswerQuestion(room.game, playerId, payload);
    if (!result.ok) return result;
    return {
      ok: true,
      room: publicRoom(room),
      correct: result.correct,
      answer: result.answer,
      sl: publicSlState(room.game, room.players),
    };
  },

  /**
   * Player submits an answer for the current question.
   */
  answer(playerId, answer) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.status !== "playing" || !room.game) {
      return { ok: false, error: "No active game" };
    }

    const result = submitAnswer(room.game, playerId, answer);
    if (!result.ok) return result;

    const scoreboard = publicScoreboard(room.game, room.players);
    const connected = connectedIds(room);
    const everyoneAnswered = allAnswered(room.game, connected);

    return {
      ok: true,
      ...result,
      scoreboard,
      everyoneAnswered,
      room: publicRoom(room),
    };
  },

  /**
   * Advance to the next question (or end the game).
   * Called by the server when time runs out or all players answered.
   */
  nextQuestion(roomCode) {
    const room = rooms.get(normalizeRoomCode(roomCode));
    if (!room || !room.game || room.status !== "playing") {
      return { ok: false, error: "No active game" };
    }

    const adv = advanceQuestion(room.game);

    if (adv.done) {
      room.status = "ended";
      return {
        ok: true,
        finished: true,
        scoreboard: publicScoreboard(room.game, room.players),
        room: publicRoom(room),
      };
    }

    return {
      ok: true,
      finished: false,
      question: adv.question,
      scoreboard: publicScoreboard(room.game, room.players),
      room: publicRoom(room),
    };
  },

  /**
   * Return to lobby after a finished game (host only).
   */
  backToLobby(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) {
      return { ok: false, error: "Only the host can reset the room" };
    }
    room.status = "lobby";
    room.game = null;
    room.players.forEach((p) => {
      p.ready = false;
    });
    return { ok: true, room: publicRoom(room) };
  },

  // ─── Family Words ────────────────────────────────────────────────

  fwAnswer(playerId, choice) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (!isFamilyGame(room.game) || room.status !== "playing") {
      return { ok: false, error: "No Family Words game running" };
    }
    const result = familyEngine(room.game).submit(room.game, playerId, choice);
    if (!result.ok) return result;
    return {
      ok: true,
      ...result,
      scoreboard: fwPublicScoreboard(room.game, room.players),
      everyoneAnswered: fwAllAnswered(room.game, connectedIds(room)),
      room: publicRoom(room),
      roomCode: room.code,
    };
  },

  /** Show the next picture, or finish. Called when everyone answered or the timer runs out. */
  fwNext(roomCode) {
    const room = rooms.get(normalizeRoomCode(roomCode));
    if (!room || !isFamilyGame(room.game) || room.status !== "playing") {
      return { ok: false, error: "No Family Words game running" };
    }
    const adv = familyEngine(room.game).advance(room.game);
    if (adv.done) {
      room.status = "ended";
      return {
        ok: true,
        finished: true,
        scoreboard: fwPublicScoreboard(room.game, room.players),
        room: publicRoom(room),
      };
    }
    return {
      ok: true,
      finished: false,
      question: adv.question,
      scoreboard: fwPublicScoreboard(room.game, room.players),
      room: publicRoom(room),
    };
  },

  /** Time is up: finish the game now. */
  fwForceEnd(roomCode) {
    const room = rooms.get(normalizeRoomCode(roomCode));
    if (!room || !isFamilyGame(room.game) || room.status !== "playing") {
      return { ok: false, error: "No Family Words game running" };
    }
    familyEngine(room.game).finish(room.game);
    room.status = "ended";
    return {
      ok: true,
      finished: true,
      scoreboard: fwPublicScoreboard(room.game, room.players),
      room: publicRoom(room),
    };
  },

  // ─── Tic-Tac-Toe (Should) ───────────────────────────────────────

  tttStart(playerId, topic) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the game" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    if (room.players.length !== 2) return { ok: false, error: "You need 2 players to start." };

    const ids = room.players.map((p) => p.id);
    const topicId = normalizeTttTopicId(topic || room.tttTopic);
    room.tttTopic = topicId;
    room.game = createTttShouldState(ids, topicId);
    room.gameType = "tictactoe-should";
    room.maxPlayers = 2;
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  tttRps(playerId, choice) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "tictactoe-should") {
      return { ok: false, error: "No Tic-Tac-Toe game running" };
    }
    const res = tttSubmitRps(room.game, playerId, choice);
    if (!res.ok) return res;
    return {
      ok: true,
      room: publicRoom(room),
      roomCode: room.code,
      resolved: res.resolved,
      tie: res.tie,
    };
  },

  tttEnterTurns(roomCode) {
    const room = rooms.get(normalizeRoomCode(roomCode));
    if (!room || !room.game || room.game.type !== "tictactoe-should") {
      return { ok: false, error: "No Tic-Tac-Toe game running" };
    }
    const res = tttStartTurnPhase(room.game);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room) };
  },

  tttAnswer(playerId, payload) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "tictactoe-should") {
      return { ok: false, error: "No Tic-Tac-Toe game running" };
    }
    const res = tttSubmitAnswer(room.game, playerId, payload);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room), correct: res.correct };
  },

  tttCant(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "tictactoe-should") {
      return { ok: false, error: "No Tic-Tac-Toe game running" };
    }
    const res = tttCantAnswer(room.game, playerId);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room) };
  },

  tttMark(playerId, cell) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "tictactoe-should") {
      return { ok: false, error: "No Tic-Tac-Toe game running" };
    }
    const res = tttMarkCell(room.game, playerId, cell);
    if (!res.ok) return res;
    if (res.over) room.status = "ended";
    return { ok: true, room: publicRoom(room), over: res.over };
  },

  tttRematch(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start a rematch" };
    if (room.players.length !== 2) return { ok: false, error: "Need 2 players for a rematch" };

    const ids = room.players.map((p) => p.id);
    const topicId = normalizeTttTopicId(room.tttTopic);
    room.tttTopic = topicId;
    room.game = createTttShouldState(ids, topicId);
    room.gameType = "tictactoe-should";
    room.status = "playing";
    return { ok: true, room: publicRoom(room) };
  },

  // ─── Word Bridge ─────────────────────────────────────────────────

  // ─── Hangman ─────────────────────────────────────────────────────

  hmStart(playerId, settings = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the game" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    if (room.players.length < 2) return { ok: false, error: "You need at least 2 players to start." };
    room.game = createHangmanState(room.players.map((p) => p.id), settings);
    room.gameType = "hangman";
    room.maxPlayers = HM_MAX_PLAYERS;
    room.status = "playing";
    return { ok: true, room: publicRoom(room) };
  },

  hmGuess(playerId, letter) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "hangman") return { ok: false, error: "No Hangman game running" };
    const me = room.players.find((p) => p.id === playerId);
    const res = hmGuessLetter(room.game, playerId, letter, me?.displayName || me?.username);
    if (!res.ok) return res;
    if (room.game.status === "finished") room.status = "ended";
    return { ok: true, room: publicRoom(room) };
  },

  hmGuessWord(playerId, word) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "hangman") return { ok: false, error: "No Hangman game running" };
    const me = room.players.find((p) => p.id === playerId);
    const res = hmGuessWord(room.game, playerId, word, me?.displayName || me?.username);
    if (!res.ok) return res;
    if (room.game.status === "finished") room.status = "ended";
    return { ok: true, room: publicRoom(room) };
  },

  hmNext(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "hangman") return { ok: false, error: "No Hangman game running" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the next round" };
    const res = hmNextRound(room.game);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room) };
  },

  // ─── Question Pickup ─────────────────────────────────────────────

  qpStart(playerId, settings = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the game" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    if (room.players.length < 2) return { ok: false, error: "You need at least 2 players to start." };
    if (room.players.length > QP_MAX_PLAYERS) return { ok: false, error: "Question Pickup allows up to 4 players." };
    const topic = normalizeQpTopicId(settings.topic || room.qpTopic);
    room.qpTopic = topic;
    room.game = createQuestionPickupState(room.players.map((p) => p.id), topic, settings.customSet || null);
    room.gameType = "question-pickup";
    room.maxPlayers = QP_MAX_PLAYERS;
    room.status = "playing";
    return { ok: true, room: publicRoom(room) };
  },

  qpDraw(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "question-pickup") {
      return { ok: false, error: "No Question Pickup game running" };
    }
    const me = room.players.find((p) => p.id === playerId);
    const res = drawCard(room.game, playerId, me?.displayName || me?.username);
    if (!res.ok) return res;
    if (room.game.status === "finished") room.status = "ended";
    return { ok: true, room: publicRoom(room) };
  },

  qpResolve(playerId, outcome) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "question-pickup") {
      return { ok: false, error: "No Question Pickup game running" };
    }
    const me = room.players.find((p) => p.id === playerId);
    const res = resolveCard(room.game, playerId, outcome, me?.displayName || me?.username);
    if (!res.ok) return res;
    if (room.game.status === "finished") room.status = "ended";
    return { ok: true, room: publicRoom(room) };
  },

  // ─── Where is it / are they? ─────────────────────────────────────

  wiiStart(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the game" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    if (room.players.length !== WII_MAX_PLAYERS) {
      return { ok: false, error: "Where is it needs exactly 2 players." };
    }
    room.game = createWhereIsItState(room.players.map((p) => p.id));
    room.gameType = "where-is-it";
    room.maxPlayers = WII_MAX_PLAYERS;
    room.status = "playing";
    wiiStartRound(room.game);
    return { ok: true, room: publicRoom(room), cards: wiiCardsFor(room.game) };
  },

  wiiSubmit(playerId, answer) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "where-is-it") {
      return { ok: false, error: "No Where is it game running" };
    }
    const me = room.players.find((p) => p.id === playerId);
    const res = wiiSubmitAnswer(room.game, playerId, answer, me?.displayName || me?.username);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room) };
  },

  wiiSkip(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "where-is-it") {
      return { ok: false, error: "No Where is it game running" };
    }
    const me = room.players.find((p) => p.id === playerId);
    const res = wiiSkipQuestion(room.game, playerId, me?.displayName || me?.username);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room), cards: wiiCardsFor(room.game) };
  },

  wiiNext(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "where-is-it") {
      return { ok: false, error: "No Where is it game running" };
    }
    const res = wiiNextRound(room.game);
    if (!res.ok) return res;
    if (room.game.status === "finished") room.status = "ended";
    return { ok: true, room: publicRoom(room), cards: wiiCardsFor(room.game) };
  },

  /** Private card for one player (used again after a reconnect). */
  wiiCardFor(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "where-is-it") return null;
    return wiiCardFor(room.game, playerId);
  },

  wbStart(playerId, settings = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the game" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    if (room.players.length < 2) return { ok: false, error: "You need at least 2 players to start." };

    const level = normalizeLevel(settings.level);
    const length = normalizeLength(settings.length);
    const ids = room.players.map((p) => p.id);
    room.game = createWordBridgeState(ids, { level, length });
    room.gameType = "word-bridge";
    room.maxPlayers = WB_MAX_PLAYERS;
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  wbMove(playerId, word) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "word-bridge") {
      return { ok: false, error: "No Word Bridge game running" };
    }
    const res = applyWordMove(room.game, playerId, word);
    if (!res.ok) return res;
    if (res.reached) room.status = "ended";
    return { ok: true, room: publicRoom(room), reached: res.reached, word: res.word, changedAt: res.changedAt };
  },

  wbPass(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "word-bridge") {
      return { ok: false, error: "No Word Bridge game running" };
    }
    const res = passWordTurn(room.game, playerId);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room) };
  },

  wbSkip(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "word-bridge") {
      return { ok: false, error: "No Word Bridge game running" };
    }
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can skip a turn" };
    const res = skipWordTurn(room.game);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room) };
  },

  wbRematch(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start a new round" };
    if (room.players.length < 2) return { ok: false, error: "You need at least 2 players." };
    const previous = room.game && room.game.type === "word-bridge" ? room.game : {};
    const ids = room.players.map((p) => p.id);
    room.game = createWordBridgeState(ids, { level: previous.level, length: previous.length });
    room.gameType = "word-bridge";
    room.maxPlayers = WB_MAX_PLAYERS;
    room.status = "playing";
    return { ok: true, room: publicRoom(room) };
  },

  // ─── Simple Present (up to 10 players, 3 parts × 10 sentences) ──

  setSpSettings(playerId, settings = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can change settings" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    const prev = room.spSettings || { timeLimit: SP_DEFAULT_TIME_LIMIT, stageIds: SP_ALL_STAGE_IDS.slice() };
    const timeLimit = settings.timeLimit != null ? normalizeSpTimeLimit(settings.timeLimit) : prev.timeLimit;
    const stageIds = settings.stageIds != null ? normalizeSpStageIds(settings.stageIds) : (prev.stageIds || SP_ALL_STAGE_IDS.slice());
    room.spSettings = { timeLimit, stageIds };
    return { ok: true, room: publicRoom(room) };
  },

  spStart(playerId, settings = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the game" };
    if (room.status !== "lobby") return { ok: false, error: "Game already started" };
    if (room.players.length < 1) return { ok: false, error: "Need at least 1 player" };
    if (room.players.length > SP_MAX_PLAYERS) return { ok: false, error: "Maximum 10 players allowed" };

    const prev = room.spSettings || { timeLimit: SP_DEFAULT_TIME_LIMIT, stageIds: SP_ALL_STAGE_IDS.slice() };
    const timeLimit = normalizeSpTimeLimit(
      settings.timeLimit != null ? settings.timeLimit : prev.timeLimit
    );
    const stageIds = normalizeSpStageIds(
      settings.stageIds != null ? settings.stageIds : prev.stageIds
    );
    room.spSettings = { timeLimit, stageIds };
    room.game = createSimplePresentState(room.players.map((p) => p.id), {
      timeLimit,
      stageIds,
      excludeSpellingBases: room.lastSpellingBases || [],
    });
    if (Array.isArray(room.game.usedSpellingBases)) {
      room.lastSpellingBases = room.game.usedSpellingBases;
    }
    room.gameType = "simple-present";
    room.maxPlayers = SP_MAX_PLAYERS;
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  spAnswer(playerId, answerPayload) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "simple-present" || room.status !== "playing") {
      return { ok: false, error: "No Simple Present game running" };
    }
    const res = submitSpAnswer(room.game, playerId, answerPayload);
    if (!res.ok) return res;
    const everyoneAnswered = allSpAnswered(room.game, connectedIds(room));
    return {
      ok: true,
      ...res,
      everyoneAnswered,
      roomCode: room.code,
      room: publicRoom(room),
    };
  },

  spReveal(roomCode) {
    const room = rooms.get(normalizeRoomCode(roomCode));
    if (!room || !room.game || room.game.type !== "simple-present" || room.status !== "playing") {
      return { ok: false, error: "No Simple Present game running" };
    }
    const res = enterSpReveal(room.game);
    if (!res.ok) return res;
    return { ok: true, room: publicRoom(room), answer: res.answer };
  },

  spAdvance(roomCode) {
    const room = rooms.get(normalizeRoomCode(roomCode));
    if (!room || !room.game || room.game.type !== "simple-present" || room.status !== "playing") {
      return { ok: false, error: "No Simple Present game running" };
    }
    const res = advanceSpQuestion(room.game);
    if (!res.ok) return res;
    if (res.state === "finished") room.status = "ended";
    return { ok: true, state: res.state, room: publicRoom(room) };
  },

  spNextStage(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "simple-present") {
      return { ok: false, error: "No Simple Present game running" };
    }
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start the next part" };
    const res = startSpNextStage(room.game);
    if (!res.ok) return res;
    if (res.state === "finished") room.status = "ended";
    return { ok: true, state: res.state, room: publicRoom(room) };
  },

  spRematch(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can restart" };
    const prev = room.spSettings || { timeLimit: SP_DEFAULT_TIME_LIMIT, stageIds: SP_ALL_STAGE_IDS.slice() };
    const timeLimit = normalizeSpTimeLimit(prev.timeLimit);
    const stageIds = normalizeSpStageIds(prev.stageIds);
    room.spSettings = { timeLimit, stageIds };
    room.game = createSimplePresentState(room.players.map((p) => p.id), {
      timeLimit,
      stageIds,
      excludeSpellingBases: room.lastSpellingBases || [],
    });
    if (Array.isArray(room.game.usedSpellingBases)) {
      room.lastSpellingBases = room.game.usedSpellingBases;
    }
    room.gameType = "simple-present";
    room.maxPlayers = SP_MAX_PLAYERS;
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  // ── Dots and Boxes ─────────────────────────────────────────────
  dotsStart(playerId, options = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start" };
    if (room.players.length < 2) return { ok: false, error: "Wait for a second player to join" };
    const size = normalizeDotsSize(options.size || room.dotsSize);
    room.dotsSize = size;
    room.gameType = "dots-boxes";
    room.maxPlayers = DB_MAX_PLAYERS;
    room.game = createDotsBoxesState(room.players.map((p) => p.id), { size });
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  dotsMove(playerId, move) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "dots-boxes" || room.status !== "playing") {
      return { ok: false, error: "No Dots and Boxes game running" };
    }
    const res = applyDotsMove(room.game, playerId, move);
    if (!res.ok) return res;
    if (res.finished) room.status = "ended";
    return { ok: true, ...res, room: publicRoom(room) };
  },

  dotsRematch(playerId, options = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.players.length < 2) return { ok: false, error: "Need 2 players for rematch" };
    const size = normalizeDotsSize(options.size || room.dotsSize || room.game?.size);
    room.dotsSize = size;
    const prevFirst = room.game?.players?.[0];
    const ids = room.players.map((p) => p.id);
    if (ids.length === 2 && ids[0] === prevFirst) ids.reverse();
    room.game = createDotsBoxesState(ids, { size });
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  // ── Nine Men's Morris ──────────────────────────────────────────
  nmmStart(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start" };
    if (room.players.length < 2) return { ok: false, error: "Wait for a second player to join" };
    room.gameType = "nine-mens-morris";
    room.maxPlayers = NMM_MAX_PLAYERS;
    room.game = createMorrisState(room.players.map((p) => p.id));
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  nmmAction(playerId, action) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "nine-mens-morris" || room.status !== "playing") {
      return { ok: false, error: "No Nine Men's Morris game running" };
    }
    const res = applyMorrisAction(room.game, playerId, action);
    if (!res.ok) return res;
    if (res.finished) room.status = "ended";
    return { ok: true, ...res, room: publicRoom(room) };
  },

  nmmRematch(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.players.length < 2) return { ok: false, error: "Need 2 players for rematch" };
    const prevFirst = room.game?.players?.[0];
    const ids = room.players.map((p) => p.id);
    if (ids.length === 2 && ids[0] === prevFirst) ids.reverse();
    room.game = createMorrisState(ids);
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  // ── Connect Four ───────────────────────────────────────────────
  c4Start(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start" };
    if (room.players.length < 2) return { ok: false, error: "Wait for a second player to join" };
    room.gameType = "connect-four";
    room.maxPlayers = C4_MAX_PLAYERS;
    room.game = createConnectFourState(room.players.map((p) => p.id));
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  c4Move(playerId, col) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "connect-four" || room.status !== "playing") {
      return { ok: false, error: "No Connect Four game running" };
    }
    const res = applyConnectFourMove(room.game, playerId, col);
    if (!res.ok) return res;
    if (res.finished) room.status = "ended";
    return { ok: true, ...res, room: publicRoom(room) };
  },

  c4Rematch(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.players.length < 2) return { ok: false, error: "Need 2 players for rematch" };
    const prevFirst = room.game?.players?.[0];
    const ids = room.players.map((p) => p.id);
    if (ids.length === 2 && ids[0] === prevFirst) ids.reverse();
    room.game = createConnectFourState(ids);
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room) };
  },

  // ── Bingo (2–4 players) ────────────────────────────────────────
  bingoStart(playerId, options = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can start" };
    if (room.players.length < BINGO_MIN_PLAYERS) {
      return { ok: false, error: "Wait for at least 2 players to join" };
    }
    if (room.players.length > BINGO_MAX_PLAYERS) {
      return { ok: false, error: "Maximum 4 players allowed" };
    }
    const autoSeconds = normalizeAutoSeconds(options.autoSeconds ?? room.bingoAutoSeconds ?? 4);
    room.bingoAutoSeconds = autoSeconds;
    room.gameType = "bingo";
    room.maxPlayers = BINGO_MAX_PLAYERS;
    room.game = createBingoState(room.players.map((p) => p.id), { autoSeconds });
    callBingoNumber(room.game); // Call first number immediately so action begins right away
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room), cards: bingoCardsMap(room.game) };
  },

  bingoCardFor(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "bingo") return null;
    return bingoCardFor(room.game, playerId);
  },

  bingoCall(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "bingo" || room.status !== "playing") {
      return { ok: false, error: "No Bingo game running" };
    }
    if (room.hostId !== playerId) return { ok: false, error: "Only the host can call numbers" };
    const res = callBingoNumber(room.game);
    if (!res.ok) return res;
    return { ok: true, ...res, room: publicRoom(room) };
  },

  bingoAutoCall(roomCode) {
    const room = rooms.get(normalizeRoomCode(roomCode));
    if (!room || !room.game || room.game.type !== "bingo" || room.status !== "playing") {
      return { ok: false, error: "No Bingo game running" };
    }
    const res = callBingoNumber(room.game);
    if (!res.ok) return res;
    return { ok: true, ...res, room: publicRoom(room) };
  },

  bingoMark(playerId, r, c) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "bingo" || room.status !== "playing") {
      return { ok: false, error: "No Bingo game running" };
    }
    const res = markBingoCell(room.game, playerId, r, c);
    if (!res.ok) return res;
    return {
      ok: true,
      ...res,
      card: bingoCardFor(room.game, playerId),
      room: publicRoom(room),
    };
  },

  bingoClaim(playerId) {
    const room = findRoomByPlayerId(playerId);
    if (!room || !room.game || room.game.type !== "bingo" || room.status !== "playing") {
      return { ok: false, error: "No Bingo game running" };
    }
    const res = claimBingo(room.game, playerId);
    if (!res.ok) return res;
    room.status = "ended";
    return { ok: true, ...res, room: publicRoom(room) };
  },

  bingoRematch(playerId, options = {}) {
    const room = findRoomByPlayerId(playerId);
    if (!room) return { ok: false, error: "Not in a room" };
    if (room.players.length < BINGO_MIN_PLAYERS) {
      return { ok: false, error: "Need at least 2 players for rematch" };
    }
    const autoSeconds = normalizeAutoSeconds(options.autoSeconds ?? room.bingoAutoSeconds ?? 4);
    room.bingoAutoSeconds = autoSeconds;
    room.game = createBingoState(room.players.map((p) => p.id), { autoSeconds });
    callBingoNumber(room.game);
    room.status = "playing";
    room.players.forEach((p) => { p.ready = false; });
    return { ok: true, room: publicRoom(room), cards: bingoCardsMap(room.game) };
  },

  listRooms() {
    return Array.from(rooms.values()).map((r) => ({
      code: r.code,
      gameType: r.gameType || "a-an-swipe",
      status: r.status,
      createdAt: r.createdAt,
      maxPlayers: r.maxPlayers,
      players: r.players.map(publicPlayer),
    }));
  },

  closeRoomByCode(rawCode) {
    const code = normalizeRoomCode(rawCode);
    const room = rooms.get(code);
    if (!room) {
      return { ok: false, error: "Room not found" };
    }
    const playerCount = room.players.length;
    rooms.delete(code);
    return { ok: true, code, playerCount };
  },

  stats() {
    return { rooms: rooms.size };
  },
};

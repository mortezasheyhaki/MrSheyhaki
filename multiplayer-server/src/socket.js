import { verifyAccessToken } from "./auth/verifyPlayer.js";
import { roomManager } from "./rooms/roomManager.js";
import { enqueue, removeFromQueues, roomGameTypeFor, QUICK_TIMEOUT_MS } from "./rooms/quickMatch.js";

/**
 * Phase 3 socket API
 *
 * Client must connect with:
 *   io(url, { auth: { token: supabaseAccessToken } })
 *
 * Lobby events (client → server):
 *   room:create
 *   room:join       { code }
 *   room:leave
 *   room:setReady   { ready: boolean }
 *   room:sync
 *   client:ping
 *
 * Game events (client → server):
 *   game:start      (host only)  optional { questionCount, timePerQuestion }
 *   game:answer     { answer: "a" | "an" }
 *   game:next       (host only — force next question, mainly for testing)
 *   game:backToLobby (host only)
 *
 * Events (server → client):
 *   server:hello
 *   room:update
 *   room:error      { error }
 *   game:question   { index, total, word, timeLimit, startedAt }
 *   game:answerResult { playerId, correct, points, article, word, scoreboard }
 *   game:scoreboard
 *   game:end        { scoreboard }
 *   server:pong
 */

function roomChannel(code) {
  return `room:${code}`;
}

function emitRoom(io, room) {
  if (!room) return;
  io.to(roomChannel(room.code)).emit("room:update", room);
}

export function attachSocket(io) {
  // Authenticate every connection
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");

      const result = await verifyAccessToken(token);
      if (!result.ok) {
        return next(new Error(result.error || "Unauthorized"));
      }
      socket.data.player = result.player;
      return next();
    } catch (e) {
      return next(new Error("Auth failed"));
    }
  });

  io.on("connection", (socket) => {
    const player = socket.data.player;
    const brief = player.username || socket.id.slice(0, 8);
    console.log(`[socket] ${brief} connected (${socket.id.slice(0, 8)})`);
    socket.join(`user:${player.id}`);

    // Auto-reconnect into existing room if any
    const recon = roomManager.reconnect(player, socket.id);
    if (recon.ok) {
      socket.join(roomChannel(recon.room.code));
      socket.emit("room:update", recon.room);
      emitRoom(io, recon.room);
      if (recon.room.game && recon.room.game.type === "where-is-it") {
        const card = roomManager.wiiCardFor(player.id);
        if (card) socket.emit("wii:card", card);
      }
      if (recon.room.game && recon.room.game.type === "bingo") {
        const bcard = roomManager.bingoCardFor(player.id);
        if (bcard) socket.emit("bingo:card", bcard);
      }
    }

    socket.emit("server:hello", {
      ok: true,
      phase: 4,
      features: ["family-words", "tictactoe-should", "word-bridge", "question-pickup", "hangman", "where-is-it", "simple-present", "dots-boxes", "nine-mens-morris", "connect-four", "bingo"],
      message: "Authenticated multiplayer server — all classroom & classic board games ready",
      player: {
        id: player.id,
        username: player.username,
        displayName: player.displayName,
      },
    });

    socket.on("client:ping", (payload, ack) => {
      const pong = { ok: true, echo: payload ?? null, serverTime: Date.now() };
      if (typeof ack === "function") ack(pong);
      else socket.emit("server:pong", pong);
    });

    // ── Lobby ──────────────────────────────────────────────────────

    socket.on("room:create", (payload, ack) => {
      const result = roomManager.createRoom(player, socket.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      if (payload?.gameType) {
        const gt = roomManager.setGameType(player.id, payload.gameType);
        if (gt.ok) result.room = gt.room;
      }
      if (payload?.topic) {
        if (payload?.gameType === "question-pickup") {
          const qtp = roomManager.setQpTopic(player.id, payload.topic);
          if (qtp.ok) result.room = qtp.room;
        } else if (payload?.gameType === "tictactoe-should") {
          const ttp = roomManager.setTttTopic(player.id, payload.topic);
          if (ttp.ok) result.room = ttp.room;
        } else {
          const tp = roomManager.setSlTopic(player.id, payload.topic);
          if (tp.ok) result.room = tp.room;
        }
      }
      socket.join(roomChannel(result.room.code));
      socket.emit("room:update", result.room);
      if (typeof ack === "function") ack(result);
      console.log(`[room] ${brief} created ${result.room.code}`);
    });

    socket.on("room:join", (payload, ack) => {
      const code = payload?.code;
      const result = roomManager.joinRoom(code, player, socket.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      socket.join(roomChannel(result.room.code));
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
      console.log(`[room] ${brief} joined ${result.room.code}`);
    });

    socket.on("room:leave", (_payload, ack) => {
      const result = roomManager.leaveRoom(player.id);
      if (result.leftCode) {
        socket.leave(roomChannel(result.leftCode));
        clearTttTimer(result.leftCode);
        if (result.roomClosed) {
          clearSpTimers(result.leftCode);
          clearBingoTimer(result.leftCode);
        }
        if (result.room) emitRoom(io, result.room);
      }
      if (typeof ack === "function") ack(result);
      console.log(`[room] ${brief} left`);
    });

    socket.on("room:setReady", (payload, ack) => {
      const result = roomManager.setReady(player.id, !!payload?.ready);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("room:sync", (_payload, ack) => {
      const room = roomManager.getRoomForPlayer(player.id);
      if (room) socket.emit("room:update", room);
      if (typeof ack === "function") ack({ ok: true, room });
    });

    // ── Game (Phase 3) ─────────────────────────────────────────────

    
    // Dedicated Snakes & Ladders start (avoids A/An path entirely)
    socket.on("sl:start", (payload, ack) => {
      const result = roomManager.startGame(player.id, {
        gameType: "snakes-ladders",
        level: payload?.level,
        topic: payload?.topic,
        customSet: payload?.customSet || null,
      });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      const room = result.room;
      emitRoom(io, room);
      io.to(roomChannel(room.code)).emit("sl:update", { sl: result.sl || room.game });
      console.log(`[game] ${brief} started Snakes & Ladders (sl:start) in ${room.code}`);
      if (typeof ack === "function") ack(result);
    });

socket.on("game:start", (payload, ack) => {
      const settings = {};
      if (payload?.questionCount) settings.questionCount = Number(payload.questionCount);
      if (payload?.timePerQuestion) settings.timePerQuestion = Number(payload.timePerQuestion);
      if (payload?.gameType) settings.gameType = payload.gameType;
      if (payload?.customSet) settings.customSet = payload.customSet;

      const result = roomManager.startGame(player.id, settings);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }

      const room = result.room;
      emitRoom(io, room);

      // Snakes & Ladders — no question timer / A-An events
      if (room.game && room.game.type === "snakes-ladders") {
        io.to(roomChannel(room.code)).emit("sl:update", { sl: result.sl || room.game });
        console.log(`[game] ${brief} started Snakes & Ladders in ${room.code}`);
        if (typeof ack === "function") ack(result);
        return;
      }

      // A or An Swipe
      io.to(roomChannel(room.code)).emit("game:question", result.question);
      io.to(roomChannel(room.code)).emit("game:scoreboard", result.scoreboard);

      console.log(`[game] ${brief} started A/An in ${room.code}`);
      if (typeof ack === "function") ack(result);

      if (result.question && result.question.timeLimit) {
        scheduleQuestionTimer(io, room.code, result.question.timeLimit);
      }
    });

    socket.on("game:answer", (payload, ack) => {
      const result = roomManager.answer(player.id, payload?.answer);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }

      // Tell the answering player their result immediately
      socket.emit("game:answerResult", {
        playerId: player.id,
        correct: result.correct,
        points: result.points,
        article: result.article,
        word: result.word,
        scoreboard: result.scoreboard,
      });

      // Update scoreboard for everyone
      const room = result.room;
      io.to(roomChannel(room.code)).emit("game:scoreboard", result.scoreboard);

      if (typeof ack === "function") ack(result);

      // If everyone answered → advance early
      if (result.everyoneAnswered) {
        clearQuestionTimer(room.code);
        doNextQuestion(io, room.code);
      }
    });

    socket.on("game:next", (_payload, ack) => {
      // Host can force next (useful for testing)
      const room = roomManager.getRoomForPlayer(player.id);
      if (!room || room.hostId !== player.id) {
        const err = { ok: false, error: "Only host can force next" };
        socket.emit("room:error", { error: err.error });
        if (typeof ack === "function") ack(err);
        return;
      }
      clearQuestionTimer(room.code);
      const result = doNextQuestion(io, room.code);
      if (typeof ack === "function") ack(result);
    });

    socket.on("game:backToLobby", (_payload, ack) => {
      const result = roomManager.backToLobby(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
      console.log(`[game] ${brief} returned room ${result.room.code} to lobby`);
    });

    
    // ── Snakes & Ladders ───────────────────────────────────────────
    socket.on("room:setGameType", (payload, ack) => {
      const result = roomManager.setGameType(player.id, payload?.gameType);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("sl:setTopic", (payload, ack) => {
      const result = roomManager.setSlTopic(player.id, payload?.topic);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("sl:roll", (_payload, ack) => {
      const result = roomManager.slRoll(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      io.to(roomChannel(result.room.code)).emit("sl:update", {
        sl: result.sl,
        events: result.events || [],
      });
      if (typeof ack === "function") ack(result);
    });

    socket.on("sl:pick", (payload, ack) => {
      const result = roomManager.slPick(player.id, payload?.questionId);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      io.to(roomChannel(result.room.code)).emit("sl:update", { sl: result.sl });
      if (typeof ack === "function") ack(result);
    });

    socket.on("sl:answer", (payload, ack) => {
      const result = roomManager.slAnswer(player.id, payload);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      io.to(roomChannel(result.room.code)).emit("sl:update", {
        sl: result.sl,
        correct: result.correct,
        answer: result.answer,
      });
      if (typeof ack === "function") ack(result);
    });


    // ── Quick Match (pair two players for one game) ───────────────

    socket.on("quick:join", (payload, ack) => {
      const reply = (obj) => { if (typeof ack === "function") ack(obj); };
      const fail = (error) => {
        socket.emit("room:error", { error });
        reply({ ok: false, error });
      };
      const quickId = String(payload?.game || "");
      const gameType = roomGameTypeFor(quickId);
      if (!gameType) return fail("Unknown game for quick match.");
      if (roomManager.getRawRoomForPlayer(player.id)) {
        return fail("Leave your current room before using quick match.");
      }

      const res = enqueue(quickId, player, socket.id, (entry) => {
        io.to(`user:${entry.player.id}`).emit("quick:timeout", { game: quickId });
      });

      if (res.status === "waiting") {
        io.to(`user:${player.id}`).emit("quick:waiting", {
          game: quickId,
          position: res.position,
          timeoutMs: QUICK_TIMEOUT_MS,
        });
        return reply({ ok: true, status: "waiting" });
      }

      // Paired: the player who waited longest hosts the new room.
      const host = res.partner.player;
      if (roomManager.getRawRoomForPlayer(host.id)) {
        // The waiting player has since joined another room: drop them and keep this player waiting.
        removeFromQueues(host.id);
        const again = enqueue(quickId, player, socket.id, (entry) => {
          io.to(`user:${entry.player.id}`).emit("quick:timeout", { game: quickId });
        });
        io.to(`user:${player.id}`).emit("quick:waiting", {
          game: quickId,
          position: again.position || 1,
          timeoutMs: QUICK_TIMEOUT_MS,
        });
        return reply({ ok: true, status: "waiting" });
      }
      const created = roomManager.createRoom(host, res.partner.socketId);
      if (!created.ok) return fail(created.error);
      roomManager.setGameType(host.id, gameType);
      const joined = roomManager.joinRoom(created.room.code, player, socket.id);
      if (!joined.ok) {
        roomManager.leaveRoom(host.id);
        return fail(joined.error);
      }
      const code = created.room.code;
      io.to(`user:${host.id}`).emit("quick:matched", { game: quickId, code });
      io.to(`user:${player.id}`).emit("quick:matched", { game: quickId, code });
      console.log(`[quick] ${host.username || host.id} + ${brief} matched for ${quickId} in ${code}`);
      reply({ ok: true, status: "matched", code });
    });

    socket.on("quick:leave", (_payload, ack) => {
      removeFromQueues(player.id);
      io.to(`user:${player.id}`).emit("quick:cancelled", {});
      if (typeof ack === "function") ack({ ok: true });
    });

    // ── Hangman (topic based, up to 4 players) ─────────────────────

    socket.on("hm:start", (payload, ack) => {
      const result = roomManager.hmStart(player.id, {
        topic: payload?.topic,
        rounds: payload?.rounds,
        customSet: payload?.customSet || null,
      });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("hm:guess", (payload, ack) => {
      const result = roomManager.hmGuess(player.id, payload?.letter);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("hm:word", (payload, ack) => {
      const result = roomManager.hmGuessWord(player.id, payload?.word);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("hm:next", (_payload, ack) => {
      const result = roomManager.hmNext(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // ── Question Pickup (online classroom game) ────────────────────

    socket.on("qp:setTopic", (payload, ack) => {
      const result = roomManager.setQpTopic(player.id, payload?.topic);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("qp:start", (payload, ack) => {
      const result = roomManager.qpStart(player.id, {
        topic: payload?.topic,
        customSet: payload?.customSet || null,
      });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("qp:draw", (_payload, ack) => {
      const result = roomManager.qpDraw(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // outcome: "answered" | "pass" | "skip" | "stuck". "answered" is sent only after the AI accepted it.
    socket.on("qp:resolve", (payload, ack) => {
      const result = roomManager.qpResolve(player.id, String(payload?.outcome || ""));
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // ── Word Bridge (online word ladder) ───────────────────────────

    socket.on("wb:start", (payload, ack) => {
      const result = roomManager.wbStart(player.id, {
        level: payload?.level,
        length: payload?.length,
      });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      console.log(`[game] ${brief} started Word Bridge in ${result.room.code}`);
      if (typeof ack === "function") ack(result);
    });

    socket.on("wb:move", (payload, ack) => {
      const result = roomManager.wbMove(player.id, payload?.word);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("wb:pass", (_payload, ack) => {
      const result = roomManager.wbPass(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("wb:skip", (_payload, ack) => {
      const result = roomManager.wbSkip(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("wb:rematch", (_payload, ack) => {
      const result = roomManager.wbRematch(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // ── Family Words (Picture Match) ───────────────────────────────

    socket.on("fw:settings", (payload, ack) => {
      // payload: { timeLimit?, gameType? } — the host picks the game and the time
      const result = roomManager.setFamilySettings(player.id, payload || {});
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("fw:start", (_payload, ack) => {
      const raw = roomManager.getRawRoomForPlayer(player.id);
      const gameType = (raw && raw.familySettings && raw.familySettings.gameType) || "family-words";
      const result = roomManager.startGame(player.id, { gameType });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      const room = result.room;
      emitRoom(io, room);
      io.to(roomChannel(room.code)).emit("fw:question", {
        question: result.question,
        endsAt: result.endsAt,
        timeLimit: result.timeLimit,
      });
      io.to(roomChannel(room.code)).emit("fw:scoreboard", { scoreboard: result.scoreboard });
      scheduleFamilyEnd(io, room.code, result.timeLimit);
      console.log(`[game] ${brief} started ${gameType} in ${room.code} (${result.timeLimit}s)`);
      if (typeof ack === "function") ack(result);
    });

    socket.on("fw:answer", (payload, ack) => {
      const result = roomManager.fwAnswer(player.id, payload?.choice);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      // the player who answered gets their own result straight away
      socket.emit("fw:result", {
        correct: result.correct,
        points: result.points,
        label: result.label,
        audio: result.audio,
        ms: result.ms,
      });
      io.to(roomChannel(result.roomCode)).emit("fw:scoreboard", { scoreboard: result.scoreboard });
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
      // everyone answered: show the next picture after a short pause
      if (result.everyoneAnswered) scheduleFamilyNext(io, result.roomCode, 1200);
    });

    // ── Tic-Tac-Toe ────────────────────────────────────────────────

    socket.on("ttt:setTopic", (payload, ack) => {
      const result = roomManager.setTttTopic(player.id, payload?.topic);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("ttt:start", (payload, ack) => {
      const result = roomManager.tttStart(player.id, payload?.topic);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      clearTttTimer(result.room.code);
      emitRoom(io, result.room);
      console.log(`[game] ${brief} started Tic-Tac-Toe (${result.room.tttTopic}) in ${result.room.code}`);
      if (typeof ack === "function") ack(result);
    });

    socket.on("ttt:rps", (payload, ack) => {
      const result = roomManager.tttRps(player.id, payload?.choice);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
      if (result.resolved && !result.tie) {
        scheduleTttTurnStart(io, result.roomCode, 1600);
      }
    });

    socket.on("ttt:answer", (payload, ack) => {
      const result = roomManager.tttAnswer(player.id, payload || {});
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("ttt:cant", (_payload, ack) => {
      const result = roomManager.tttCant(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("ttt:mark", (payload, ack) => {
      const result = roomManager.tttMark(player.id, payload?.cell);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("ttt:rematch", (_payload, ack) => {
      const result = roomManager.tttRematch(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      clearTttTimer(result.room.code);
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // ── Where is it / are they? ────────────────────────────────────

    socket.on("wii:start", (_payload, ack) => {
      const result = roomManager.wiiStart(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      emitWiiCards(io, result.cards);
      console.log(`[game] ${brief} started Where is it in ${result.room.code}`);
      if (typeof ack === "function") ack(result);
    });

    socket.on("wii:submit", (payload, ack) => {
      const result = roomManager.wiiSubmit(player.id, payload?.answer);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("wii:skip", (_payload, ack) => {
      const result = roomManager.wiiSkip(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      emitWiiCards(io, result.cards);
      if (typeof ack === "function") ack(result);
    });

    socket.on("wii:next", (_payload, ack) => {
      const result = roomManager.wiiNext(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      emitWiiCards(io, result.cards);
      if (typeof ack === "function") ack(result);
    });

    // ── Simple Present (up to 10 players, 3 parts × 10 sentences) ──

    socket.on("sp:settings", (payload, ack) => {
      const result = roomManager.setSpSettings(player.id, payload || {});
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("sp:start", (payload, ack) => {
      const result = roomManager.spStart(player.id, payload || {});
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      scheduleSpQuestionEnd(io, result.room.code, result.room.game.timeLimit);
      console.log(`[game] ${brief} started Simple Present in ${result.room.code}`);
      if (typeof ack === "function") ack(result);
    });

    socket.on("sp:answer", (payload, ack) => {
      const answerPayload = Array.isArray(payload?.inputs) ? { inputs: payload.inputs } : { choice: payload?.choice };
      const result = roomManager.spAnswer(player.id, answerPayload);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      socket.emit("sp:result", {
        mode: result.mode,
        variant: result.variant,
        rule: result.rule,
        step: result.step,
        correct: result.correct,
        points: result.points,
        streak: result.streak,
        answer: result.answer,
        chosen: result.chosen,
        form: result.form,
        inputs: result.inputs,
        blankResults: result.blankResults,
        answers: result.answers,
      });
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
      if (result.everyoneAnswered) {
        clearSpTimers(result.roomCode);
        const hasFollowUp = result.step === "question" && result.room?.game?.question?.hasFollowUp;
        const delay = hasFollowUp ? 950 : (result.mode === "type" ? 1850 : 1200);
        doSpRevealThenAdvance(io, result.roomCode, delay);
      }
    });

    socket.on("sp:nextStage", (_payload, ack) => {
      const result = roomManager.spNextStage(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      clearSpTimers(result.room.code);
      emitRoom(io, result.room);
      if (result.state === "playing") {
        scheduleSpQuestionEnd(io, result.room.code, result.room.game.timeLimit);
      }
      if (typeof ack === "function") ack(result);
    });

    socket.on("sp:rematch", (_payload, ack) => {
      const result = roomManager.spRematch(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      clearSpTimers(result.room.code);
      emitRoom(io, result.room);
      scheduleSpQuestionEnd(io, result.room.code, result.room.game.timeLimit);
      if (typeof ack === "function") ack(result);
    });

    // ── Dots and Boxes (2 players) ─────────────────────────────────
    socket.on("dots:start", (payload, ack) => {
      const result = roomManager.dotsStart(player.id, { size: payload?.size });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("dots:move", (payload, ack) => {
      const result = roomManager.dotsMove(player.id, payload);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("dots:rematch", (payload, ack) => {
      const result = roomManager.dotsRematch(player.id, { size: payload?.size });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // ── Nine Men's Morris (2 players) ──────────────────────────────
    socket.on("nmm:start", (_payload, ack) => {
      const result = roomManager.nmmStart(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("nmm:action", (payload, ack) => {
      const result = roomManager.nmmAction(player.id, payload);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("nmm:rematch", (_payload, ack) => {
      const result = roomManager.nmmRematch(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // ── Connect Four (2 players) ───────────────────────────────────
    socket.on("c4:start", (_payload, ack) => {
      const result = roomManager.c4Start(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("c4:move", (payload, ack) => {
      const result = roomManager.c4Move(player.id, payload?.col);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("c4:rematch", (_payload, ack) => {
      const result = roomManager.c4Rematch(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    // ── Bingo (2–4 players) ────────────────────────────────────────
    socket.on("bingo:start", (payload, ack) => {
      const result = roomManager.bingoStart(player.id, { autoSeconds: payload?.autoSeconds });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      clearBingoTimer(result.room.code);
      emitBingoCards(io, result.cards);
      emitRoom(io, result.room);
      if (result.room.game?.autoSeconds > 0) {
        scheduleBingoAutoCall(io, result.room.code, result.room.game.autoSeconds);
      }
      if (typeof ack === "function") ack(result);
    });

    socket.on("bingo:call", (_payload, ack) => {
      const result = roomManager.bingoCall(player.id);
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      io.to(roomChannel(result.room.code)).emit("bingo:called", {
        number: result.number,
        letter: result.letter,
        remaining: result.remaining,
      });
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("bingo:mark", (payload, ack) => {
      const result = roomManager.bingoMark(player.id, payload?.r, payload?.c);
      if (!result.ok) {
        socket.emit("bingo:feedback", { ok: false, message: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      if (result.card) socket.emit("bingo:card", result.card);
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("bingo:claim", (_payload, ack) => {
      const result = roomManager.bingoClaim(player.id);
      if (!result.ok) {
        socket.emit("bingo:feedback", { ok: false, message: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      clearBingoTimer(result.room.code);
      io.to(roomChannel(result.room.code)).emit("bingo:winner", {
        winnerId: result.winnerId,
        winningLine: result.winningLine,
      });
      emitRoom(io, result.room);
      if (typeof ack === "function") ack(result);
    });

    socket.on("bingo:rematch", (payload, ack) => {
      const result = roomManager.bingoRematch(player.id, { autoSeconds: payload?.autoSeconds });
      if (!result.ok) {
        socket.emit("room:error", { error: result.error });
        if (typeof ack === "function") ack(result);
        return;
      }
      clearBingoTimer(result.room.code);
      emitBingoCards(io, result.cards);
      emitRoom(io, result.room);
      if (result.room.game?.autoSeconds > 0) {
        scheduleBingoAutoCall(io, result.room.code, result.room.game.autoSeconds);
      }
      if (typeof ack === "function") ack(result);
    });

    socket.on("disconnect", (reason) => {
      console.log(`[socket] ${brief} disconnected (${reason})`);
      removeFromQueues(player.id);
      const info = roomManager.markDisconnected(socket.id);
      if (info?.room) emitRoom(io, info.room);
    });
  });
}

/** Sends each player only their own private card (picture or question). */
function emitWiiCards(io, cards) {
  Object.entries(cards || {}).forEach(([playerId, card]) => {
    io.to(`user:${playerId}`).emit("wii:card", card);
  });
}

// ── Question timers (in-memory) ────────────────────────────────────
const questionTimers = new Map();

function scheduleQuestionTimer(io, roomCode, seconds) {
  clearQuestionTimer(roomCode);
  const ms = Math.max(3, Number(seconds) || 8) * 1000;
  const t = setTimeout(() => {
    questionTimers.delete(roomCode);
    doNextQuestion(io, roomCode);
  }, ms);
  questionTimers.set(roomCode, t);
}

function clearQuestionTimer(roomCode) {
  const t = questionTimers.get(roomCode);
  if (t) {
    clearTimeout(t);
    questionTimers.delete(roomCode);
  }
}

function doNextQuestion(io, roomCode) {
  const result = roomManager.nextQuestion(roomCode);
  if (!result.ok) return result;

  if (result.finished) {
    io.to(roomChannel(roomCode)).emit("game:end", {
      scoreboard: result.scoreboard,
    });
    io.to(roomChannel(roomCode)).emit("room:update", result.room);
    console.log(`[game] room ${roomCode} finished`);
    return result;
  }

  io.to(roomChannel(roomCode)).emit("game:question", result.question);
  io.to(roomChannel(roomCode)).emit("game:scoreboard", result.scoreboard);
  io.to(roomChannel(roomCode)).emit("room:update", result.room);

  scheduleQuestionTimer(io, roomCode, result.question.timeLimit);
  return result;
}

// ── Family Words timers (in-memory) ───────────────────────────────
const familyTimers = new Map(); // room code -> { end, next }

function familyEntry(code) {
  if (!familyTimers.has(code)) familyTimers.set(code, {});
  return familyTimers.get(code);
}

function scheduleFamilyEnd(io, roomCode, seconds) {
  const entry = familyEntry(roomCode);
  if (entry.end) clearTimeout(entry.end);
  entry.end = setTimeout(() => endFamily(io, roomCode), Math.max(1, Number(seconds) || 90) * 1000 + 300);
}

function scheduleFamilyNext(io, roomCode, ms) {
  const entry = familyEntry(roomCode);
  if (entry.next) clearTimeout(entry.next);
  entry.next = setTimeout(() => doFamilyNext(io, roomCode), ms);
}

function clearFamilyTimers(roomCode) {
  const entry = familyTimers.get(roomCode);
  if (!entry) return;
  if (entry.end) clearTimeout(entry.end);
  if (entry.next) clearTimeout(entry.next);
  familyTimers.delete(roomCode);
}

function endFamily(io, roomCode) {
  clearFamilyTimers(roomCode);
  const r = roomManager.fwForceEnd(roomCode);
  if (!r.ok) return;
  io.to(roomChannel(roomCode)).emit("fw:end", { scoreboard: r.scoreboard });
  io.to(roomChannel(roomCode)).emit("room:update", r.room);
  console.log(`[game] Family Words in ${roomCode} finished (time)`);
}

function doFamilyNext(io, roomCode) {
  const entry = familyTimers.get(roomCode);
  if (entry && entry.next) { clearTimeout(entry.next); entry.next = null; }
  const r = roomManager.fwNext(roomCode);
  if (!r.ok) return;
  if (r.finished) {
    clearFamilyTimers(roomCode);
    io.to(roomChannel(roomCode)).emit("fw:end", { scoreboard: r.scoreboard });
    io.to(roomChannel(roomCode)).emit("room:update", r.room);
    console.log(`[game] Family Words in ${roomCode} finished (all pictures)`);
    return;
  }
  io.to(roomChannel(roomCode)).emit("fw:question", { question: r.question });
  io.to(roomChannel(roomCode)).emit("fw:scoreboard", { scoreboard: r.scoreboard });
  io.to(roomChannel(roomCode)).emit("room:update", r.room);
}

// ── Tic-Tac-Toe RPS reveal timers (in-memory) ──────────────────────
const tttTimers = new Map();

function clearTttTimer(roomCode) {
  const t = tttTimers.get(roomCode);
  if (t) {
    clearTimeout(t);
    tttTimers.delete(roomCode);
  }
}

function scheduleTttTurnStart(io, roomCode, ms = 1600) {
  clearTttTimer(roomCode);
  const t = setTimeout(() => {
    tttTimers.delete(roomCode);
    const res = roomManager.tttEnterTurns(roomCode);
    if (res.ok && res.room) {
      emitRoom(io, res.room);
    }
  }, ms);
  tttTimers.set(roomCode, t);
}

// ── Simple Present question timers (in-memory) ────────────────────
const spTimers = new Map(); // roomCode -> { qEnd, reveal }

function spTimerEntry(code) {
  if (!spTimers.has(code)) spTimers.set(code, {});
  return spTimers.get(code);
}

function clearSpTimers(code) {
  const entry = spTimers.get(code);
  if (!entry) return;
  if (entry.qEnd) clearTimeout(entry.qEnd);
  if (entry.reveal) clearTimeout(entry.reveal);
  spTimers.delete(code);
}

function scheduleSpQuestionEnd(io, roomCode, seconds) {
  clearSpTimers(roomCode);
  const entry = spTimerEntry(roomCode);
  const ms = Math.max(4, Number(seconds) || 15) * 1000 + 250;
  entry.qEnd = setTimeout(() => {
    doSpRevealThenAdvance(io, roomCode, 1500);
  }, ms);
}

function doSpRevealThenAdvance(io, roomCode, delayMs = 1300) {
  const rev = roomManager.spReveal(roomCode);
  if (!rev.ok) return;
  emitRoom(io, rev.room);
  const entry = spTimerEntry(roomCode);
  if (entry.reveal) clearTimeout(entry.reveal);
  entry.reveal = setTimeout(() => {
    clearSpTimers(roomCode);
    const adv = roomManager.spAdvance(roomCode);
    if (!adv.ok) return;
    emitRoom(io, adv.room);
    if (adv.state === "playing") {
      scheduleSpQuestionEnd(io, roomCode, adv.room.game.timeLimit);
    }
  }, delayMs);
}

// ── Bingo cards & auto-caller timers (in-memory) ───────────────────
const bingoTimers = new Map();

function emitBingoCards(io, cards) {
  Object.entries(cards || {}).forEach(([playerId, card]) => {
    io.to(`user:${playerId}`).emit("bingo:card", card);
  });
}

function clearBingoTimer(roomCode) {
  const t = bingoTimers.get(roomCode);
  if (t) {
    clearInterval(t);
    bingoTimers.delete(roomCode);
  }
}

function scheduleBingoAutoCall(io, roomCode, seconds) {
  clearBingoTimer(roomCode);
  const ms = Math.max(2, Number(seconds) || 4) * 1000;
  const t = setInterval(() => {
    const res = roomManager.bingoAutoCall(roomCode);
    if (!res.ok) {
      clearBingoTimer(roomCode);
      return;
    }
    io.to(roomChannel(roomCode)).emit("bingo:called", {
      number: res.number,
      letter: res.letter,
      remaining: res.remaining,
    });
    emitRoom(io, res.room);
    if (res.remaining <= 0) clearBingoTimer(roomCode);
  }, ms);
  bingoTimers.set(roomCode, t);
}

/**
 * Where is it / are they? — a two-player speaking and writing game.
 *
 * Each round one player (the "holder") looks at a picture. The other player
 * (the "asker") sees a question about that same picture, asks it out loud,
 * listens to the answer, types it and submits. Then the roles swap.
 *
 * Pictures and questions are placeholders for now. Replace `image` with the
 * CDN link of each picture and edit the questions and model answers freely.
 * Keep this list identical to WII_PICTURES in multiplayer/where-is-it/index.html.
 */

export const WII_MIN_PLAYERS = 2;
export const WII_MAX_PLAYERS = 2;
export const WII_ROUNDS = 8;
export const WII_MAX_ANSWER = 200;

export const WII_PICTURES = [
  {
    id: "laptop",
    title: "Laptop",
    image: "https://cdn.imgurl.ir/uploads/x567478_.png",
    questions: [
      { text: "Where is the laptop?", answer: "It's on the desk / table." }
    ]
  },
  {
    id: "phone",
    title: "Phone",
    image: "https://cdn.imgurl.ir/uploads/x567478_.png",
    questions: [
      { text: "Where is the phone?", answer: "It's on the desk / table." }
    ]
  },
  {
    id: "bag",
    title: "Bag",
    image: "https://cdn.imgurl.ir/uploads/x567478_.png",
    questions: [
      { text: "Where is the bag?", answer: "It's on the chair." }
    ]
  },
  {
    id: "ball",
    title: "Ball",
    image: "https://cdn.imgurl.ir/uploads/v7286_.png",
    questions: [
      { text: "Where is the ball?", answer: "It's under the chair." }
    ]
  },
  {
    id: "students",
    title: "Students",
    image: "https://cdn.imgurl.ir/uploads/j409571_.png",
    questions: [
      { text: "Where are the students?", answer: "They're at school." }
    ]
  },
  {
    id: "kids",
    title: "Kids",
    image: "https://cdn.imgurl.ir/uploads/l464719_.png",
    questions: [
      { text: "Where are the kids?", answer: "They're at home." }
    ]
  },
  {
    id: "plates",
    title: "Plates",
    image: "https://cdn.imgurl.ir/uploads/d18719_.png",
    questions: [
      { text: "Where are the plates?", answer: "They're in the sink." }
    ]
  },
  {
    id: "eggs",
    title: "Eggs",
    image: "https://cdn.imgurl.ir/uploads/l2455_.png",
    questions: [
      { text: "Where are the eggs?", answer: "They're in the fridge." }
    ]
  },
  {
    id: "bed",
    title: "Bed",
    image: "https://cdn.imgurl.ir/uploads/h20083_.png",
    questions: [
      { text: "Where is the bed?", answer: "It's in the bedroom." }
    ]
  },
  {
    id: "chairs",
    title: "Chairs",
    image: "https://cdn.imgurl.ir/uploads/f415271_.png",
    questions: [
      { text: "Where are the chairs?", answer: "They're in the living room." }
    ]
  },
  {
    id: "baby",
    title: "Baby",
    image: "https://cdn.imgurl.ir/uploads/h28886_.png",
    questions: [
      { text: "Where is the baby?", answer: "She's in the bathtub." }
    ]
  },
  {
    id: "fridge",
    title: "Fridge",
    image: "https://cdn.imgurl.ir/uploads/k406118_.png",
    questions: [
      { text: "Where is the fridge?", answer: "It's in the kitchen." }
    ]
  },
  {
    id: "shower",
    title: "Shower",
    image: "https://cdn.imgurl.ir/uploads/i51041_.png",
    questions: [
      { text: "Where is the shower?", answer: "It's in the bathroom." }
    ]
  },
  {
    id: "shoes",
    title: "Shoes",
    image: "https://cdn.imgurl.ir/uploads/q002_.png",
    questions: [
      { text: "Where are the shoes?", answer: "They're under the chair." }
    ]
  }
];

function pictureById(id) {
  return WII_PICTURES.find((p) => p.id === id) || null;
}

function publicPicture(pic) {
  return pic ? { id: pic.id, title: pic.title, image: pic.image } : null;
}

function freeCards(game) {
  const available = [];
  WII_PICTURES.forEach((pic) => {
    const used = game.usedQs[pic.id] || [];
    pic.questions.forEach((_q, idx) => {
      if (!used.includes(idx)) available.push({ pic, idx });
    });
  });
  return available;
}

/** Picks an unused question. Prefers pictures not used yet this game. */
function chooseCard(game) {
  let available = freeCards(game);
  if (available.length === 0) {
    // every question has been used: start a fresh pool so the game can finish
    game.usedQs = {};
    game.usedPics = [];
    available = freeCards(game);
  }
  if (available.length === 0) return null;
  const fresh = available.filter((c) => !game.usedPics.includes(c.pic.id));
  const pool = fresh.length ? fresh : available;
  return pool[Math.floor(Math.random() * pool.length)];
}

function burnCard(game, card) {
  if (!game.usedQs[card.pic.id]) game.usedQs[card.pic.id] = [];
  game.usedQs[card.pic.id].push(card.idx);
  if (!game.usedPics.includes(card.pic.id)) game.usedPics.push(card.pic.id);
  game.card = { picId: card.pic.id, idx: card.idx };
}

function pushLog(game, text) {
  game.log.push(text);
  if (game.log.length > 8) game.log.shift();
}

export function createWhereIsItState(playerIds) {
  if (!playerIds || playerIds.length !== WII_MAX_PLAYERS) {
    throw new Error(`Where is it needs exactly ${WII_MAX_PLAYERS} players`);
  }
  const done = {};
  playerIds.forEach((id) => { done[id] = 0; });
  return {
    type: "where-is-it",
    status: "playing",        // playing | finished
    playerIds: playerIds.slice(0, WII_MAX_PLAYERS),
    rounds: WII_ROUNDS,
    round: 0,
    holderId: null,
    askerId: null,
    phase: "ask",             // ask | revealed | finished
    card: null,               // { picId, idx } — never sent to clients as-is
    usedPics: [],
    usedQs: {},
    done,
    reveal: null,             // filled after submit, then public
    log: [],
    message: "Starting the first round.",
    updatedAt: Date.now()
  };
}

/** Starts the next round, or finishes the game when all rounds are played. */
export function startRound(game) {
  if (game.round >= game.rounds) return finishGame(game);
  const card = chooseCard(game);
  if (!card) return finishGame(game);

  game.round += 1;
  const holderIndex = (game.round - 1) % 2;
  game.holderId = game.playerIds[holderIndex];
  game.askerId = game.playerIds[1 - holderIndex];
  burnCard(game, card);
  game.phase = "ask";
  game.reveal = null;
  game.message = "Ask the question out loud.";
  game.updatedAt = Date.now();
  return { ok: true };
}

function finishGame(game) {
  game.status = "finished";
  game.phase = "finished";
  game.card = null;
  game.message = "Game over. Great work!";
  game.updatedAt = Date.now();
  return { ok: true, finished: true };
}

/** Asker submits the answer they heard. Reveals the picture and the model answer. */
export function submitAnswer(game, playerId, answer, playerName = "Player") {
  if (game.status !== "playing") return { ok: false, error: "Game over" };
  if (game.phase !== "ask") return { ok: false, error: "Nothing to submit yet" };
  if (playerId !== game.askerId) return { ok: false, error: "Only the asker writes the answer" };
  const typed = String(answer || "").trim().slice(0, WII_MAX_ANSWER);
  if (!typed) return { ok: false, error: "Write the answer first" };

  const pic = pictureById(game.card.picId);
  const q = pic.questions[game.card.idx];
  game.reveal = {
    picture: publicPicture(pic),
    question: q.text,
    modelAnswer: q.answer,
    typed
  };
  game.done[playerId] = (game.done[playerId] || 0) + 1;
  game.phase = "revealed";
  pushLog(game, `${playerName} wrote the answer to “${q.text}”`);
  game.message = "Compare the answers, then go to the next round.";
  game.updatedAt = Date.now();
  return { ok: true, reveal: game.reveal };
}

/** Asker swaps the question for another one (the picture may change too). */
export function skipQuestion(game, playerId, playerName = "Player") {
  if (game.status !== "playing") return { ok: false, error: "Game over" };
  if (game.phase !== "ask") return { ok: false, error: "Nothing to skip" };
  if (playerId !== game.askerId) return { ok: false, error: "Only the asker can skip" };
  const card = chooseCard(game);
  if (!card) return { ok: false, error: "No questions left" };
  burnCard(game, card);
  pushLog(game, `${playerName} skipped a question.`);
  game.updatedAt = Date.now();
  return { ok: true };
}

/** Either player moves on after a reveal. */
export function nextRound(game) {
  if (game.status !== "playing") return { ok: false, error: "Game over" };
  if (game.phase !== "revealed") return { ok: false, error: "Finish this round first" };
  return startRound(game);
}

/** Private cards: the holder gets the picture, the asker gets the question. */
export function cardsFor(game) {
  const cards = {};
  if (game.status !== "playing" || game.phase !== "ask" || !game.card) return cards;
  const pic = pictureById(game.card.picId);
  const q = pic.questions[game.card.idx];
  cards[game.holderId] = { role: "holder", picture: publicPicture(pic) };
  cards[game.askerId] = { role: "asker", question: { text: q.text } };
  return cards;
}

export function cardFor(game, playerId) {
  return cardsFor(game)[playerId] || null;
}

/** What every client may see. The picture and the question stay private until the reveal. */
export function publicWhereIsItState(game, players) {
  if (!game || game.type !== "where-is-it") return null;
  const names = {};
  (players || []).forEach((p) => { names[p.id] = p.displayName || p.username || "Player"; });
  return {
    type: game.type,
    status: game.status,
    playerIds: game.playerIds,
    names,
    rounds: game.rounds,
    round: game.round,
    holderId: game.holderId,
    askerId: game.askerId,
    phase: game.phase,
    done: game.done,
    reveal: game.phase === "revealed" ? game.reveal : null,
    log: game.log,
    message: game.message,
    updatedAt: game.updatedAt
  };
}

/* Unscramble Clothes – AEF Starter Unit 9B */
(function () {
  "use strict";

  const GAME_ID = "starter-9b-unscramble-clothes";

  const ITEMS = [
    { id: "cap", label: "cap", word: "cap", audio: "https://cdn.imgurl.ir/uploads/e134028_cap.mp3", image: "https://cdn.imgurl.ir/uploads/b4742_cap.png" },
    { id: "coat", label: "coat", word: "coat", audio: "https://cdn.imgurl.ir/uploads/u242617_coat.mp3", image: "https://cdn.imgurl.ir/uploads/w043594_coat.png" },
    { id: "dress", label: "dress", word: "dress", audio: "https://cdn.imgurl.ir/uploads/l970660_dress.mp3", image: "https://cdn.imgurl.ir/uploads/d995053_dress.png" },
    { id: "hat", label: "hat", word: "hat", audio: "https://cdn.imgurl.ir/uploads/346906_hat.mp3", image: "https://cdn.imgurl.ir/uploads/o3351_hat.png" },
    { id: "jacket", label: "jacket", word: "jacket", audio: "https://cdn.imgurl.ir/uploads/q33457_jacket.mp3", image: "https://cdn.imgurl.ir/uploads/h08586_jacket.png" },
    { id: "jeans", label: "jeans", word: "jeans", audio: "https://cdn.imgurl.ir/uploads/h269634_jeans.mp3", image: "https://cdn.imgurl.ir/uploads/a152746_jeans.png" },
    { id: "pants", label: "pants", word: "pants", audio: "https://cdn.imgurl.ir/uploads/q69286_pants.mp3", image: "https://cdn.imgurl.ir/uploads/i04627_pants.png" },
    { id: "shirt", label: "shirt", word: "shirt", audio: "https://cdn.imgurl.ir/uploads/c986568_shirt.mp3", image: "https://cdn.imgurl.ir/uploads/u12886_shirt.png" },
    { id: "shoes", label: "shoes", word: "shoes", audio: "https://cdn.imgurl.ir/uploads/s50478_shoes.mp3", image: "https://cdn.imgurl.ir/uploads/n483301_shoes.png" },
    { id: "shorts", label: "shorts", word: "shorts", audio: "https://cdn.imgurl.ir/uploads/v415357_shorts.mp3", image: "https://cdn.imgurl.ir/uploads/v2067_shorts.png" },
    { id: "skirt", label: "skirt", word: "skirt", audio: "https://cdn.imgurl.ir/uploads/b668114_st.mp3", image: "https://cdn.imgurl.ir/uploads/a444189_st.png" },
    { id: "sneakers", label: "sneakers", word: "sneakers", audio: "https://cdn.imgurl.ir/uploads/s70736_sneakers.mp3", image: "https://cdn.imgurl.ir/uploads/y8885_sneakers.png" },
    { id: "socks", label: "socks", word: "socks", audio: "https://cdn.imgurl.ir/uploads/861379_socks.mp3", image: "https://cdn.imgurl.ir/uploads/k600200_socks.png" },
    { id: "suit", label: "suit", word: "suit", audio: "https://cdn.imgurl.ir/uploads/84414_suit.mp3", image: "https://cdn.imgurl.ir/uploads/e98017_suit.png" },
    { id: "sweater", label: "sweater", word: "sweater", audio: "https://cdn.imgurl.ir/uploads/w30399_swer.mp3", image: "https://cdn.imgurl.ir/uploads/x441494_swer.png" },
    { id: "t-shirt", label: "T-shirt", word: "T-shirt", audio: "https://cdn.imgurl.ir/uploads/n817923_t-shirt.mp3", image: "https://cdn.imgurl.ir/uploads/a390815_t-shirt.png" },
  ];

  const app = document.getElementById("game-app");
  if (!app) return;

  let phase = "start";
  let order = [];
  let index = 0;
  let correctCount = 0;
  let mistakes = [];
  let slots = [];
  let pool = [];
  let checked = false;
  let lastCorrect = false;
  let uidCounter = 0;
  let autoCheckTimer = null;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function current() {
    return ITEMS[order[index]];
  }

  function letterList(word) {
    return word.split("").map((ch) => (ch === " " ? " " : ch));
  }

  function startGame() {
    if (autoCheckTimer) clearTimeout(autoCheckTimer);
    if (window.U9B) U9B.stopAudio();
    if (window.LAFinish) LAFinish.startTimer();
    order = shuffle(ITEMS.map((_, i) => i));
    index = 0;
    correctCount = 0;
    mistakes = [];
    startRound();
  }

  function startRound() {
    if (autoCheckTimer) clearTimeout(autoCheckTimer);
    const c = current();
    const letters = letterList(c.word);
    slots = letters.map((ch) => (ch === " " ? { type: "space" } : { type: "empty", ch: null, uid: null }));
    const scramble = letters.filter((ch) => ch !== " ");
    let scrambled = shuffle(scramble);
    let tries = 0;
    while (scrambled.join("") === scramble.join("") && scramble.length > 1 && tries < 20) {
      scrambled = shuffle(scramble);
      tries++;
    }
    pool = scrambled.map((ch) => ({ ch, uid: ++uidCounter, used: false }));
    checked = false;
    lastCorrect = false;
    phase = "play";
    render();
    setTimeout(playAudio, 320);
  }

  function stopAudio() {
    if (window.U9B) U9B.stopAudio();
    const btn = document.getElementById("uc-play");
    if (btn) btn.classList.remove("is-playing");
  }

  function playAudio() {
    const c = current();
    if (!c || !window.U9B) return;
    const btn = document.getElementById("uc-play");
    U9B.playClip(c.audio, {
      fallbackText: c.label,
      onStart: () => { if (btn) btn.classList.add("is-playing"); },
      onEnd: () => { if (btn) btn.classList.remove("is-playing"); },
    });
  }

  function firstEmptySlot() {
    return slots.findIndex((s) => s.type === "empty" && !s.ch);
  }

  function placeLetter(uid) {
    if (checked || phase !== "play") return;
    const tile = pool.find((t) => t.uid === uid && !t.used);
    if (!tile) return;
    const si = firstEmptySlot();
    if (si < 0) return;
    slots[si] = { type: "empty", ch: tile.ch, uid: tile.uid };
    tile.used = true;
    if (window.U9B) U9B.sfx.pop();
    renderPlayPartial();
    if (firstEmptySlot() < 0) {
      autoCheckTimer = setTimeout(checkAnswer, 220);
    }
  }

  function removeFromSlot(si) {
    if (checked || phase !== "play") return;
    const s = slots[si];
    if (!s || s.type !== "empty" || !s.ch) return;
    const tile = pool.find((t) => t.uid === s.uid);
    if (tile) tile.used = false;
    slots[si] = { type: "empty", ch: null, uid: null };
    if (window.U9B) U9B.sfx.tap();
    renderPlayPartial();
  }

  function removeLastFilledSlot() {
    for (let i = slots.length - 1; i >= 0; i--) {
      if (slots[i].type === "empty" && slots[i].ch) {
        removeFromSlot(i);
        return;
      }
    }
  }

  function builtWord() {
    return slots
      .map((s) => (s.type === "space" ? " " : s.ch || ""))
      .join("");
  }

  function checkAnswer() {
    if (checked || phase !== "play") return;
    if (autoCheckTimer) {
      clearTimeout(autoCheckTimer);
      autoCheckTimer = null;
    }
    if (slots.some((s) => s.type === "empty" && !s.ch)) return;
    const c = current();
    const built = builtWord().trim();
    checked = true;
    lastCorrect = built.toUpperCase() === c.word.toUpperCase();
    if (lastCorrect) {
      correctCount++;
      if (window.U9B) U9B.sfx.ok();
    } else {
      if (window.U9B) U9B.sfx.bad();
      mistakes.push({
        prompt: `Spell "${c.label}"`,
        yours: built,
        answer: c.word,
      });
    }
    phase = "feedback";
    render();
    if (lastCorrect && window.U9B) {
      const card = app.querySelector(".uc-card-word");
      U9B.burst(card, ["✨", "⭐", "🔤"]);
    }
  }

  function nextRound() {
    stopAudio();
    if (index < order.length - 1) {
      index++;
      startRound();
    } else {
      phase = "done";
      render();
    }
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderSlots(interactive) {
    return slots
      .map((s, i) => {
        if (s.type === "space") {
          return `<span class="uc-space" aria-hidden="true"></span>`;
        }
        if (s.ch) {
          const cls = checked
            ? lastCorrect
              ? "uc-slot filled ok"
              : "uc-slot filled bad"
            : "uc-slot filled";
          const click = interactive && !checked ? `data-slot="${i}"` : "";
          return `<button type="button" class="${cls}" ${click} aria-label="Remove letter ${escapeHtml(s.ch)}">${escapeHtml(s.ch)}</button>`;
        }
        return `<span class="uc-slot empty" aria-hidden="true"></span>`;
      })
      .join("");
  }

  function renderPool() {
    return pool
      .map((t) => {
        if (t.used) {
          return `<span class="uc-tile used" aria-hidden="true">${escapeHtml(t.ch)}</span>`;
        }
        return `<button type="button" class="uc-tile" data-uid="${t.uid}">${escapeHtml(t.ch)}</button>`;
      })
      .join("");
  }

  function renderPlayPartial() {
    const slotsEl = document.getElementById("uc-slots");
    const poolEl = document.getElementById("uc-pool");
    if (slotsEl) {
      slotsEl.innerHTML = renderSlots(true);
      slotsEl.querySelectorAll("[data-slot]").forEach((btn) => {
        btn.onclick = () => removeFromSlot(+btn.dataset.slot);
      });
    }
    if (poolEl) {
      poolEl.innerHTML = renderPool();
      poolEl.querySelectorAll("[data-uid]").forEach((btn) => {
        btn.onclick = () => placeLetter(+btn.dataset.uid);
      });
    }
  }

  function render() {
    if (phase === "start") {
      app.innerHTML = `
        <header class="uc-topbar">
          <a class="uc-back" href="../" aria-label="Back">←</a>
          <div class="uc-topbar-center">
            <span class="uc-kicker">STARTER · UNIT 9B</span>
            <span class="uc-title">Unscramble Clothes</span>
          </div>
          <span class="uc-badge">${ITEMS.length}</span>
        </header>
        <section class="uc-start">
          <div class="uc-hero" aria-hidden="true">🔤</div>
          <h1>Unscramble Clothes</h1>
          <p class="uc-desc">Look at the picture, listen, then tap or type the letters in order to spell the clothes word.</p>
          <button type="button" class="uc-btn" id="uc-start">Start</button>
        </section>`;
      document.getElementById("uc-start").onclick = startGame;
      return;
    }

    if (phase === "done") {
      const total = ITEMS.length;
      const stars = correctCount === total ? 3 : correctCount >= total - 2 ? 2 : correctCount >= Math.ceil(total / 2) ? 1 : 0;
      if (window.U9B) {
        U9B.sfx.win();
        U9B.celebrate();
      }
      if (window.LAFinish) {
        const timeMs = LAFinish.stopTimer();
        LAFinish.show({
          gameId: GAME_ID,
          score: correctCount,
          total: total,
          stars: stars,
          timeMs: timeMs,
          mistakes: mistakes,
          onAgain: startGame,
          onModes: () => { phase = "start"; render(); },
          backHref: "../",
        });
        return;
      }
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        LAStars.save(GAME_ID, stars);
      }
      app.innerHTML = `<section class="uc-done"><h1>Done ${correctCount}/${total}</h1><button type="button" class="uc-btn" id="fb-again">Play again</button></section>`;
      document.getElementById("fb-again").onclick = startGame;
      return;
    }

    const c = current();
    const progress = `${index + 1} / ${order.length}`;

    if (phase === "feedback") {
      app.innerHTML = `
        <header class="uc-topbar">
          <a class="uc-back" href="../" aria-label="Back">←</a>
          <div class="uc-topbar-center">
            <span class="uc-kicker">STARTER · UNIT 9B</span>
            <span class="uc-title">Unscramble Clothes</span>
          </div>
          <span class="uc-badge">${progress}</span>
        </header>
        <div class="uc-scroll">
          <div class="uc-card uc-card-photo">
            <img class="uc-photo" src="${c.image}" alt="${escapeHtml(c.label)}" referrerpolicy="no-referrer" />
            <button type="button" class="uc-audio-btn" id="uc-play" aria-label="Play audio">🔊</button>
          </div>
          <div class="uc-card uc-card-word">
            <p class="uc-feedback ${lastCorrect ? "ok" : "bad"}">
              ${lastCorrect ? "✓ Correct!" : "✗ Not quite"}
            </p>
            <div class="uc-slots locked">${renderSlots(false)}</div>
            ${!lastCorrect ? `<p class="uc-answer-reveal">Answer: <strong>${escapeHtml(c.word)}</strong></p>` : ""}
            <p class="uc-item-name">${escapeHtml(c.label)}</p>
          </div>
          <button type="button" class="uc-btn uc-btn-next" id="uc-next">
            ${index < order.length - 1 ? "Next →" : "See results"}
          </button>
        </div>`;
      document.getElementById("uc-play").onclick = playAudio;
      document.getElementById("uc-next").onclick = nextRound;
      return;
    }

    app.innerHTML = `
      <header class="uc-topbar">
        <a class="uc-back" href="../" aria-label="Back">←</a>
        <div class="uc-topbar-center">
          <span class="uc-kicker">STARTER · UNIT 9B</span>
          <span class="uc-title">Unscramble Clothes</span>
        </div>
        <span class="uc-badge">${progress}</span>
      </header>
      <p class="uc-instruction">Tap or type the letters to spell the clothes word.</p>
      <div class="uc-scroll">
        <div class="uc-card uc-card-photo">
          <img class="uc-photo" src="${c.image}" alt="${escapeHtml(c.label)}" referrerpolicy="no-referrer" />
          <button type="button" class="uc-audio-btn" id="uc-play" aria-label="Play audio (Space)">🔊</button>
        </div>

        <div class="uc-card uc-card-word">
          <div class="uc-slots" id="uc-slots">${renderSlots(true)}</div>
        </div>

        <div class="uc-card uc-card-pool">
          <div class="uc-pool" id="uc-pool">${renderPool()}</div>
          <button type="button" class="uc-btn-check" id="uc-check">Check</button>
        </div>
      </div>`;

    document.getElementById("uc-play").onclick = playAudio;
    document.getElementById("uc-check").onclick = checkAnswer;
    document.getElementById("uc-slots").querySelectorAll("[data-slot]").forEach((btn) => {
      btn.onclick = () => removeFromSlot(+btn.dataset.slot);
    });
    document.getElementById("uc-pool").querySelectorAll("[data-uid]").forEach((btn) => {
      btn.onclick = () => placeLetter(+btn.dataset.uid);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (phase === "feedback") {
      if (e.key === "Enter") {
        e.preventDefault();
        nextRound();
      } else if (e.key === " ") {
        e.preventDefault();
        playAudio();
      }
      return;
    }
    if (phase !== "play") return;
    if (e.key === " ") {
      e.preventDefault();
      playAudio();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      removeLastFilledSlot();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      checkAnswer();
      return;
    }
    if (e.key.length === 1 && /^[a-zA-Z\-]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const chLower = e.key.toLowerCase();
      const match = pool.find((t) => !t.used && t.ch.toLowerCase() === chLower);
      if (match) {
        e.preventDefault();
        placeLetter(match.uid);
      }
    }
  });

  render();
})();

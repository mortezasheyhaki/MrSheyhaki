/* Sound Wheel — AEF Starter Unit 9B
 * Clothes vocabulary grouped by the five vowel sounds shown in the Student's Book.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-9b-sound-wheel";

  var SOUNDS = [
    { id: "e", ipa: "e", example: "egg", hint: "as in egg" },
    { id: "u", ipa: "u", example: "boot", hint: "as in boot" },
    { id: "ae", ipa: "æ", example: "cat", hint: "as in cat" },
    { id: "ou", ipa: "oʊ", example: "phone", hint: "as in phone" },
    { id: "i", ipa: "i", example: "tree", hint: "as in tree" },
  ];

  var WORDS = [
    { id: "cap", word: "cap", sound: "ae" },
    { id: "coat", word: "coat", sound: "ou" },
    { id: "dress", word: "dress", sound: "e" },
    { id: "hat", word: "hat", sound: "ae" },
    { id: "jacket", word: "jacket", sound: "ae" },
    { id: "jeans", word: "jeans", sound: "i" },
    { id: "shoes", word: "shoes", sound: "u" },
    { id: "sneakers", word: "sneakers", sound: "i" },
    { id: "suit", word: "suit", sound: "u" },
    { id: "sweater", word: "sweater", sound: "e" },
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start";
  var order = [];
  var solved = {};
  var correct = 0;
  var draggedId = null;
  var pointerGhost = null;
  var pointerId = null;
  var startPoint = null;
  var moved = false;
  var idx = 0;
  var missed = false;
  var misses = 0;
  var firstTry = 0;
  var prevPct = 0;
  var mistakes = [];
  var advanceTimer = null;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c];
    });
  }

  function sfx(name) {
    if (!window.U9B) return;
    if (name === "good" || name === "correct") U9B.sfx.ok();
    else if (name === "bad" || name === "wrong") U9B.sfx.bad();
    else if (name === "win") U9B.sfx.win();
    else if (name === "pop") U9B.sfx.pop();
    else U9B.sfx.tap();
  }

  function activeWordObj() {
    return idx < order.length ? WORDS[order[idx]] : null;
  }

  function playCurrentWord() {
    var w = activeWordObj();
    if (!w || !window.U9B) return;
    var btn = document.getElementById("swListenBtn");
    U9B.playWord(w.id, {
      onStart: function () {
        if (btn) btn.classList.add("is-playing");
      },
      onEnd: function () {
        if (btn) btn.classList.remove("is-playing");
      },
    });
  }

  function startGame() {
    if (advanceTimer) clearTimeout(advanceTimer);
    if (window.U9B) U9B.stopAudio();
    phase = "play";
    order = shuffle(WORDS.map(function (_, i) { return i; }));
    solved = {};
    correct = 0;
    idx = 0;
    missed = false;
    misses = 0;
    firstTry = 0;
    prevPct = 0;
    mistakes = [];
    if (window.LAFinish) LAFinish.startTimer();
    render();
    setTimeout(playCurrentWord, 260);
  }

  function wordById(id) {
    return WORDS.find(function (w) { return w.id === id; });
  }

  function soundById(id) {
    return SOUNDS.find(function (s) { return s.id === id; });
  }

  function setFeedback(text, type) {
    var el = document.getElementById("feedback");
    if (!el) return;
    el.textContent = text || "";
    el.className = "sw-feedback" + (type ? " " + type : "");
  }

  function checkWord(wordId, targetSound, sourceEl) {
    if (!wordId || solved[wordId]) return;
    var word = wordById(wordId);
    if (!word) return;
    if (!sourceEl) sourceEl = document.querySelector('.sw-word[data-word="' + wordId + '"]');

    var targetInfo = soundById(targetSound);
    var rightInfo = soundById(word.sound);

    if (word.sound === targetSound) {
      solved[wordId] = true;
      correct++;
      if (sourceEl) {
        sourceEl.classList.remove("dragging", "wrong");
        sourceEl.classList.add("correct");
        sourceEl.setAttribute("aria-disabled", "true");
        sourceEl.draggable = false;
      }
      var tab = document.querySelector('.sw-tab[data-sound="' + targetSound + '"]');
      if (tab) {
        tab.classList.add("active");
        if (window.U9B) U9B.burst(tab, ["✨", "🎵", "⭐"]);
        setTimeout(function () { tab.classList.remove("active"); }, 450);
      }
      sfx("good");
      var okMsg = "✓ " + word.word + " goes with /" + rightInfo.ipa + "/ (" + rightInfo.example + ").";
      setFeedback(okMsg, "good");
      if (!missed) firstTry++;
      missed = false;
      misses = 0;
      idx++;
      var scEl = document.getElementById("score");
      if (scEl) scEl.textContent = correct + " / " + WORDS.length;
      var fillEl = document.getElementById("swFill");
      if (fillEl) {
        prevPct = Math.round((correct / WORDS.length) * 100);
        fillEl.style.width = prevPct + "%";
      }
      if (correct === WORDS.length) {
        advanceTimer = setTimeout(finishGame, 650);
      } else {
        advanceTimer = setTimeout(function () {
          if (phase === "play") {
            renderPlay();
            setFeedback(okMsg, "good");
            setTimeout(playCurrentWord, 220);
          }
        }, 650);
      }
    } else {
      if (sourceEl) {
        sourceEl.classList.remove("dragging");
        sourceEl.classList.add("wrong");
        setTimeout(function () { sourceEl.classList.remove("wrong"); }, 420);
      }
      sfx("bad");
      if (!missed) {
        mistakes.push({
          prompt: "Sound of “" + word.word + "”",
          yours: "/" + targetInfo.ipa + "/ (" + targetInfo.example + ")",
          answer: "/" + rightInfo.ipa + "/ (" + rightInfo.example + ")",
        });
      }
      missed = true;
      misses++;
      if (misses >= 2) {
        var ht = document.querySelector('.sw-tab[data-sound="' + word.sound + '"]');
        if (ht) ht.classList.add("hint");
      }
      setFeedback("Not /" + targetInfo.ipa + "/ — listen again and try another sound.", "bad");
    }
  }

  function finishGame() {
    if (phase === "done") return;
    phase = "done";
    if (window.U9B) {
      U9B.stopAudio();
      U9B.sfx.win();
      U9B.celebrate();
    }
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer();
      LAFinish.show({
        gameId: GAME_ID,
        score: firstTry,
        total: WORDS.length,
        timeMs: timeMs,
        mistakes: mistakes,
        onAgain: startGame,
        onModes: function () { phase = "start"; render(); },
        backHref: "../",
        save: true,
      });
      return;
    }
    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        LAStars.saveFromAccuracy(GAME_ID, Math.round((firstTry / WORDS.length) * 100));
      }
    } catch (_) {}
    render();
  }

  function renderStart() {
    app.innerHTML = "" +
      '<header class="sw-topbar">' +
        '<a class="sw-back" href="../" aria-label="Back">←</a>' +
        '<div class="sw-heading"><span class="sw-eyebrow">Starter · Unit 9B</span><span class="sw-title">Sound Wheel</span></div>' +
        '<span class="sw-score">' + WORDS.length + " words</span>" +
      "</header>" +
      '<section class="sw-start">' +
        '<div class="sw-hero" aria-hidden="true">🎡🔤</div>' +
        "<h1>Sound Wheel</h1>" +
        '<p class="sw-lead">Listen to each clothes word, then drag it to (or tap) its matching vowel sound.</p>' +
        '<div class="sw-demo">' +
          SOUNDS.map(function (s) { return '<span class="sw-chip">/' + escapeHtml(s.ipa) + "/ " + escapeHtml(s.example) + "</span>"; }).join("") +
        "</div>" +
        '<button type="button" class="sw-btn" id="startBtn">Start</button>' +
      "</section>";
    document.getElementById("startBtn").onclick = function () { startGame(); };
  }

  function renderPlay() {
    var activeWord = activeWordObj();
    var words = activeWord ? [activeWord] : [];

    app.innerHTML = "" +
      '<header class="sw-topbar">' +
        '<a class="sw-back" href="../" aria-label="Back">←</a>' +
        '<div class="sw-heading"><span class="sw-eyebrow">Starter · Unit 9B</span><span class="sw-title">Sound Wheel</span></div>' +
        '<div class="sw-score" id="score">' + correct + " / " + WORDS.length + "</div>" +
      "</header>" +
      '<div class="sw-progress"><div class="sw-progress-fill" id="swFill" style="width:' + prevPct + '%"></div></div>' +
      '<p class="sw-instruction">Listen to the vowel sound, then drag the word or tap a sound tab (1–5).</p>' +
      '<section class="sw-stage" aria-label="Sound selection wheel">' +
        '<div class="sw-wheel" id="wheel">' +
          SOUNDS.map(function (s, i) {
            return '<button type="button" class="sw-tab t' + i + '" data-sound="' + s.id + '" aria-label="' + (i + 1) + ". Sound /" + escapeHtml(s.ipa) + "/ as in " + escapeHtml(s.example) + '">' +
              '<span class="sw-tab-key">' + (i + 1) + "</span>" +
              '<span class="ipa">/' + escapeHtml(s.ipa) + "/</span>" +
              '<span class="example">' + escapeHtml(s.example) + "</span>" +
              '<span class="mini">' + escapeHtml(s.hint) + "</span>" +
            "</button>";
          }).join("") +
          '<div class="sw-center" id="center" aria-label="Word to sort">' +
            '<span class="sw-center-label">Word ' + Math.min(idx + 1, WORDS.length) + " of " + WORDS.length + "</span>" +
            words.map(function (w) {
              return '<div class="sw-word" draggable="true" tabindex="0" data-word="' + escapeHtml(w.id) + '" role="button" aria-label="Drag ' + escapeHtml(w.word) + '">' + escapeHtml(w.word) + "</div>";
            }).join("") +
            '<button type="button" class="sw-listen-btn" id="swListenBtn" aria-label="Listen to word (L)" title="Listen (L)">🔊 Listen</button>' +
          "</div>" +
        "</div>" +
      "</section>" +
      '<div class="sw-help">Tip: Click/tap any sound tab or drag the word card onto a sound. Press L to hear the word.</div>' +
      '<p class="sw-feedback" id="feedback" aria-live="polite"></p>';

    var listenBtn = document.getElementById("swListenBtn");
    if (listenBtn) listenBtn.onclick = playCurrentWord;

    document.querySelectorAll(".sw-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var cur = activeWordObj();
        if (!cur) return;
        var wordEl = document.querySelector('.sw-word[data-word="' + cur.id + '"]');
        checkWord(cur.id, tab.dataset.sound, wordEl);
      });
      tab.addEventListener("dragover", function (e) {
        e.preventDefault();
        tab.classList.add("drag-over");
      });
      tab.addEventListener("dragleave", function () { tab.classList.remove("drag-over"); });
      tab.addEventListener("drop", function (e) {
        e.preventDefault();
        tab.classList.remove("drag-over");
        var id = e.dataTransfer.getData("text/plain") || (activeWordObj() && activeWordObj().id);
        var el = document.querySelector('.sw-word[data-word="' + id + '"]');
        checkWord(id, tab.dataset.sound, el);
      });
    });

    document.querySelectorAll(".sw-word").forEach(function (wordEl) {
      wordEl.addEventListener("dragstart", function (e) {
        draggedId = wordEl.dataset.word;
        wordEl.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", draggedId);
      });
      wordEl.addEventListener("dragend", function () { wordEl.classList.remove("dragging"); draggedId = null; });
      wordEl.addEventListener("click", function () {
        if (!moved) playCurrentWord();
      });
      bindPointerDrag(wordEl);
    });

    var newPct = Math.round((correct / WORDS.length) * 100);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var f = document.getElementById("swFill");
        if (f) f.style.width = newPct + "%";
      });
    });
    prevPct = newPct;
  }

  function bindPointerDrag(el) {
    el.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      if (solved[el.dataset.word]) return;
      pointerId = e.pointerId;
      startPoint = { x: e.clientX, y: e.clientY };
      moved = false;
      try { el.setPointerCapture(pointerId); } catch (_) {}
    });
    el.addEventListener("pointermove", function (e) {
      if (pointerId !== e.pointerId || !startPoint || solved[el.dataset.word]) return;
      var dx = e.clientX - startPoint.x;
      var dy = e.clientY - startPoint.y;
      if (!moved && Math.hypot(dx, dy) < 8) return;
      moved = true;
      if (!pointerGhost) {
        pointerGhost = el.cloneNode(true);
        pointerGhost.className = "sw-word dragging";
        pointerGhost.style.position = "fixed";
        pointerGhost.style.zIndex = "99999";
        pointerGhost.style.pointerEvents = "none";
        pointerGhost.style.margin = "0";
        document.body.appendChild(pointerGhost);
      }
      pointerGhost.style.left = (e.clientX - pointerGhost.offsetWidth / 2) + "px";
      pointerGhost.style.top = (e.clientY - pointerGhost.offsetHeight / 2) + "px";
      el.classList.add("dragging");
      highlightTabAt(e.clientX, e.clientY);
    });
    el.addEventListener("pointerup", function (e) {
      if (pointerId !== e.pointerId) return;
      if (moved) {
        var tab = tabAt(e.clientX, e.clientY);
        if (tab) checkWord(el.dataset.word, tab.dataset.sound, el);
        clearTabHighlights();
      } else {
        playCurrentWord();
      }
      cleanupPointerDrag(el);
    });
    el.addEventListener("pointercancel", function () { cleanupPointerDrag(el); });
  }

  function tabAt(x, y) {
    var el = document.elementFromPoint(x, y);
    return el ? el.closest(".sw-tab") : null;
  }
  function highlightTabAt(x, y) {
    var tab = tabAt(x, y);
    clearTabHighlights();
    if (tab) tab.classList.add("drag-over");
  }
  function clearTabHighlights() {
    document.querySelectorAll(".sw-tab.drag-over").forEach(function (x) { x.classList.remove("drag-over"); });
  }
  function cleanupPointerDrag(el) {
    el.classList.remove("dragging");
    if (pointerGhost && pointerGhost.parentNode) pointerGhost.parentNode.removeChild(pointerGhost);
    pointerGhost = null;
    pointerId = null;
    startPoint = null;
    moved = false;
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play") return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key.toLowerCase() === "l" || e.key === " ") {
      e.preventDefault();
      playCurrentWord();
      return;
    }
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= SOUNDS.length) {
      e.preventDefault();
      var cur = activeWordObj();
      var s = SOUNDS[n - 1];
      if (cur && s) {
        var wordEl = document.querySelector('.sw-word[data-word="' + cur.id + '"]');
        checkWord(cur.id, s.id, wordEl);
      }
    }
  });

  function render() {
    if (phase === "start") renderStart();
    else renderPlay();
  }

  render();
})();

/* Look & Complete – Teen2Teen 2 · Unit 2
 * Look at the numbered backyard scene and type the missing -ing verb.
 * Item 1 is pre-filled as the worked example. */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u2-look-and-complete";
  var TITLE = "Look & Complete";
  var IMG_URL = "https://cdn.imgurl.ir/uploads/n96582_.jpeg";

  var ITEMS = [
    {
      id: 1,
      before: "Sally is",
      after: "on the phone.",
      display: "talking",
      example: true
    },
    {
      id: 2,
      before: "Two children are",
      after: "with their cat.",
      display: "playing",
      accepted: ["playing"],
      hint: "Look at #2 — starts with \"p\" (base verb: play).",
      wrongTip: "Use the -ing verb for having fun with a pet."
    },
    {
      id: 3,
      before: "Timmy is",
      after: "his dad.",
      display: "helping",
      accepted: ["helping"],
      hint: "Look at #3 — starts with \"h\" (base verb: help).",
      wrongTip: "Timmy is using the hose to wash the car with Dad — what verb + -ing?"
    },
    {
      id: 4,
      before: "Danny is",
      after: "to music.",
      display: "listening",
      accepted: ["listening"],
      hint: "Look at #4 — starts with \"l\" (base verb: listen).",
      wrongTip: "Check the spelling of listen + -ing."
    },
    {
      id: 5,
      before: "Mom is",
      after: "a sandwich.",
      display: "eating",
      accepted: ["eating", "having"],
      hint: "Look at #5 — starts with \"e\" (base verb: eat).",
      wrongTip: "Use the -ing verb for food (eat + -ing)."
    },
    {
      id: 6,
      before: "Grandpa is",
      after: "a newspaper.",
      display: "reading",
      accepted: ["reading"],
      hint: "Look at #6 — starts with \"r\" (base verb: read).",
      wrongTip: "Use the -ing verb for a newspaper (read + -ing)."
    }
  ];

  var ORDER = [2, 3, 4, 5, 6];
  var TOTAL = ORDER.length;
  var app = document.getElementById("game-app");
  if (!app) return;

  var K = window.UAKit;
  var solved = {};
  var activeId = ORDER[0];
  var mistakes = 0;
  var locked = false;
  var zoomOpen = false;
  var feedback = { text: "Look at the picture and type the missing -ing verb.", kind: "" };

  function sfx(name) { if (K) K.sfx(name); }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalize(val) {
    return String(val || "")
      .replace(/[.?!,]+$/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function getItem(id) {
    for (var i = 0; i < ITEMS.length; i++) {
      if (ITEMS[i].id === id) return ITEMS[i];
    }
    return null;
  }

  function nextUnsolved(fromId) {
    var start = ORDER.indexOf(fromId);
    for (var i = 1; i <= TOTAL; i++) {
      var cand = ORDER[(start + i) % TOTAL];
      if (!solved[cand]) return cand;
    }
    return null;
  }

  function starsFromMistakes() {
    if (mistakes <= 1) return 3;
    if (mistakes <= 3) return 2;
    return 1;
  }

  function renderGame(shouldFocus) {
    var count = Object.keys(solved).length;
    var pct = (count / TOTAL) * 100;
    var active = activeId ? getItem(activeId) : null;

    var rowsHTML = ITEMS.map(function (item) {
      var isEx = !!item.example;
      var isDone = !!solved[item.id];
      var isActive = !isDone && !isEx && item.id === activeId;
      var cls = "lac-row" +
        (isEx ? " is-example" : "") +
        (isDone ? " is-done" : "") +
        (isActive ? " is-active" : "");
      var blankText = isEx || isDone ? escapeHTML(item.display) : "________";
      var tagText = isEx ? "ex" : (isDone ? "✓" : "");

      return (
        '<button type="button" class="' + cls + '" data-id="' + item.id + '"' +
          (isEx || isDone ? " disabled" : "") + ">" +
          '<span class="lac-num">' + item.id + "</span>" +
          '<span class="lac-sentence">' +
            escapeHTML(item.before) + " " +
            '<span class="lac-blank">' + blankText + "</span> " +
            escapeHTML(item.after) +
          "</span>" +
          (tagText ? '<span class="lac-tag">' + tagText + "</span>" : "") +
        "</button>"
      );
    }).join("");

    app.innerHTML =
      '<div class="lac-head">' +
        K.topbar({ title: TITLE, count: count + " / " + TOTAL, pct: pct }) +
      "</div>" +
      '<div class="lac-screen">' +
        '<section class="ua-card lac-pic-card" aria-label="Picture scene">' +
          '<div class="lac-pic-stage" id="lac-stage" title="Tap to zoom">' +
            '<img src="' + IMG_URL + '" alt="Numbered backyard picture showing Sally on the phone (1), two children with a cat (2), Timmy helping his dad wash the car (3), Danny listening to music (4), Mom eating a sandwich (5), and Grandpa reading a newspaper (6).">' +
            '<button type="button" class="lac-zoom-btn" id="lac-zoom" aria-label="Zoom picture">🔍 Zoom</button>' +
          "</div>" +
          '<div class="lac-pic-caption">' +
            "<span>Find numbers 1–6 in the picture</span>" +
            "<span>Tap image to zoom</span>" +
          "</div>" +
        "</section>" +
        '<section class="ua-card lac-work-card" aria-label="Complete the sentences">' +
          '<div class="lac-work-head">' +
            '<h2 class="lac-work-title">Complete each sentence</h2>' +
            '<span class="lac-misses" id="lac-misses">' + mistakes + (mistakes === 1 ? " miss" : " misses") + "</span>" +
          "</div>" +
          '<div class="lac-list" id="lac-list">' + rowsHTML + "</div>" +
          '<div class="lac-dock">' +
            '<div class="lac-prompt">' +
              (active
                ? '<span class="lac-badge">#' + active.id + "</span><span>Write the missing <strong>-ing</strong> verb</span>"
                : '<span class="lac-badge">Done!</span><span>All sentences complete</span>') +
            "</div>" +
            '<form class="lac-form" id="lac-form" autocomplete="off">' +
              '<input type="text" class="lac-input" id="lac-input"' +
                ' autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"' +
                ' placeholder="Type the -ing verb..."' +
                ' aria-label="Missing verb for sentence ' + (active ? active.id : "") + '"' +
                (active ? "" : " disabled") + ">" +
              '<button type="button" class="lac-hint-btn" id="lac-hint"' + (active ? "" : " disabled") + ">Hint</button>" +
              '<button type="submit" class="lac-check-btn" id="lac-check"' + (active ? "" : " disabled") + ">Check</button>" +
            "</form>" +
            '<p class="lac-fb' + (feedback.kind ? " " + feedback.kind : "") + '" id="lac-fb">' +
              escapeHTML(feedback.text) +
            "</p>" +
          "</div>" +
        "</section>" +
      "</div>" +
      '<div class="lac-modal" id="lac-modal"' + (zoomOpen ? "" : " hidden") + ' role="dialog" aria-modal="true" aria-label="Zoomed picture">' +
        '<div class="lac-modal-inner">' +
          '<button type="button" class="lac-modal-close" id="lac-modal-close" aria-label="Close zoom">×</button>' +
          '<img src="' + IMG_URL + '" alt="Zoomed backyard picture scene">' +
        "</div>" +
      "</div>";

    K.afterRender(app, "lac");

    var stage = document.getElementById("lac-stage");
    var zoomBtn = document.getElementById("lac-zoom");
    var modal = document.getElementById("lac-modal");
    var closeBtn = document.getElementById("lac-modal-close");
    var form = document.getElementById("lac-form");
    var hintBtn = document.getElementById("lac-hint");
    var input = document.getElementById("lac-input");

    if (stage) stage.addEventListener("click", openZoom);
    if (zoomBtn) zoomBtn.addEventListener("click", function (e) { e.stopPropagation(); openZoom(); });
    if (closeBtn) closeBtn.addEventListener("click", closeZoom);
    if (modal) modal.addEventListener("click", function (e) { if (e.target === modal) closeZoom(); });

    app.querySelectorAll(".lac-row:not(:disabled)").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (locked) return;
        if (K) K.unlock();
        activeId = +btn.getAttribute("data-id");
        sfx("select");
        feedback = { text: "Look at #" + activeId + " in the picture and type the -ing verb.", kind: "" };
        renderGame(true);
      });
    });

    if (form) form.addEventListener("submit", onSubmit);
    if (hintBtn) hintBtn.addEventListener("click", onHint);

    var activeRow = app.querySelector(".lac-row.is-active");
    if (activeRow) activeRow.scrollIntoView({ block: "nearest", behavior: "auto" });

    if (shouldFocus && input && !input.disabled && !zoomOpen) {
      input.focus({ preventScroll: true });
    }
  }

  function openZoom() {
    zoomOpen = true;
    var modal = document.getElementById("lac-modal");
    if (modal) modal.hidden = false;
  }

  function closeZoom() {
    zoomOpen = false;
    var modal = document.getElementById("lac-modal");
    if (modal) modal.hidden = true;
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && zoomOpen) closeZoom();
  });

  function setFeedback(text, kind) {
    feedback = { text: text, kind: kind || "" };
    var el = document.getElementById("lac-fb");
    if (!el) return;
    el.textContent = text;
    el.className = "lac-fb" + (kind ? " " + kind : "");
  }

  function onHint() {
    if (locked || !activeId) return;
    if (K) K.unlock();
    var item = getItem(activeId);
    sfx("tap");
    setFeedback("Hint: " + item.hint, "hint");
    var input = document.getElementById("lac-input");
    if (input) input.focus({ preventScroll: true });
  }

  function onSubmit(e) {
    e.preventDefault();
    if (locked || !activeId) return;
    if (K) K.unlock();
    var item = getItem(activeId);
    var input = document.getElementById("lac-input");
    var guess = normalize(input ? input.value : "");

    if (!guess) {
      setFeedback("Type an -ing verb first, or tap Hint.", "hint");
      if (input) input.focus({ preventScroll: true });
      return;
    }

    if (item.accepted.indexOf(guess) !== -1) {
      solved[item.id] = true;
      locked = true;
      sfx("correct");
      if (input) {
        input.classList.remove("is-wrong");
        input.classList.add("is-ok");
      }
      setFeedback("✓ Great! " + item.before + " " + item.display + " " + item.after, "ok");

      setTimeout(function () {
        var next = nextUnsolved(item.id);
        locked = false;
        if (!next) {
          activeId = null;
          feedback = { text: "✓ All 5 verbs completed!", kind: "ok" };
          renderGame(false);
          locked = true;
          setTimeout(finishGame, 650);
          return;
        }
        activeId = next;
        feedback = { text: "Now look at #" + activeId + " in the picture.", kind: "" };
        renderGame(true);
      }, 380);
      return;
    }

    mistakes += 1;
    var missEl = document.getElementById("lac-misses");
    if (missEl) missEl.textContent = mistakes + (mistakes === 1 ? " miss" : " misses");
    sfx("wrong");
    if (K && K.recordMistake) {
      K.recordMistake({
        gameId: GAME_ID,
        gameTitle: TITLE,
        unit: "Teen2Teen 2 · Unit 2",
        prompt: item.before + " ___ " + item.after,
        answer: item.display,
        accepted: item.accepted,
        hint: item.hint
      });
    }
    setFeedback(item.wrongTip, "bad");
    if (input) {
      input.classList.remove("is-wrong");
      void input.offsetWidth;
      input.classList.add("is-wrong");
      input.focus({ preventScroll: true });
      input.select();
    }
  }

  function finishGame() {
    var stars = starsFromMistakes();
    try {
      if (window.LAStars) {
        LAStars.recordPlay(GAME_ID);
        if (stars > 0) LAStars.save(GAME_ID, stars);
      }
    } catch (e) {}
    sfx("win");
    app.innerHTML =
      '<div class="lac-head">' +
        K.topbar({ title: TITLE, count: TOTAL + " / " + TOTAL, pct: 100 }) +
      "</div>" +
      '<div class="lac-done-wrap">' +
        K.done({
          gameId: GAME_ID,
          score: TOTAL,
          total: TOTAL,
          stars: stars,
          scoreText: TOTAL + " / " + TOTAL + " completed · " + mistakes + (mistakes === 1 ? " miss" : " misses"),
          againId: "lac-again"
        }) +
      "</div>";
    K.afterRender(app, "lac");
    document.getElementById("lac-again").onclick = function () {
      sfx("tap");
      resetGame();
    };
    K.celebrate(app.querySelector(".ua-done"));
  }

  function resetGame() {
    solved = {};
    activeId = ORDER[0];
    mistakes = 0;
    locked = false;
    zoomOpen = false;
    feedback = { text: "Look at the picture and type the missing -ing verb.", kind: "" };
    renderGame(true);
  }

  resetGame();
})();

/* Complete the Conversation – Teen2Teen 2 · Unit 2
 * Read Dad and Mark's conversation and complete blanks (2)–(11)
 * with the present continuous. Blank (1) is the worked example. */
(function () {
  "use strict";

  var GAME_ID = "t2t2-u2-complete-conversation";
  var TITLE = "Complete the Conversation";

  var BLANKS = {
    2: {
      num: 2,
      cue: "short answer",
      display: "are",
      accepted: ["are"],
      placeholder: "e.g. are",
      hint: "Positive short answer with \"we\" (1 word).",
      wrongTip: "Look at \"Yes, we ___\" — use the short form of be."
    },
    3: {
      num: 3,
      cue: "(go)",
      display: "are going",
      accepted: ["are going", "'re going"],
      placeholder: "e.g. are going",
      hint: "Present continuous with \"we\" + go (are / 're + -ing).",
      wrongTip: "Use be (are / 're) + going."
    },
    4: {
      num: 4,
      cue: "(Maria / go)",
      display: "Is Maria going",
      accepted: ["is maria going"],
      placeholder: "e.g. Is Maria going",
      hint: "Question: Is + Maria + go-ing.",
      wrongTip: "Start with Is, then Maria, then going."
    },
    5: {
      num: 5,
      cue: "short answer",
      display: "isn’t",
      accepted: ["isn't", "is not"],
      placeholder: "e.g. isn't",
      hint: "Negative short answer with \"she\" (isn't / is not).",
      wrongTip: "Look at \"No, she ___\" — use the negative form of is."
    },
    6: {
      num: 6,
      cue: "(stay)",
      display: "is staying",
      accepted: ["is staying", "'s staying"],
      placeholder: "e.g. is staying",
      hint: "Present continuous with \"she\" + stay (is / 's + -ing).",
      wrongTip: "Use be (is / 's) + staying."
    },
    7: {
      num: 7,
      cue: "(they / cook)",
      display: "Are they cooking",
      accepted: ["are they cooking"],
      placeholder: "e.g. Are they cooking",
      hint: "Question: Are + they + cook-ing.",
      wrongTip: "Start with Are, then they, then cooking."
    },
    8: {
      num: 8,
      cue: "short answer",
      display: "are",
      accepted: ["are"],
      placeholder: "e.g. are",
      hint: "Positive short answer with \"they\" (1 word).",
      wrongTip: "Look at \"Yes, they ___\" — use the short form of be."
    },
    9: {
      num: 9,
      cue: "(you / take)",
      display: "are you taking",
      accepted: ["are you taking"],
      placeholder: "e.g. are you taking",
      hint: "Question: are + you + taking (drop the final e from take).",
      wrongTip: "Check the word order and spelling: are + you + taking."
    },
    10: {
      num: 10,
      cue: "short answer",
      display: "’m not",
      accepted: ["'m not", "am not"],
      placeholder: "e.g. 'm not",
      hint: "Negative short answer with \"I\" ('m not / am not).",
      wrongTip: "Look at \"No, I ___\" — use 'm not or am not."
    },
    11: {
      num: 11,
      cue: "(sleep)",
      display: "is sleeping",
      accepted: ["is sleeping", "'s sleeping"],
      placeholder: "e.g. is sleeping",
      hint: "Present continuous with \"he\" + sleep (is / 's + -ing).",
      wrongTip: "Use be (is / 's) + sleeping."
    }
  };

  var ORDER = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  var TOTAL = ORDER.length;

  var LINES = [
    {
      speaker: "Dad",
      parts: [
        { example: 1, text: "Are you going" },
        { cue: "(you / go)" },
        " out?"
      ]
    },
    {
      speaker: "Mark",
      parts: [
        "Yes, we ",
        { blank: 2 },
        ". We ",
        { blank: 3 },
        " ",
        { cue: "(go)" },
        " to the park."
      ]
    },
    {
      speaker: "Dad",
      parts: [
        { blank: 4 },
        " ",
        { cue: "(Maria / go)" },
        " with you?"
      ]
    },
    {
      speaker: "Mark",
      parts: [
        "No, she ",
        { blank: 5 },
        ". She ",
        { blank: 6 },
        " ",
        { cue: "(stay)" },
        " home with Mom."
      ]
    },
    {
      speaker: "Dad",
      parts: [
        { blank: 7 },
        " ",
        { cue: "(they / cook)" },
        " dinner?"
      ]
    },
    {
      speaker: "Mark",
      parts: [
        "Yes, they ",
        { blank: 8 },
        "."
      ]
    },
    {
      speaker: "Dad",
      parts: [
        "Good. Oh, ",
        { blank: 9 },
        " ",
        { cue: "(you / take)" },
        " the dog with you?"
      ]
    },
    {
      speaker: "Mark",
      parts: [
        "No, I ",
        { blank: 10 },
        ". He ",
        { blank: 11 },
        " ",
        { cue: "(sleep)" },
        "."
      ]
    },
    {
      speaker: "Dad",
      parts: ["OK, never mind. Bye!"]
    },
    {
      speaker: "Mark",
      parts: ["Bye."]
    }
  ];

  var app = document.getElementById("game-app");
  if (!app) return;

  var K = window.UAKit;
  var stepIdx = 0;
  var solved = {};
  var mistakes = 0;
  var locked = false;
  var feedback = { text: "Type the missing present continuous form for the highlighted blank.", kind: "" };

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
      .replace(/[\u2018\u2019\u02BC]/g, "'")
      .replace(/[.?!,]+$/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function starsFromMistakes() {
    if (mistakes <= 1) return 3;
    if (mistakes <= 4) return 2;
    return 1;
  }

  function activeBlankNum() {
    return stepIdx < TOTAL ? ORDER[stepIdx] : null;
  }

  function renderStart() {
    app.innerHTML =
      K.topbar({ title: TITLE, pct: 0 }) +
      '<div class="ua-screen cc-center">' +
        '<section class="ua-card cc-start">' +
          '<div class="cc-hero" aria-hidden="true">💬</div>' +
          "<h1>" + TITLE + "</h1>" +
          '<p class="cc-desc">Read Dad and Mark’s conversation, then type the present continuous forms for blanks 2–11.</p>' +
          '<div class="cc-example" aria-label="Example">' +
            '<strong>Dad:</strong> (1) <strong>Are you going</strong> <span class="cc-ex-cue">(you / go)</span> out?' +
          "</div>" +
          '<p class="cc-meta">' + TOTAL + " blanks · Contractions &amp; full forms accepted</p>" +
          '<button type="button" class="ua-btn" id="cc-start">Start</button>' +
        "</section>" +
      "</div>";
    K.afterRender(app, "cc");
    document.getElementById("cc-start").onclick = function () {
      sfx("tap");
      startGame();
    };
  }

  function renderLine(line, currentNum) {
    var hasActive = false;
    var partsHTML = line.parts.map(function (part) {
      if (typeof part === "string") return escapeHTML(part);
      if (part.example) {
        return (
          '<span class="cc-blank is-example" title="Example">' +
            '<span class="cc-blank-num">' + part.example + "</span>" +
            "<span>" + escapeHTML(part.text) + "</span>" +
          "</span>"
        );
      }
      if (part.cue) {
        return '<span class="cc-cue">' + escapeHTML(part.cue) + "</span>";
      }
      var num = part.blank;
      if (solved[num]) {
        return (
          '<span class="cc-blank is-done" data-blank="' + num + '">' +
            '<span class="cc-blank-num">' + num + "</span>" +
            "<span>" + escapeHTML(BLANKS[num].display) + "</span>" +
          "</span>"
        );
      }
      if (num === currentNum) {
        hasActive = true;
        return (
          '<span class="cc-blank is-active" id="cc-active-blank" data-blank="' + num + '">' +
            '<span class="cc-blank-num">' + num + "</span>" +
            "<span>_______</span>" +
          "</span>"
        );
      }
      return (
        '<span class="cc-blank" data-blank="' + num + '">' +
          '<span class="cc-blank-num">' + num + "</span>" +
          "<span>_______</span>" +
        "</span>"
      );
    }).join("");

    var sideCls = line.speaker === "Dad" ? "is-dad" : "is-mark";
    return (
      '<div class="cc-line ' + sideCls + (hasActive ? " has-active" : "") + '">' +
        '<span class="cc-speaker">' + escapeHTML(line.speaker) + "</span>" +
        '<div class="cc-bubble">' + partsHTML + "</div>" +
      "</div>"
    );
  }

  function renderGame(shouldFocus) {
    var count = Object.keys(solved).length;
    var pct = (count / TOTAL) * 100;
    var currentNum = activeBlankNum();
    var item = currentNum ? BLANKS[currentNum] : null;
    var linesHTML = LINES.map(function (line) {
      return renderLine(line, currentNum);
    }).join("");

    var promptHTML = item
      ? '<span class="cc-prompt-badge">Blank ' + item.num + "</span>" +
        '<span class="cc-prompt-cue">' + escapeHTML(item.cue) + "</span>"
      : '<span class="cc-prompt-badge">Done!</span><span>Conversation complete</span>';

    app.innerHTML =
      K.topbar({ title: TITLE, count: count + " / " + TOTAL, pct: pct }) +
      '<div class="ua-screen">' +
        '<section class="cc-board" aria-label="Conversation">' +
          '<div class="cc-chat" id="cc-chat">' + linesHTML + "</div>" +
          '<div class="cc-dock">' +
            '<div class="cc-dock-head">' +
              '<div class="cc-prompt">' + promptHTML + "</div>" +
              '<span class="cc-misses" id="cc-misses">' + mistakes + (mistakes === 1 ? " miss" : " misses") + "</span>" +
            "</div>" +
            '<form class="cc-form" id="cc-form" autocomplete="off">' +
              '<input type="text" class="cc-input" id="cc-input"' +
                ' autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"' +
                ' placeholder="' + escapeHTML(item ? item.placeholder : "All done!") + '"' +
                ' aria-label="Type your answer for blank ' + (item ? item.num : "") + '"' +
                (item ? "" : " disabled") + ">" +
              '<button type="button" class="cc-hint-btn" id="cc-hint"' + (item ? "" : " disabled") + ">Hint</button>" +
              '<button type="submit" class="cc-check-btn" id="cc-check"' + (item ? "" : " disabled") + ">Check</button>" +
            "</form>" +
            '<p class="cc-feedback' + (feedback.kind ? " " + feedback.kind : "") + '" id="cc-feedback">' +
              escapeHTML(feedback.text) +
            "</p>" +
          "</div>" +
        "</section>" +
      "</div>";

    K.afterRender(app, "cc");

    var form = document.getElementById("cc-form");
    var input = document.getElementById("cc-input");
    var hintBtn = document.getElementById("cc-hint");
    var activeBlank = document.getElementById("cc-active-blank");
    var chat = document.getElementById("cc-chat");

    if (form) form.addEventListener("submit", onSubmit);
    if (hintBtn) hintBtn.addEventListener("click", onHint);
    if (activeBlank && input) {
      activeBlank.addEventListener("click", function () { input.focus(); });
    }

    if (chat && activeBlank) {
      var lineEl = activeBlank.closest(".cc-line");
      if (lineEl) {
        lineEl.scrollIntoView({ block: "center", behavior: "auto" });
      }
    } else if (chat && !item) {
      chat.scrollTop = chat.scrollHeight;
    }

    if (shouldFocus && input && !input.disabled) {
      input.focus({ preventScroll: true });
    }
  }

  function setFeedback(text, kind) {
    feedback = { text: text, kind: kind || "" };
    var el = document.getElementById("cc-feedback");
    if (!el) return;
    el.textContent = text;
    el.className = "cc-feedback" + (kind ? " " + kind : "");
  }

  function onHint() {
    if (locked) return;
    var num = activeBlankNum();
    if (!num) return;
    sfx("tap");
    setFeedback("Hint: " + BLANKS[num].hint, "hint");
    var input = document.getElementById("cc-input");
    if (input) input.focus({ preventScroll: true });
  }

  function onSubmit(e) {
    e.preventDefault();
    if (locked) return;
    var num = activeBlankNum();
    if (!num) return;
    var item = BLANKS[num];
    var input = document.getElementById("cc-input");
    var raw = input ? input.value : "";
    var guess = normalize(raw);

    if (!guess) {
      setFeedback("Type an answer first, or tap Hint.", "hint");
      if (input) input.focus({ preventScroll: true });
      return;
    }

    if (item.accepted.indexOf(guess) !== -1) {
      solved[num] = true;
      locked = true;
      sfx("correct");
      if (input) {
        input.classList.remove("is-wrong");
        input.classList.add("is-ok");
      }
      setFeedback("✓ Great! Blank " + num + ": " + item.display, "ok");

      setTimeout(function () {
        stepIdx += 1;
        locked = false;
        if (stepIdx >= TOTAL) {
          feedback = { text: "✓ All 10 blanks complete!", kind: "ok" };
          renderGame(false);
          locked = true;
          setTimeout(finishGame, 650);
          return;
        }
        feedback = { text: "Now complete blank " + ORDER[stepIdx] + ".", kind: "" };
        renderGame(true);
      }, 360);
      return;
    }

    mistakes += 1;
    var missEl = document.getElementById("cc-misses");
    if (missEl) missEl.textContent = mistakes + (mistakes === 1 ? " miss" : " misses");
    sfx("wrong");
    if (K && K.recordMistake) {
      K.recordMistake({
        gameId: GAME_ID,
        gameTitle: TITLE,
        unit: "Teen2Teen 2 · Unit 2",
        prompt: "Blank " + num + " — " + item.cue,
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
      K.topbar({ title: TITLE, count: TOTAL + " / " + TOTAL, pct: 100 }) +
      '<div class="ua-screen cc-center">' +
        K.done({
          gameId: GAME_ID,
          score: TOTAL,
          total: TOTAL,
          stars: stars,
          scoreText: TOTAL + " / " + TOTAL + " completed · " + mistakes + (mistakes === 1 ? " miss" : " misses"),
          againId: "cc-again"
        }) +
      "</div>";
    K.afterRender(app, "cc");
    document.getElementById("cc-again").onclick = function () {
      sfx("tap");
      startGame();
    };
    K.celebrate(app.querySelector(".ua-done"));
  }

  function startGame() {
    if (K) K.unlock();
    stepIdx = 0;
    solved = {};
    mistakes = 0;
    locked = false;
    feedback = { text: "Type the missing present continuous form for blank 2.", kind: "" };
    renderGame(true);
  }

  renderStart();
})();

/* Smart Mistake Review — Mr. Sheyhaki
 * Practices real missed items stored by MSMistakes with natural Gemini TTS. */
(function () {
  "use strict";

  var app = document.getElementById("rvApp");
  if (!app) return;

  var params = new URLSearchParams(window.location.search || "");
  var filterGame = params.get("game") || "";
  var curIdx = 0;
  var revealed = false;

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function norm(s) {
    return String(s || "")
      .replace(/[\u2018\u2019\u02BC]/g, "'")
      .replace(/[.?!,]+$/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function getItems() {
    if (!window.MSMistakes) return [];
    return window.MSMistakes.list(filterGame || undefined);
  }

  function renderEmpty() {
    app.innerHTML =
      '<section class="rv-card">' +
        '<div class="rv-empty-icon" aria-hidden="true">✨</div>' +
        '<h1 class="rv-title">No Mistakes to Review</h1>' +
        '<p class="rv-sub">When you miss a word or sentence in a game, it automatically appears here for a quick 1-minute practice round.</p>' +
        '<div class="rv-actions">' +
          '<a href="/resources/teen-2-teen/2/unit-02/games/" class="rv-btn">Open Unit 2 Games →</a>' +
          '<a href="/level-check/" class="rv-btn-ghost">2-Minute Level Check</a>' +
        "</div>" +
      "</section>";
  }

  function render() {
    var items = getItems();
    if (!items.length) {
      renderEmpty();
      return;
    }
    if (curIdx >= items.length) curIdx = 0;
    var item = items[curIdx];
    var accepted = [item.answer].concat(item.accepted || []).map(norm);

    app.innerHTML =
      '<section class="rv-card">' +
        '<div class="rv-head">' +
          '<div>' +
            '<p class="rv-kicker">Smart Mistake Review</p>' +
            '<h1 class="rv-title">' + items.length + " " + (items.length === 1 ? "item" : "items") + " to practice</h1>" +
          "</div>" +
          '<div class="rv-toolbar" id="rvTools">' +
            (filterGame ? '<a href="/review/" class="rv-btn-ghost">Show all</a>' : "") +
            '<button type="button" class="rv-btn-ghost" id="rvClear">Clear all</button>' +
          "</div>" +
        "</div>" +
        '<div class="rv-prompt-box">' +
          '<span class="rv-source">' + esc(item.gameTitle || item.unit || "Practice") + " · Item " + (curIdx + 1) + " of " + items.length + "</span>" +
          '<p class="rv-prompt">' + esc(item.prompt) + "</p>" +
          (item.hint ? '<p class="rv-hint">Hint: ' + esc(item.hint) + "</p>" : "") +
          '<div class="rv-actions" style="margin-top:4px">' +
            '<button type="button" class="rv-btn-ghost" id="rvHear">🔊 Hear answer</button>' +
            '<button type="button" class="rv-btn-ghost" id="rvReveal">' + (revealed ? esc(item.answer) : "Show answer") + "</button>" +
          "</div>" +
        "</div>" +
        '<form class="rv-form" id="rvForm" autocomplete="off">' +
          '<input type="text" class="rv-input" id="rvInput" placeholder="Type the correct answer…" autocomplete="off" spellcheck="false" />' +
          '<button type="submit" class="rv-btn">Check</button>' +
        "</form>" +
        '<p class="rv-fb" id="rvFb">Type the answer to mark this item mastered.</p>' +
        '<div class="rv-actions">' +
          '<button type="button" class="rv-btn-ghost" id="rvSkip">Next item →</button>' +
          '<button type="button" class="rv-btn-ghost" id="rvMaster">Mark mastered ✓</button>' +
        "</div>" +
      "</section>";

    var tools = document.getElementById("rvTools");
    if (tools && window.MSVoice && window.MSVoice.createSpeedToggle) {
      tools.insertBefore(window.MSVoice.createSpeedToggle(), tools.firstChild);
    }

    var fb = document.getElementById("rvFb");
    var hearBtn = document.getElementById("rvHear");
    if (hearBtn) {
      hearBtn.addEventListener("click", function () {
        if (!window.MSVoice) return;
        window.MSVoice.speak(item.answer, {
          button: hearBtn,
          onError: function (msg) {
            if (fb) { fb.textContent = msg; fb.className = "rv-fb bad"; }
          }
        });
      });
    }

    document.getElementById("rvReveal").addEventListener("click", function () {
      revealed = true;
      this.textContent = item.answer;
    });

    document.getElementById("rvClear").addEventListener("click", function () {
      window.MSMistakes.clear(filterGame || undefined);
      render();
    });

    document.getElementById("rvSkip").addEventListener("click", function () {
      if (window.MSVoice) window.MSVoice.stop();
      revealed = false;
      curIdx = (curIdx + 1) % items.length;
      render();
    });

    document.getElementById("rvMaster").addEventListener("click", function () {
      if (window.MSVoice) window.MSVoice.stop();
      window.MSMistakes.resolve(item.id);
      revealed = false;
      render();
    });

    document.getElementById("rvForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var val = norm(document.getElementById("rvInput").value);
      if (!val) return;
      if (accepted.indexOf(val) !== -1) {
        if (window.MSVoice) window.MSVoice.stop();
        fb.textContent = "✓ Mastered! Removing from your review list.";
        fb.className = "rv-fb ok";
        window.MSMistakes.resolve(item.id);
        revealed = false;
        setTimeout(render, 500);
      } else {
        fb.textContent = "Not quite — try again or tap Show answer.";
        fb.className = "rv-fb bad";
      }
    });
  }

  render();
})();

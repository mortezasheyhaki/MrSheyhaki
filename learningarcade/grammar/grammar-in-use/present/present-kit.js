/**
 * Grammar in Use · Present (Units 1–9) — Shared Interactive Game Engine
 * Supports: choice, type, order, match, bool (multi-round + full unit star run)
 * Uses LAStars + LAFinish with a single save call (no double-saving).
 */
(function (global) {
  "use strict";

  var audioCtx = null;

  function playBeep(ok) {
    try {
      if (localStorage.getItem("laFinishMuted") === "1") return;
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = ok ? "sine" : "triangle";
      osc.frequency.setValueAtTime(ok ? 587.33 : 240, t);
      if (ok) osc.frequency.exponentialRampToValueAtTime(880, t + 0.11);
      else osc.frequency.exponentialRampToValueAtTime(175, t + 0.14);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.075, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function norm(s) {
    return String(s == null ? "" : s)
      .replace(/[\u2018\u2019\u02BC`]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/[.!?]+$/g, "")
      .trim()
      .toLowerCase();
  }

  function shuffle(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function renderPromptWithBlank(text) {
    var parts = String(text || "").split("___");
    if (parts.length < 2) return esc(text);
    return parts.map(esc).join('<span class="pg-blank">&nbsp;&nbsp;&nbsp;</span>');
  }

  function renderContext(ctx) {
    if (!ctx) return "";
    var html = '<div class="pg-context">';
    if (ctx.label) html += '<span class="pg-context-label">' + esc(ctx.label) + "</span>";
    if (ctx.text) html += "<div>" + esc(ctx.text) + "</div>";
    if (ctx.table) {
      html += '<table class="pg-mini-table"><thead><tr>';
      ctx.table.headers.forEach(function (h) {
        html += "<th>" + esc(h) + "</th>";
      });
      html += "</tr></thead><tbody>";
      ctx.table.rows.forEach(function (row) {
        html += "<tr>";
        row.forEach(function (cell) {
          html += "<td>" + esc(cell) + "</td>";
        });
        html += "</tr>";
      });
      html += "</tbody></table>";
    }
    html += "</div>";
    return html;
  }

  function mount(config) {
    var root = document.getElementById(config.mountId || "pgApp");
    if (!root) return;

    var allRounds = config.rounds || [];
    var activeMode = "all"; // "all" or round index as string
    var queue = [];
    var idx = 0;
    var score = 0;
    var totalUnits = 0;
    var streak = 0;
    var answered = false;
    var mistakes = [];
    var runStarted = false;

    // Build Rule Modal Overlay (never pushes/scrolls the game card)
    var ruleToggle = document.getElementById("pgRuleToggle");
    var rulePanel = document.getElementById("pgRulePanel");
    var ruleBackdrop = null;
    if (Array.isArray(config.rules) && config.rules.length) {
      var rulesHtml =
        '<div class="pg-rule-grid">' +
        config.rules
          .map(function (r) {
            var body = "";
            if (Array.isArray(r.items)) {
              body = "<ul>" + r.items.map(function (it) { return "<li>" + esc(it) + "</li>"; }).join("") + "</ul>";
            } else {
              body = "<p>" + esc(r.text || "") + "</p>";
            }
            return '<div class="pg-rule-card"><h3>' + esc(r.title) + "</h3>" + body + "</div>";
          })
          .join("") +
        "</div>";
      if (rulePanel) rulePanel.hidden = true;
      ruleBackdrop = document.createElement("div");
      ruleBackdrop.className = "pg-rule-backdrop";
      ruleBackdrop.hidden = true;
      ruleBackdrop.setAttribute("role", "dialog");
      ruleBackdrop.setAttribute("aria-modal", "true");
      ruleBackdrop.setAttribute("aria-label", "Grammar rule reference");
      ruleBackdrop.innerHTML =
        '<div class="pg-rule-modal">' +
          '<div class="pg-rule-modal-head">' +
            '<h2>' + esc(config.title || "Grammar Rule") + '</h2>' +
            '<button type="button" class="pg-rule-modal-close" aria-label="Close grammar rule">✕</button>' +
          '</div>' +
          '<div class="pg-rule-modal-body">' + rulesHtml + '</div>' +
        '</div>';
      document.body.appendChild(ruleBackdrop);

      var closeRuleModal = function () {
        if (!ruleBackdrop || ruleBackdrop.hidden) return;
        ruleBackdrop.hidden = true;
        if (ruleToggle) {
          ruleToggle.setAttribute("aria-expanded", "false");
          ruleToggle.focus();
        }
      };

      ruleBackdrop.querySelector(".pg-rule-modal-close").addEventListener("click", closeRuleModal);
      ruleBackdrop.addEventListener("click", function (e) {
        if (e.target === ruleBackdrop) closeRuleModal();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && ruleBackdrop && !ruleBackdrop.hidden) closeRuleModal();
      });

      if (ruleToggle) {
        ruleToggle.textContent = "Rule";
        ruleToggle.setAttribute("aria-label", "Open grammar rule");
        ruleToggle.addEventListener("click", function () {
          var willOpen = ruleBackdrop.hidden;
          ruleBackdrop.hidden = !willOpen;
          ruleToggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
          if (willOpen) ruleBackdrop.querySelector(".pg-rule-modal-close").focus();
        });
      }
    }

    // Mode bar (All Rounds + individual rounds)
    var modeBar = document.getElementById("pgModeBar");
    function formatRoundLabel(title) {
      var raw = String(title || "");
      var m = raw.match(/^Round\s+(\d+)\s*·\s*(.+)$/i);
      if (!m) {
        return '<span class="pg-mode-long">' + esc(raw) + '</span><span class="pg-mode-short">' + esc(raw) + "</span>";
      }
      return (
        '<span class="pg-mode-long">' + esc(raw) + "</span>" +
        '<span class="pg-mode-short">R' + esc(m[1]) + " · " + esc(m[2]) + "</span>"
      );
    }

    function renderModeBar() {
      if (!modeBar || allRounds.length < 2) return;
      var html =
        '<button type="button" class="pg-mode-btn' + (activeMode === "all" ? " is-active" : "") + '" data-mode="all">' +
          '<span class="pg-mode-long">Full Unit (Stars)</span>' +
          '<span class="pg-mode-short">Full Unit</span>' +
        "</button>";
      allRounds.forEach(function (rd, rIdx) {
        html +=
          '<button type="button" class="pg-mode-btn' +
          (activeMode === String(rIdx) ? " is-active" : "") +
          '" data-mode="' + rIdx + '">' +
          formatRoundLabel(rd.title) +
          "</button>";
      });
      modeBar.innerHTML = html;
      modeBar.querySelectorAll(".pg-mode-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeMode = btn.getAttribute("data-mode");
          startRun();
        });
      });
    }

    function buildQueue() {
      var list = [];
      var targetRounds = activeMode === "all" ? allRounds : [allRounds[Number(activeMode)]];
      targetRounds.forEach(function (rd) {
        if (!rd) return;
        (rd.items || []).forEach(function (item) {
          list.push({ roundTitle: rd.title, roundType: rd.type, item: item });
        });
      });
      return list;
    }

    function countScoreTotal(qList) {
      return qList.reduce(function (sum, entry) {
        if (entry.item.type === "match") return sum + entry.item.pairs.length;
        return sum + 1;
      }, 0);
    }

    function startRun() {
      if (global.LAFinish && typeof LAFinish.hide === "function") LAFinish.hide(false);
      queue = buildQueue();
      idx = 0;
      score = 0;
      totalUnits = countScoreTotal(queue);
      streak = 0;
      answered = false;
      mistakes = [];
      runStarted = true;
      renderModeBar();
      if (activeMode === "all" && global.LAFinish && typeof LAFinish.startTimer === "function") {
        LAFinish.startTimer();
      }
      renderCurrent();
    }

    function showFeedback(ok, answerText, noteText, onNext) {
      var fb = root.querySelector("#pgFeedback");
      var nextBtn = root.querySelector("#pgNextBtn");
      if (!fb) return;
      fb.className = "pg-feedback " + (ok ? "is-ok" : "is-bad");
      fb.setAttribute("aria-hidden", "false");
      fb.innerHTML =
        '<div class="pg-fb-head">' + (ok ? "Correct!" : "Not quite") + "</div>" +
        (!ok && answerText ? '<div class="pg-fb-ans">Answer: ' + esc(answerText) + "</div>" : "") +
        (noteText ? '<div class="pg-fb-note">' + esc(noteText) + "</div>" : "");
      if (nextBtn) {
        nextBtn.classList.remove("is-hidden");
        nextBtn.disabled = false;
        nextBtn.setAttribute("aria-hidden", "false");
        nextBtn.textContent = idx + 1 >= queue.length ? (activeMode === "all" ? "Finish & See Stars →" : "See Round Result →") : "Next →";
        nextBtn.onclick = onNext || advance;
        nextBtn.focus({ preventScroll: true });
      }
    }

    function updateHud(doneOffset) {
      var pct = queue.length ? Math.round(((idx + (doneOffset || 0)) / queue.length) * 100) : 0;
      var fill = root.querySelector(".pg-progress-fill");
      var progText = root.querySelector("#pgProgText");
      var scoreText = root.querySelector("#pgScoreText");
      var streakText = root.querySelector("#pgStreakText");
      if (fill) fill.style.width = pct + "%";
      if (progText) progText.textContent = Math.min(idx + 1, queue.length) + " / " + queue.length;
      if (scoreText) scoreText.textContent = score + " / " + totalUnits;
      if (streakText) streakText.textContent = streak > 1 ? "🔥 " + streak + " streak" : "";
    }

    function advance() {
      idx += 1;
      answered = false;
      if (idx >= queue.length) {
        finishRun();
      } else {
        renderCurrent();
      }
    }

    function finishRun() {
      var acc = totalUnits > 0 ? Math.round((score / totalUnits) * 100) : 0;
      if (activeMode === "all" && global.LAFinish && typeof LAFinish.show === "function") {
        var elapsed = typeof LAFinish.stopTimer === "function" ? LAFinish.stopTimer() : 0;
        LAFinish.show({
          gameId: config.gameId,
          gameName: config.title,
          category: "Grammar in Use · Present",
          unit: "Unit " + config.unit,
          score: score,
          total: totalUnits,
          accuracy: acc,
          timeMs: elapsed,
          mistakes: mistakes,
          save: true,
          backHref: config.backHref || "../",
          nextHref: config.nextHref || undefined,
          onAgain: startRun,
          onModes: function () {
            window.location.href = config.backHref || "../";
          }
        });
        return;
      }

      // Single-round practice result (does not overwrite full-unit star record)
      var html =
        '<div class="pg-round-done">' +
          "<h2>" + esc(queue[0] ? queue[0].roundTitle : "Round") + " complete!</h2>" +
          "<p>You scored <strong>" + score + " / " + totalUnits + "</strong> (" + acc + "%). Play Full Unit to earn your 0–3 stars.</p>" +
          (mistakes.length
            ? '<div class="pg-context" style="text-align:left;max-width:560px;margin:0 auto 18px"><span class="pg-context-label">Review (' + mistakes.length + ")</span>" +
              mistakes.map(function (m) {
                return '<div style="margin-top:6px"><strong>' + esc(m.prompt) + "</strong><br>" +
                  (m.yours ? '<span style="color:var(--pg-bad-text);text-decoration:line-through;margin-right:8px">' + esc(m.yours) + "</span>" : "") +
                  '<span style="color:var(--pg-ok-text);font-weight:700">→ ' + esc(m.answer) + "</span></div>";
              }).join("") +
              "</div>"
            : "") +
          '<div class="pg-round-done-actions">' +
            '<button type="button" class="pg-btn pg-btn-primary" id="pgTryFullBtn">Play Full Unit (Earn Stars)</button>' +
            '<button type="button" class="pg-btn pg-btn-secondary" id="pgRetryRoundBtn">Retry Round</button>' +
          "</div>" +
        "</div>";
      root.innerHTML = html;
      var fullBtn = root.querySelector("#pgTryFullBtn");
      var retryBtn = root.querySelector("#pgRetryRoundBtn");
      if (fullBtn) fullBtn.addEventListener("click", function () { activeMode = "all"; startRun(); });
      if (retryBtn) retryBtn.addEventListener("click", startRun);
    }

    function renderCurrent() {
      var entry = queue[idx];
      if (!entry) return;
      var item = entry.item;
      answered = false;

      var shell =
        '<div class="pg-card-top">' +
          '<div class="pg-hud">' +
            '<div class="pg-hud-left">' +
              '<span class="pg-hud-round">' + esc(entry.roundTitle) + "</span>" +
              '<span id="pgProgText">' + (idx + 1) + " / " + queue.length + "</span>" +
            "</div>" +
            '<div class="pg-hud-right">' +
              '<span class="pg-streak" id="pgStreakText">' + (streak > 1 ? "🔥 " + streak + " streak" : "") + "</span>" +
              '<span>Score: <strong id="pgScoreText">' + score + " / " + totalUnits + "</strong></span>" +
            "</div>" +
          "</div>" +
          '<div class="pg-progress-track"><div class="pg-progress-fill" style="width:' + Math.round((idx / queue.length) * 100) + '%"></div></div>' +
        "</div>" +
        '<div class="pg-card-body">' +
          renderContext(item.context) +
          (item.tag ? '<span class="pg-prompt-tag">' + esc(item.tag) + "</span>" : "") +
          '<div class="pg-prompt">' + renderPromptWithBlank(item.prompt) + "</div>" +
          (item.sub ? '<p class="pg-prompt-sub">' + esc(item.sub) + "</p>" : '<div style="height:8px"></div>') +
          '<div id="pgBody"></div>' +
        "</div>" +
        '<div class="pg-feedback is-empty" id="pgFeedback" aria-hidden="true"></div>' +
        '<div class="pg-nav-foot">' +
          '<button type="button" class="pg-btn pg-btn-secondary" id="pgRestartBtn" style="min-height:38px;padding:6px 13px;font-size:0.8rem">Restart</button>' +
          '<button type="button" class="pg-btn pg-btn-primary is-hidden" id="pgNextBtn" disabled aria-hidden="true">Next →</button>' +
        "</div>";

      root.innerHTML = shell;
      var restartBtn = root.querySelector("#pgRestartBtn");
      if (restartBtn) restartBtn.addEventListener("click", startRun);

      var body = root.querySelector("#pgBody");
      if (item.type === "choice" || item.type === "bool") {
        renderChoice(body, item);
      } else if (item.type === "type") {
        renderType(body, item);
      } else if (item.type === "order") {
        renderOrder(body, item);
      } else if (item.type === "match") {
        renderMatch(body, item);
      }
    }

    function renderChoice(body, item) {
      var opts = item.shuffle === false ? item.options.slice() : shuffle(item.options);
      var maxLen = opts.reduce(function (m, o) { return Math.max(m, String(o).length); }, 0);
      var stack = maxLen > 26;
      var cls = "pg-options";
      if (stack) cls += " pg-options--stack";
      else if (opts.length === 3 && maxLen <= 16) cls += " pg-options--3";
      else if (opts.length === 2 && maxLen <= 22) cls += " pg-options--2";
      body.innerHTML =
        '<div class="' + cls + '">' +
        opts
          .map(function (opt, i) {
            return (
              '<button type="button" class="pg-opt" data-val="' + esc(opt) + '">' +
              '<span class="pg-opt-key">' + (i + 1) + "</span>" +
              "<span>" + esc(opt) + "</span>" +
              "</button>"
            );
          })
          .join("") +
        "</div>";

      var btns = Array.prototype.slice.call(body.querySelectorAll(".pg-opt"));
      var correctNorm = norm(item.answer);

      function pick(btn) {
        if (answered) return;
        answered = true;
        var val = btn.getAttribute("data-val");
        var ok = norm(val) === correctNorm;
        btns.forEach(function (b) {
          b.disabled = true;
          var bv = b.getAttribute("data-val");
          if (norm(bv) === correctNorm) b.classList.add("is-correct");
          else if (b === btn && !ok) b.classList.add("is-wrong");
          else b.classList.add("is-dim");
        });
        if (ok) {
          score += 1;
          streak += 1;
        } else {
          streak = 0;
          mistakes.push({ prompt: item.prompt, yours: val, answer: item.answer });
        }
        playBeep(ok);
        updateHud(1);
        showFeedback(ok, item.answer, item.note);
      }

      btns.forEach(function (btn) {
        btn.addEventListener("click", function () { pick(btn); });
      });
    }

    function renderType(body, item) {
      var accepted = (Array.isArray(item.answers) ? item.answers : [item.answer]).map(norm);
      var showKeys = item.quickKeys !== false;
      var keysHtml = showKeys
        ? '<div class="pg-quick-keys">' +
          '<span class="pg-quick-lbl">Quick insert:</span>' +
          ["'", "n't", "'s", "'m", "'re", "'ve"].map(function (k) {
            return '<button type="button" class="pg-qkey" data-ins="' + esc(k) + '">' + esc(k) + "</button>";
          }).join("") +
          "</div>"
        : "";

      body.innerHTML =
        '<form class="pg-type-form" id="pgTypeForm" autocomplete="off">' +
          '<div class="pg-type-row">' +
            '<input type="text" class="pg-input" id="pgInput" placeholder="' + esc(item.placeholder || "Type your answer…") + '" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">' +
            '<button type="submit" class="pg-btn pg-btn-primary" id="pgCheckBtn">Check</button>' +
          "</div>" +
          keysHtml +
        "</form>";

      var form = body.querySelector("#pgTypeForm");
      var input = body.querySelector("#pgInput");
      var checkBtn = body.querySelector("#pgCheckBtn");
      var qkeys = body.querySelectorAll(".pg-qkey");

      setTimeout(function () { if (input && window.innerWidth > 768) input.focus(); }, 30);

      qkeys.forEach(function (qk) {
        qk.addEventListener("click", function () {
          if (answered || !input) return;
          var ins = qk.getAttribute("data-ins");
          var start = input.selectionStart != null ? input.selectionStart : input.value.length;
          var end = input.selectionEnd != null ? input.selectionEnd : input.value.length;
          input.value = input.value.slice(0, start) + ins + input.value.slice(end);
          input.focus();
          input.setSelectionRange(start + ins.length, start + ins.length);
        });
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (answered) return;
        var raw = input.value.trim();
        if (!raw) {
          input.focus();
          return;
        }
        answered = true;
        var ok = accepted.indexOf(norm(raw)) !== -1;
        input.disabled = true;
        checkBtn.disabled = true;
        qkeys.forEach(function (qk) { qk.disabled = true; });
        input.classList.add(ok ? "is-correct" : "is-wrong");

        var displayAnswer = Array.isArray(item.answers) ? item.answers[0] : item.answer;
        if (ok) {
          score += 1;
          streak += 1;
        } else {
          streak = 0;
          mistakes.push({ prompt: item.prompt, yours: raw, answer: displayAnswer });
        }
        playBeep(ok);
        updateHud(1);
        showFeedback(ok, displayAnswer, item.note);
      });
    }

    function renderOrder(body, item) {
      var targetTokens = item.words.slice();
      var bank = shuffle(
        targetTokens.map(function (w, i) { return { id: i, text: w, used: false }; })
      );
      var placed = [];
      var targetNorm = norm(item.answer || targetTokens.join(" "));

      body.innerHTML =
        '<div class="pg-order-zone is-empty" id="pgOrderZone"></div>' +
        '<div class="pg-order-bank" id="pgOrderBank"></div>' +
        '<div class="pg-order-actions">' +
          '<button type="button" class="pg-btn pg-btn-primary" id="pgOrderCheck" disabled>Check Order</button>' +
          '<button type="button" class="pg-btn pg-btn-secondary" id="pgOrderClear">Clear</button>' +
        "</div>";

      var zone = body.querySelector("#pgOrderZone");
      var bankEl = body.querySelector("#pgOrderBank");
      var checkBtn = body.querySelector("#pgOrderCheck");
      var clearBtn = body.querySelector("#pgOrderClear");

      function paint() {
        zone.classList.toggle("is-empty", placed.length === 0);
        zone.innerHTML = placed
          .map(function (tok, pIdx) {
            return (
              '<button type="button" class="pg-word pg-word--placed" data-pidx="' + pIdx + '"' +
              (answered ? " disabled" : "") + ">" + esc(tok.text) + "</button>"
            );
          })
          .join("");
        bankEl.innerHTML = bank
          .map(function (tok, bIdx) {
            return (
              '<button type="button" class="pg-word" data-bidx="' + bIdx + '"' +
              (tok.used || answered ? " disabled" : "") + ">" + esc(tok.text) + "</button>"
            );
          })
          .join("");
        checkBtn.disabled = answered || placed.length === 0;
        clearBtn.disabled = answered || placed.length === 0;

        if (!answered) {
          zone.querySelectorAll("[data-pidx]").forEach(function (el) {
            el.addEventListener("click", function () {
              var pIdx = Number(el.getAttribute("data-pidx"));
              var removed = placed.splice(pIdx, 1)[0];
              if (removed) removed.used = false;
              paint();
            });
          });
          bankEl.querySelectorAll("[data-bidx]").forEach(function (el) {
            el.addEventListener("click", function () {
              var bIdx = Number(el.getAttribute("data-bidx"));
              var tok = bank[bIdx];
              if (!tok || tok.used) return;
              tok.used = true;
              placed.push(tok);
              paint();
            });
          });
        }
      }

      clearBtn.addEventListener("click", function () {
        if (answered) return;
        placed.forEach(function (t) { t.used = false; });
        placed = [];
        paint();
      });

      checkBtn.addEventListener("click", function () {
        if (answered || !placed.length) return;
        answered = true;
        var built = placed.map(function (t) { return t.text; }).join(" ");
        var ok = norm(built) === targetNorm;
        zone.classList.add(ok ? "is-correct" : "is-wrong");
        paint();
        if (ok) {
          score += 1;
          streak += 1;
        } else {
          streak = 0;
          mistakes.push({ prompt: item.prompt, yours: built, answer: item.answer || targetTokens.join(" ") });
        }
        playBeep(ok);
        updateHud(1);
        showFeedback(ok, item.answer || targetTokens.join(" "), item.note);
      });

      paint();
    }

    function renderMatch(body, item) {
      var pairs = item.pairs;
      var lefts = pairs.map(function (p, i) { return { id: i, text: p[0], matched: false }; });
      var rights = shuffle(pairs.map(function (p, i) { return { id: i, text: p[1], matched: false }; }));
      var selLeft = null;
      var missedIds = {};
      var matchedCount = 0;

      body.innerHTML =
        '<div class="pg-match-grid">' +
          '<div class="pg-match-col"><p class="pg-match-col-title">' + esc(item.leftLabel || "Question") + '</p><div id="pgMatchLeft" class="pg-match-col"></div></div>' +
          '<div class="pg-match-col"><p class="pg-match-col-title">' + esc(item.rightLabel || "Answer") + '</p><div id="pgMatchRight" class="pg-match-col"></div></div>' +
        "</div>";

      var leftEl = body.querySelector("#pgMatchLeft");
      var rightEl = body.querySelector("#pgMatchRight");

      function paint() {
        leftEl.innerHTML = lefts
          .map(function (l) {
            var cls = "pg-match-btn";
            if (l.matched) cls += " is-matched";
            else if (selLeft === l.id) cls += " is-selected";
            return '<button type="button" class="' + cls + '" data-lid="' + l.id + '"' + (l.matched ? " disabled" : "") + ">" + esc(l.text) + "</button>";
          })
          .join("");
        rightEl.innerHTML = rights
          .map(function (r) {
            var cls = "pg-match-btn";
            if (r.matched) cls += " is-matched";
            return '<button type="button" class="' + cls + '" data-rid="' + r.id + '"' + (r.matched ? " disabled" : "") + ">" + esc(r.text) + "</button>";
          })
          .join("");

        leftEl.querySelectorAll("[data-lid]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var lid = Number(btn.getAttribute("data-lid"));
            selLeft = lid;
            paint();
          });
        });

        rightEl.querySelectorAll("[data-rid]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            if (selLeft === null) {
              btn.classList.add("is-wrong");
              setTimeout(function () { btn.classList.remove("is-wrong"); }, 350);
              return;
            }
            var rid = Number(btn.getAttribute("data-rid"));
            if (rid === selLeft) {
              lefts[selLeft].matched = true;
              rights.forEach(function (r) { if (r.id === rid) r.matched = true; });
              if (!missedIds[selLeft]) {
                score += 1;
                streak += 1;
              }
              matchedCount += 1;
              selLeft = null;
              playBeep(true);
              paint();
              updateHud(matchedCount / pairs.length);
              if (matchedCount === pairs.length) {
                answered = true;
                showFeedback(true, "", item.note || "All pairs matched!");
              }
            } else {
              streak = 0;
              if (!missedIds[selLeft]) {
                missedIds[selLeft] = true;
                var pair = pairs[selLeft];
                mistakes.push({ prompt: pair[0], yours: (rights.find(function (r) { return r.id === rid; }) || {}).text || "", answer: pair[1] });
              }
              playBeep(false);
              btn.classList.add("is-wrong");
              updateHud(matchedCount / pairs.length);
              setTimeout(function () { btn.classList.remove("is-wrong"); }, 450);
            }
          });
        });
      }

      paint();
    }

    // Keyboard shortcuts for choice (1-4) and Enter to advance after feedback
    document.addEventListener("keydown", function (e) {
      if (!runStarted) return;
      var overlay = document.getElementById("la-finish-overlay");
      if (overlay && !overlay.hidden) return;
      if (answered && e.key === "Enter") {
        var nextBtn = root.querySelector("#pgNextBtn");
        if (nextBtn && !nextBtn.disabled && !nextBtn.classList.contains("is-hidden")) {
          e.preventDefault();
          nextBtn.click();
        }
        return;
      }
      if (!answered && /^[1-4]$/.test(e.key)) {
        var active = document.activeElement;
        if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;
        var optIdx = Number(e.key) - 1;
        var optBtns = root.querySelectorAll(".pg-opt");
        if (optBtns[optIdx] && !optBtns[optIdx].disabled) {
          e.preventDefault();
          optBtns[optIdx].click();
        }
      }
    });

    startRun();
  }

  global.PresentGame = { mount: mount };
})(window);

/* =========================================================
   AEF Starter · Shared Unit Exam Engine
   Config-driven exam runner supporting single & dual-form (A/B)
   tests, audio playback, AI writing grading, & score sheets.
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.UNIT_EXAM_CONFIG;
  if (!CFG) return;

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normText(s) {
    return String(s == null ? "" : s)
      .replace(/[\u2018\u2019\u02BC`]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normLoose(s) {
    return normText(s)
      .toLowerCase()
      .replace(/[.!?]+$/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function formatSec(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function formatAudioTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  var DRAFT_KEY = "aef-exam-draft-" + CFG.examGameId;
  var hasForms = !!(CFG.forms && CFG.forms.A && CFG.forms.B);
  var defaultForm = hasForms ? (CFG.defaultForm || "A") : "A";

  var state = {
    formKey: defaultForm,
    studentName: "",
    activeSection: 0,
    elapsedSec: 0,
    hideTimer: false,
    submitted: false,
    results: null,
    formsData: { A: {}, B: {} }
  };

  var timerInterval = null;
  var activeAudio = null;
  var audioControllers = [];
  var lastFocusedInput = null;
  var activeMatchTarget = {}; // blockId -> itemId or null
  var selectedBankChip = {};  // blockId -> string or null

  function getFormSpec(key) {
    var k = key || state.formKey;
    if (hasForms) {
      return CFG.forms[k] || CFG.forms.A;
    }
    return {
      label: "Standard",
      eyebrow: CFG.eyebrow,
      title: CFG.title,
      sidebarTitle: CFG.sidebarTitle,
      sections: CFG.sections || []
    };
  }

  function getAnswers() {
    if (!state.formsData[state.formKey]) {
      state.formsData[state.formKey] = {};
    }
    return state.formsData[state.formKey];
  }

  function ensureBlockStore(blockId) {
    var ans = getAnswers();
    if (!ans[blockId] || typeof ans[blockId] !== "object") {
      ans[blockId] = {};
    }
    return ans[blockId];
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        formKey: state.formKey,
        studentName: state.studentName,
        activeSection: state.activeSection,
        elapsedSec: state.elapsedSec,
        hideTimer: state.hideTimer,
        formsData: state.formsData
      }));
    } catch (e) {}
  }

  function loadDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (!d || typeof d !== "object") return;
      if (hasForms && (d.formKey === "A" || d.formKey === "B")) {
        state.formKey = d.formKey;
      }
      if (typeof d.studentName === "string") state.studentName = d.studentName;
      if (typeof d.elapsedSec === "number" && d.elapsedSec >= 0) state.elapsedSec = d.elapsedSec;
      if (typeof d.hideTimer === "boolean") state.hideTimer = d.hideTimer;
      if (d.formsData && typeof d.formsData === "object") {
        state.formsData.A = d.formsData.A && typeof d.formsData.A === "object" ? d.formsData.A : {};
        state.formsData.B = d.formsData.B && typeof d.formsData.B === "object" ? d.formsData.B : {};
      }
      var secs = getFormSpec().sections;
      if (typeof d.activeSection === "number" && d.activeSection >= 0 && d.activeSection < secs.length) {
        state.activeSection = d.activeSection;
      }
    } catch (e) {}
  }

  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  }

  function stopAllAudio() {
    audioControllers.forEach(function (ctrl) {
      try {
        ctrl.audio.pause();
        ctrl.syncUI();
      } catch (e) {}
    });
    activeAudio = null;
  }

  /* ── Points & Progress Counting ──────────────────────────────── */

  function blockMaxPoints(block) {
    if (block.type === "reading-card" || block.type === "speaking-bonus") return 0;
    if (block.type === "multi-check") return block.exactPick || block.items.filter(function (x) { return x.answer; }).length;
    if (block.type === "typed-passage") {
      var count = 0;
      (block.lines || []).forEach(function (line) {
        (line.parts || []).forEach(function (part) {
          if (part && typeof part === "object" && part.gapId) count++;
        });
      });
      return count;
    }
    if (block.type === "writing-ai") {
      var wCount = 0;
      (block.groups || []).forEach(function (g) { wCount += (g.items || []).length; });
      return wCount;
    }
    return (block.items || []).length;
  }

  function blockAnsweredCount(block) {
    var store = getAnswers()[block.id] || {};
    if (block.type === "reading-card" || block.type === "speaking-bonus") return 0;
    if (block.type === "multi-check") {
      var picked = Object.keys(store).filter(function (k) { return !!store[k]; }).length;
      return Math.min(picked, blockMaxPoints(block));
    }
    if (block.type === "typed-passage") {
      var n = 0;
      (block.lines || []).forEach(function (line) {
        (line.parts || []).forEach(function (part) {
          if (part && typeof part === "object" && part.gapId && normText(store[part.gapId])) n++;
        });
      });
      return n;
    }
    if (block.type === "writing-ai") {
      var wn = 0;
      (block.groups || []).forEach(function (g) {
        (g.items || []).forEach(function (it) {
          if (normText(store[it.id])) wn++;
        });
      });
      return wn;
    }
    if (block.type === "word-order") {
      return (block.items || []).filter(function (it) {
        var arr = store[it.id];
        return Array.isArray(arr) && arr.length === it.tiles.length;
      }).length;
    }
    return (block.items || []).filter(function (it) {
      var v = store[it.id];
      if (block.type === "typed") return !!normText(v);
      return v !== undefined && v !== null && v !== "";
    }).length;
  }

  function sectionMaxPoints(sec) {
    return (sec.blocks || []).reduce(function (sum, b) { return sum + blockMaxPoints(b); }, 0);
  }

  function sectionAnsweredCount(sec) {
    return (sec.blocks || []).reduce(function (sum, b) { return sum + blockAnsweredCount(b); }, 0);
  }

  function totalExamPoints() {
    return getFormSpec().sections.reduce(function (sum, s) { return sum + sectionMaxPoints(s); }, 0);
  }

  function totalAnsweredPoints() {
    return getFormSpec().sections.reduce(function (sum, s) { return sum + sectionAnsweredCount(s); }, 0);
  }

  function updateProgressUI() {
    var secs = getFormSpec().sections;
    var totalMax = totalExamPoints();
    var totalAns = totalAnsweredPoints();
    var top = $("topAnswered");
    if (top) top.textContent = totalAns + " / " + totalMax;

    var sideMeta = $("sidebarTotalMeta");
    if (sideMeta) sideMeta.textContent = totalMax + " scored points · " + secs.length + " sections";

    secs.forEach(function (sec, idx) {
      var max = sectionMaxPoints(sec);
      var ans = sectionAnsweredCount(sec);
      var done = max > 0 && ans >= max;

      var dBtn = $("deskNav-" + idx);
      if (dBtn) {
        dBtn.classList.toggle("is-done", done);
        dBtn.classList.toggle("is-active", idx === state.activeSection);
        var cEl = dBtn.querySelector(".ex-nav-count");
        if (cEl) cEl.textContent = max > 0 ? (ans + "/" + max) : "Bonus";
      }

      var mBtn = $("mobNav-" + idx);
      if (mBtn) {
        mBtn.classList.toggle("is-done", done);
        mBtn.classList.toggle("is-active", idx === state.activeSection);
        var mcEl = mBtn.querySelector(".ex-mob-cnt");
        if (mcEl) mcEl.textContent = max > 0 ? (ans + "/" + max) : "";
      }
    });
  }

  /* ── Navigation & Form Switcher ──────────────────────────────── */

  function buildFormSwitcher() {
    var wrap = $("formSwitchWrap");
    if (!wrap) return;
    if (!hasForms) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "";
    wrap.innerHTML =
      '<div class="ex-form-switch-label">Test Form</div>' +
      '<div class="ex-form-switch" role="tablist" aria-label="Choose Test Form A or Form B">' +
        '<button type="button" class="ex-form-tab' + (state.formKey === "A" ? " is-active" : "") + '" data-form="A" role="tab" aria-selected="' + (state.formKey === "A") + '">Form A</button>' +
        '<button type="button" class="ex-form-tab' + (state.formKey === "B" ? " is-active" : "") + '" data-form="B" role="tab" aria-selected="' + (state.formKey === "B") + '">Form B</button>' +
      "</div>";

    wrap.querySelectorAll(".ex-form-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextKey = btn.getAttribute("data-form");
        if (nextKey === state.formKey || state.submitted) return;
        stopAllAudio();
        state.formKey = nextKey;
        state.activeSection = 0;
        activeMatchTarget = {};
        selectedBankChip = {};
        saveDraft();
        rebuildAll();
      });
    });
  }

  function buildNavs() {
    var secs = getFormSpec().sections;
    var dNav = $("desktopSectionNav");
    var mNav = $("mobileSectionNav");
    dNav.innerHTML = "";
    mNav.innerHTML = "";

    secs.forEach(function (sec, idx) {
      var max = sectionMaxPoints(sec);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ex-nav-btn";
      btn.id = "deskNav-" + idx;
      btn.innerHTML =
        '<div class="ex-nav-title">' +
          '<span class="ex-nav-part">' + esc(sec.partLabel || ("Part " + (idx + 1))) + "</span>" +
          '<span class="ex-nav-name">' + esc(sec.shortTitle || sec.title) + "</span>" +
        "</div>" +
        '<span class="ex-nav-count">0/' + max + "</span>";
      btn.addEventListener("click", function () { setSection(idx); });
      dNav.appendChild(btn);

      var mBtn = document.createElement("button");
      mBtn.type = "button";
      mBtn.className = "ex-mob-tab";
      mBtn.id = "mobNav-" + idx;
      mBtn.innerHTML = esc(sec.shortTitle || sec.title) + ' <span class="ex-mob-cnt">0/' + max + "</span>";
      mBtn.addEventListener("click", function () { setSection(idx); });
      mNav.appendChild(mBtn);
    });
  }

  function setSection(idx) {
    var secs = getFormSpec().sections;
    if (idx < 0 || idx >= secs.length) return;
    state.activeSection = idx;
    var sec = secs[idx];
    var max = sectionMaxPoints(sec);

    for (var i = 0; i < secs.length; i++) {
      var el = $("sec-" + i);
      if (el) el.classList.toggle("is-active", i === idx);
    }

    $("sectionKicker").textContent = (sec.partLabel || ("Part " + (idx + 1))) + " of " + secs.length;
    $("sectionHeading").textContent = sec.title;
    $("sectionPoints").textContent = max > 0 ? (max + " points") : "Unscored practice";

    $("prevSectionBtn").disabled = idx === 0;
    if (idx >= secs.length - 1) {
      $("nextSectionBtn").textContent = "Finish & Grade →";
    } else {
      $("nextSectionBtn").textContent = "Next Section →";
    }

    updateProgressUI();
    saveDraft();

    var mobBtn = $("mobNav-" + idx);
    if (mobBtn && typeof mobBtn.scrollIntoView === "function") {
      try { mobBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); } catch (e) {}
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ── Audio Player Builder ────────────────────────────────────── */

  function buildAudioBox(audioSpec) {
    var box = document.createElement("div");
    box.className = "ex-audio-box";

    var playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "ex-audio-play";
    playBtn.innerHTML = "<span>▶</span><span>Play Audio</span>";

    var trackWrap = document.createElement("div");
    trackWrap.className = "ex-audio-track";

    var range = document.createElement("input");
    range.type = "range";
    range.className = "ex-audio-range";
    range.min = "0";
    range.max = "100";
    range.value = "0";
    range.setAttribute("aria-label", audioSpec.label || "Listening track position");

    var meta = document.createElement("div");
    meta.className = "ex-audio-meta";
    var lblEl = document.createElement("span");
    lblEl.textContent = audioSpec.label || "Listening Track";
    var timeEl = document.createElement("span");
    timeEl.textContent = "0:00 / 0:00";
    meta.appendChild(lblEl);
    meta.appendChild(timeEl);

    trackWrap.appendChild(range);
    trackWrap.appendChild(meta);

    var speedBtn = document.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "ex-speed-btn";
    speedBtn.textContent = "1.0x";
    speedBtn.title = "Switch between normal (1.0x) and slow (0.85x) speed";

    box.appendChild(playBtn);
    box.appendChild(trackWrap);
    box.appendChild(speedBtn);

    var audio = new Audio(audioSpec.url);
    audio.preload = "metadata";
    var slow = false;

    function syncUI() {
      var playing = !audio.paused && !audio.ended;
      playBtn.innerHTML = playing ? "<span>⏸</span><span>Pause</span>" : "<span>▶</span><span>Play Audio</span>";
      var cur = audio.currentTime || 0;
      var dur = audio.duration || 0;
      timeEl.textContent = formatAudioTime(cur) + " / " + (dur > 0 ? formatAudioTime(dur) : "0:00");
      if (dur > 0) {
        range.value = String(Math.round((cur / dur) * 1000) / 10);
      }
    }

    var ctrl = { audio: audio, syncUI: syncUI };
    audioControllers.push(ctrl);

    playBtn.addEventListener("click", function () {
      if (audio.paused || audio.ended) {
        if (activeAudio && activeAudio !== audio) {
          audioControllers.forEach(function (c) {
            if (c.audio !== audio) {
              c.audio.pause();
              c.syncUI();
            }
          });
        }
        activeAudio = audio;
        audio.play().catch(function () {
          lblEl.textContent = "Audio unavailable — check connection";
        });
      } else {
        audio.pause();
      }
      syncUI();
    });

    speedBtn.addEventListener("click", function () {
      slow = !slow;
      audio.playbackRate = slow ? 0.85 : 1.0;
      speedBtn.textContent = slow ? "0.85x Slow" : "1.0x";
      speedBtn.classList.toggle("is-slow", slow);
    });

    range.addEventListener("input", function () {
      if (audio.duration > 0) {
        audio.currentTime = (parseFloat(range.value) / 100) * audio.duration;
        syncUI();
      }
    });

    audio.addEventListener("loadedmetadata", syncUI);
    audio.addEventListener("timeupdate", syncUI);
    audio.addEventListener("ended", syncUI);
    audio.addEventListener("play", syncUI);
    audio.addEventListener("pause", syncUI);

    return box;
  }

  /* ── Shared Block Chrome ─────────────────────────────────────── */

  function createBlockWrapper(block, hidePts) {
    var wrap = document.createElement("div");
    wrap.className = "ex-block";

    var head = document.createElement("div");
    head.className = "ex-block-head";

    var left = document.createElement("div");
    var title = document.createElement("h3");
    title.className = "ex-block-title";
    title.textContent = block.title || "";
    left.appendChild(title);

    if (block.subtitle) {
      var sub = document.createElement("p");
      sub.className = "ex-block-sub";
      sub.textContent = block.subtitle;
      left.appendChild(sub);
    }
    head.appendChild(left);

    var pts = blockMaxPoints(block);
    if (!hidePts && pts > 0) {
      var ptsBox = document.createElement("div");
      ptsBox.className = "ex-pts-box";
      ptsBox.innerHTML = "<span>Points</span><span>" + pts + "</span>";
      head.appendChild(ptsBox);
    }

    wrap.appendChild(head);

    if (block.audio && block.audio.url) {
      wrap.appendChild(buildAudioBox(block.audio));
    }

    if (block.example) {
      var ex = document.createElement("div");
      ex.className = "ex-example";
      ex.innerHTML = "<strong>Example:</strong> " + block.example;
      wrap.appendChild(ex);
    }

    return wrap;
  }

  /* ── Block Renderers ─────────────────────────────────────────── */

  function renderReadingCard(block) {
    var wrap = document.createElement("div");
    wrap.className = "ex-passage-wrap";

    if (block.title || block.subtitle) {
      var head = document.createElement("div");
      head.className = "ex-passage-head";
      head.innerHTML =
        '<span class="ex-passage-url">' + esc(block.title || "") + "</span>" +
        (block.subtitle ? '<span style="font-size:0.82rem;color:var(--ex-muted);font-weight:700;">' + esc(block.subtitle) + "</span>" : "");
      wrap.appendChild(head);
    }

    if (block.kind === "form" && Array.isArray(block.cards)) {
      var grid = document.createElement("div");
      grid.className = "ex-booking-grid";
      block.cards.forEach(function (card) {
        var cEl = document.createElement("div");
        cEl.className = "ex-booking-card";
        if (card.title) {
          cEl.innerHTML = '<div class="ex-booking-title">' + esc(card.title) + "</div>";
        }
        (card.rows || []).forEach(function (r) {
          var row = document.createElement("div");
          row.className = "ex-booking-row";
          row.innerHTML = "<span>" + esc(r.label) + "</span><strong>" + esc(r.value) + "</strong>";
          cEl.appendChild(row);
        });
        grid.appendChild(cEl);
      });
      wrap.appendChild(grid);
    } else if (block.kind === "table" && block.table) {
      wrap.appendChild(buildFreqTable(block.table));
    } else if (Array.isArray(block.paragraphs)) {
      var prose = document.createElement("div");
      prose.className = "ex-reading-prose";
      block.paragraphs.forEach(function (p) {
        var pEl = document.createElement("p");
        pEl.textContent = p;
        prose.appendChild(pEl);
      });
      wrap.appendChild(prose);
    }

    return wrap;
  }

  function buildFreqTable(table) {
    var scroll = document.createElement("div");
    scroll.className = "ex-table-scroll";
    var tbl = document.createElement("table");
    tbl.className = "ex-freq-table";
    if (table.caption) tbl.setAttribute("aria-label", table.caption);

    var thead = document.createElement("thead");
    var hr = document.createElement("tr");
    (table.headers || []).forEach(function (h) {
      var th = document.createElement("th");
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    tbl.appendChild(thead);

    var tbody = document.createElement("tbody");
    (table.rows || []).forEach(function (row) {
      var tr = document.createElement("tr");
      var th = document.createElement("th");
      th.textContent = row.label || "";
      tr.appendChild(th);
      (row.cells || []).forEach(function (c) {
        var td = document.createElement("td");
        td.textContent = c ? "✔" : "";
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    scroll.appendChild(tbl);
    return scroll;
  }

  function renderInlineChoiceBlock(block) {
    var wrap = createBlockWrapper(block);
    var store = ensureBlockStore(block.id);
    var list = document.createElement("div");
    list.className = "ex-q-list";

    (block.items || []).forEach(function (it, idx) {
      var row = document.createElement("div");
      row.className = "ex-q-row";
      var useChips = (it.opts || []).length > 3;

      var num = document.createElement("div");
      num.className = "ex-q-num";
      num.textContent = (idx + 1) + ".";

      var content = document.createElement("div");
      content.className = "ex-q-content";

      var linesWrap = document.createElement("div");
      linesWrap.className = "ex-dialogue-lines";

      var previewEl = null;

      (it.lines || []).forEach(function (line) {
        var lineEl = document.createElement("div");
        if (line.spk) {
          var spk = document.createElement("span");
          spk.className = "ex-spk";
          spk.textContent = line.spk + ":";
          lineEl.appendChild(spk);
        }

        if (line.text !== undefined) {
          lineEl.appendChild(document.createTextNode(line.text));
        } else {
          if (line.before) lineEl.appendChild(document.createTextNode(line.before + " "));
          if (useChips) {
            previewEl = document.createElement("span");
            previewEl.className = "ex-inline-gap-preview";
            previewEl.textContent = store[it.id] || "______";
            lineEl.appendChild(previewEl);
          } else {
            var spanGroup = document.createElement("span");
            spanGroup.className = "ex-inline-choice";
            (it.opts || []).forEach(function (opt, oIdx) {
              if (oIdx > 0) {
                var slash = document.createElement("span");
                slash.className = "ex-inline-slash";
                slash.textContent = "/";
                spanGroup.appendChild(slash);
              }
              var btn = document.createElement("button");
              btn.type = "button";
              btn.className = "ex-inline-btn" + (store[it.id] === opt ? " is-picked" : "");
              btn.textContent = opt;
              btn.addEventListener("click", function () {
                store[it.id] = opt;
                spanGroup.querySelectorAll(".ex-inline-btn").forEach(function (b) {
                  b.classList.toggle("is-picked", b === btn);
                });
                updateProgressUI();
                saveDraft();
              });
              spanGroup.appendChild(btn);
            });
            lineEl.appendChild(spanGroup);
          }
          if (line.after) lineEl.appendChild(document.createTextNode((line.after.charAt(0) === "." || line.after.charAt(0) === "?" || line.after.charAt(0) === "," || line.after.charAt(0) === "!" || line.after.charAt(0) === "'" || line.after.charAt(0) === "’") ? line.after : " " + line.after));
        }
        linesWrap.appendChild(lineEl);
      });

      content.appendChild(linesWrap);

      if (useChips) {
        var chipRow = document.createElement("div");
        chipRow.className = "ex-chip-opts";
        (it.opts || []).forEach(function (opt) {
          var cBtn = document.createElement("button");
          cBtn.type = "button";
          cBtn.className = "ex-chip-opt" + (store[it.id] === opt ? " is-picked" : "");
          cBtn.textContent = opt;
          cBtn.addEventListener("click", function () {
            store[it.id] = opt;
            if (previewEl) previewEl.textContent = opt;
            chipRow.querySelectorAll(".ex-chip-opt").forEach(function (b) {
              b.classList.toggle("is-picked", b === cBtn);
            });
            updateProgressUI();
            saveDraft();
          });
          chipRow.appendChild(cBtn);
        });
        content.appendChild(chipRow);
      }

      if (it.hint) {
        var hint = document.createElement("div");
        hint.className = "ex-q-hint";
        hint.textContent = it.hint;
        content.appendChild(hint);
      }

      row.appendChild(num);
      row.appendChild(content);
      list.appendChild(row);
    });

    wrap.appendChild(list);
    return wrap;
  }

  function renderMcqBlock(block) {
    var wrap = createBlockWrapper(block);
    if (block.table) {
      wrap.appendChild(buildFreqTable(block.table));
    }

    var store = ensureBlockStore(block.id);
    var list = document.createElement("div");
    list.className = "ex-q-list";

    (block.items || []).forEach(function (it, idx) {
      var row = document.createElement("div");
      row.className = "ex-q-row";

      var num = document.createElement("div");
      num.className = "ex-q-num";
      num.textContent = (idx + 1) + ".";

      var content = document.createElement("div");
      content.className = "ex-q-content";

      var qEl = document.createElement("div");
      if (Array.isArray(it.lines)) {
        qEl.className = "ex-dialogue-lines";
        it.lines.forEach(function (ln) {
          var d = document.createElement("div");
          if (ln.spk) {
            d.innerHTML = '<span class="ex-spk">' + esc(ln.spk) + ":</span>" + esc(ln.text || "");
          } else {
            d.textContent = ln.text || "";
          }
          qEl.appendChild(d);
        });
      } else {
        qEl.textContent = it.q || "";
      }
      content.appendChild(qEl);

      if (it.hint) {
        var hint = document.createElement("div");
        hint.className = "ex-q-hint";
        hint.textContent = it.hint;
        content.appendChild(hint);
      }

      var opts = it.opts || [];
      var isTF = opts.length === 2 && opts[0] === "True" && opts[1] === "False";
      var cols = block.cols || (opts.length === 2 ? 2 : opts.length === 4 ? 2 : 3);
      var optsWrap = document.createElement("div");
      optsWrap.className = "ex-mcq-opts" + (cols === 2 ? " two-col" : "");

      opts.forEach(function (optText, oIdx) {
        var letter = isTF ? (oIdx === 0 ? "T" : "F") : "ABCD".charAt(oIdx);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ex-opt-btn" + (store[it.id] === oIdx ? " is-picked" : "");
        btn.innerHTML = '<span class="ex-opt-letter">' + letter + "</span><span>" + esc(optText) + "</span>";
        btn.addEventListener("click", function () {
          store[it.id] = oIdx;
          optsWrap.querySelectorAll(".ex-opt-btn").forEach(function (b) {
            b.classList.toggle("is-picked", b === btn);
          });
          updateProgressUI();
          saveDraft();
        });
        optsWrap.appendChild(btn);
      });

      content.appendChild(optsWrap);
      row.appendChild(num);
      row.appendChild(content);
      list.appendChild(row);
    });

    wrap.appendChild(list);
    return wrap;
  }

  function renderBankMatchBlock(block) {
    var wrap = createBlockWrapper(block);
    var store = ensureBlockStore(block.id);

    var bankEl = document.createElement("div");
    bankEl.className = "ex-bank";
    bankEl.setAttribute("aria-label", "Word and phrase bank");

    var listEl = document.createElement("div");
    listEl.className = "ex-q-list";

    function usedSet() {
      var m = {};
      Object.keys(store).forEach(function (k) {
        if (store[k]) m[store[k]] = true;
      });
      return m;
    }

    function nextEmptyItemId() {
      var found = null;
      (block.items || []).some(function (it) {
        if (!store[it.id]) { found = it.id; return true; }
        return false;
      });
      return found;
    }

    function repaint() {
      var used = usedSet();
      var selChip = selectedBankChip[block.id] || null;
      var targetId = activeMatchTarget[block.id] || null;

      bankEl.innerHTML = "";
      if (block.usedExample) {
        var exChip = document.createElement("button");
        exChip.type = "button";
        exChip.className = "ex-bank-chip is-example";
        exChip.disabled = true;
        exChip.textContent = block.usedExample;
        bankEl.appendChild(exChip);
      }

      (block.bank || []).forEach(function (word) {
        var isUsed = !!used[word];
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "ex-bank-chip" + (selChip === word ? " is-selected" : "") + (isUsed ? " is-used" : "");
        chip.textContent = word;
        chip.disabled = isUsed;
        chip.addEventListener("click", function () {
          if (isUsed) return;
          var t = activeMatchTarget[block.id];
          if (t) {
            store[t] = word;
            activeMatchTarget[block.id] = null;
            selectedBankChip[block.id] = null;
            repaint();
            updateProgressUI();
            saveDraft();
            return;
          }
          selectedBankChip[block.id] = selChip === word ? null : word;
          repaint();
        });
        bankEl.appendChild(chip);
      });

      listEl.innerHTML = "";
      (block.items || []).forEach(function (it, idx) {
        var row = document.createElement("div");
        row.className = "ex-q-row";

        var num = document.createElement("div");
        num.className = "ex-q-num";
        num.textContent = (idx + 1) + ".";

        var content = document.createElement("div");
        content.className = "ex-q-content";

        var val = store[it.id] || "";
        function makeSlotBtn() {
          var sBtn = document.createElement("button");
          sBtn.type = "button";
          var isTarget = targetId === it.id;
          sBtn.className = "ex-slot-btn" + (val ? " is-filled" : "") + (isTarget ? " is-target" : "");
          if (val) {
            sBtn.innerHTML = "<span>" + esc(val) + '</span><span class="ex-slot-clear" aria-hidden="true">×</span>';
            sBtn.setAttribute("aria-label", "Clear selected match " + val);
          } else {
            sBtn.textContent = isTarget ? "Pick from box ↑" : "Tap to match";
          }
          sBtn.addEventListener("click", function () {
            var curChip = selectedBankChip[block.id];
            if (curChip) {
              store[it.id] = curChip;
              selectedBankChip[block.id] = null;
              activeMatchTarget[block.id] = null;
            } else if (val) {
              delete store[it.id];
              activeMatchTarget[block.id] = it.id;
            } else {
              activeMatchTarget[block.id] = isTarget ? null : it.id;
            }
            repaint();
            updateProgressUI();
            saveDraft();
          });
          return sBtn;
        }

        if (Array.isArray(it.lines)) {
          var dl = document.createElement("div");
          dl.className = "ex-dialogue-lines";
          it.lines.forEach(function (ln) {
            var lineDiv = document.createElement("div");
            if (ln.spk) {
              var s = document.createElement("span");
              s.className = "ex-spk";
              s.textContent = ln.spk + ":";
              lineDiv.appendChild(s);
            }
            if (ln.text !== undefined) {
              lineDiv.appendChild(document.createTextNode(ln.text));
            } else {
              if (ln.before) lineDiv.appendChild(document.createTextNode(ln.before + " "));
              lineDiv.appendChild(makeSlotBtn());
              if (ln.after) lineDiv.appendChild(document.createTextNode((ln.after.charAt(0) === "." || ln.after.charAt(0) === "?" || ln.after.charAt(0) === ",") ? ln.after : " " + ln.after));
            }
            dl.appendChild(lineDiv);
          });
          content.appendChild(dl);
        } else {
          if (it.before) content.appendChild(document.createTextNode(it.before + " "));
          else if (it.label) content.appendChild(document.createTextNode(it.label + "  →  "));
          content.appendChild(makeSlotBtn());
          if (it.after) content.appendChild(document.createTextNode(" " + it.after));
        }

        row.appendChild(num);
        row.appendChild(content);
        listEl.appendChild(row);
      });
    }

    repaint();
    wrap.appendChild(bankEl);
    wrap.appendChild(listEl);
    return wrap;
  }

  function renderTypedBlock(block) {
    var wrap = createBlockWrapper(block);
    var store = ensureBlockStore(block.id);

    if (block.apostropheHelper) {
      var helper = document.createElement("div");
      helper.className = "ex-helper-bar";
      helper.innerHTML = '<span>Tip:</span><button type="button" class="ex-apo-btn">Insert ’ apostrophe</button>';
      helper.querySelector(".ex-apo-btn").addEventListener("click", function () {
        var inp = lastFocusedInput && wrap.contains(lastFocusedInput) ? lastFocusedInput : wrap.querySelector(".ex-blank-input");
        if (!inp) return;
        var start = inp.selectionStart || inp.value.length;
        var end = inp.selectionEnd || inp.value.length;
        inp.value = inp.value.slice(0, start) + "'" + inp.value.slice(end);
        inp.focus();
        inp.setSelectionRange(start + 1, start + 1);
        inp.dispatchEvent(new Event("input"));
      });
      wrap.appendChild(helper);
    }

    var list = document.createElement("div");
    list.className = "ex-q-list";

    (block.items || []).forEach(function (it, idx) {
      var row = document.createElement("div");
      row.className = "ex-q-row";

      var num = document.createElement("div");
      num.className = "ex-q-num";
      num.textContent = (idx + 1) + ".";

      var content = document.createElement("div");
      content.className = "ex-q-content";

      if (it.q) {
        var qDiv = document.createElement("div");
        qDiv.textContent = it.q;
        content.appendChild(qDiv);
      }

      var lineDiv = document.createElement("div");
      if (it.before) lineDiv.appendChild(document.createTextNode(it.before + " "));

      var inp = document.createElement("input");
      inp.type = "text";
      inp.className = "ex-blank-input";
      inp.autocomplete = "off";
      inp.autocapitalize = "off";
      inp.spellcheck = false;
      inp.placeholder = it.placeholder || "type answer…";
      inp.value = store[it.id] || "";
      inp.setAttribute("aria-label", it.q || it.before || ("Item " + (idx + 1)));

      inp.addEventListener("focus", function () { lastFocusedInput = inp; });
      inp.addEventListener("input", function () {
        store[it.id] = inp.value;
        updateProgressUI();
        saveDraft();
      });

      lineDiv.appendChild(inp);
      if (it.after) lineDiv.appendChild(document.createTextNode((it.after.charAt(0) === "." || it.after.charAt(0) === "?" || it.after.charAt(0) === ",") ? it.after : " " + it.after));
      content.appendChild(lineDiv);

      if (it.hint) {
        var hint = document.createElement("div");
        hint.className = "ex-q-hint";
        hint.textContent = it.hint;
        content.appendChild(hint);
      }

      row.appendChild(num);
      row.appendChild(content);
      list.appendChild(row);
    });

    wrap.appendChild(list);
    return wrap;
  }

  function renderTypedPassageBlock(block) {
    var wrap = createBlockWrapper(block);
    var store = ensureBlockStore(block.id);

    if (Array.isArray(block.bank) && block.bank.length) {
      var bankEl = document.createElement("div");
      bankEl.className = "ex-bank";
      block.bank.forEach(function (entry) {
        var chip = document.createElement("span");
        var word = typeof entry === "string" ? entry : entry.word;
        var struck = typeof entry === "object" && entry.struck;
        chip.className = "ex-bank-chip" + (struck ? " is-example" : "");
        chip.style.cursor = "default";
        chip.textContent = word;
        bankEl.appendChild(chip);
      });
      wrap.appendChild(bankEl);
    }

    var dlg = document.createElement("div");
    dlg.className = "ex-passage-dlg";

    (block.lines || []).forEach(function (line) {
      var p = document.createElement("div");
      if (line.spk) {
        var spk = document.createElement("span");
        spk.className = "ex-spk";
        spk.textContent = line.spk + ":";
        p.appendChild(spk);
      }
      (line.parts || []).forEach(function (part) {
        if (typeof part === "string") {
          p.appendChild(document.createTextNode(part));
        } else if (part && part.gapId) {
          var inp = document.createElement("input");
          inp.type = "text";
          inp.className = "ex-blank-input";
          inp.style.minWidth = "110px";
          inp.style.width = "130px";
          inp.autocomplete = "off";
          inp.autocapitalize = "off";
          inp.spellcheck = false;
          inp.placeholder = part.placeholder || ("(" + part.num + ") past form");
          inp.value = store[part.gapId] || "";
          inp.setAttribute("aria-label", "Gap " + part.num);
          inp.addEventListener("input", function () {
            store[part.gapId] = inp.value;
            updateProgressUI();
            saveDraft();
          });
          p.appendChild(inp);
        }
      });
      dlg.appendChild(p);
    });

    wrap.appendChild(dlg);
    return wrap;
  }

  function renderWordOrderBlock(block) {
    var wrap = createBlockWrapper(block);
    var store = ensureBlockStore(block.id);
    var list = document.createElement("div");
    list.className = "ex-q-list";

    (block.items || []).forEach(function (it, idx) {
      var row = document.createElement("div");
      row.className = "ex-q-row";

      var num = document.createElement("div");
      num.className = "ex-q-num";
      num.textContent = (idx + 1) + ".";

      var content = document.createElement("div");
      content.className = "ex-q-content";

      var zone = document.createElement("div");
      zone.className = "ex-order-zone";

      var tray = document.createElement("div");
      tray.className = "ex-order-tray";

      var controls = document.createElement("div");
      controls.style.cssText = "display:flex;gap:12px;margin-top:8px;";
      var clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "ex-btn-link";
      clearBtn.textContent = "Clear order";
      controls.appendChild(clearBtn);

      if (!Array.isArray(store[it.id])) store[it.id] = [];

      function repaintOrder() {
        var picked = Array.isArray(store[it.id]) ? store[it.id] : [];
        zone.innerHTML = "";
        zone.classList.toggle("is-empty", picked.length === 0);

        if (picked.length === 0) {
          zone.textContent = "Tap words below in order…";
        } else {
          picked.forEach(function (tileIdx, pos) {
            var word = it.tiles[tileIdx];
            var pBtn = document.createElement("button");
            pBtn.type = "button";
            pBtn.className = "ex-order-tile is-placed";
            pBtn.textContent = pos === 0 ? (word.charAt(0).toUpperCase() + word.slice(1)) : word;
            pBtn.title = "Tap to remove word";
            pBtn.addEventListener("click", function () {
              picked.splice(pos, 1);
              repaintOrder();
              updateProgressUI();
              saveDraft();
            });
            zone.appendChild(pBtn);
          });
          if (picked.length === it.tiles.length && it.endMark) {
            var end = document.createElement("span");
            end.className = "ex-order-end";
            end.textContent = it.endMark;
            zone.appendChild(end);
          }
        }

        tray.innerHTML = "";
        it.tiles.forEach(function (word, tIdx) {
          var isUsed = picked.indexOf(tIdx) !== -1;
          var tBtn = document.createElement("button");
          tBtn.type = "button";
          tBtn.className = "ex-order-tile";
          tBtn.textContent = word;
          tBtn.disabled = isUsed;
          tBtn.addEventListener("click", function () {
            if (picked.indexOf(tIdx) !== -1) return;
            picked.push(tIdx);
            repaintOrder();
            updateProgressUI();
            saveDraft();
          });
          tray.appendChild(tBtn);
        });

        clearBtn.style.visibility = picked.length > 0 ? "visible" : "hidden";
      }

      clearBtn.addEventListener("click", function () {
        store[it.id] = [];
        repaintOrder();
        updateProgressUI();
        saveDraft();
      });

      repaintOrder();
      content.appendChild(zone);
      content.appendChild(tray);
      content.appendChild(controls);

      row.appendChild(num);
      row.appendChild(content);
      list.appendChild(row);
    });

    wrap.appendChild(list);
    return wrap;
  }

  function renderMultiCheckBlock(block) {
    var wrap = createBlockWrapper(block);
    var store = ensureBlockStore(block.id);
    var exactPick = block.exactPick || 5;

    var statusLine = document.createElement("div");
    statusLine.className = "ex-q-hint";
    statusLine.style.marginTop = "0";
    wrap.appendChild(statusLine);

    var grid = document.createElement("div");
    grid.className = "ex-check-grid";

    function countSelected() {
      return (block.items || []).filter(function (it) { return !!store[it.id]; }).length;
    }

    function updateStatus() {
      var n = countSelected();
      statusLine.textContent = "Selected: " + n + " / " + exactPick + " items";
    }

    (block.items || []).forEach(function (it) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ex-check-btn" + (store[it.id] ? " is-picked" : "");
      btn.innerHTML = '<span class="ex-check-box" aria-hidden="true">' + (store[it.id] ? "✓" : "") + "</span><span>" + esc(it.label) + "</span>";
      btn.addEventListener("click", function () {
        var isOn = !!store[it.id];
        if (!isOn && countSelected() >= exactPick) {
          statusLine.textContent = "You already picked " + exactPick + " items — uncheck one first to change.";
          return;
        }
        store[it.id] = !isOn;
        btn.classList.toggle("is-picked", !isOn);
        btn.querySelector(".ex-check-box").textContent = !isOn ? "✓" : "";
        updateStatus();
        updateProgressUI();
        saveDraft();
      });
      grid.appendChild(btn);
    });

    updateStatus();
    wrap.appendChild(grid);
    return wrap;
  }

  function renderWritingAiBlock(block) {
    var wrap = createBlockWrapper(block);
    var store = ensureBlockStore(block.id);

    (block.groups || []).forEach(function (group) {
      if (group.heading) {
        var h = document.createElement("h4");
        h.style.cssText = "margin:8px 0 0;font-size:0.95rem;font-weight:800;color:var(--ex-navy);";
        h.textContent = group.heading;
        wrap.appendChild(h);
      }
      if (group.example) {
        var ex = document.createElement("div");
        ex.className = "ex-example";
        ex.innerHTML = "<strong>Example:</strong> " + group.example;
        wrap.appendChild(ex);
      }

      var list = document.createElement("div");
      list.className = "ex-q-list";
      (group.items || []).forEach(function (it, idx) {
        var row = document.createElement("div");
        row.className = "ex-q-row";

        var num = document.createElement("div");
        num.className = "ex-q-num";
        num.textContent = (idx + 1) + ".";

        var content = document.createElement("div");
        content.className = "ex-q-content";

        var label = document.createElement("label");
        label.style.fontWeight = "700";
        label.setAttribute("for", "wr-" + it.id);
        label.textContent = it.q;
        content.appendChild(label);

        var inp = document.createElement("input");
        inp.type = "text";
        inp.id = "wr-" + it.id;
        inp.className = "ex-writing-input";
        inp.maxLength = 180;
        inp.autocomplete = "off";
        inp.placeholder = it.hint || "Write a complete sentence…";
        inp.value = store[it.id] || "";
        inp.addEventListener("input", function () {
          store[it.id] = inp.value;
          updateProgressUI();
          saveDraft();
        });
        content.appendChild(inp);

        row.appendChild(num);
        row.appendChild(content);
        list.appendChild(row);
      });
      wrap.appendChild(list);
    });

    return wrap;
  }

  function renderBlock(block) {
    switch (block.type) {
      case "reading-card": return renderReadingCard(block);
      case "inline-choice": return renderInlineChoiceBlock(block);
      case "mcq": return renderMcqBlock(block);
      case "bank-match": return renderBankMatchBlock(block);
      case "typed": return renderTypedBlock(block);
      case "typed-passage": return renderTypedPassageBlock(block);
      case "word-order": return renderWordOrderBlock(block);
      case "multi-check": return renderMultiCheckBlock(block);
      case "writing-ai": return renderWritingAiBlock(block);
      default: return document.createElement("div");
    }
  }

  function buildAllSections() {
    audioControllers = [];
    activeAudio = null;
    var container = $("sectionsContainer");
    container.innerHTML = "";
    var secs = getFormSpec().sections;

    secs.forEach(function (sec, idx) {
      var secEl = document.createElement("section");
      secEl.className = "ex-section" + (idx === state.activeSection ? " is-active" : "");
      secEl.id = "sec-" + idx;
      (sec.blocks || []).forEach(function (block) {
        secEl.appendChild(renderBlock(block));
      });
      container.appendChild(secEl);
    });
  }

  /* ── Grading Logic ───────────────────────────────────────────── */

  function clientFallbackGradeWriting(block, store) {
    var results = [];
    (block.groups || []).forEach(function (g) {
      (g.items || []).forEach(function (it) {
        var raw = normText(store[it.id] || "");
        var ok = false;
        var fb = "";
        if (!raw) {
          fb = 'No answer written. Example: "' + (it.model || "") + '"';
        } else if (typeof it.ruleCheck === "function") {
          var r = it.ruleCheck(raw);
          ok = !!r.ok;
          fb = r.fb || "";
        } else {
          var words = raw.split(/\s+/).length;
          ok = words >= 2 && /[a-z]/i.test(raw);
          fb = ok ? "Complete sentence recorded." : 'Please write a complete sentence. Example: "' + (it.model || "") + '"';
        }
        results.push({ id: it.id, ok: ok, score: ok ? 1 : 0, feedback: fb, modelAnswer: it.model || "" });
      });
    });
    return { gradedBy: "rules", results: results };
  }

  async function gradeWritingBlock(block) {
    var store = getAnswers()[block.id] || {};
    var payloadAnswers = [];
    (block.groups || []).forEach(function (g) {
      (g.items || []).forEach(function (it) {
        payloadAnswers.push({ id: it.id, text: normText(store[it.id] || "") });
      });
    });

    var hasAny = payloadAnswers.some(function (a) { return a.text.length > 0; });
    if (!hasAny) return clientFallbackGradeWriting(block, store);

    try {
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 15000);
      var resp = await fetch(block.apiEndpoint || "/api/tests/starter/grade-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId: block.unitId, answers: payloadAnswers }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (resp.ok) {
        var data = await resp.json();
        if (data && data.ok && Array.isArray(data.results)) {
          return { gradedBy: data.gradedBy || "ai", results: data.results };
        }
      }
    } catch (e) {}

    return clientFallbackGradeWriting(block, store);
  }

  function matchTyped(userRaw, accList) {
    var u = normLoose(userRaw);
    if (!u) return false;
    var uFlat = u.replace(/-/g, " ").replace(/\s+/g, " ");
    return (accList || []).some(function (a) {
      var aa = normLoose(a);
      var aaFlat = aa.replace(/-/g, " ").replace(/\s+/g, " ");
      return u === aa || uFlat === aaFlat;
    });
  }

  function inlineDisplayQuestion(it) {
    return (it.lines || []).map(function (ln) {
      var p = ln.spk ? ln.spk + ": " : "";
      if (ln.text !== undefined) return p + ln.text;
      return p + (ln.before ? ln.before + " " : "") + "___" + (ln.after || "");
    }).join(" ");
  }

  async function submitAndGrade() {
    stopAllAudio();
    var confirmBtn = $("modalConfirmBtn");
    var cancelBtn = $("modalCancelBtn");
    var prevBtnText = confirmBtn.textContent;
    confirmBtn.disabled = true;
    cancelBtn.disabled = true;

    var formSpec = getFormSpec();
    var secs = formSpec.sections;

    var hasWriting = secs.some(function (s) {
      return (s.blocks || []).some(function (b) { return b.type === "writing-ai"; });
    });

    if (hasWriting) {
      $("modalTitle").textContent = "Grading your exam…";
      $("modalBody").textContent = "Scoring your answers and evaluating your Writing section with AI.";
      confirmBtn.textContent = "Grading…";
    }

    var writingGrades = {};
    var gradedBy = null;
    for (var sIdx = 0; sIdx < secs.length; sIdx++) {
      var sec = secs[sIdx];
      for (var bIdx = 0; bIdx < (sec.blocks || []).length; bIdx++) {
        var blk = sec.blocks[bIdx];
        if (blk.type === "writing-ai") {
          var wg = await gradeWritingBlock(blk);
          writingGrades[blk.id] = wg.results;
          gradedBy = wg.gradedBy;
        }
      }
    }

    $("confirmModal").classList.remove("is-open");
    confirmBtn.disabled = false;
    cancelBtn.disabled = false;
    confirmBtn.textContent = prevBtnText;

    var answers = getAnswers();
    var sectionResults = [];
    var reviewItems = [];
    var totalScore = 0;
    var totalMax = 0;

    secs.forEach(function (sec) {
      var secGot = 0;
      var secMax = sectionMaxPoints(sec);

      (sec.blocks || []).forEach(function (blk) {
        var store = answers[blk.id] || {};
        if (blk.type === "reading-card" || blk.type === "speaking-bonus") return;

        if (blk.type === "inline-choice") {
          (blk.items || []).forEach(function (it, idx) {
            var picked = store[it.id] || "";
            var ok = false;
            var modelStr = "";
            if (Array.isArray(it.ans)) {
              ok = it.ans.some(function (a) { return normLoose(a) === normLoose(picked); });
              modelStr = it.ans[0];
            } else if (typeof it.ans === "number") {
              modelStr = (it.opts || [])[it.ans] || "";
              ok = picked === modelStr;
            } else {
              modelStr = String(it.ans || "");
              ok = picked === modelStr;
            }
            if (ok) secGot++;
            reviewItems.push({
              skill: sec.title + " · " + (blk.shortTitle || blk.title) + " #" + (idx + 1),
              q: inlineDisplayQuestion(it),
              user: picked || "—",
              model: modelStr,
              ok: ok,
              fb: ""
            });
          });
        } else if (blk.type === "mcq") {
          (blk.items || []).forEach(function (it, idx) {
            var pickedIdx = store[it.id];
            var opts = it.opts || [];
            var ansIdx = typeof it.ans === "number" ? it.ans : opts.indexOf(it.ans);
            var ok = pickedIdx === ansIdx;
            if (ok) secGot++;
            var qStr = Array.isArray(it.lines)
              ? it.lines.map(function (ln) { return (ln.spk ? ln.spk + ": " : "") + (ln.text || ""); }).join(" ")
              : (it.q || "");
            reviewItems.push({
              skill: sec.title + " · " + (blk.shortTitle || blk.title) + " #" + (idx + 1),
              q: qStr,
              user: pickedIdx != null && opts[pickedIdx] !== undefined ? opts[pickedIdx] : "—",
              model: opts[ansIdx] !== undefined ? opts[ansIdx] : "",
              ok: ok,
              fb: ""
            });
          });
        } else if (blk.type === "bank-match") {
          (blk.items || []).forEach(function (it, idx) {
            var picked = store[it.id] || "";
            var ok = normLoose(picked) === normLoose(it.ans);
            if (ok) secGot++;
            var qStr = Array.isArray(it.lines) ? inlineDisplayQuestion(it) : (it.label || it.before || ("Item " + (idx + 1)));
            reviewItems.push({
              skill: sec.title + " · " + (blk.shortTitle || blk.title) + " #" + (idx + 1),
              q: qStr,
              user: picked || "—",
              model: it.ans,
              ok: ok,
              fb: ""
            });
          });
        } else if (blk.type === "typed") {
          (blk.items || []).forEach(function (it, idx) {
            var user = normText(store[it.id] || "");
            var ok = matchTyped(user, it.acc || [it.show]);
            if (ok) secGot++;
            var qStr = it.q || ((it.before ? it.before + " " : "") + "___" + (it.after || ""));
            reviewItems.push({
              skill: sec.title + " · " + (blk.shortTitle || blk.title) + " #" + (idx + 1),
              q: qStr,
              user: user || "—",
              model: it.show,
              ok: ok,
              fb: ""
            });
          });
        } else if (blk.type === "typed-passage") {
          (blk.lines || []).forEach(function (line) {
            (line.parts || []).forEach(function (part) {
              if (!part || !part.gapId) return;
              var user = normText(store[part.gapId] || "");
              var ok = matchTyped(user, part.acc || [part.show]);
              if (ok) secGot++;
              reviewItems.push({
                skill: sec.title + " · Gap #" + part.num,
                q: (line.spk ? line.spk + ": " : "") + "Gap (" + part.num + ") [" + (part.baseVerb || "past tense") + "]",
                user: user || "—",
                model: part.show,
                ok: ok,
                fb: ""
              });
            });
          });
        } else if (blk.type === "word-order") {
          (blk.items || []).forEach(function (it, idx) {
            var arr = Array.isArray(store[it.id]) ? store[it.id] : [];
            var built = arr.map(function (tIdx) { return it.tiles[tIdx]; }).join(" ");
            var builtFull = built ? (built.charAt(0).toUpperCase() + built.slice(1) + (it.endMark || "")) : "";
            var ok = normLoose(built) && (it.acc || []).some(function (a) { return normLoose(a) === normLoose(built); });
            if (ok) secGot++;
            reviewItems.push({
              skill: sec.title + " · " + (blk.shortTitle || blk.title) + " #" + (idx + 1),
              q: "Arrange: " + it.tiles.join(" / "),
              user: builtFull || "—",
              model: it.show,
              ok: !!ok,
              fb: ""
            });
          });
        } else if (blk.type === "multi-check") {
          var targetItems = (blk.items || []).filter(function (it) { return it.answer; });
          var falsePicked = (blk.items || []).filter(function (it) { return !it.answer && !!store[it.id]; });
          targetItems.forEach(function (it, idx) {
            var picked = !!store[it.id];
            if (picked) secGot++;
            reviewItems.push({
              skill: sec.title + " · " + (blk.shortTitle || blk.title) + " #" + (idx + 1),
              q: 'Information: "' + it.label + '"',
              user: picked ? "Checked ✓" : "Not checked",
              model: "Checked ✓ (mentioned in recording)",
              ok: picked,
              fb: ""
            });
          });
          falsePicked.forEach(function (it) {
            reviewItems.push({
              skill: sec.title + " · Extra pick",
              q: 'Distractor: "' + it.label + '"',
              user: "Checked ✓",
              model: "Do not check (not mentioned)",
              ok: false,
              fb: "This item was not included in the recording."
            });
          });
        } else if (blk.type === "writing-ai") {
          var resList = writingGrades[blk.id] || [];
          var resById = {};
          resList.forEach(function (r) { resById[r.id] = r; });
          var wIdx = 0;
          (blk.groups || []).forEach(function (g) {
            (g.items || []).forEach(function (it) {
              wIdx++;
              var gr = resById[it.id] || { ok: false, feedback: "", modelAnswer: it.model || "" };
              if (gr.ok) secGot++;
              reviewItems.push({
                skill: "Writing · #" + wIdx,
                q: it.q,
                user: normText(store[it.id] || "") || "—",
                model: gr.modelAnswer || it.model || "",
                ok: !!gr.ok,
                fb: gr.feedback || ""
              });
            });
          });
        }
      });

      totalScore += secGot;
      totalMax += secMax;
      sectionResults.push({
        id: sec.id,
        title: sec.shortTitle || sec.title,
        got: secGot,
        max: secMax,
        links: sec.practiceLinks || []
      });
    });

    var pct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;

    state.submitted = true;
    state.results = {
      formKey: state.formKey,
      totalScore: totalScore,
      totalMax: totalMax,
      pct: pct,
      sections: sectionResults,
      gradedBy: gradedBy,
      reviewItems: reviewItems
    };

    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    try {
      if (window.TestScores && typeof window.TestScores.record === "function") {
        window.TestScores.record(CFG.examGameId, totalScore, totalMax, pct);
      }
      if (window.LAStars && typeof window.LAStars.saveFromAccuracy === "function") {
        window.LAStars.saveFromAccuracy(CFG.examGameId, pct);
      }
    } catch (e) {}

    renderResults("all");
  }

  function renderResults(filterMode) {
    var r = state.results;
    if (!r) return;

    $("examSidebar").style.display = "none";
    $("examPaper").style.display = "none";
    $("mobileSectionNav").style.display = "none";
    $("examShell").classList.add("is-results");
    $("resultsWrap").classList.add("is-active");
    $("topAnswered").textContent = r.totalScore + " / " + r.totalMax;

    var band =
      r.pct >= 90 ? "Distinction · Excellent Mastery"
      : r.pct >= 75 ? "Merit · Strong Progress"
      : r.pct >= 60 ? "Pass · Solid Foundation"
      : "Keep Practicing · Review Below";

    var studentLine = state.studentName ? "Student: " + esc(state.studentName) + " · " : "";
    var formLine = hasForms ? "Form " + esc(r.formKey) + " · " : "";
    var timeLine = "Time: " + formatSec(state.elapsedSec);
    var aiLine = r.gradedBy === "ai" ? " · Writing graded by AI" : (r.gradedBy === "rules" ? " · Writing graded by rubric" : "");

    var cardsHtml = r.sections.map(function (c) {
      var p = c.max > 0 ? Math.round((c.got / c.max) * 100) : 0;
      var links = (c.links || []).map(function (lnk) {
        return '<a class="ex-practice-link" href="' + esc(lnk.href) + '">' + esc(lnk.label) + "</a>";
      }).join("");
      return (
        '<div class="ex-skill-card">' +
          '<div class="ex-skill-top"><span class="ex-skill-name">' + esc(c.title) + '</span><span class="ex-skill-pts">' + c.got + " / " + c.max + "</span></div>" +
          '<div class="ex-skill-bar"><div class="ex-skill-fill" style="width:' + p + '%;"></div></div>' +
          '<div class="ex-skill-links">' + links + "</div>" +
        "</div>"
      );
    }).join("");

    var filtered = filterMode === "mistakes"
      ? r.reviewItems.filter(function (it) { return !it.ok; })
      : r.reviewItems;

    var reviewHtml = filtered.length === 0
      ? '<p style="margin:8px 0;color:var(--ex-ok);font-weight:700;">Zero mistakes — 100% score across every item!</p>'
      : filtered.map(function (it) {
          return (
            '<div class="ex-rev-item ' + (it.ok ? "is-ok" : "is-bad") + '">' +
              '<div class="ex-rev-top">' +
                "<span>" + esc(it.skill) + "</span>" +
                '<span class="ex-rev-status ' + (it.ok ? "ok" : "bad") + '">' + (it.ok ? "✓ 1 / 1" : "✕ 0 / 1") + "</span>" +
              "</div>" +
              '<div class="ex-rev-q">' + esc(it.q) + "</div>" +
              '<div class="ex-rev-ans">Your answer: <strong>' + esc(it.user) + "</strong>" +
                (!it.ok || it.skill.indexOf("Writing") === 0 ? " &nbsp;·&nbsp; Model: <strong>" + esc(it.model) + "</strong>" : "") +
              "</div>" +
              (it.fb ? '<div class="ex-rev-fb">' + esc(it.fb) + "</div>" : "") +
            "</div>"
          );
        }).join("");

    var mistakeCount = r.reviewItems.filter(function (it) { return !it.ok; }).length;
    var formSpec = getFormSpec(r.formKey);

    $("resultsWrap").innerHTML =
      '<div class="ex-score-hero">' +
        "<div>" +
          '<div class="ex-score-kicker">' + esc(formSpec.eyebrow || CFG.eyebrow) + " · Official Score Report</div>" +
          "<h2>" + esc(band) + "</h2>" +
          '<p class="ex-score-sub">' + studentLine + formLine + esc(timeLine + aiLine) + "</p>" +
        "</div>" +
        '<div class="ex-score-dial">' +
          '<div class="ex-score-big">' + r.totalScore + " / " + r.totalMax + "</div>" +
          '<div class="ex-score-pct">' + r.pct + "% overall</div>" +
        "</div>" +
      "</div>" +
      '<div class="ex-results-actions">' +
        '<button type="button" class="ex-btn-primary" id="retakeExamBtn" style="width:auto;">Retake Full Exam</button>' +
        '<button type="button" class="ex-btn-secondary" id="printReportBtn">Print Score Report</button>' +
        '<a class="ex-btn-secondary" href="' + esc(CFG.backHref || "../") + '">← Practice Individual Activities</a>' +
      "</div>" +
      '<div class="ex-breakdown-grid">' + cardsHtml + "</div>" +
      '<div class="ex-review-panel">' +
        '<div class="ex-review-head">' +
          '<h3 style="margin:0;font-size:1.1rem;">Answer Key &amp; Detailed Review</h3>' +
          '<div class="ex-review-tabs">' +
            '<button type="button" class="ex-rev-tab' + (filterMode === "all" ? " is-active" : "") + '" data-rev-filter="all">All ' + r.reviewItems.length + ' Items</button>' +
            '<button type="button" class="ex-rev-tab' + (filterMode === "mistakes" ? " is-active" : "") + '" data-rev-filter="mistakes">Mistakes (' + mistakeCount + ")</button>" +
          "</div>" +
        "</div>" +
        '<div class="ex-review-list">' + reviewHtml + "</div>" +
      "</div>";

    $("resultsWrap").querySelectorAll("[data-rev-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderResults(btn.getAttribute("data-rev-filter"));
      });
    });

    $("printReportBtn").addEventListener("click", function () { window.print(); });
    $("retakeExamBtn").addEventListener("click", resetExamFresh);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetExamFresh() {
    stopAllAudio();
    clearDraft();
    state.submitted = false;
    state.results = null;
    state.elapsedSec = 0;
    state.activeSection = 0;
    state.formsData = { A: {}, B: {} };
    activeMatchTarget = {};
    selectedBankChip = {};

    $("examSidebar").style.display = "";
    $("examPaper").style.display = "";
    $("mobileSectionNav").style.display = "";
    $("examShell").classList.remove("is-results");
    $("resultsWrap").classList.remove("is-active");
    $("resultsWrap").innerHTML = "";

    rebuildAll();
    startTimer();
  }

  function openSubmitConfirm() {
    var total = totalExamPoints();
    var answered = totalAnsweredPoints();
    var remaining = total - answered;
    $("modalTitle").textContent = remaining > 0 ? "Submit with unanswered items?" : "Submit " + (CFG.unitLabel || "Exam") + "?";
    $("modalBody").textContent = remaining > 0
      ? "You have answered " + answered + " of " + total + " scored items (" + remaining + " left blank). Submit now to grade your exam, or keep checking?"
      : "All " + total + " scored items are answered. Ready to grade your exam and view your full score report?";
    $("modalCancelBtn").textContent = "Keep checking";
    $("modalConfirmBtn").textContent = "Submit & Grade";
    $("confirmModal").classList.add("is-open");
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    $("timerDisplay").textContent = state.hideTimer ? "Hidden" : formatSec(state.elapsedSec);
    timerInterval = setInterval(function () {
      if (state.submitted || document.hidden) return;
      state.elapsedSec++;
      if (!state.hideTimer) $("timerDisplay").textContent = formatSec(state.elapsedSec);
      if (state.elapsedSec % 10 === 0) saveDraft();
    }, 1000);
  }

  function rebuildAll() {
    var spec = getFormSpec();
    var eye = $("topEyebrow");
    if (eye) eye.textContent = spec.eyebrow || CFG.eyebrow || "";
    var tEl = $("topTitle");
    if (tEl) tEl.textContent = spec.title || CFG.title || "";
    var sHead = $("sidebarHeading");
    if (sHead) sHead.textContent = spec.sidebarTitle || CFG.sidebarTitle || "";

    buildFormSwitcher();
    buildNavs();
    buildAllSections();
    setSection(state.activeSection);
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadDraft();
    rebuildAll();

    $("studentName").value = state.studentName || "";
    $("studentName").addEventListener("input", function () {
      state.studentName = $("studentName").value;
      saveDraft();
    });

    $("timerToggleBtn").textContent = state.hideTimer ? "Show" : "Hide";
    $("timerToggleBtn").addEventListener("click", function () {
      state.hideTimer = !state.hideTimer;
      $("timerToggleBtn").textContent = state.hideTimer ? "Show" : "Hide";
      $("timerDisplay").textContent = state.hideTimer ? "Hidden" : formatSec(state.elapsedSec);
      saveDraft();
    });

    $("themeToggleTop").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("mrsheyhaki-theme", next); } catch (e) {}
    });

    $("prevSectionBtn").addEventListener("click", function () {
      if (state.activeSection > 0) setSection(state.activeSection - 1);
    });

    var modalMode = "submit";
    $("nextSectionBtn").addEventListener("click", function () {
      var secs = getFormSpec().sections;
      if (state.activeSection < secs.length - 1) {
        setSection(state.activeSection + 1);
      } else {
        modalMode = "submit";
        openSubmitConfirm();
      }
    });

    $("submitExamBtn").addEventListener("click", function () {
      modalMode = "submit";
      openSubmitConfirm();
    });

    $("modalCancelBtn").addEventListener("click", function () {
      $("confirmModal").classList.remove("is-open");
    });

    $("modalConfirmBtn").addEventListener("click", function () {
      if (modalMode === "reset") {
        $("confirmModal").classList.remove("is-open");
        resetExamFresh();
      } else {
        submitAndGrade();
      }
    });

    $("resetDraftBtn").addEventListener("click", function () {
      modalMode = "reset";
      $("modalTitle").textContent = "Clear saved answers?";
      $("modalBody").textContent = "This will erase your current answers in this exam and start fresh from 0.";
      $("modalCancelBtn").textContent = "Cancel";
      $("modalConfirmBtn").textContent = "Clear & Restart";
      $("confirmModal").classList.add("is-open");
    });

    startTimer();
  });
})();

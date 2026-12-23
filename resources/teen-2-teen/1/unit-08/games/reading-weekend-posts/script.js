/* Teen2Teen 1 · Unit 8 — Weekend Posts (Reading)
 * Exact posts and tasks from the Unit 8 Reading worksheet:
 *   Part 1: What's the weather like in Tokyo? (1 scored)
 *   Part 2: Match the people with the statements (5 scored + #1 example)
 *   Part 3: Correct the false statements (4 scored + #1 example)
 *   Total: 10 scored items.
 */
(function () {
  "use strict";

  var GAME_ID = "t2t1-u08-reading-weekend-posts";
  var TOTAL = 10;

  var THREADS = {
    ca: [
      { time: "9:30", name: "Jay", cls: "jay", text: "Hey, Brad! It’s my favorite day of the week. Let’s play video games today at my house." },
      { time: "9:32", name: "Brad", cls: "brad", text: "Hi Jay. Let’s not. Look at the weather! It’s a beautiful day today." },
      { time: "9:35", name: "Jay", cls: "jay", text: "OK, you’re right. It isn’t cloudy or windy, and it’s very hot and sunny. Let’s go to the beach." },
      { time: "9:37", name: "Brad", cls: "brad", text: "Great! Ask Santi and Alberto, too." },
      { time: "9:38", name: "Jay", cls: "jay", text: "OK. See you there at 10:30 a.m." },
      { time: "9:40", name: "Brad", cls: "brad", text: "See you!" }
    ],
    jp: [
      { time: "9:30", name: "Ayame", cls: "ayame", text: "I’m bored (again!). :(" },
      { time: "9:33", name: "Cho", cls: "cho", text: "Hey, Ayame. Don’t be bored. Let’s go to the park." },
      { time: "9:35", name: "Ayame", cls: "ayame", text: "No, let’s not. It’s cold and rainy today." },
      { time: "9:37", name: "Cho", cls: "cho", text: "Oh, yeah! OK, let’s stay home and watch movies on TV." },
      { time: "9:38", name: "Ayame", cls: "ayame", text: "Good idea! Are you at home now?" },
      { time: "9:41", name: "Cho", cls: "cho", text: "Yes, I am. My house or your house?" },
      { time: "9:43", name: "Ayame", cls: "ayame", text: "My house. Come now!" },
      { time: "9:45", name: "Cho", cls: "cho", text: "OK, see you in a minute!" }
    ]
  };

  var PEOPLE = ["Ayame", "Brad", "Cho", "Jay"];

  var PART2 = [
    { id: "m1", num: 1, quote: "Let’s play video games.", answer: "Jay", example: true },
    { id: "m2", num: 2, quote: "Let’s go to the beach.", answer: "Jay", example: false },
    { id: "m3", num: 3, quote: "Don’t be bored.", answer: "Cho", example: false },
    { id: "m4", num: 4, quote: "Let’s go to the park.", answer: "Cho", example: false },
    { id: "m5", num: 5, quote: "I’m bored (again!).", answer: "Ayame", example: false },
    { id: "m6", num: 6, quote: "Ask Santi and Alberto, too.", answer: "Brad", example: false }
  ];

  var PART3 = [
    {
      id: "w1",
      num: 1,
      statement: "It’s cloudy and windy in California.",
      model: "No, it isn’t. It’s hot and sunny.",
      example: true
    },
    {
      id: "w2",
      num: 2,
      statement: "Jay and Brad are brothers.",
      model: "No, they aren’t. They’re friends.",
      placeholder: "No, they aren’t. They’re ...",
      check: function (n) {
        return /\b(friends|classmates)\b/.test(n) && (/\bno\b/.test(n) || /\bthey are\b/.test(n));
      },
      example: false
    },
    {
      id: "w3",
      num: 3,
      statement: "Jay is at the beach.",
      model: "No, he isn’t. He’s at home.",
      placeholder: "No, he isn’t. He’s ...",
      check: function (n) {
        return /\b(at home|at his house|home)\b/.test(n) && (/\bno\b/.test(n) || /\bhe is\b/.test(n) || /\bjay is\b/.test(n));
      },
      example: false
    },
    {
      id: "w4",
      num: 4,
      statement: "Cho is bored.",
      model: "No, she isn’t. Ayame is bored.",
      placeholder: "No, she isn’t. ... is bored.",
      check: function (n) {
        return /\bayame\b/.test(n) && (/\bbored\b/.test(n) || /\bno\b/.test(n));
      },
      example: false
    },
    {
      id: "w5",
      num: 5,
      statement: "Cho is at Ayame’s house.",
      model: "No, she isn’t. She’s at home.",
      placeholder: "No, she isn’t. She’s ...",
      check: function (n) {
        return /\b(at home|at her house|at her home|home)\b/.test(n) && !/\bayames\b/.test(n.replace(/'/g, ""));
      },
      example: false
    }
  ];

  /* ---------- DOM ---------- */
  var scoreEl = document.getElementById("wp-score");
  var progressFill = document.getElementById("wp-progress-fill");
  var progressBar = document.querySelector(".wp-progress");
  var p1Input = document.getElementById("p1-input");
  var p1Check = document.getElementById("p1-check");
  var p1Fb = document.getElementById("p1-fb");
  var p2List = document.getElementById("p2-list");
  var p3List = document.getElementById("p3-list");
  var finishStatus = document.getElementById("wp-finish-status");
  var finishBtn = document.getElementById("wp-finish-btn");
  var resetBtn = document.getElementById("wp-reset");
  var muteBtn = document.getElementById("wp-mute");
  var themeBtn = document.getElementById("wp-theme");

  /* ---------- State ---------- */
  var solved = {};     // id -> true (first-try or eventual)
  var firstTry = {};   // id -> true/false
  var mistakes = [];
  var startedAt = 0;
  var completedShown = false;
  var playingThread = null;
  var muted = false;
  var audioCtx = null;

  try { muted = localStorage.getItem("wp-muted") === "1"; } catch (e) {}

  /* ---------- Audio ---------- */
  function getCtx() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, dur, type, vol, delay) {
    if (muted) return;
    var c = getCtx();
    if (!c) return;
    var t = c.currentTime + (delay || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.09, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function sfx(name) {
    if (muted) return;
    if (window.LASfx && typeof window.LASfx[name] === "function") {
      try { window.LASfx[name](); return; } catch (e) {}
    }
    if (name === "tap") tone(620, 0.045, "triangle", 0.06);
    else if (name === "correct") { tone(587, 0.1, "sine", 0.1); tone(880, 0.15, "sine", 0.1, 0.08); }
    else if (name === "wrong") { tone(210, 0.14, "sawtooth", 0.05); tone(165, 0.16, "sawtooth", 0.05, 0.1); }
    else if (name === "win") { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.24, "triangle", 0.12, i * 0.1); }); }
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    playingThread = null;
    document.querySelectorAll(".wp-listen-btn").forEach(function (b) {
      b.classList.remove("is-playing");
      var s = b.querySelector("span");
      if (s) s.textContent = "Listen";
    });
  }

  function playThread(key, btn) {
    if (!("speechSynthesis" in window)) return;
    if (playingThread === key) {
      stopSpeech();
      return;
    }
    stopSpeech();
    var lines = THREADS[key];
    if (!lines) return;

    playingThread = key;
    btn.classList.add("is-playing");
    var span = btn.querySelector("span");
    if (span) span.textContent = "Stop";

    var script = lines.map(function (m) { return m.name + ": " + m.text.replace(/:\(/g, ""); }).join(" ");
    var u = new SpeechSynthesisUtterance(script);
    u.lang = "en-US";
    u.rate = 0.94;
    u.onend = stopSpeech;
    u.onerror = stopSpeech;
    try { window.speechSynthesis.speak(u); } catch (e) { stopSpeech(); }
  }

  /* ---------- Normalization ---------- */
  function normalize(raw) {
    return String(raw || "")
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/\bisn't\b/g, "is not")
      .replace(/\baren't\b/g, "are not")
      .replace(/\bit's\b/g, "it is")
      .replace(/\bhe's\b/g, "he is")
      .replace(/\bshe's\b/g, "she is")
      .replace(/\bthey're\b/g, "they are")
      .replace(/\bwe're\b/g, "we are")
      .replace(/[^a-z0-9'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ---------- HUD ---------- */
  function doneCount() { return Object.keys(solved).length; }
  function firstTryCount() {
    var n = 0;
    Object.keys(firstTry).forEach(function (k) { if (firstTry[k]) n++; });
    return n;
  }

  function updateHud() {
    var d = doneCount();
    var pct = Math.round((d / TOTAL) * 100);
    scoreEl.textContent = d + " / " + TOTAL;
    progressFill.style.width = pct + "%";
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(pct));
    if (d === TOTAL) {
      finishStatus.textContent = "All 10 complete! First-try score: " + firstTryCount() + " / " + TOTAL + ".";
    } else {
      finishStatus.textContent = (TOTAL - d) + " left — complete all 10 items to save your stars.";
    }
  }

  function markCorrect(id, fbEl, msg) {
    if (!(id in firstTry)) firstTry[id] = true;
    solved[id] = true;
    if (fbEl) {
      fbEl.textContent = msg;
      fbEl.className = "wp-item-fb is-ok";
    }
    sfx("correct");
    updateHud();
    if (doneCount() === TOTAL && !completedShown) {
      completedShown = true;
      setTimeout(showFinish, 650);
    }
  }

  function markWrong(id, prompt, correctText, fbEl, msg) {
    if (!(id in firstTry)) {
      firstTry[id] = false;
      mistakes.push({ prompt: prompt, correct: correctText });
    }
    if (fbEl) {
      fbEl.textContent = msg;
      fbEl.className = "wp-item-fb is-bad";
    }
    sfx("wrong");
    updateHud();
  }

  /* ---------- Render Threads ---------- */
  function renderThreads() {
    ["ca", "jp"].forEach(function (key) {
      var list = document.getElementById("wp-msgs-" + key);
      if (!list) return;
      list.innerHTML = "";
      THREADS[key].forEach(function (m) {
        var li = document.createElement("li");
        li.className = "wp-msg";

        var av = document.createElement("div");
        av.className = "wp-avatar wp-avatar--" + m.cls;
        av.setAttribute("aria-hidden", "true");
        av.textContent = m.name.charAt(0);

        var body = document.createElement("div");
        body.className = "wp-msg-body";

        var meta = document.createElement("div");
        meta.className = "wp-msg-meta";
        var tm = document.createElement("span");
        tm.className = "wp-time";
        tm.textContent = m.time;
        var nm = document.createElement("span");
        nm.className = "wp-sender";
        nm.textContent = m.name + ":";
        meta.appendChild(tm);
        meta.appendChild(nm);

        var txt = document.createElement("p");
        txt.className = "wp-text";
        txt.textContent = m.text;

        body.appendChild(meta);
        body.appendChild(txt);
        li.appendChild(av);
        li.appendChild(body);
        list.appendChild(li);
      });
    });
  }

  /* ---------- Part 1 ---------- */
  function checkPart1() {
    if (solved.p1) return;
    var val = normalize(p1Input.value);
    if (!val) {
      p1Fb.textContent = "Type your answer first!";
      p1Fb.className = "wp-item-fb is-bad";
      return;
    }
    if (/\bcold\b/.test(val) && /\brainy\b/.test(val)) {
      p1Input.classList.remove("is-bad");
      p1Input.classList.add("is-ok");
      p1Input.disabled = true;
      p1Check.disabled = true;
      markCorrect("p1", p1Fb, "Correct! It’s cold and rainy (today).");
    } else {
      p1Input.classList.add("is-bad");
      markWrong(
        "p1",
        "What’s the weather like in Tokyo?",
        "It’s cold and rainy.",
        p1Fb,
        "Check Ayame’s 9:35 post in Tokyo — mention both weather words!"
      );
    }
  }

  /* ---------- Part 2 ---------- */
  function renderPart2() {
    p2List.innerHTML = "";
    PART2.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "wp-match-row" + (item.example ? " is-ok" : "");

      var quote = document.createElement("div");
      quote.className = "wp-match-quote";
      var num = document.createElement("span");
      num.className = "wp-match-num";
      num.textContent = item.num + ".";
      quote.appendChild(num);
      quote.appendChild(document.createTextNode(item.quote));
      if (item.example) {
        var ex = document.createElement("span");
        ex.className = "wp-match-ex";
        ex.textContent = "(Example)";
        quote.appendChild(ex);
      }

      var group = document.createElement("div");
      group.className = "wp-person-group";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "Who says: " + item.quote);

      PEOPLE.forEach(function (person) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wp-person-btn";
        btn.textContent = person;
        if (item.example) {
          btn.disabled = true;
          if (person === item.answer) btn.classList.add("is-correct");
        } else {
          btn.addEventListener("click", function () {
            if (solved[item.id]) return;
            if (person === item.answer) {
              btn.classList.add("is-correct");
              row.classList.add("is-ok");
              group.querySelectorAll(".wp-person-btn").forEach(function (b) { b.disabled = true; });
              markCorrect(item.id, null, "");
            } else {
              btn.classList.add("is-wrong");
              btn.disabled = true;
              markWrong(item.id, item.quote, item.answer, null, "");
            }
          });
        }
        group.appendChild(btn);
      });

      row.appendChild(quote);
      row.appendChild(group);
      p2List.appendChild(row);
    });
  }

  /* ---------- Part 3 ---------- */
  function renderPart3() {
    p3List.innerHTML = "";
    PART3.forEach(function (item) {
      var box = document.createElement("div");
      box.className = "wp-write-item" + (item.example ? " is-ok" : "");

      var st = document.createElement("p");
      st.className = "wp-write-statement";
      st.textContent = item.num + ". " + item.statement;
      box.appendChild(st);

      if (item.example) {
        var ex = document.createElement("p");
        ex.className = "wp-write-example";
        ex.textContent = "Example: " + item.model;
        box.appendChild(ex);
        p3List.appendChild(box);
        return;
      }

      var row = document.createElement("div");
      row.className = "wp-q-row";

      var input = document.createElement("input");
      input.type = "text";
      input.className = "wp-input";
      input.placeholder = item.placeholder;
      input.autocomplete = "off";
      input.setAttribute("aria-label", "Correct statement " + item.num + ": " + item.statement);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wp-btn wp-btn--primary";
      btn.textContent = "Check";

      var fb = document.createElement("p");
      fb.className = "wp-item-fb";
      fb.setAttribute("role", "status");

      function verify() {
        if (solved[item.id]) return;
        var norm = normalize(input.value);
        if (!norm) {
          fb.textContent = "Type your corrected sentence first!";
          fb.className = "wp-item-fb is-bad";
          return;
        }
        if (item.check(norm)) {
          input.classList.remove("is-bad");
          input.classList.add("is-ok");
          input.disabled = true;
          btn.disabled = true;
          box.classList.add("is-ok");
          markCorrect(item.id, fb, "Correct! Model answer: " + item.model);
        } else {
          input.classList.add("is-bad");
          markWrong(
            item.id,
            item.statement,
            item.model,
            fb,
            "Not quite. Check the posts and write the true information! Hint: " + item.placeholder
          );
        }
      }

      btn.addEventListener("click", verify);
      input.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { ev.preventDefault(); verify(); }
      });

      row.appendChild(input);
      row.appendChild(btn);
      box.appendChild(row);
      box.appendChild(fb);
      p3List.appendChild(box);
    });
  }

  /* ---------- Finish ---------- */
  function celebrate() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var colors = ["#d97706", "#0284c7", "#16a34a", "#7c3aed", "#ec4899"];
    var layer = document.createElement("div");
    layer.className = "wp-confetti";
    layer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 60; i++) {
      var p = document.createElement("i");
      p.style.left = (Math.random() * 100) + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35) + "s";
      p.style.animationDuration = (1.7 + Math.random() * 1.4) + "s";
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 3500);
  }

  function showFinish() {
    var elapsed = Date.now() - startedAt;
    if (window.LAFinish && typeof window.LAFinish.stopTimer === "function") {
      try { elapsed = window.LAFinish.stopTimer(); } catch (e) {}
    }
    var score = firstTryCount();
    var ratio = score / TOTAL;
    var stars = ratio >= 0.85 ? 3 : (ratio >= 0.55 ? 2 : 1);

    sfx("win");
    celebrate();

    if (window.LAStars) {
      try {
        window.LAStars.recordPlay(GAME_ID);
        window.LAStars.save(GAME_ID, stars);
      } catch (e) {}
    }

    if (window.LAFinish && typeof window.LAFinish.show === "function") {
      try {
        window.LAFinish.show({
          gameId: GAME_ID,
          score: score,
          total: TOTAL,
          stars: stars,
          timeMs: elapsed,
          mistakes: mistakes.length ? mistakes : undefined,
          onAgain: resetAll,
          onModes: resetAll,
          backHref: "../"
        });
      } catch (e) {}
    }
  }

  /* ---------- Reset & Events ---------- */
  function resetAll() {
    stopSpeech();
    solved = {};
    firstTry = {};
    mistakes = [];
    completedShown = false;
    startedAt = Date.now();
    if (window.LAFinish && typeof window.LAFinish.startTimer === "function") {
      try { window.LAFinish.startTimer(); } catch (e) {}
    }
    p1Input.value = "";
    p1Input.disabled = false;
    p1Input.className = "wp-input";
    p1Check.disabled = false;
    p1Fb.textContent = "";
    p1Fb.className = "wp-item-fb";
    renderPart2();
    renderPart3();
    updateHud();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setMuted(val) {
    muted = !!val;
    try { localStorage.setItem("wp-muted", muted ? "1" : "0"); } catch (e) {}
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted ? "Unmute sound effects" : "Mute sound effects");
    if (muted) stopSpeech();
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme");
    var next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  }

  // Mobile thread tabs
  document.querySelectorAll(".wp-rtab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-thread");
      document.querySelectorAll(".wp-rtab").forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll(".wp-thread").forEach(function (panel) {
        panel.classList.toggle("is-active", panel.getAttribute("data-thread") === target);
      });
    });
  });

  // Listen buttons
  document.querySelectorAll(".wp-listen-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      playThread(btn.getAttribute("data-listen"), btn);
    });
  });

  p1Check.addEventListener("click", checkPart1);
  p1Input.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter") { ev.preventDefault(); checkPart1(); }
  });

  finishBtn.addEventListener("click", showFinish);
  resetBtn.addEventListener("click", resetAll);
  muteBtn.addEventListener("click", function () { setMuted(!muted); });
  themeBtn.addEventListener("click", toggleTheme);

  /* ---------- Init ---------- */
  setMuted(muted);
  renderThreads();
  resetAll();
})();

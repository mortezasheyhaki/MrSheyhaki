/* Reading: The Cave Hostel · American English File Starter Unit 10A
 * Read Sandra's review, then skim, scan, true/false and there is / are.
 * After each answer the proof is highlighted in the text.
 * Uses LAStars + LAFinish + LASfx when present.
 */
(function () {
  "use strict";

  var GAME_ID = "starter-10a-reading-cave-hostel";
  var GAME_NAME = "The Cave Hostel";
  var BACK = "../";

  var TEXT = [
    "This is a great hostel in Göreme, in Turkey. It’s in Cappadocia, a very old part of the country. You can do lots of things here. My favourite thing is going in a hot air balloon. You can see really beautiful places from the air.",
    "The hostel has different rooms with different prices. On the first floor, there are small rooms for two people with baths. On the second floor, there are big rooms with six beds in them. They’re very cheap, but there isn’t a shower or a bath in the big rooms. There aren’t any blankets or pillows – you pay for those. There isn’t a restaurant or café in the hostel, but there’s a kitchen on the ground floor. There aren’t any TVs in the rooms, but there’s free wi-fi. It’s a very simple place to stay, but it’s clean. And the people are very friendly. Faruk, the manager, sings karaoke really well!"
  ];

  var TF = ["True", "False"];
  var IA = ["is", "are", "isn’t", "aren’t"];

  // a = index of the right option. ev = pieces of the text to highlight afterwards.
  var SECTIONS = [
    { name: "Skimming", type: "mc", tip: "Read fast for the main idea. Don’t read every word.", items: [
      { q: "What is the text about?", o: ["A hotel in a big city", "A hostel in Turkey", "A restaurant in Cappadocia"], a: 1, ev: ["This is a great hostel in Göreme, in Turkey."], why: "It’s a review of a hostel in Göreme, Turkey.", hint: "Read the first sentence." },
      { q: "Does Sandra like the hostel?", o: ["Yes, she does.", "No, she doesn’t.", "She doesn’t say."], a: 0, ev: ["This is a great hostel", "it’s clean"], why: "She says it’s great, clean and friendly.", hint: "Look for words like great, clean and friendly." },
      { q: "What is Sandra’s favorite thing in Göreme?", o: ["Karaoke", "The kitchen", "A hot air balloon"], a: 2, ev: ["My favourite thing is going in a hot air balloon."], why: "Her favourite thing is a hot air balloon.", hint: "Look for the word “favourite”." }
    ] },
    { name: "Scanning", type: "type", tip: "Look for the exact word or number. Type your answer.", items: [
      { q: "What country is the hostel in?", re: /\bturkey\b/, ans: "Turkey", ev: ["in Turkey"], hints: ["Look for a country name in the first sentence.", "It starts with T."] },
      { q: "What floor are the small rooms on?", re: /\b(first|1st)\b/, no: /second|ground/, ans: "The first floor", ev: ["On the first floor, there are small rooms"], hints: ["Find “small rooms”. Which floor?", "It’s not the second floor."] },
      { q: "How many beds are in the big rooms?", re: /\b(six|6)\b/, ans: "Six", ev: ["six beds"], hints: ["Find “big rooms” and look for the word “beds”.", "You can type a word or a number."] },
      { q: "Where is the kitchen?", re: /\bground\b/, no: /first|second/, ans: "On the ground floor", ev: ["there’s a kitchen on the ground floor"], hints: ["Look for the word “kitchen”.", "It starts with G."] },
      { q: "What is the manager’s name?", re: /\bfaruk\b/, ans: "Faruk", ev: ["Faruk, the manager"], hints: ["Look for the word “manager”. The name is next to it.", "It starts with F."] }
    ] },
    { name: "True or false", type: "tf", o: TF, tip: "Read the sentence. Is it true or false? Check the text.", items: [
      { q: "The hostel is in Cappadocia.", a: 0, ev: ["It’s in Cappadocia"], why: "It’s in Cappadocia.", hint: "Look for Cappadocia." },
      { q: "The small rooms are on the second floor.", a: 1, ev: ["On the first floor, there are small rooms"], why: "The small rooms are on the first floor.", hint: "Find the sentence about the small rooms. Which floor?" },
      { q: "There is a shower and a bath in the big rooms.", a: 1, ev: ["there isn’t a shower or a bath in the big rooms"], why: "There isn’t a shower or a bath in the big rooms.", hint: "Find the sentences about the big rooms." },
      { q: "Blankets and pillows are free.", a: 1, ev: ["you pay for those"], why: "You pay for blankets and pillows.", hint: "Look for “blankets”. Do you pay?" },
      { q: "There is a restaurant in the hostel.", a: 1, ev: ["There isn’t a restaurant or café in the hostel"], why: "There isn’t a restaurant or café.", hint: "Look for “restaurant”." },
      { q: "There is a kitchen on the ground floor.", a: 0, ev: ["there’s a kitchen on the ground floor"], why: "The kitchen is on the ground floor.", hint: "Look for “kitchen”. Which floor?" },
      { q: "There are TVs in the rooms.", a: 1, ev: ["There aren’t any TVs in the rooms"], why: "There aren’t any TVs in the rooms.", hint: "Look for “TVs”." },
      { q: "The hostel has free wi-fi.", a: 0, ev: ["there’s free wi-fi"], why: "There’s free wi-fi.", hint: "Look for “wi-fi”." },
      { q: "The hostel is clean.", a: 0, ev: ["it’s clean"], why: "Sandra says it’s clean.", hint: "Look for the word “clean”." },
      { q: "Faruk sings karaoke.", a: 0, ev: ["sings karaoke really well"], why: "Faruk sings karaoke really well.", hint: "Look at the end of the text." }
    ] },
    { name: "There is / There are", type: "chip", o: IA, tip: "Finish the sentences from the text. Choose the right form.", items: [
      { q: "On the first floor, there ___ small rooms for two people with baths.", a: 1, ev: ["there are small rooms for two people with baths"], hint: "“Rooms” is plural and the sentence is positive → are." },
      { q: "On the second floor, there ___ big rooms with six beds in them.", a: 1, ev: ["there are big rooms with six beds in them"], hint: "“Rooms” is plural and the sentence is positive → are." },
      { q: "There ___ a shower or a bath in the big rooms.", a: 2, ev: ["there isn’t a shower or a bath in the big rooms"], hint: "One shower or bath, negative → isn’t." },
      { q: "There ___ any blankets or pillows.", a: 3, ev: ["There aren’t any blankets or pillows"], hint: "Plural, negative → aren’t." },
      { q: "There ___ a restaurant or café in the hostel.", a: 2, ev: ["There isn’t a restaurant or café in the hostel"], hint: "One restaurant, negative → isn’t." },
      { q: "There ___ a kitchen on the ground floor.", a: 0, ev: ["there’s a kitchen on the ground floor"], hint: "One kitchen, positive → is. (there’s = there is)" },
      { q: "There ___ any TVs in the rooms.", a: 3, ev: ["There aren’t any TVs in the rooms"], hint: "Plural, negative → aren’t." },
      { q: "There ___ free wi-fi.", a: 0, ev: ["there’s free wi-fi"], hint: "Positive, one thing → is. (there’s = there is)" }
    ] }
  ];
  var TOTAL = SECTIONS.reduce(function (n, s) { return n + s.items.length; }, 0);

  var app = document.getElementById("game-app");
  if (!app) return;

  var phase = "start", si = 0, qi = 0, intro = false, locked = false, wrongs = 0, picked = null, fb = null;
  var answered = 0, firstTry = 0, secOk = [], playRecorded = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function sfx(n) { try { if (window.LASfx && typeof LASfx[n] === "function") LASfx[n](); } catch (e) {} }
  function reduceMotion() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function cur() { return SECTIONS[si].items[qi]; }
  function opts() { return cur().o || SECTIONS[si].o; }
  function norm(t) { return String(t || "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, " ").replace(/[.!\s]+$/, "").trim(); }

  /* ---------- flow ---------- */

  function startGame() {
    if (window.LAFinish) LAFinish.startTimer();
    phase = "play"; si = 0; qi = 0; answered = 0; firstTry = 0; playRecorded = false;
    secOk = SECTIONS.map(function () { return 0; });
    shell();
    showIntro();
  }

  function showIntro() {
    intro = true; fb = null; setText(null); progress();
    var S = SECTIONS[si];
    $("rg-qp").innerHTML =
      '<p class="rg-part">Part ' + (si + 1) + ' of ' + SECTIONS.length + '</p>' +
      '<h2 class="rg-h">' + esc(S.name) + '</h2>' +
      '<p class="rg-tip">' + esc(S.tip) + '</p>' +
      '<p class="rg-tip">' + S.items.length + ' questions</p>' +
      '<div class="rg-actions"><button type="button" class="rg-btn" id="rg-go">Start part ' + (si + 1) + '</button></div>';
    $("rg-go").onclick = showQ;
    if (si === 0 && isNarrow()) openText(true);
  }

  function showQ() {
    intro = false; locked = false; wrongs = 0; picked = null; fb = null;
    openText(false); setText(null); drawQ();
  }

  function ok(revealed) {
    var it = cur();
    locked = true; answered++;
    if (!revealed && wrongs === 0) { firstTry++; secOk[si]++; }
    var why = it.why || it.q.replace("___", opts()[it.a]);
    sfx(revealed ? "wrong" : "correct");
    fb = revealed ? { ok: false, t: "The answer is “" + it.ans + "”." } : { ok: true, t: "Correct! " + why };
    setText(it.ev); progress(); drawQ();
  }

  function pick(i) {
    if (locked || intro) return;
    var it = cur();
    sfx("click");
    if (i === it.a) { ok(false); return; }
    wrongs++; picked = i; sfx("wrong");
    fb = { ok: false, t: "Not quite. " + it.hint };
    drawQ();
  }

  function submit() {
    if (locked) { next(); return; }
    var it = cur(), v = norm($("rg-in").value);
    if (!v) { fb = { ok: false, t: "Type your answer." }; drawQ(); return; }
    sfx("click");
    if (it.re.test(v) && !(it.no && it.no.test(v))) { ok(false); return; }
    wrongs++;
    if (wrongs >= 3) { ok(true); return; }
    sfx("wrong");
    fb = { ok: false, t: "Not quite. " + it.hints[wrongs - 1] };
    drawQ();
  }

  function next() {
    if (!locked) return;
    qi++;
    if (qi >= SECTIONS[si].items.length) {
      si++; qi = 0;
      if (si >= SECTIONS.length) { finish(); return; }
      showIntro();
    } else showQ();
  }

  function stars() {
    var r = firstTry / TOTAL;
    return r >= 0.9 ? 3 : r >= 0.75 ? 2 : r >= 0.5 ? 1 : 0;
  }

  function finish() {
    var s = stars();
    phase = "done"; sfx("win");
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer ? LAFinish.stopTimer() : 0;
      LAFinish.show({
        gameId: GAME_ID, score: firstTry, total: TOTAL, stars: s,
        accuracy: Math.round((firstTry / TOTAL) * 100), timeMs: timeMs,
        onAgain: startGame, onModes: function () { phase = "start"; renderStart(); }, backHref: BACK
      });
      return;
    }
    if (window.LAStars) {
      if (!playRecorded) { LAStars.recordPlay(GAME_ID); playRecorded = true; }
      LAStars.save(GAME_ID, s);
    }
    renderDone();
  }

  /* ---------- views ---------- */

  var BALLOON = '<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M12 1C5.5 1 2 6 2 11.5 2 18 8 21 10 24h4c2-3 8-6 8-12.5C22 6 18.5 1 12 1z" fill="#c2185b"/><path d="M12 1c-3 3-4 7-4 11s2 9 4 12c2-3 4-8 4-12S15 4 12 1z" fill="#f4b400"/><path d="M10 24l1 2m3-2l-1 2" stroke="#17324a" stroke-width=".8"/><rect x="9.5" y="26" width="5" height="4" rx="1" fill="#17324a"/></svg>';

  function top(counter) {
    return '<header class="rg-top"><a class="rg-back" href="' + BACK + '" aria-label="Back to games">←</a>' +
      '<div class="rg-title"><span>Unit 10A · Reading</span><strong>' + GAME_NAME + '</strong></div>' +
      (phase === "play" ? '<button type="button" class="rg-textbtn" id="rg-tb">📖 Text</button>' : "") +
      '<span class="rg-count" id="rg-ct">' + (counter || "") + '</span></header>';
  }

  function renderStart() {
    phase = "start";
    app.innerHTML = top("") +
      '<section class="rg-intro"><div class="rg-hero">' + BALLOON + '</div>' +
      '<h1>Holiday reviews: The Cave Hostel</h1>' +
      '<p class="rg-lede">Read Sandra’s review of a hostel in Göreme, Turkey. Then answer 26 questions in 4 parts. After each answer, the proof lights up in the text.</p>' +
      '<button type="button" class="rg-btn" id="rg-start">Start reading</button>' +
      '<p class="rg-tip">Skimming · Scanning · True or false · There is / There are</p></section>';
    $("rg-start").onclick = startGame;
  }

  function shell() {
    app.innerHTML = top("") +
      '<div class="rg-track" id="rg-tr" role="progressbar" aria-valuemin="0" aria-valuemax="' + TOTAL + '"><span class="rg-fill"></span><span class="rg-balloon">' + BALLOON + '</span></div>' +
      '<div class="rg-main">' +
      '<aside class="rg-text" id="rg-tx" aria-label="Sandra’s review"><div class="rg-texthead"><div><strong>Holiday reviews</strong><span>The Cave Hostel · Göreme, Turkey</span></div>' +
      '<button type="button" class="rg-close" id="rg-cl">Done reading</button></div><div class="rg-textbody" id="rg-tb2"></div></aside>' +
      '<section class="rg-q" id="rg-qp"></section></div>';
    $("rg-tb").onclick = function () { openText(!$("rg-tx").classList.contains("is-open")); };
    $("rg-cl").onclick = function () { openText(false); };
  }

  function isNarrow() { return window.matchMedia && window.matchMedia("(max-width: 899px)").matches; }
  function openText(on) { var t = $("rg-tx"); if (t) t.classList.toggle("is-open", !!on); }

  function setText(evs) {
    var body = $("rg-tb2"), keep = body.scrollTop;
    var html = TEXT.map(function (p) {
      (evs || []).forEach(function (e) { p = p.replace(e, "\u0001" + e + "\u0002"); });
      return "<p>" + esc(p).replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>") + "</p>";
    }).join("") + '<p class="rg-sign">Sandra</p>';
    body.innerHTML = html;
    var m = body.querySelector("mark");
    if (m) body.scrollTo({ top: Math.max(0, m.offsetTop - 70), behavior: reduceMotion() ? "auto" : "smooth" });
    else body.scrollTop = keep;
  }

  function progress() {
    var tr = $("rg-tr"); if (!tr) return;
    tr.style.setProperty("--p", answered / TOTAL);
    tr.setAttribute("aria-valuenow", answered);
    $("rg-ct").textContent = answered + " / " + TOTAL;
  }

  function drawQ() {
    var S = SECTIONS[si], it = cur(), o = opts(), h;
    h = '<p class="rg-part">' + esc(S.name) + ' · question ' + (qi + 1) + ' of ' + S.items.length + '</p>';
    var q = esc(it.q).replace("___", '<span class="rg-blank' + (locked ? " is-on" : "") + '">' + (locked ? esc(o[it.a]) : "") + "</span>");
    h += '<h2 class="rg-qt">' + q + "</h2>";
    if (S.type === "type") {
      h += '<form class="rg-form" id="rg-f"><input id="rg-in" class="' + (locked ? "is-done" : wrongs ? "is-wrong" : "") + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type your answer" aria-label="Your answer"' + (locked ? " readonly" : "") + '><button class="rg-btn" type="submit">' + (locked ? "Next" : "Check") + "</button></form>";
    } else {
      h += '<div class="rg-opts is-' + S.type + '" role="group">' + o.map(function (t, i) {
        var c = "rg-opt";
        if (locked && i === it.a) c += " is-right"; else if (locked) c += " is-idle"; else if (picked === i) c += " is-wrong";
        return '<button type="button" class="' + c + '" data-i="' + i + '"' + (locked ? " disabled" : "") + ">" + (S.type === "mc" ? "<b>" + "abc".charAt(i) + ")</b> " : "") + esc(t) + "</button>";
      }).join("") + "</div>";
    }
    h += '<p class="rg-fb' + (fb ? (fb.ok ? " is-ok" : " is-bad") : "") + '" aria-live="polite">' + (fb ? esc(fb.t) : "&nbsp;") + "</p>";
    if (locked) {
      h += '<div class="rg-actions"><button type="button" class="rg-btn" id="rg-next">' + (si === SECTIONS.length - 1 && qi === S.items.length - 1 ? "See results" : "Next") + '</button><button type="button" class="rg-btn ghost rg-see" id="rg-see">Show in text</button></div>';
    }
    $("rg-qp").innerHTML = h;
    $("rg-qp").querySelectorAll(".rg-opt").forEach(function (b) { b.onclick = function () { pick(+b.getAttribute("data-i")); }; });
    if ($("rg-f")) { $("rg-f").onsubmit = function (e) { e.preventDefault(); submit(); }; if (!locked && !isNarrow()) $("rg-in").focus(); }
    if ($("rg-next")) $("rg-next").onclick = next;
    if ($("rg-see")) $("rg-see").onclick = function () { openText(true); };
  }

  function renderDone() {
    var s = stars();
    app.innerHTML = top("") + '<section class="rg-intro"><div class="rg-hero">' + BALLOON + "</div>" +
      "<h1>" + (s === 3 ? "Perfect reading!" : s >= 2 ? "Great job!" : "Keep practising!") + "</h1>" +
      '<p class="rg-lede">You got ' + firstTry + " of " + TOTAL + " right the first time.</p>" +
      '<p class="rg-stars" aria-label="' + s + ' of 3 stars">' + [1, 2, 3].map(function (n) { return '<span class="' + (s >= n ? "on" : "") + '">★</span>'; }).join("") + "</p>" +
      '<p class="rg-tip">' + SECTIONS.map(function (S, i) { return esc(S.name) + " " + secOk[i] + "/" + S.items.length; }).join(" · ") + "</p>" +
      '<div class="rg-actions"><button type="button" class="rg-btn" id="rg-again">Play again</button><a class="rg-btn ghost" href="' + BACK + '">Back to games</a></div></section>';
    $("rg-again").onclick = startGame;
  }

  document.addEventListener("keydown", function (e) {
    if (phase !== "play" || e.target.tagName === "INPUT") return;
    if (e.key === "Enter") { var b = $("rg-next") || $("rg-go"); if (b) b.click(); return; }
    var d = parseInt(e.key, 10);
    if (!intro && !locked && SECTIONS[si].type !== "type" && d >= 1 && d <= opts().length) pick(d - 1);
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderStart);
  else renderStart();
})();

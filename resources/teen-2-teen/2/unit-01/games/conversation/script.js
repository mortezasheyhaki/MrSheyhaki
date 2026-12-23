/* Phone chat: present continuous conversation. Teen2Teen 2, Unit 1. */
(function () {
  "use strict";
  var GAME_ID = "t2t2-u1-conversation";
  var BANK = ["do", "do", "not do", "not watch", "play", "visit"];
  // [speaker, text]; {n} is gap number n
  var LINES = [
    ["Mark", "Hi, Sue. It’s Mark. Where are you?"],
    ["Sue", "I’m in my room. I’m doing my homework."],
    ["Mark", "Come to my house. Dan and Tina are here. We {0} our homework. We {1} video games!"],
    ["Sue", "I can’t, sorry."],
    ["Mark", "What about your brother, Jake?"],
    ["Sue", "He can’t. He {2} our grandma today."],
    ["Mark", "And Maria?"],
    ["Sue", "I don’t know what she {3}. She {4} TV. Maybe she is out."]
  ];
  var GAPS = [
    { line: 2, verb: 2, show: "aren’t doing", ok: "are not doing" },
    { line: 2, verb: 4, show: "’re playing", ok: "are playing" },
    { line: 5, verb: 5, show: "’s visiting", ok: "is visiting" },
    { line: 7, verb: 1, show: "’s doing", ok: "is doing" },
    { line: 7, verb: 3, show: "isn’t watching", ok: "is not watching" }
  ];
  var app = document.getElementById("game-app");
  var index, score, tries, solved, lastLine;

  function $(id) { return document.getElementById(id); }
  function sfx(n) { try { if (window.LASfx && LASfx[n]) LASfx[n](); } catch (e) {} }

  function clean(s) {
    return s.toLowerCase().replace(/[’‘´`]/g, "'").replace(/[.!]+\s*$/, "").trim()
      .replace(/^(we|he|she)(?=['\s])\s*/, "")
      .replace(/^'re\b/, "are").replace(/^'s\b/, "is")
      .replace(/\bisn't\b/, "is not").replace(/\baren't\b/, "are not").replace(/\s+/g, " ");
  }

  function start() {
    index = 0; score = 0; lastLine = -1;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    render();
  }

  function lineHtml(text) {
    return text.replace(/( ?)\{(\d)\}/g, function (_, space, n) {
      n = +n;
      if (n < index || (n === index && solved)) {
        var word = GAPS[n].show;
        return (word.charAt(0) === "’" ? "" : space) + '<span class="gap done' + (n === index ? " new" : "") + '">' + word + "</span>";
      }
      return space + '<span class="gap' + (n === index ? " now" : "") + '">' + (n + 2) + "</span>";
    });
  }

  function chat() {
    var line = GAPS[index].line, fresh = line !== lastLine;
    $("chat").innerHTML = LINES.slice(line - 2, line + 1).map(function (l) {
      return '<div class="turn ' + l[0].toLowerCase() + (fresh ? " new" : "") + '"><span class="face" aria-hidden="true">' + l[0].charAt(0) +
        '</span><div class="bubble"><small>' + l[0] + "</small>" + lineHtml(l[1]) + "</div></div>";
    }).join("");
    lastLine = line;
  }

  function render() {
    tries = 0; solved = false;
    var used = [0].concat(GAPS.slice(0, index).map(function (g) { return g.verb; }));
    app.innerHTML =
      '<header class="top"><a class="back" href="../" aria-label="Back to games">←</a>' +
      '<div class="bar"><i id="bar" style="width:' + index * 20 + '%"></i></div>' +
      '<span class="count">' + (index + 1) + " / " + GAPS.length + "</span></header>" +
      '<div class="bank" id="bank">' + BANK.map(function (v, i) {
        return '<span class="verb' + (used.indexOf(i) > -1 ? " used" : "") + '">' + v + "</span>";
      }).join("") + '</div><section class="chat" id="chat" aria-live="polite"></section>' +
      '<div class="form"><input id="answer" type="text" aria-label="Answer for gap ' + (index + 2) + '" placeholder="Gap ' + (index + 2) +
      ': type the verb" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">' +
      '<button type="button" class="btn primary" id="go">Check</button></div>' +
      '<div class="foot" id="foot"><span id="msg" aria-live="polite">Use the present continuous.</span>' +
      '<button type="button" class="link" id="help">Hint</button></div>';
    chat();
    $("answer").focus({ preventScroll: true });
  }

  function say(text, state) {
    $("msg").textContent = text;
    $("foot").className = "foot " + (state || "");
  }

  function solve(text, state) {
    solved = true;
    $("answer").value = GAPS[index].show;
    $("answer").readOnly = true;
    $("help").hidden = true;
    $("bank").children[GAPS[index].verb].classList.add("used");
    $("bar").style.width = (index + 1) * 20 + "%";
    $("go").textContent = index === GAPS.length - 1 ? "Finish" : "Next";
    chat();
    say(text, state);
    $("go").focus({ preventScroll: true });
  }

  function check() {
    var typed = $("answer").value, input = $("answer");
    if (!typed.trim()) return input.focus();
    if (clean(typed) === GAPS[index].ok) {
      if (!tries) score++;
      sfx("correct");
      return solve("Correct!", "good");
    }
    tries++;
    sfx("wrong");
    input.classList.remove("shake");
    void input.offsetWidth;
    input.classList.add("shake");
    say("Not quite. Check the verb and the -ing form.", "bad");
  }

  // first hint names the verb, the second shows the answer
  function help() {
    var b = $("help");
    if (b.textContent === "Hint") {
      tries++;
      say("Use the verb “" + BANK[GAPS[index].verb] + "”.");
      b.textContent = "Show answer";
    } else solve("Read the answer, then continue.");
  }

  function next() {
    if (index < GAPS.length - 1) { index++; return render(); }
    var total = GAPS.length, stars = score === total ? 3 : score >= 4 ? 2 : score >= 2 ? 1 : 0;
    sfx("celebrate");
    app.innerHTML = '<section class="end"><h2>You got ' + score + " of " + total + " on the first try</h2>" +
      '<button type="button" class="btn primary" id="again">Play again</button><a href="../">Back to games</a></section>';
    try {
      if (window.LAFinish) LAFinish.show({ gameId: GAME_ID, score: score, total: total, stars: stars,
        timeMs: LAFinish.stopTimer(), onAgain: start, backHref: "../" });
    } catch (e) {}
  }

  app.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.id === "go") { if (solved) next(); else check(); }
    else if (b.id === "help") help();
    else if (b.id === "again") { e.stopPropagation(); start(); }
  });
  app.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.id === "answer") { e.preventDefault(); if (solved) next(); else check(); }
  });
  start();
})();

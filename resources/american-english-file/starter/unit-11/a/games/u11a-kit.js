/* Shared by the Unit 11A reading and listening games. */
window.U11 = (function () {
  "use strict";
  var app = document.getElementById("game-app"), players = [];
  function el(tag, cls, html) { var e = document.createElement(tag); e.className = cls || ""; e.innerHTML = html || ""; return e; }
  function norm(s) {
    return String(s).toLowerCase().replace(/[’]/g, "'").replace(/\bdid not\b/g, "didn't").replace(/\bdo not\b/g, "don't")
      .replace(/\bwere not\b/g, "weren't").replace(/\bwas not\b/g, "wasn't").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();
  }
  function top(kicker, title) {
    app.appendChild(el("header", "dl-top", '<a class="dl-back" href="../" aria-label="Back to games">←</a><div class="dl-title"><span>' + kicker + "</span><strong>" + title + "</strong></div>"));
  }
  function audio(url, label) {
    var a = new Audio(url); a.preload = "none"; players.push(a);
    var box = el("section", "dl-card dl-listen", '<button type="button" class="dl-btn">▶ Play</button><button type="button" class="dl-btn">↺ Restart</button><span style="flex:1">' + label + '</span><button type="button" class="dl-speed">1×</button>');
    var b = box.querySelectorAll("button"), note = box.querySelector("span");
    function play() {
      players.forEach(function (p) { if (p !== a) p.pause(); });
      var r = a.play(); if (r && r.catch) r.catch(function () { note.textContent = "Audio could not play. Check your connection and try again."; });
    }
    b[0].onclick = function () { if (a.paused) play(); else a.pause(); };
    b[1].onclick = function () { a.currentTime = 0; play(); };
    b[2].onclick = function () { a.playbackRate = a.playbackRate === 1 ? 0.75 : 1; a.defaultPlaybackRate = a.playbackRate; b[2].textContent = a.playbackRate === 1 ? "1×" : "0.75×"; };
    a.onplay = function () { b[0].textContent = "❚❚ Pause"; };
    a.onpause = a.onended = function () { b[0].textContent = "▶ Play"; };
    app.appendChild(box);
  }
  function input() { var i = el("input", "dl-in"); i.type = "text"; i.autocomplete = "off"; i.spellcheck = false; i.setAttribute("autocapitalize", "off"); i.setAttribute("autocorrect", "off"); return i; }
  var total = 0, score = 0, left = 0, gameId = "";
  /* checks: functions that mark one answer and return true if it is right */
  function section(card, checks) {
    total += checks.length; left++;
    var foot = el("div", "dl-foot"), btn = el("button", "dl-btn", "Check answers"), res = el("p", "dl-result");
    btn.type = "button"; res.setAttribute("aria-live", "polite");
    btn.onclick = function () {
      var n = checks.filter(function (c) { return c(); }).length;
      score += n; left--; btn.disabled = true; res.textContent = n + " / " + checks.length;
      card.querySelectorAll("input,.dl-opt").forEach(function (x) { x.disabled = true; });
      try { if (window.LASfx) LASfx[n === checks.length ? "win" : "wrong"](); } catch (e) {}
      if (!left) finish();
    };
    foot.appendChild(res); foot.appendChild(btn); card.appendChild(foot); app.appendChild(card);
  }
  function mark(input, good, answer) {
    input.classList.add(good ? "ok" : "bad");
    if (!good) input.insertAdjacentElement("afterend", el("span", "dl-fix", "✓ " + answer));
    return good;
  }
  function finish() {
    var pct = score / total, stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.4 ? 1 : 0;
    try { if (window.LAStars) { LAStars.recordPlay(gameId); if (stars) LAStars.save(gameId, stars); } } catch (e) {}
    function again() { location.reload(); }
    try {
      if (window.LAFinish) LAFinish.show({ gameId: gameId, score: score, total: total, stars: stars, accuracy: Math.round(pct * 100), mistakes: total - score, onAgain: again, onModes: again, backHref: "../", save: false });
    } catch (e) {}
    var b = el("button", "dl-btn", "Try again"); b.type = "button"; b.onclick = again; app.appendChild(b);
  }
  return { el: el, norm: norm, top: top, audio: audio, input: input, section: section, mark: mark, id: function (i) { gameId = i; try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {} } };
})();

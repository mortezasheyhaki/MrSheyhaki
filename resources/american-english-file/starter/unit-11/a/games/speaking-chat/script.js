/* Speak with Sam · Starter Unit 11A: answer, then ask, in the simple past. */
(function () {
  "use strict";
  var GAME_ID = "starter-11a-speaking-chat";
  var T = [["this morning", "listen to the radio"], ["this morning", "walk to work or school"], ["this morning", "arrive late at work or school"],
    ["last night", "call a friend"], ["last night", "watch TV"], ["last night", "study English"],
    ["last weekend", "play a sport or a game"], ["last weekend", "cook lunch or dinner"], ["last weekend", "help in the house"]];
  var app = document.getElementById("game-app");
  var i = 0, mode = "answer", tries = 0, score = 0, busy = false, slow = false, rec = null, run = 0;
  var player = new Audio(), cache = {}, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var host = location.hostname.toLowerCase(), saved = "";
  try { saved = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (saved || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  app.innerHTML = '<header class="dl-top"><a class="dl-back" href="../" aria-label="Back to games">←</a><div class="dl-title"><span>Unit 11A · Speaking</span><strong>Speak with Sam</strong></div><span class="dl-count"></span></header>' +
    '<section class="dl-card" id="intro"><h2>Talk about the past</h2><p>Sam asks a question. Answer with a full sentence, for example: <b>I didn’t walk to work.</b> Then you ask Sam.</p><p>Tap 🎤, speak, check your words, then press Send.</p><button type="button" class="dl-btn" id="go">Start</button></section>' +
    '<section class="dl-card sc-log" aria-live="polite" hidden></section>' +
    '<section class="dl-card" id="panel" hidden><p class="sc-task"></p><textarea rows="2" maxlength="200" aria-label="Your sentence" placeholder="Your words appear here"></textarea>' +
    '<div class="sc-row"><button type="button" class="dl-btn" id="mic">🎤 Speak</button><button type="button" class="dl-btn" id="send">Send</button><button type="button" class="dl-btn" id="skip">Skip</button><button type="button" class="dl-speed" id="spd">1×</button></div><p class="dl-listen-sub" id="note"></p></section>';
  function $(s) { return app.querySelector(s); }
  var log = $(".sc-log"), box = $("textarea"), mic = $("#mic"), note = $("#note");

  function speak(text) {
    var mine = ++run; player.pause();
    var key = (slow ? "s:" : "n:") + text;
    function play(url) { if (mine !== run) return; player.src = url; player.play().catch(function () { note.textContent = "Tap 🔊 to hear Sam."; }); }
    if (cache[key]) return play(cache[key]);
    fetch(API + "/api/unit1a/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text, speed: slow ? "slow" : "normal" }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d.audioBase64) throw new Error(); cache[key] = "data:" + (d.mimeType || "audio/wav") + ";base64," + d.audioBase64; play(cache[key]); })
      .catch(function () { if (mine === run) note.textContent = "Sam’s voice is not available now. Please read the message."; });
  }
  function add(cls, text) {
    var d = document.createElement("div"); d.className = cls; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function sam(text) {
    var d = add("sc-msg", "Sam: " + text + " "), b = document.createElement("button");
    b.type = "button"; b.textContent = "🔊"; b.setAttribute("aria-label", "Listen again"); b.onclick = function () { speak(text); }; d.appendChild(b);
    log.scrollTop = log.scrollHeight;
  }
  function task() {
    $(".dl-count").textContent = (i + 1) + "/" + T.length;
    $(".sc-task").textContent = mode === "answer" ? "Answer Sam: " + T[i][1] + " · " + T[i][0] : "Your turn. Ask Sam: " + T[i][1] + " · " + T[i][0];
  }
  function question() { return "Did you " + T[i][1].replace(" or school", "").replace("lunch or dinner", "lunch").replace("a sport or a game", "a game") + " " + T[i][0] + "?"; }
  function next(before) {
    tries = 0; box.value = "";
    if (mode === "answer") { mode = "ask"; task(); var t = (before ? before + " " : "") + "Now you ask me."; sam(t); speak(t); return; }
    mode = "answer"; i++;
    if (i >= T.length) return finish(before);
    task(); var q = question(); sam((before ? before + " " : "") + q); speak((before ? before + " " : "") + q);
  }
  function lock(v) { busy = v; $("#send").disabled = $("#skip").disabled = v; mic.disabled = v || !SR; }
  function send() {
    var text = box.value.trim(); if (!text || busy) return;
    if (rec) rec.abort();
    add("sc-msg sc-me", text); box.value = ""; lock(true); note.textContent = "Sam is thinking…";
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 60000);
    fetch(API + "/api/unit11a/speaking-chat", { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: i, mode: mode, text: text }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok) throw new Error(d.error);
        var r = d.result; note.textContent = ""; lock(false);
        if (r.ok) { if (!tries) score++; return next(r.reply); }
        tries++;
        if (r.correction) add("sc-fix", "✓ " + r.correction);
        if (tries >= 3) return next("Good try. Let’s go on.");
        sam(r.reply); speak(r.reply);
      })
      .catch(function (e) { lock(false); box.value = text; note.textContent = e && e.message && e.name === "Error" ? e.message : "Connection problem. Please press Send again."; })
      .finally(function () { clearTimeout(t); });
  }
  function finish(before) {
    var total = T.length * 2, p = score / total, stars = p >= 0.8 ? 3 : p >= 0.6 ? 2 : p >= 0.35 ? 1 : 0;
    $("#panel").hidden = true; $(".dl-count").textContent = "";
    var end = (before || "") + " Great talking with you. Goodbye!"; sam(end); speak(end);
    add("sc-msg", score + " / " + total + " right the first time.");
    try { if (window.LAStars) { LAStars.recordPlay(GAME_ID); if (stars) LAStars.save(GAME_ID, stars); } } catch (e) {}
    function again() { location.reload(); }
    try { if (window.LAFinish) LAFinish.show({ gameId: GAME_ID, score: score, total: total, stars: stars, accuracy: Math.round(p * 100), mistakes: total - score, onAgain: again, onModes: again, backHref: "../", save: false }); } catch (e) {}
  }
  $("#go").onclick = function () {
    // unlock audio on phones: the first play must come from a tap
    player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA="; player.play().catch(function () {});
    $("#intro").hidden = true; log.hidden = false; $("#panel").hidden = false;
    try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
    task(); var q = "Hi, I’m Sam. " + question(); sam(q); speak(q);
  };
  mic.onclick = function () {
    if (rec) { rec.stop(); return; }
    run++; player.pause();
    rec = new SR(); rec.lang = "en-US"; rec.interimResults = false;
    rec.onresult = function (e) { box.value = e.results[0][0].transcript; note.textContent = "Check your words, then press Send."; };
    rec.onerror = function (e) { note.textContent = e.error === "not-allowed" ? "Please allow the microphone in your browser." : "I didn’t hear you. Try again."; };
    rec.onend = function () { rec = null; mic.textContent = "🎤 Speak"; };
    mic.textContent = "■ Stop"; note.textContent = "Listening…"; rec.start();
  };
  $("#send").onclick = send;
  $("#skip").onclick = function () { if (!busy) next(""); };
  $("#spd").onclick = function () { slow = !slow; this.textContent = slow ? "Slow" : "1×"; };
  if (!SR) { mic.disabled = true; note.textContent = "Voice input does not work in this browser. Use Chrome or Safari, or type your sentence."; }
})();

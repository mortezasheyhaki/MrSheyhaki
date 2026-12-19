/* =========================================================
   Mr. Sheyhaki — Smart Mistake Review Store
   Saves missed words/sentences locally so students can jump
   into a quick 1-minute targeted review at /review/.
   ========================================================= */
(function () {
  "use strict";
  if (window.MSMistakes) return;

  var KEY = "ms-mistakes-v1";
  var MAX_ITEMS = 80;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_ITEMS)));
    } catch (e) {}
  }

  function norm(val) {
    return String(val || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function record(entry) {
    if (!entry || !entry.prompt || !entry.answer) return;
    var list = load();
    var gid = String(entry.gameId || "general");
    var keyPrompt = norm(entry.prompt);
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].gameId === gid && norm(list[i].prompt) === keyPrompt) {
        idx = i;
        break;
      }
    }
    var item = {
      id: idx !== -1 ? list[idx].id : (gid + ":" + Date.now() + ":" + Math.floor(Math.random() * 9999)),
      gameId: gid,
      gameTitle: String(entry.gameTitle || "").slice(0, 60),
      unit: String(entry.unit || "").slice(0, 40),
      prompt: String(entry.prompt).slice(0, 220),
      answer: String(entry.answer).slice(0, 140),
      hint: String(entry.hint || "").slice(0, 160),
      accepted: Array.isArray(entry.accepted) ? entry.accepted.slice(0, 8) : [],
      misses: idx !== -1 ? (list[idx].misses || 1) + 1 : 1,
      missedAt: Date.now()
    };
    if (idx !== -1) list.splice(idx, 1);
    list.unshift(item);
    save(list);
  }

  function resolve(id) {
    var list = load().filter(function (x) { return x.id !== id; });
    save(list);
  }

  function clear(gameId) {
    if (!gameId) {
      save([]);
      return;
    }
    save(load().filter(function (x) { return x.gameId !== gameId; }));
  }

  function list(gameId) {
    var all = load();
    if (!gameId) return all;
    return all.filter(function (x) { return x.gameId === gameId; });
  }

  function count(gameId) {
    return list(gameId).length;
  }

  window.MSMistakes = {
    record: record,
    resolve: resolve,
    clear: clear,
    list: list,
    count: count
  };
})();

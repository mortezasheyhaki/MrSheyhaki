/**
 * Learning Arcade — shared progress (stars + play counts + best times)
 *
 * localStorage:
 *   "laGameStars"      → { "game-id": 2, ... }       // best stars 0–3
 *   "laGamePlays"      → { "game-id": 5, ... }       // times played
 *   "laGameBestTimes"  → { "game-id": 34200, ... }   // best time in ms
 *
 * Usage:
 *   LAStars.save("match-rush", 3);
 *   LAStars.saveFromAccuracy("nouns", 85);
 *   LAStars.recordPlay("vocab-match-rush");  // +1 play
 *   LAStars.saveBestTime("match-rush", 34200);
 *   LAStars.apply(); // fill stars + play counts + best times on cards
 *
 * Known game IDs on mrsheyhaki.ir (Adult Learning Arcade):
 *   Vocabulary
 *     vocab-clothes-match, vocab-clothes-voice-hunt
 *     vocab-colors-match, vocab-colors-dictation, vocab-colors-balloon-spell,
 *     vocab-colors-say-color, vocab-colors-what-is-it
 *     vocab-food-match-rush, vocab-food-a-an-some, vocab-food-memory
 *   Grammar
 *     be-verbs, grammar-be, grammar-wh-questions, grammar-wh-meaning, simple-present, there-is-there-are, simple-past, present-perfect,
 *     grammar-phrasal-verbs, nouns, grammar-how-much-how-many
 *   Writing
 *     writing-sara-daily
 *   Speaking
 *     speaking-supermarket, speaking-how-much-how-many
 *   AEF Starter resources (examples)
 *     starter-2a-match-nationalities, starter-3a-pictures-words-match,
 *     starter-3a-a-an-swipe, starter-3a-plural-s-sound-match, starter-3a-whats-in-your-bag, starter-3a-unscramble, starter-3a-look-listen-write, starter-3a-listen-number,
 *     starter-3a-plural-match, starter-3a-sing-plur-match, starter-3a-sing-plur-sentences, starter-3a-make-plurals,
 *     starter-3a-listen-say-plural, starter-3a-listen-and-write, starter-3a-what-is-it, starter-3a-q-and-a
 *   AEF Starter Unit 3B (Souvenirs / this-that)
 *     starter-3b-souvenirs-match, starter-3b-souvenirs-listen-choose, starter-3b-souvenirs-unscramble,
 *     starter-3b-souvenirs-listen-write, starter-3b-souvenirs-shop, starter-3b-listen-match,
 *     starter-3b-listen-complete, starter-3b-sentence-unscramble, starter-3b-this-that-sentences,
 *     starter-3b-this-that-mix, starter-3b-question-builder, starter-3b-dialogue-completer
 *   AEF Starter Unit 4B (Adjectives / The perfect car)
 *     starter-4b-where-is-it-from, starter-4b-perfect-car, starter-4b-car-adjectives,
 *     starter-4b-opposite-snap, starter-4b-match-adjectives, starter-4b-sound-match-picture,
 *     starter-4b-unscramble-adjectives, starter-4b-listen-write-adjectives, starter-4b-listen-write-plural,
 *     starter-4b-two-sounds-match, starter-4b-listen-and-say, starter-4b-sentence-builder,
 *     starter-4b-listen-and-write, starter-4b-adjective-sentences
 *   Teen2Teen
 *     t2t1-u10-clothes-flashcards, t2t1-u10-clothes-match
 *   Tactics For Listening
 *     tfl-basic-u1-conversation-match, tfl-basic-u1-listen-choose, tfl-basic-u1-listen-number-pictures, tfl-basic-u1-listen-predict
 */
(function (global) {
  "use strict";

  var STARS_KEY = "laGameStars";
  var PLAYS_KEY = "laGamePlays";
  var BEST_TIMES_KEY = "laGameBestTimes";
  var LAST_ACTIVITY_KEY = "laLastActivity";
  var PRACTICE_DAYS_KEY = "laPracticeDays";

  var attemptStartedAt = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  var lastFinishTimerSyncAt = 0;
  var lastSavedGameId = null;
  var finishHandledAt = {};
  var pendingTimeFallback = {};

  /**
   * Optional aliases: when a mini-game saves under a child id,
   * also update the parent card id (so the skill list shows stars).
   * Format: childId → parentId (or array of parent ids)
   */
  var ALIASES = {
    // Topics · Numbers (child games → parent topic card)
    "topics-numbers-match": "topics-numbers",
    "topics-numbers-write-word": "topics-numbers",
    "topics-numbers-speak": "topics-numbers",
    "topics-numbers-listen-write": "topics-numbers",
    "topics-numbers-listen-choose": "topics-numbers",
    "topics-numbers-personal-form": "topics-numbers",
    "topics-numbers-flashcards": "topics-numbers",

    // Clothes hub games → main Vocabulary card
    "vocab-clothes-voice-hunt": "vocab-clothes-match",
    // Colors mini-games → main Colors card
    "vocab-colors-dictation": "vocab-colors-match",
    "vocab-colors-balloon-spell": "vocab-colors-match",
    "vocab-colors-say-color": "vocab-colors-match",
    "vocab-colors-what-is-it": "vocab-colors-match",
    // Food mini-games → main Food card
    "vocab-food-a-an-some": "vocab-food-match-rush",
    "vocab-food-memory": "vocab-food-match-rush",
    "vocab-food-flashcards": "vocab-food-match-rush",
    "vocab-food-say-food": "vocab-food-match-rush",
    // Clothes
    "vocab-clothes-balloon-pop": "vocab-clothes-match",
    "vocab-clothes-dictation": "vocab-clothes-match",
    // School subjects
    "vocab-school-subjects": "vocab-school-subjects",

    // Unit 4A – People & Family / Possessives (hub ids used by course-render: starter-4a-*)
    "starter-4a-good-babysitter": "starter-4a-good-babysitter",
    "starter-4a-who-is-sarah": "starter-4a-who-is-sarah",
    "starter-4a-possessives-chart": "starter-4a-possessives-chart",
    "starter-4a-three-sounds-match": "starter-4a-three-sounds-match",
    "starter-4a-parents-grandparents": "starter-4a-parents-grandparents",
    "starter-4a-listen-write-say": "starter-4a-listen-write-say",
    "starter-4a-possessives-1": "starter-4a-possessives-1",
    "starter-4a-possessives-2": "starter-4a-possessives-2",
    "starter-4a-family-tree": "starter-4a-family-tree",
    "starter-4a-match-rush": "starter-4a-match-rush",
    "starter-4a-people-words": "starter-4a-people-words",
    "starter-4a-family-roleplay": "starter-4a-family-roleplay",
    "starter-4a-flashcards": "starter-4a-flashcards",
    "starter-4a-its-or-its": "starter-4a-its-or-its",
    "starter-4a-kaylas-family": "starter-4a-kaylas-family",
    "starter-4a-possessive-match": "starter-4a-possessive-match",
    "starter-4a-possessive-s": "starter-4a-possessive-s",
    "starter-4a-possessive-sentences": "starter-4a-possessive-sentences",
    "starter-4a-possessive-sentences-2": "starter-4a-possessive-sentences-2",
    "starter-4a-possessives": "starter-4a-possessives",
    "starter-4a-who-are-the-people": "starter-4a-who-are-the-people",
    "starter-4a-unscramble": "starter-4a-unscramble",
    // Mode variants for Possessive 's
    "starter-4a-possessive-s-choose": "starter-4a-possessive-s",
    "starter-4a-possessive-s-build": "starter-4a-possessive-s",
    // legacy / wrong id used by older possessives-2 builds
    "grammar-possessives-match": "starter-4a-possessives-2",

    // Unit 4B – Adjectives / The perfect car (hub ids used by course-render: starter-4b-*)
    // Short / legacy ids → canonical
    "adj-sentences": "starter-4b-adjective-sentences",
    "adj-sentences-a": "starter-4b-adjective-sentences",
    "adj-sentences-b": "starter-4b-adjective-sentences",
    "sound-match-picture": "starter-4b-sound-match-picture",
    "match-adjectives-4b": "starter-4b-match-adjectives",
    "listen-and-write-4b": "starter-4b-listen-and-write",
    "opposite-snap": "starter-4b-opposite-snap",
    "where-is-it-from": "starter-4b-where-is-it-from",
    "perfect-car": "starter-4b-perfect-car",
    "car-adjectives": "starter-4b-car-adjectives",
    "unscramble-adjectives": "starter-4b-unscramble-adjectives",
    "listen-write-adjectives": "starter-4b-listen-write-adjectives",
    "listen-write-plural": "starter-4b-listen-write-plural",
    "two-sounds-match": "starter-4b-two-sounds-match",
    "listen-and-say": "starter-4b-listen-and-say",
    "sentence-builder-4b": "starter-4b-sentence-builder",
    // Mode variants (some games save as id-mode) → parent card
    "starter-4b-adjective-sentences-write": "starter-4b-adjective-sentences",
    "starter-4b-adjective-sentences-order": "starter-4b-adjective-sentences",
    "starter-4b-adjective-sentences-chips": "starter-4b-adjective-sentences",
    "starter-4b-sentence-builder-write": "starter-4b-sentence-builder",
    "starter-4b-sentence-builder-chips": "starter-4b-sentence-builder",
    "starter-4b-sentence-builder-order": "starter-4b-sentence-builder",
    // Canonical self-maps (so reverse lookup & apply work consistently)
    "starter-4b-where-is-it-from": "starter-4b-where-is-it-from",
    "starter-4b-perfect-car": "starter-4b-perfect-car",
    "starter-4b-car-adjectives": "starter-4b-car-adjectives",
    "starter-4b-opposite-snap": "starter-4b-opposite-snap",
    "starter-4b-match-adjectives": "starter-4b-match-adjectives",
    "starter-4b-sound-match-picture": "starter-4b-sound-match-picture",
    "starter-4b-unscramble-adjectives": "starter-4b-unscramble-adjectives",
    "starter-4b-listen-write-adjectives": "starter-4b-listen-write-adjectives",
    "starter-4b-listen-write-plural": "starter-4b-listen-write-plural",
    "starter-4b-two-sounds-match": "starter-4b-two-sounds-match",
    "starter-4b-listen-and-say": "starter-4b-listen-and-say",
    "starter-4b-sentence-builder": "starter-4b-sentence-builder",
    "starter-4b-listen-and-write": "starter-4b-listen-and-write",
    "starter-4b-adjective-sentences": "starter-4b-adjective-sentences",

    // Starter · Practical English 1
    "starter-alphabet-flashcards": "starter-pe1-alphabet-flashcards",
    "starter-listen-choose": "starter-pe1-listen-choose",
    "starter-match-classroom-objects": "starter-pe1-match-classroom-objects",
    "starter-classroom-flashcards": "starter-pe1-classroom-flashcards",
    "starter-classroom-write": "starter-pe1-classroom-write",
    "starter-classroom-whats-this": "starter-pe1-classroom-whats-this",
    "starter-classroom-language-flashcards": "starter-pe1-classroom-language-flashcards",
    "starter-classroom-language-write": "starter-pe1-classroom-language-write",
    "starter-pe1-alphabet-flashcards": "starter-pe1-alphabet-flashcards",
    "starter-pe1-listen-choose": "starter-pe1-listen-choose",
    "starter-pe1-match-classroom-objects": "starter-pe1-match-classroom-objects",
    "starter-pe1-word-wheel-match": "starter-pe1-word-wheel-match",
    "starter-word-wheel-match": "starter-pe1-word-wheel-match",
    "starter-pe1-classroom-flashcards": "starter-pe1-classroom-flashcards",
    "starter-pe1-classroom-write": "starter-pe1-classroom-write",
    "starter-pe1-classroom-whats-this": "starter-pe1-classroom-whats-this",
    "starter-pe1-classroom-language-flashcards": "starter-pe1-classroom-language-flashcards",
    "starter-pe1-classroom-language-write": "starter-pe1-classroom-language-write",

    // Starter · Unit 2A games (old short ids → canonical course-render ids)
    "starter-pronouns-be-practice": "starter-2a-pronouns-be-practice",
    "starter-sentence-builder": "starter-2a-sentence-builder",
    "starter-statement-to-question": "starter-2a-statement-to-question",
    "starter-you-we-they-forms": "starter-2a-you-we-they-forms",
    "starter-2a-from-nationality": "starter-2a-from-nationality",
    "starter-2a-listen-nationalities": "starter-2a-listen-nationalities",
    "starter-2a-match-nationalities": "starter-2a-match-nationalities",
    "starter-2a-pronouns-be-practice": "starter-2a-pronouns-be-practice",
    "starter-2a-sentence-builder": "starter-2a-sentence-builder",
    "starter-2a-statement-to-question": "starter-2a-statement-to-question",
    "starter-2a-you-we-they-forms": "starter-2a-you-we-they-forms",
    "starter-2a-conversation-reading": "starter-2a-conversation-reading",
    "starter-2a-sentence-match": "starter-2a-sentence-match",
    "starter-2a-complete-be": "starter-2a-complete-be",
    "starter-2a-nationality-be": "starter-2a-nationality-be",
    "starter-2b-student-card": "starter-2b-student-card",
    "starter-2b-question-words": "starter-2b-question-words",
    "starter-2b-listen-repeat-qw": "starter-2b-listen-repeat-qw",
    "starter-2b-complete-questions": "starter-2b-complete-questions",

    // Unit 3A – Small Things & related
    "starter-3a-pictures-words-match": "starter-3a-pictures-words-match",
    "starter-3a-small-things": "starter-3a-pictures-words-match",
    "starter-3a-a-an-swipe": "starter-3a-a-an-swipe",
    "starter-3a-plural-s-sound-match": "starter-3a-plural-s-sound-match",
    "starter-3a-whats-in-your-bag": "starter-3a-whats-in-your-bag",
    "starter-3a-unscramble": "starter-3a-unscramble",
    "starter-3a-look-listen-write": "starter-3a-look-listen-write",
    "starter-3a-listen-number": "starter-3a-listen-number",
    "starter-3a-plural-match": "starter-3a-plural-match",
    "starter-3a-plurals-match": "starter-3a-plural-match",
    "starter-3a-sing-plur-match": "starter-3a-sing-plur-match",
    "starter-3a-singular-plural-match": "starter-3a-sing-plur-match",
    "starter-3a-sing-plur-sentences": "starter-3a-sing-plur-sentences",
    "starter-3a-make-plurals": "starter-3a-make-plurals",
    "starter-3a-listen-say-plural": "starter-3a-listen-say-plural",
    "starter-3a-listen-and-write": "starter-3a-listen-and-write",
    "starter-3a-what-is-it": "starter-3a-what-is-it",
    "starter-3a-q-and-a": "starter-3a-q-and-a",
    "starter-3a-ask-answer": "starter-3a-q-and-a",
    // Unit 3B – Souvenirs / this-that / questions
    "starter-3b-souvenirs-match": "starter-3b-souvenirs-match",
    "starter-3b-souvenirs-listen-choose": "starter-3b-souvenirs-listen-choose",
    "starter-3b-souvenirs-unscramble": "starter-3b-souvenirs-unscramble",
    "starter-3b-souvenirs-listen-write": "starter-3b-souvenirs-listen-write",
    "starter-3b-souvenirs-shop": "starter-3b-souvenirs-shop",
    "starter-3b-listen-match": "starter-3b-listen-match",
    "starter-3b-listen-complete": "starter-3b-listen-complete",
    "starter-3b-sentence-unscramble": "starter-3b-sentence-unscramble",
    "starter-3b-this-that-sentences": "starter-3b-this-that-sentences",
    "starter-3b-this-that-mix": "starter-3b-this-that-mix",
    "starter-3b-question-builder": "starter-3b-question-builder",
    "starter-3b-dialogue-completer": "starter-3b-dialogue-completer",

    // Starter · Unit 7B – Object pronouns & movie genres
    "starter-7b-pronouns-words": "starter-7b-words",
    "starter-7b-pronouns-sentences": "starter-7b-sentences",

    // Tactics For Listening
    "tfl-basic-u1-conversation-match": "tfl-basic-u1-conversation-match",
    "tfl-basic-u1-listen-choose": "tfl-basic-u1-listen-choose",
    "tfl-basic-u1-listen-number-pictures": "tfl-basic-u1-listen-number-pictures",
    "tfl-basic-u1-listen-predict": "tfl-basic-u1-listen-predict",
    "tfl-basic-u1-listen-spell-names": "tfl-basic-u1-listen-spell-names",
    "tfl-basic-u1-listen-how-know": "tfl-basic-u1-listen-how-know",
    "tfl-basic-u1-sentence-chips": "tfl-basic-u1-sentence-chips"
  };

  function loadJSON(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  function saveJSON(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {}
  }

  /** Per-player storage when name + class code are set (shared tablets). */
  function identitySuffix() {
    try {
      var name = (localStorage.getItem("laPlayerName") || "").trim().toLowerCase();
      var code = (localStorage.getItem("laClassCode") || "").trim().toUpperCase();
      // Name alone is enough; class code is optional extra scope
      if (name && code) return "::" + name + "::" + code;
      if (name) return "::" + name;
    } catch (e) {}
    return "";
  }

  function starsKey() {
    return STARS_KEY + identitySuffix();
  }

  function playsKey() {
    return PLAYS_KEY + identitySuffix();
  }

  function bestTimesKey() {
    return BEST_TIMES_KEY + identitySuffix();
  }

  function lastActivityKey() {
    return LAST_ACTIVITY_KEY + identitySuffix();
  }

  function practiceDaysKey() {
    return PRACTICE_DAYS_KEY + identitySuffix();
  }

  function localDateStr(input) {
    try {
      var d = input ? (input instanceof Date ? input : new Date(input)) : new Date();
      if (isNaN(d.getTime())) return "";
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1);
      var day = String(d.getDate());
      return y + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
    } catch (e) {
      return "";
    }
  }

  function prevLocalDateStr(dateStr) {
    var parts = String(dateStr || "").split("-");
    if (parts.length !== 3) return "";
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    d.setDate(d.getDate() - 1);
    return localDateStr(d);
  }

  function loadPracticeDays() {
    try {
      var raw = JSON.parse(localStorage.getItem(practiceDaysKey()) || "[]");
      if (!Array.isArray(raw)) return [];
      var seen = {};
      var out = [];
      raw.forEach(function (s) {
        if (typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !seen[s]) {
          seen[s] = true;
          out.push(s);
        }
      });
      out.sort();
      return out;
    } catch (e) {
      return [];
    }
  }

  function recordPracticeDay(tsOrDate) {
    try {
      var day = localDateStr(tsOrDate || Date.now());
      if (!day) return [];
      var days = loadPracticeDays();
      if (days.indexOf(day) === -1) {
        days.push(day);
        days.sort();
        if (days.length > 400) days = days.slice(days.length - 400);
        localStorage.setItem(practiceDaysKey(), JSON.stringify(days));
      }
      return days;
    } catch (e) {
      return [];
    }
  }

  function getStreak(extraDatesOrMs) {
    var seen = {};
    loadPracticeDays().forEach(function (d) { seen[d] = true; });
    if (Array.isArray(extraDatesOrMs)) {
      extraDatesOrMs.forEach(function (item) {
        if (!item) return;
        var ds = typeof item === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item)
          ? item
          : localDateStr(item);
        if (ds) seen[ds] = true;
      });
    }
    var days = Object.keys(seen).sort();
    var today = localDateStr(new Date());
    var yesterday = prevLocalDateStr(today);
    var practicedToday = !!seen[today];

    var current = 0;
    var cursor = practicedToday ? today : (seen[yesterday] ? yesterday : "");
    while (cursor && seen[cursor]) {
      current += 1;
      cursor = prevLocalDateStr(cursor);
    }

    var best = 0;
    var run = 0;
    var prev = "";
    days.forEach(function (d) {
      if (prev && prevLocalDateStr(d) === prev) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > best) best = run;
      prev = d;
    });

    return {
      current: current,
      best: Math.max(best, current),
      practicedToday: practicedToday,
      activeDays: days.length,
      days: days
    };
  }

  function saveLastActivity(info) {
    try {
      var ds = (document.body && document.body.dataset) ? document.body.dataset : {};
      var url = (info && info.url) || (location.pathname || "/");
      if (!url || /\/login\.html$/i.test(url)) return null;
      var rawTitle = (info && info.title) || (document.title ? document.title.split("|")[0].trim() : "");
      var payload = {
        url: url,
        title: String(rawTitle || "English Activity").slice(0, 120),
        subtitle: (info && info.subtitle) ? String(info.subtitle).slice(0, 120) : "",
        gameId: (info && info.gameId) || lastSavedGameId || "",
        course: (info && info.course) || ds.course || "",
        level: (info && info.level) || ds.level || "",
        unit: (info && info.unit) || ds.unit || "",
        lesson: (info && info.lesson) || ds.lesson || "",
        pe: (info && info.pe) || ds.pe || "",
        stars: (info && info.stars != null) ? Number(info.stars) : null,
        ts: Date.now()
      };
      if (!payload.subtitle && payload.course === "american-english-file" && payload.level) {
        var lvl = payload.level === "starter" ? "Starter" : ("Level " + payload.level);
        if (payload.pe) payload.subtitle = "AEF " + lvl + " · Practical English " + payload.pe;
        else if (payload.unit && payload.lesson) payload.subtitle = "AEF " + lvl + " · Unit " + payload.unit + String(payload.lesson).toUpperCase();
      }
      saveJSON(lastActivityKey(), payload);
      return payload;
    } catch (e) {
      return null;
    }
  }

  function getLastActivity() {
    try {
      var data = loadJSON(lastActivityKey());
      return data && data.url ? data : null;
    } catch (e) {
      return null;
    }
  }

  function loadStars() {
    return loadJSON(starsKey());
  }

  function loadPlays() {
    return loadJSON(playsKey());
  }

  function loadBestTimes() {
    return loadJSON(bestTimesKey());
  }

  function nowMs() {
    return (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  }

  function startTimer(fromFinish) {
    attemptStartedAt = nowMs();
    if (fromFinish) lastFinishTimerSyncAt = attemptStartedAt;
    return attemptStartedAt;
  }

  function getElapsed() {
    if (!attemptStartedAt) return 0;
    return Math.max(0, nowMs() - attemptStartedAt);
  }

  function stopTimer() {
    var ms = getElapsed();
    attemptStartedAt = 0;
    return ms;
  }

  function getLastGameId() {
    return lastSavedGameId;
  }

  function formatTime(ms) {
    ms = Number(ms);
    if (!isFinite(ms) || ms <= 0) return "";
    var totalSec = Math.max(1, Math.round(ms / 1000));
    var m = Math.floor(totalSec / 60);
    var s = totalSec % 60;
    if (m > 0) return m + ":" + (s < 10 ? "0" : "") + s;
    return s + "s";
  }

  function relatedIds(gameId) {
    var ids = [gameId];
    var parent = ALIASES[gameId];
    if (parent) {
      if (Array.isArray(parent)) {
        parent.forEach(function (p) {
          if (ids.indexOf(p) === -1) ids.push(p);
        });
      } else if (ids.indexOf(parent) === -1) {
        ids.push(parent);
      }
    }
    // Reverse lookup: any key that aliases *to* this gameId
    Object.keys(ALIASES).forEach(function (key) {
      var val = ALIASES[key];
      if (val === gameId || (Array.isArray(val) && val.indexOf(gameId) !== -1)) {
        if (ids.indexOf(key) === -1) ids.push(key);
      }
    });
    return ids;
  }

  function markFinishTimeHandled(gameId) {
    if (!gameId) return;
    var ts = Date.now();
    relatedIds(gameId).forEach(function (id) {
      finishHandledAt[id] = ts;
      if (pendingTimeFallback[id]) {
        clearTimeout(pendingTimeFallback[id]);
        delete pendingTimeFallback[id];
      }
    });
  }

  function scheduleFallbackTimeSave(gameId, isEligible, elapsedMs) {
    if (!gameId || !isEligible || !(elapsedMs >= 1000)) return;
    if (finishHandledAt[gameId] && (Date.now() - finishHandledAt[gameId]) < 2000) return;
    if (pendingTimeFallback[gameId]) clearTimeout(pendingTimeFallback[gameId]);
    pendingTimeFallback[gameId] = setTimeout(function () {
      delete pendingTimeFallback[gameId];
      if (finishHandledAt[gameId] && (Date.now() - finishHandledAt[gameId]) < 2000) return;
      saveBestTime(gameId, elapsedMs);
    }, 500);
  }

  function save(gameId, stars) {
    if (!gameId) return 0;
    lastSavedGameId = gameId;
    stars = Math.max(0, Math.min(3, Number(stars) || 0));
    var data = loadStars();
    var ids = relatedIds(gameId);
    var best = 0;
    ids.forEach(function (id) {
      var prev = Number(data[id] || 0);
      if (stars > prev) {
        data[id] = stars;
        best = stars;
      } else {
        best = Math.max(best, prev);
      }
    });
    saveJSON(starsKey(), data);
    recordPracticeDay();
    saveLastActivity({ gameId: gameId, stars: best });
    scheduleFallbackTimeSave(gameId, stars >= 2, getElapsed());
    fallbackProgress({ gameId: gameId, stars: stars, completed: true });
    return best;
  }

  function saveFromAccuracy(gameId, accuracyPercent) {
    if (!gameId) return 0;
    lastSavedGameId = gameId;
    var acc = Number(accuracyPercent) || 0;
    var stars = acc >= 90 ? 3 : acc >= 70 ? 2 : acc >= 40 ? 1 : 0;
    var best = save(gameId, stars);
    // Push to cloud progress for every game that records accuracy
    try {
      if (typeof global.LAProgressSave === "function") {
        global.LAProgressSave({
          gameId: gameId,
          accuracy: acc,
          stars: stars,
          completed: true
        });
      } else {
        fallbackProgress({ gameId: gameId, accuracy: acc, stars: stars, completed: true });
      }
    } catch (e) {
      fallbackProgress({ gameId: gameId, accuracy: acc, stars: stars, completed: true });
    }
    return best;
  }

  function saveFromScore(gameId, score, thresholds) {
    if (!gameId) return 0;
    lastSavedGameId = gameId;
    thresholds = thresholds || [1000, 600, 200];
    var stars = 0;
    if (score >= thresholds[0]) stars = 3;
    else if (score >= thresholds[1]) stars = 2;
    else if (score >= thresholds[2]) stars = 1;
    var best = save(gameId, stars);
    try {
      if (typeof global.LAProgressSave === "function") {
        global.LAProgressSave({
          gameId: gameId,
          score: Number(score) || 0,
          stars: stars,
          completed: true
        });
      }
    } catch (e) {}
    return best;
  }

  /** Save personal best time in ms (only lowers previous record). */
  function saveBestTime(gameId, timeMs) {
    var ms = Math.round(Number(timeMs) || 0);
    if (!gameId || !isFinite(ms) || ms < 500) return null;
    markFinishTimeHandled(gameId);
    var data = loadBestTimes();
    var ids = relatedIds(gameId);
    var prevBest = null;
    ids.forEach(function (id) {
      var val = Math.round(Number(data[id]) || 0);
      if (val > 0 && (prevBest === null || val < prevBest)) {
        prevBest = val;
      }
    });
    var isNewRecord = prevBest === null || ms < prevBest;
    var bestMs = isNewRecord ? ms : prevBest;
    if (isNewRecord) {
      ids.forEach(function (id) {
        data[id] = bestMs;
      });
      saveJSON(bestTimesKey(), data);
    }
    return {
      bestMs: bestMs,
      prevBestMs: prevBest,
      currentMs: ms,
      isNewRecord: isNewRecord,
      improvementMs: (prevBest !== null && isNewRecord) ? (prevBest - ms) : 0
    };
  }

  function getBestTime(gameId) {
    if (!gameId) return null;
    return bestTimeFor(gameId, loadBestTimes());
  }

  /** Increment times played for a game. Returns new total. */
  function recordPlay(gameId) {
    if (!gameId) return 0;
    lastSavedGameId = gameId;
    var data = loadPlays();
    var ids = relatedIds(gameId);
    var n = 0;
    ids.forEach(function (id) {
      n = Number(data[id] || 0) + 1;
      data[id] = n;
    });
    saveJSON(playsKey(), data);
    recordPracticeDay();
    try {
      if (typeof global.LAProgressSave === "function") {
        global.LAProgressSave({ gameId: gameId, playsDelta: 1, completed: false });
      }
    } catch (e) {}
    return n;
  }

  function getPlays(gameId) {
    if (!gameId) return 0;
    return bestPlaysFor(gameId, loadPlays());
  }

  function getStars(gameId) {
    if (!gameId) return 0;
    return bestStarsFor(gameId, loadStars());
  }

  function playLabel(n) {
    n = Number(n) || 0;
    if (n <= 0) return "Not played yet";
    if (n === 1) return "Played 1 time";
    return "Played " + n + " times";
  }

  function bestStarsFor(gameId, starsData) {
    var best = 0;
    relatedIds(gameId).forEach(function (id) {
      best = Math.max(best, Number(starsData[id] || 0));
    });
    return Math.max(0, Math.min(3, best));
  }

  function bestPlaysFor(gameId, playsData) {
    var best = 0;
    relatedIds(gameId).forEach(function (id) {
      best = Math.max(best, Number(playsData[id] || 0));
    });
    return best;
  }

  function bestTimeFor(gameId, bestData) {
    var best = null;
    relatedIds(gameId).forEach(function (id) {
      var val = Math.round(Number(bestData[id]) || 0);
      if (val > 0 && (best === null || val < best)) best = val;
    });
    return best;
  }

  /** Fire level from play count: >3 → 1, >6 → 2, ≥10 → 3 */
  function fireLevelFromPlays(plays) {
    plays = Number(plays) || 0;
    if (plays >= 10) return 3;
    if (plays > 6) return 2;
    if (plays > 3) return 1;
    return 0;
  }

  function apply(root) {
    var scope = root || document;
    var starsData = loadStars();
    var playsData = loadPlays();
    var bestTimesData = loadBestTimes();

    // Ensure fire/star + time badge CSS is present
    ensureStarStyles();

    scope.querySelectorAll(".game-stars[data-game]").forEach(function (el) {
      var id = el.getAttribute("data-game");
      var n = bestStarsFor(id, starsData);
      var plays = bestPlaysFor(id, playsData);
      var fire = fireLevelFromPlays(plays);

      el.querySelectorAll(".star").forEach(function (star) {
        var need = Number(star.getAttribute("data-n") || 0);
        // Performance stars
        if (need <= n) {
          star.classList.add("is-filled");
          star.textContent = "★";
        } else {
          star.classList.remove("is-filled");
          star.textContent = "☆";
        }
        // Fire layer (based on play count)
        if (need <= fire) {
          star.classList.add("on-fire");
          ensureParticles(star);
        } else {
          star.classList.remove("on-fire");
          removeParticles(star);
        }
      });

      var label = n + " of 3 stars";
      if (fire > 0) label += ", " + fire + " on fire";
      el.setAttribute("aria-label", label);
      el.setAttribute("data-fire", String(fire));

      // Auto-create .game-time badge inside .resource-card-footer if card markup doesn't already have one
      var footer = el.closest ? el.closest(".resource-card-footer") : null;
      if (footer && !footer.querySelector(".game-time[data-game]")) {
        var timeEl = document.createElement("span");
        timeEl.className = "game-time game-time-badge";
        timeEl.setAttribute("data-game", id);
        timeEl.hidden = true;
        timeEl.setAttribute("aria-label", "Best time");
        var playsSibling = footer.querySelector(".game-plays[data-game]");
        if (playsSibling) footer.insertBefore(timeEl, playsSibling);
        else footer.appendChild(timeEl);
      }
    });

    scope.querySelectorAll(".game-time[data-game]").forEach(function (el) {
      var id = el.getAttribute("data-game");
      var bestMs = bestTimeFor(id, bestTimesData);
      if (!bestMs) {
        el.hidden = true;
        el.textContent = "";
        el.removeAttribute("data-ms");
        el.removeAttribute("title");
        return;
      }
      var formatted = formatTime(bestMs);
      el.hidden = false;
      el.setAttribute("data-ms", String(bestMs));
      el.setAttribute("title", "Best time: " + formatted + " — Play again to beat it!");
      el.setAttribute("aria-label", "Best time " + formatted + ", play again to beat it");
      el.textContent = "⏱ " + formatted;
    });

    scope.querySelectorAll(".game-plays[data-game]").forEach(function (el) {
      var id = el.getAttribute("data-game");
      var n = bestPlaysFor(id, playsData);
      el.setAttribute("data-count", String(n));
      el.setAttribute("aria-label", playLabel(n));

      // Short badge format (e.g. "3" or "99+") — hide when never played
      if (el.getAttribute("data-format") === "short" || el.classList.contains("game-plays-badge")) {
        if (n <= 0) {
          el.hidden = true;
          el.textContent = "";
        } else {
          el.hidden = false;
          el.textContent = n > 99 ? "99+" : String(n);
        }
      } else {
        el.hidden = false;
        el.textContent = playLabel(n);
      }
    });
  }

  function ensureParticles(star) {
    if (star.querySelector(".la-particles")) return;
    var wrap = document.createElement("span");
    wrap.className = "la-particles";
    wrap.setAttribute("aria-hidden", "true");

    // Shared wind direction for this star (particles feel like the same breeze)
    // Positive = right, negative = left. Mild random bias.
    var wind = (Math.random() * 2 - 1) * 12; // -12px … +12px base drift
    wrap.style.setProperty("--wind", wind.toFixed(1) + "px");

    // Bright fire particles (fast, small, orange/yellow) – less affected by wind
    for (var i = 0; i < 6; i++) {
      var p = document.createElement("span");
      p.className = "la-particle la-particle--fire";
      p.style.setProperty("--d", (i * 0.18) + "s");
      p.style.setProperty("--x", (Math.random() * 10 - 5).toFixed(1) + "px");
      p.style.setProperty("--w", (wind * (0.35 + Math.random() * 0.3)).toFixed(1) + "px");
      wrap.appendChild(p);
    }

    // Soft smoke particles (slower, larger) – more strongly pushed by wind
    for (var j = 0; j < 5; j++) {
      var s = document.createElement("span");
      s.className = "la-particle la-particle--smoke";
      s.style.setProperty("--d", (j * 0.35 + 0.2) + "s");
      s.style.setProperty("--x", (Math.random() * 12 - 6).toFixed(1) + "px");
      s.style.setProperty("--s", (0.7 + Math.random() * 0.8).toFixed(2));
      s.style.setProperty("--w", (wind * (0.9 + Math.random() * 0.5)).toFixed(1) + "px");
      wrap.appendChild(s);
    }

    star.appendChild(wrap);
  }

  function removeParticles(star) {
    var wrap = star.querySelector(".la-particles");
    if (wrap) wrap.remove();
  }

  function ensureStarStyles() {
    if (document.getElementById("la-stars-css")) return;
    var style = document.createElement("style");
    style.id = "la-stars-css";
    style.textContent =
      ".game-stars{display:flex;gap:4px;margin:8px 0 4px;font-size:1.15rem;line-height:1}" +
      ".game-stars .star{opacity:.35;filter:grayscale(1);position:relative;display:inline-block;transition:color .25s,filter .25s,transform .25s}" +
      ".game-stars .star.is-filled,.game-stars .star.filled,.game-stars .star[data-filled=\"1\"]{opacity:1;filter:none;color:#fbbf24}" +
      ".game-stars .star.on-fire{opacity:1;filter:none;color:#ff6b1a;text-shadow:0 0 6px #ff3d00,0 0 12px #ff8c00}" +
      ".game-stars .star.on-fire::after{content:\"🔥\";position:absolute;left:50%;bottom:70%;transform:translateX(-50%) scale(.55);font-size:1em;pointer-events:none;animation:la-flame 0.7s ease-in-out infinite alternate;z-index:2}" +
      "@keyframes la-flame{0%{transform:translateX(-50%) scale(.5) translateY(0);opacity:.85}100%{transform:translateX(-50%) scale(.65) translateY(-3px);opacity:1}}" +
      /* Shared particle container */
      ".game-stars .star .la-particles{position:absolute;left:50%;bottom:50%;width:0;height:0;pointer-events:none;z-index:1}" +
      /* Fire particles – small, bright, mild wind drift */
      ".game-stars .star .la-particle--fire{position:absolute;width:3px;height:3px;border-radius:50%;background:radial-gradient(circle,#ffeb3b 0%,#ff6b1a 60%,transparent 100%);opacity:0;animation:la-particle-fire 1.4s ease-out infinite;animation-delay:var(--d,0s)}" +
      "@keyframes la-particle-fire{" +
        "0%{opacity:0;transform:translate(var(--x,0),0) scale(.4)}" +
        "15%{opacity:.95;transform:translate(calc(var(--x,0) + var(--w,0px)*0.25),-5px) scale(.9)}" +
        "55%{opacity:.6;transform:translate(calc(var(--x,0) + var(--w,0px)*0.7),-12px) scale(.5)}" +
        "100%{opacity:0;transform:translate(calc(var(--x,0) + var(--w,0px)),-20px) scale(.15)}" +
      "}" +
      /* Smoke particles – larger, softer, stronger wind curve */
      ".game-stars .star .la-particle--smoke{position:absolute;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle,rgba(220,220,220,.7) 0%,rgba(160,160,160,.35) 50%,transparent 100%);opacity:0;filter:blur(1px);animation:la-particle-smoke 2.8s ease-out infinite;animation-delay:var(--d,0s)}" +
      "@keyframes la-particle-smoke{" +
        "0%{opacity:0;transform:translate(var(--x,0),2px) scale(calc(var(--s,1)*0.45))}" +
        "18%{opacity:.55;transform:translate(calc(var(--x,0) + var(--w,0px)*0.3),-6px) scale(calc(var(--s,1)*0.75))}" +
        "50%{opacity:.35;transform:translate(calc(var(--x,0) + var(--w,0px)*0.75),-16px) scale(calc(var(--s,1)*1.05))}" +
        "100%{opacity:0;transform:translate(calc(var(--x,0) + var(--w,0px)*1.35),-32px) scale(calc(var(--s,1)*1.4))}" +
      "}" +
      ".resource-card .game-stars{justify-content:flex-start}" +
      ".resource-card--game .resource-card-footer{flex-wrap:wrap;row-gap:8px}" +
      ".resource-card--game .game-time-badge{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:22px;padding:0 8px;margin-left:auto;border-radius:999px;font-size:11px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.01em;line-height:1;white-space:nowrap;color:#0369a1;background:rgba(14,165,233,.10);border:1px solid rgba(14,165,233,.24);flex:0 0 auto}" +
      ".resource-card--game .game-time-badge[hidden]{display:none!important}" +
      ".resource-card--game .game-time-badge:not([hidden]) + .game-plays-badge{margin-left:0!important}" +
      "html[data-theme=\"dark\"] .resource-card--game .game-time-badge{color:#7dd3fc;background:rgba(56,189,248,.14);border-color:rgba(56,189,248,.28)}";
    document.head.appendChild(style);
  }

  /* ---------- Cloud progress bridge (logged-in students only) ----------
   * Games call LAProgressSave(payload) with real scores (LAFinish does this
   * automatically). Older pages that only call LAStars.save/saveFromAccuracy
   * are covered by a delayed fallback that is cancelled whenever a fuller
   * LAProgressSave arrives for the same game. Guests do nothing, load nothing,
   * and never see an error. progress.js (Supabase) loads on demand. */
  var PROGRESS_BASE = (function () {
    try {
      var cs = document.currentScript;
      if (cs && cs.src) return cs.src.replace(/[^\/]*$/, "");
    } catch (e) {}
    return "/learningarcade/";
  })();
  var progressLoad = null;
  var pendingFallback = {};
  var lastExplicit = {};

  function maybeLoggedIn() {
    try {
      if (global.LAAuth && typeof LAAuth.isLoggedIn === "function" && LAAuth.isLoggedIn()) return true;
      if (global.LAAuth && typeof LAAuth.currentUser === "function" && LAAuth.currentUser()) return true;
      return !!(localStorage.getItem("cookieFallback") || localStorage.getItem("laAuthSession"));
    } catch (e) { return false; }
  }

  function injectScript(src) {
    return new Promise(function (resolve, reject) {
      var el = document.createElement("script");
      el.src = src;
      el.async = true;
      el.onload = resolve;
      el.onerror = reject;
      document.head.appendChild(el);
    });
  }

  function loadProgress() {
    if (global.LAProgress) return Promise.resolve(global.LAProgress);
    if (!PROGRESS_BASE) return Promise.resolve(null);
    if (!progressLoad) {
      progressLoad = injectScript(PROGRESS_BASE + "progress.js")
        .then(function () { return global.LAProgress || null; })
        .catch(function () { progressLoad = null; return null; });
    }
    return progressLoad;
  }

  global.LAProgressSave = function (payload) {
    try {
      var id = payload && payload.gameId;
      if (!id) return Promise.resolve({ ok: false, skipped: "missing-gameId" });
      lastExplicit[id] = Date.now();
      if (pendingFallback[id]) { clearTimeout(pendingFallback[id]); delete pendingFallback[id]; }
      if (!maybeLoggedIn()) return Promise.resolve({ ok: false, skipped: "not-logged-in" });
      return loadProgress()
        .then(function (P) { return P ? P.save(payload) : { ok: false, skipped: "unavailable" }; })
        .catch(function () { return { ok: false }; });
    } catch (e) {
      return Promise.resolve({ ok: false });
    }
  };

  function fallbackProgress(payload) {
    try {
      var id = payload && payload.gameId;
      if (!id || !maybeLoggedIn()) return;
      if (pendingFallback[id]) clearTimeout(pendingFallback[id]);
      pendingFallback[id] = setTimeout(function () {
        delete pendingFallback[id];
        if (Date.now() - (lastExplicit[id] || 0) < 8000) return; // a fuller save already happened
        loadProgress().then(function (P) { if (P) P.save(payload); }).catch(function () {});
      }, 1500);
    } catch (e) {}
  }

  global.LAStars = {
    KEY: STARS_KEY,
    PLAYS_KEY: PLAYS_KEY,
    BEST_TIMES_KEY: BEST_TIMES_KEY,
    ALIASES: ALIASES,
    load: loadStars,
    loadPlays: loadPlays,
    loadBestTimes: loadBestTimes,
    save: save,
    saveFromAccuracy: saveFromAccuracy,
    saveFromScore: saveFromScore,
    saveBestTime: saveBestTime,
    getBestTime: getBestTime,
    formatTime: formatTime,
    startTimer: startTimer,
    stopTimer: stopTimer,
    getElapsed: getElapsed,
    getLastGameId: getLastGameId,
    markFinishTimeHandled: markFinishTimeHandled,
    recordPlay: recordPlay,
    getPlays: getPlays,
    getStars: getStars,
    playLabel: playLabel,
    apply: apply,
    saveLastActivity: saveLastActivity,
    getLastActivity: getLastActivity,
    recordPracticeDay: recordPracticeDay,
    loadPracticeDays: loadPracticeDays,
    getStreak: getStreak,
    identitySuffix: identitySuffix,
    starsKey: starsKey,
    playsKey: playsKey,
    bestTimesKey: bestTimesKey,
  };

  /**
   * Compatibility helper used by several Unit 4B games (and possibly others).
   * Signature: laStars(gameId, score, total)
   * Converts score/total → accuracy, records a play, and saves best stars.
   * Mode-suffixed IDs (e.g. "...-write") are aliased to the parent card.
   */
  global.laStars = function (gameId, score, total) {
    if (!gameId) return;
    var s = Number(score) || 0;
    var t = Number(total) || 0;
    var acc = t > 0 ? (s / t) * 100 : 0;
    recordPlay(gameId);
    saveFromAccuracy(gameId, acc);
    if (t > 0) global.LAProgressSave({ gameId: gameId, score: s, maxScore: t, accuracy: acc, completed: true });
  };

  // Reset fallback attempt timer when user clicks Play Again / Start on non-LAFinish games
  document.addEventListener("click", function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
    if (!btn) return;
    if (nowMs() - lastFinishTimerSyncAt < 80) return;
    var id = btn.id || "";
    var txt = (btn.textContent || "").trim().toLowerCase();
    if (
      id === "restart" ||
      id === "againBtn" ||
      id === "ua-again" ||
      id === "pc-again" ||
      btn.classList.contains("u3-restart") ||
      btn.hasAttribute("data-restart") ||
      /^(play again|restart|try again|start game|start)$/.test(txt)
    ) {
      startTimer(false);
    }
  }, true);

  /* ---------- Cloud sync: stars + plays from the student's account ----------
   * Stars and play counts are kept per device in localStorage, so a student
   * who signs in on a new device would see none. Once per page load, for a
   * logged-in student, merge the account's best values into the local copy
   * (a local value is never lowered) and refresh the cards. */
  var cloudSyncStarted = false;

  function syncFromCloud() {
    if (cloudSyncStarted) return;
    if (!maybeLoggedIn() || !identitySuffix()) return;
    cloudSyncStarted = true;
    loadProgress()
      .then(function (P) {
        if (!P || typeof P.getMine !== "function") {
          cloudSyncStarted = false;
          return null;
        }
        return P.getMine();
      })
      .then(function (rows) {
        if (!rows || !rows.length) return;
        var stars = loadStars();
        var plays = loadPlays();
        var changed = false;
        rows.forEach(function (r) {
          var id = r.gameId || r.game_id;
          if (!id) return;
          var s = Math.max(0, Math.min(3, Number(r.stars) || 0));
          if (s > Number(stars[id] || 0)) { stars[id] = s; changed = true; }
          var p = Math.max(0, Number(r.plays) || 0);
          if (p > Number(plays[id] || 0)) { plays[id] = p; changed = true; }
        });
        if (changed) {
          saveJSON(starsKey(), stars);
          saveJSON(playsKey(), plays);
          apply();
        }
      })
      .catch(function () {});
  }

  function boot() {
    apply();
    syncFromCloud();
    try {
      var ds = document.body && document.body.dataset ? document.body.dataset : {};
      if (ds.type === "game" || ds.type === "games" || ds.type === "lesson") {
        saveLastActivity({});
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  window.addEventListener("pageshow", boot);
})(window);

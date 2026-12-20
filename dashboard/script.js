/* =========================================================
   Mr. Sheyhaki — Teacher & Student Progress Hub
   Reads real local progress (LAStars + MSMistakes), merges
   optional Supabase cloud records when signed in, and lets
   teachers import exported student snapshots + build ?hw= links.
   ========================================================= */
(function () {
  "use strict";

  var SNAPSHOTS_KEY = "msTeacherSnapshotsV1";
  var NAME_KEY = "laPlayerName";
  var SKILLS = ["Grammar", "Vocabulary", "Listening", "Speaking", "Reading", "Writing", "Pronunciation"];

  var state = {
    view: "student",
    index: [],
    byGameId: {},
    student: {
      name: "",
      stars: {},
      plays: {},
      mistakes: [],
      practiceDays: [],
      streak: { current: 0, best: 0, activeDays: 0 },
      cloudRows: [],
      lastSync: "Local browser progress"
    },
    teacher: {
      cloudStudents: [],
      imported: loadSnapshots(),
      hwSelected: []
    }
  };

  function $(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var toastTimer = 0;
  function toast(msg) {
    var el = $("phToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 2400);
  }

  function inferGameIdFromUrl(url) {
    var clean = String(url || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
    var mStarter = clean.match(/^\/resources\/american-english-file\/([^/]+)\/unit-(\d+)\/([ab])\/games\/([^/]+)$/);
    if (mStarter) return mStarter[1] + "-" + mStarter[2] + mStarter[3] + "-" + mStarter[4];
    var mPe = clean.match(/^\/resources\/american-english-file\/([^/]+)\/practical-english-(\d+)\/games\/([^/]+)$/);
    if (mPe) return mPe[1] + "-pe" + mPe[2] + "-" + mPe[3];
    var mT2t = clean.match(/^\/resources\/teen-2-teen\/(\d+)\/unit-0?(\d+)\/games\/([^/]+)$/);
    if (mT2t) return "t2t" + mT2t[1] + "-u" + mT2t[2] + "-" + mT2t[3];
    var mTfl = clean.match(/^\/resources\/tactics-for-listening\/([^/]+)\/unit-0?(\d+)\/games\/([^/]+)$/);
    if (mTfl) return "tfl-" + mTfl[1] + "-u" + mTfl[2] + "-" + mTfl[3];
    var parts = clean.split("/").filter(Boolean);
    return parts.slice(-2).join("-");
  }

  function parseCourseFromEntry(entry) {
    var raw = String(entry.c || "").trim();
    if (!raw) return "Other";
    return raw.split("·")[0].trim() || raw;
  }

  function parseUnitFromEntry(entry) {
    var raw = String(entry.c || "").trim();
    return raw || "General";
  }

  function inferSkill(entry, id) {
    var s = String(entry && entry.s || "").trim();
    if (SKILLS.indexOf(s) !== -1) return s;
    var low = String(id || "").toLowerCase();
    if (/pronunciation|plural-s|sound-wheel|three-sounds/.test(low)) return "Pronunciation";
    if (/listen|dictation|sound-match|tfl-/.test(low)) return "Listening";
    if (/speak|say-|roleplay|repeat/.test(low)) return "Speaking";
    if (/reading|read-/.test(low)) return "Reading";
    if (/writing|write-|unscramble|spell/.test(low)) return "Writing";
    if (/vocab|flashcard|match|clothes|food|travel|small-things|opposite/.test(low)) return "Vocabulary";
    if (/grammar|be-verbs|verb|continuous|plural|question|there-is|was-were|a-an/.test(low)) return "Grammar";
    return "Vocabulary";
  }

  function formatDateShort(ts) {
    if (!ts) return "—";
    var d = new Date(ts);
    if (isNaN(d.getTime())) return "—";
    var now = Date.now();
    var days = Math.floor((now - d.getTime()) / 86400000);
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return days + "d ago";
    return d.toISOString().slice(0, 10);
  }

  function loadSnapshots() {
    try {
      var arr = JSON.parse(localStorage.getItem(SNAPSHOTS_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveSnapshots(list) {
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function readLocalStudentData() {
    var stars = {};
    var plays = {};
    var days = [];
    var streak = { current: 0, best: 0, activeDays: 0 };
    try {
      if (window.LAStars) {
        stars = LAStars.load() || {};
        plays = LAStars.loadPlays() || {};
        days = LAStars.loadPracticeDays() || [];
        streak = LAStars.getStreak() || streak;
      } else {
        stars = JSON.parse(localStorage.getItem("laGameStars") || "{}");
        plays = JSON.parse(localStorage.getItem("laGamePlays") || "{}");
        days = JSON.parse(localStorage.getItem("laPracticeDays") || "[]");
      }
    } catch (e) {}

    var mistakes = [];
    try {
      if (window.MSMistakes && typeof MSMistakes.list === "function") {
        mistakes = MSMistakes.list();
      } else {
        var rawM = JSON.parse(localStorage.getItem("ms-mistakes-v1") || "[]");
        mistakes = Array.isArray(rawM) ? rawM : [];
      }
    } catch (e) {}

    var name = "";
    try {
      name = (localStorage.getItem(NAME_KEY) || "").trim();
    } catch (e) {}

    state.student.name = name;
    state.student.stars = stars;
    state.student.plays = plays;
    state.student.mistakes = mistakes;
    state.student.practiceDays = days;
    state.student.streak = streak;
  }

  async function loadSearchIndex() {
    try {
      var res = await fetch("/search-index.json", { cache: "force-cache" });
      if (!res.ok) return;
      var data = await res.json();
      if (!Array.isArray(data)) return;
      state.index = data.filter(function (it) {
        return it && it.u && (/\/games\//.test(it.u) || /^\/learningarcade\//.test(it.u) || /^\/topics\//.test(it.u));
      });
      var map = {};
      state.index.forEach(function (it) {
        var id = inferGameIdFromUrl(it.u);
        if (id) map[id] = it;
      });
      state.byGameId = map;
      populateCourseFilter();
    } catch (e) {}
  }

  function populateCourseFilter() {
    var sel = $("courseFilterSelect");
    if (!sel) return;
    var counts = {};
    state.index.forEach(function (it) {
      var c = parseCourseFromEntry(it);
      counts[c] = (counts[c] || 0) + 1;
    });
    var sorted = Object.keys(counts).sort();
    sel.innerHTML = '<option value="all">All Courses (' + state.index.length + ')</option>' +
      sorted.map(function (c) {
        return '<option value="' + esc(c) + '">' + esc(c) + ' (' + counts[c] + ')</option>';
      }).join("");
  }

  function mergedGameMap() {
    var out = {};
    Object.keys(state.student.stars || {}).forEach(function (id) {
      out[id] = {
        id: id,
        stars: Math.max(0, Math.min(3, Number(state.student.stars[id]) || 0)),
        plays: Number(state.student.plays[id]) || 0,
        lastAt: 0,
        title: ""
      };
    });
    Object.keys(state.student.plays || {}).forEach(function (id) {
      if (!out[id]) {
        out[id] = {
          id: id,
          stars: 0,
          plays: Number(state.student.plays[id]) || 0,
          lastAt: 0,
          title: ""
        };
      }
    });
    (state.student.cloudRows || []).forEach(function (r) {
      var id = r.gameId || r.game_id;
      if (!id) return;
      var cur = out[id] || { id: id, stars: 0, plays: 0, lastAt: 0, title: "" };
      cur.stars = Math.max(cur.stars, Number(r.stars) || 0);
      cur.plays = Math.max(cur.plays, Number(r.plays) || 0);
      cur.lastAt = Math.max(cur.lastAt, Number(r.lastPlayedAt) || 0);
      cur.title = cur.title || r.gameName || r.game_name || "";
      out[id] = cur;
    });
    return out;
  }

  function prettyTitle(id, rowTitle) {
    var entry = state.byGameId[id];
    if (entry && entry.t) return entry.t;
    if (rowTitle) return rowTitle;
    return String(id || "Game")
      .replace(/^(starter|1|2|3)-\d+[ab]?-/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
  }

  function renderStudent() {
    var map = mergedGameMap();
    var ids = Object.keys(map);
    var totalStars = 0;
    var mastered = 0;
    var totalPlays = 0;

    ids.forEach(function (id) {
      var g = map[id];
      totalStars += g.stars;
      if (g.stars >= 3) mastered += 1;
      totalPlays += g.plays;
    });

    var streak = state.student.streak || { current: 0, best: 0 };
    var mistakes = state.student.mistakes || [];

    $("kpiTotalStars").textContent = String(totalStars);
    $("kpiStarsFoot").textContent = mastered + (mastered === 1 ? " game" : " games") + " at 3 stars";
    $("kpiGamesPlayed").textContent = String(ids.length);
    $("kpiPlaysFoot").textContent = totalPlays + " total runs";
    $("kpiStreak").textContent = (streak.current || 0) + "d";
    $("kpiStreakFoot").textContent = "Best: " + (streak.best || 0) + " days";
    $("kpiMistakes").textContent = String(mistakes.length);
    $("kpiMistakesFoot").textContent = mistakes.length ? "Ready in Smart Review" : "All caught up";
    $("syncStatusText").textContent = state.student.lastSync;

    if (state.student.name) {
      $("studentHeading").textContent = state.student.name + "'s Progress";
      if (document.activeElement !== $("studentNameInput")) {
        $("studentNameInput").value = state.student.name;
      }
    }

    renderSkills(map);
    renderHeatmap();
    renderUnitMastery(map);
    renderWeakSpots(map, mistakes);
    renderRecentGames(map);
  }

  function renderSkills(map) {
    var wrap = $("skillsList");
    var buckets = {};
    SKILLS.forEach(function (s) {
      buckets[s] = { earned: 0, possible: 0, played: 0, totalGames: 0 };
    });

    var seenIds = {};
    state.index.forEach(function (entry) {
      var id = inferGameIdFromUrl(entry.u);
      var skill = inferSkill(entry, id);
      if (!buckets[skill]) return;
      buckets[skill].totalGames += 1;
      if (map[id]) {
        seenIds[id] = true;
        buckets[skill].played += 1;
        buckets[skill].earned += map[id].stars;
        buckets[skill].possible += 3;
      }
    });

    Object.keys(map).forEach(function (id) {
      if (seenIds[id]) return;
      var skill = inferSkill(state.byGameId[id], id);
      if (!buckets[skill]) return;
      buckets[skill].played += 1;
      buckets[skill].earned += map[id].stars;
      buckets[skill].possible += 3;
    });

    var activeSkills = 0;
    wrap.innerHTML = SKILLS.map(function (skill) {
      var b = buckets[skill];
      if (b.played > 0) activeSkills += 1;
      var pct = b.possible > 0 ? Math.round((b.earned / b.possible) * 100) : 0;
      var cls = pct >= 80 ? "is-ok" : pct >= 45 ? "" : b.played > 0 ? "is-warn" : "";
      var stat = b.played > 0
        ? (pct + "% · " + b.earned + "/" + b.possible + " ★ · " + b.played + " played")
        : ("Not started · " + b.totalGames + " available");
      return (
        '<div class="ph-bar-row">' +
          '<div class="ph-bar-top">' +
            '<span class="ph-bar-name">' + esc(skill) + '</span>' +
            '<span class="ph-bar-stat">' + esc(stat) + '</span>' +
          '</div>' +
          '<div class="ph-bar-track">' +
            '<div class="ph-bar-fill ' + cls + '" style="width:' + pct + '%"></div>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    $("skillsSummaryMeta").textContent = activeSkills + " of " + SKILLS.length + " skills practiced";
  }

  function renderHeatmap() {
    var grid = $("heatmapGrid");
    var daysSet = {};
    (state.student.practiceDays || []).forEach(function (d) {
      daysSet[d] = true;
    });
    var today = new Date();
    var activeCount = 0;
    var cells = [];
    for (var i = 29; i >= 0; i--) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      var iso = d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
      var on = !!daysSet[iso];
      if (on) activeCount += 1;
      cells.push(
        '<span class="ph-heat-cell' + (on ? " is-on" : "") + (i === 0 ? " is-today" : "") + '" ' +
        'title="' + iso + (on ? " — Practiced" : " — No practice") + '"></span>'
      );
    }
    grid.innerHTML = cells.join("");
    $("activitySummaryMeta").textContent = activeCount + " active days in last 30";
  }

  function renderUnitMastery(map) {
    var body = $("unitMasteryBody");
    var courseFilter = $("courseFilterSelect").value;
    var query = ($("unitSearchInput").value || "").trim().toLowerCase();

    var units = {};
    state.index.forEach(function (entry) {
      var course = parseCourseFromEntry(entry);
      if (courseFilter !== "all" && course !== courseFilter) return;
      var unit = parseUnitFromEntry(entry);
      if (query && unit.toLowerCase().indexOf(query) === -1 && String(entry.t || "").toLowerCase().indexOf(query) === -1) {
        return;
      }
      var id = inferGameIdFromUrl(entry.u);
      var uKey = unit;
      if (!units[uKey]) {
        units[uKey] = {
          name: unit,
          url: entry.u,
          total: 0,
          played: 0,
          stars: 0
        };
      }
      units[uKey].total += 1;
      if (map[id]) {
        units[uKey].played += 1;
        units[uKey].stars += map[id].stars;
      }
    });

    var list = Object.keys(units).map(function (k) { return units[k]; });
    // Put units with progress first, then alphabetical
    list.sort(function (a, b) {
      if ((b.played > 0) !== (a.played > 0)) return b.played > 0 ? 1 : -1;
      if (b.played !== a.played) return b.played - a.played;
      return a.name.localeCompare(b.name);
    });

    $("unitSummaryMeta").textContent = list.length + " units shown";

    if (!list.length) {
      body.innerHTML = '<div class="ph-empty"><p>No matching units found.</p></div>';
      return;
    }

    body.innerHTML = list.slice(0, 30).map(function (u) {
      var maxStars = u.total * 3;
      var pct = maxStars ? Math.round((u.stars / maxStars) * 100) : 0;
      var cls = pct >= 80 ? "is-ok" : pct >= 35 ? "" : u.played > 0 ? "is-warn" : "";
      var unitHref = u.url.replace(/games\/[^/]+\/?$/, "games/");
      return (
        '<a class="ph-unit-item" href="' + esc(unitHref) + '">' +
          '<div class="ph-unit-top">' +
            '<span class="ph-unit-name">' + esc(u.name) + '</span>' +
            '<span class="ph-unit-meta">' + u.played + '/' + u.total + ' · ' + u.stars + '★</span>' +
          '</div>' +
          '<div class="ph-bar-track">' +
            '<div class="ph-bar-fill ' + cls + '" style="width:' + pct + '%"></div>' +
          '</div>' +
        '</a>'
      );
    }).join("");
  }

  function renderWeakSpots(map, mistakes) {
    var wrap = $("weakList");
    var rows = [];

    mistakes.slice(0, 6).forEach(function (m) {
      rows.push({
        title: m.prompt || m.answer,
        meta: (m.unit || m.gameTitle || "Mistake") + " · Missed " + (m.misses || 1) + "×",
        right: "Review",
        href: "/review/",
        cls: "ph-state-bad"
      });
    });

    var lowGames = Object.keys(map)
      .map(function (id) { return map[id]; })
      .filter(function (g) { return g.stars < 3; })
      .sort(function (a, b) { return a.stars - b.stars || b.plays - a.plays; })
      .slice(0, Math.max(0, 8 - rows.length));

    lowGames.forEach(function (g) {
      var entry = state.byGameId[g.id];
      rows.push({
        title: prettyTitle(g.id, g.title),
        meta: (entry && entry.c ? entry.c : g.id) + " · " + g.plays + (g.plays === 1 ? " run" : " runs"),
        right: g.stars + "/3 ★",
        href: entry && entry.u ? entry.u : "/",
        cls: g.stars === 0 ? "ph-state-bad" : "ph-state-warn"
      });
    });

    if (!rows.length) {
      wrap.innerHTML = '<div class="ph-empty"><p>No weak spots yet. Play any game or take the <a href="/level-check/" class="ph-inline-link">2-Minute Level Check</a> to start tracking.</p></div>';
      return;
    }

    wrap.innerHTML = rows.map(function (r) {
      return (
        '<a class="ph-list-row" href="' + esc(r.href) + '">' +
          '<div class="ph-list-row-main">' +
            '<div class="ph-list-title">' + esc(r.title) + '</div>' +
            '<div class="ph-list-meta">' + esc(r.meta) + '</div>' +
          '</div>' +
          '<span class="ph-list-right ' + r.cls + '">' + esc(r.right) + '</span>' +
        '</a>'
      );
    }).join("");
  }

  function renderRecentGames(map) {
    var body = $("recentGamesBody");
    var list = Object.keys(map).map(function (id) { return map[id]; });
    list.sort(function (a, b) {
      return (b.lastAt - a.lastAt) || (b.plays - a.plays) || (b.stars - a.stars);
    });
    $("recentCountMeta").textContent = list.length + (list.length === 1 ? " entry" : " entries");

    if (!list.length) {
      body.innerHTML = '<tr><td colspan="4" style="color:var(--ph-ink-3);text-align:center;padding:24px;">Play a game to populate your history.</td></tr>';
      return;
    }

    body.innerHTML = list.slice(0, 12).map(function (g) {
      var entry = state.byGameId[g.id];
      var title = prettyTitle(g.id, g.title);
      var skill = inferSkill(entry, g.id);
      var url = entry && entry.u ? entry.u : "#";
      var starText = g.stars + " / 3";
      return (
        '<tr>' +
          '<td>' + (url !== "#" ? '<a href="' + esc(url) + '">' + esc(title) + '</a>' : esc(title)) + '</td>' +
          '<td style="color:var(--ph-ink-3)">' + esc(skill) + '</td>' +
          '<td class="is-num">' + starText + '</td>' +
          '<td class="is-num">' + g.plays + '</td>' +
        '</tr>'
      );
    }).join("");
  }

  /* ---------- Snapshots & Exports ---------- */
  function buildStudentSnapshot() {
    readLocalStudentData();
    var map = mergedGameMap();
    var games = Object.keys(map).map(function (id) {
      var g = map[id];
      var entry = state.byGameId[id];
      return {
        id: id,
        title: prettyTitle(id, g.title),
        skill: inferSkill(entry, id),
        unit: entry && entry.c ? entry.c : "",
        stars: g.stars,
        plays: g.plays
      };
    });
    var totalStars = games.reduce(function (s, g) { return s + g.stars; }, 0);
    var weakCount = {};
    games.filter(function (g) { return g.stars < 2; }).forEach(function (g) {
      weakCount[g.skill] = (weakCount[g.skill] || 0) + 1;
    });
    (state.student.mistakes || []).forEach(function (m) {
      var sk = inferSkill(null, m.gameId || m.unit);
      weakCount[sk] = (weakCount[sk] || 0) + 1;
    });
    var weakArea = Object.keys(weakCount).sort(function (a, b) {
      return weakCount[b] - weakCount[a];
    })[0] || "—";

    return {
      version: 1,
      type: "ms-student-snapshot",
      name: ($("studentNameInput").value || state.student.name || "Student").trim().slice(0, 60),
      exportedAt: Date.now(),
      totalStars: totalStars,
      gamesPlayed: games.length,
      streak: (state.student.streak && state.student.streak.current) || 0,
      mistakesCount: (state.student.mistakes || []).length,
      weakArea: weakArea,
      games: games,
      mistakes: (state.student.mistakes || []).slice(0, 20).map(function (m) {
        return {
          prompt: m.prompt,
          unit: m.unit || m.gameTitle || "",
          misses: m.misses || 1
        };
      })
    };
  }

  function downloadBlob(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function csvCell(val) {
    var s = String(val == null ? "" : val);
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    if (state.view === "teacher") {
      var roster = combinedTeacherRoster();
      var lines = [["Student", "Source", "Stars", "Games Played", "Streak Days", "Mistakes", "Weak Area", "Last Active"].map(csvCell).join(",")];
      roster.forEach(function (r) {
        lines.push([r.name, r.source, r.totalStars, r.gamesPlayed, r.streak, r.mistakesCount, r.weakArea, formatDateShort(r.exportedAt)].map(csvCell).join(","));
      });
      downloadBlob("class-progress.csv", lines.join("\n"), "text/csv;charset=utf-8");
      toast("Exported class CSV");
      return;
    }

    var snap = buildStudentSnapshot();
    var rows = [["Game ID", "Title", "Skill", "Unit", "Stars", "Plays"].map(csvCell).join(",")];
    snap.games.forEach(function (g) {
      rows.push([g.id, g.title, g.skill, g.unit, g.stars, g.plays].map(csvCell).join(","));
    });
    downloadBlob("student-progress.csv", rows.join("\n"), "text/csv;charset=utf-8");
    toast("Exported student CSV");
  }

  /* ---------- Teacher View ---------- */
  function combinedTeacherRoster() {
    var all = [];
    (state.teacher.cloudStudents || []).forEach(function (s) {
      all.push(Object.assign({ source: "Classroom" }, s));
    });
    (state.teacher.imported || []).forEach(function (s, idx) {
      all.push(Object.assign({ source: "Imported", _importIdx: idx }, s));
    });
    return all;
  }

  function renderTeacher() {
    var all = combinedTeacherRoster();
    var query = ($("teacherSearchInput").value || "").trim().toLowerCase();
    var sortKey = $("teacherSortSelect").value;
    var now = Date.now();
    var sevenDays = 7 * 86400000;

    var active7 = 0;
    var starSum = 0;
    var gamesSum = 0;
    var needAttn = 0;

    all.forEach(function (s) {
      starSum += Number(s.totalStars) || 0;
      gamesSum += Number(s.gamesPlayed) || 0;
      var recent = s.exportedAt && (now - s.exportedAt) <= sevenDays;
      if (recent) active7 += 1;
      if (!recent || (s.mistakesCount || 0) >= 3) needAttn += 1;
    });

    $("tkpiStudents").textContent = String(all.length);
    $("tkpiSourceFoot").textContent = state.teacher.cloudStudents.length + " cloud · " + state.teacher.imported.length + " imported";
    $("tkpiActive").textContent = String(active7);
    $("tkpiActiveFoot").textContent = all.length ? Math.round((active7 / all.length) * 100) + "% of class" : "0% of class";
    $("tkpiAvgStars").textContent = all.length ? String(Math.round(starSum / all.length)) : "0";
    $("tkpiAvgGames").textContent = all.length ? Math.round(gamesSum / all.length) + " avg games played" : "0 avg games played";
    $("tkpiAttention").textContent = String(needAttn);
    $("clearSnapshotsBtn").hidden = state.teacher.imported.length === 0;

    var filtered = all.filter(function (s) {
      return !query || String(s.name || "").toLowerCase().indexOf(query) !== -1;
    });

    filtered.sort(function (a, b) {
      if (sortKey === "games-desc") return (b.gamesPlayed || 0) - (a.gamesPlayed || 0);
      if (sortKey === "mistakes-desc") return (b.mistakesCount || 0) - (a.mistakesCount || 0);
      if (sortKey === "streak-desc") return (b.streak || 0) - (a.streak || 0);
      if (sortKey === "name-asc") return String(a.name || "").localeCompare(String(b.name || ""));
      return (b.totalStars || 0) - (a.totalStars || 0);
    });

    $("classFilterMeta").textContent = filtered.length + " of " + all.length + " students";
    $("teacherRosterEmpty").hidden = all.length > 0;
    $("teacherTableWrap").hidden = all.length === 0;

    var body = $("teacherRosterBody");
    body.innerHTML = filtered.map(function (s) {
      var mCls = (s.mistakesCount || 0) >= 3 ? "ph-state-bad" : (s.mistakesCount || 0) > 0 ? "ph-state-warn" : "";
      var removeBtn = s.source === "Imported"
        ? '<button type="button" class="ph-row-remove" data-rm-import="' + s._importIdx + '" aria-label="Remove ' + esc(s.name) + '">Remove</button>'
        : "";
      return (
        '<tr>' +
          '<td><strong>' + esc(s.name || "Student") + '</strong></td>' +
          '<td style="color:var(--ph-ink-3)">' + esc(s.source) + '</td>' +
          '<td class="is-num">' + (Number(s.totalStars) || 0) + '</td>' +
          '<td class="is-num">' + (Number(s.gamesPlayed) || 0) + '</td>' +
          '<td class="is-num">' + (Number(s.streak) || 0) + 'd</td>' +
          '<td class="is-num ' + mCls + '">' + (Number(s.mistakesCount) || 0) + '</td>' +
          '<td style="color:var(--ph-ink-2)">' + esc(s.weakArea || "—") + '</td>' +
          '<td class="is-num">' + esc(formatDateShort(s.exportedAt)) + '</td>' +
          '<td style="text-align:right">' + removeBtn + '</td>' +
        '</tr>'
      );
    }).join("");

    body.querySelectorAll("[data-rm-import]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-rm-import"));
        if (!isNaN(idx)) {
          state.teacher.imported.splice(idx, 1);
          saveSnapshots(state.teacher.imported);
          renderTeacher();
        }
      });
    });

    renderClassWeakSpots(all);
  }

  function renderClassWeakSpots(all) {
    var wrap = $("classWeakList");
    var agg = {};
    all.forEach(function (s) {
      (s.games || []).forEach(function (g) {
        if ((Number(g.stars) || 0) < 2) {
          var key = g.id || g.title;
          if (!agg[key]) agg[key] = { title: g.title || g.id, unit: g.unit || g.skill || "", count: 0 };
          agg[key].count += 1;
        }
      });
      (s.mistakes || []).forEach(function (m) {
        var k = "m:" + (m.prompt || "").toLowerCase().slice(0, 60);
        if (!agg[k]) agg[k] = { title: m.prompt || "Mistake", unit: m.unit || "Smart Review", count: 0 };
        agg[k].count += Number(m.misses) || 1;
      });
    });

    var rows = Object.keys(agg).map(function (k) { return agg[k]; });
    rows.sort(function (a, b) { return b.count - a.count; });

    if (!rows.length) {
      wrap.innerHTML = '<div class="ph-empty"><p>Weak games and repeated mistakes will appear once students are loaded.</p></div>';
      return;
    }

    wrap.innerHTML = rows.slice(0, 8).map(function (r) {
      return (
        '<div class="ph-list-row">' +
          '<div class="ph-list-row-main">' +
            '<div class="ph-list-title">' + esc(r.title) + '</div>' +
            '<div class="ph-list-meta">' + esc(r.unit) + '</div>' +
          '</div>' +
          '<span class="ph-list-right ph-state-warn">' + r.count + ' flagged</span>' +
        '</div>'
      );
    }).join("");
  }

  async function tryCloudSync() {
    var tries = 0;
    while (tries < 10 && !window.LAAuth) {
      await new Promise(function (r) { setTimeout(r, 150); });
      tries += 1;
    }
    if (!window.LAAuth || typeof LAAuth.isLoggedIn !== "function" || !LAAuth.isLoggedIn()) {
      return;
    }
    try {
      var u = LAAuth.currentUser && LAAuth.currentUser();
      if (u && (u.displayName || u.username) && !state.student.name) {
        state.student.name = u.displayName || u.username;
      }
      if (window.LAProgress && typeof LAProgress.getMine === "function") {
        var rows = await LAProgress.getMine();
        if (Array.isArray(rows) && rows.length) {
          state.student.cloudRows = rows;
          state.student.lastSync = "Synced with account (" + rows.length + " cloud records)";
          renderStudent();
        }
      }
      // Also try loading teacher classroom roster if signed-in user owns class_students
      var sb = LAAuth.getClient && LAAuth.getClient();
      var uid = u && (u.id || u.$id || u.userId);
      if (sb && uid) {
        var res = await sb.from("class_students").select("id,name,member_id").eq("teacher_id", uid).limit(200);
        if (!res.error && Array.isArray(res.data) && res.data.length) {
          var starRes = await sb.from("class_stars").select("student_id,delta,created_at").eq("teacher_id", uid).limit(1000);
          var starsByStu = {};
          var lastByStu = {};
          (starRes.data || []).forEach(function (st) {
            starsByStu[st.student_id] = (starsByStu[st.student_id] || 0) + (Number(st.delta) || 0);
            var t = st.created_at ? new Date(st.created_at).getTime() : 0;
            if (t > (lastByStu[st.student_id] || 0)) lastByStu[st.student_id] = t;
          });
          state.teacher.cloudStudents = res.data.map(function (stu) {
            return {
              name: stu.name || "Student",
              totalStars: starsByStu[stu.id] || 0,
              gamesPlayed: stu.member_id ? 1 : 0,
              streak: 0,
              mistakesCount: 0,
              weakArea: stu.member_id ? "Linked" : "Roster only",
              exportedAt: lastByStu[stu.id] || 0,
              games: [],
              mistakes: []
            };
          });
          renderTeacher();
        }
      }
    } catch (e) {}
  }

  /* ---------- Homework Link Builder ---------- */
  function renderHwSearch() {
    var q = ($("hwSearchInput").value || "").trim().toLowerCase();
    var box = $("hwSearchResults");
    if (q.length < 2) {
      box.innerHTML = "";
      return;
    }
    var matches = state.index.filter(function (it) {
      return String(it.t || "").toLowerCase().indexOf(q) !== -1 ||
        String(it.c || "").toLowerCase().indexOf(q) !== -1;
    }).slice(0, 8);

    box.innerHTML = matches.map(function (it) {
      var id = inferGameIdFromUrl(it.u);
      return (
        '<button type="button" class="ph-hw-result" data-add-id="' + esc(id) + '" data-add-title="' + esc(it.t) + '">' +
          '<span><strong>' + esc(it.t) + '</strong> <span class="ph-meta-inline">· ' + esc(it.c || it.s || "") + '</span></span>' +
          '<span class="ph-inline-link">+ Add</span>' +
        '</button>'
      );
    }).join("");

    box.querySelectorAll("[data-add-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-add-id");
        var title = btn.getAttribute("data-add-title");
        if (state.teacher.hwSelected.length >= 12) {
          toast("Maximum 12 games per link");
          return;
        }
        if (state.teacher.hwSelected.some(function (x) { return x.id === id; })) return;
        state.teacher.hwSelected.push({ id: id, title: title });
        renderHwSelected();
      });
    });
  }

  function renderHwSelected() {
    var list = state.teacher.hwSelected;
    $("hwSelectedCount").textContent = list.length + " selected";
    $("hwSelectedList").innerHTML = list.map(function (item, idx) {
      return (
        '<div class="ph-hw-picked">' +
          '<span>' + esc(item.title) + '</span>' +
          '<button type="button" class="ph-row-remove" data-rm-hw="' + idx + '">Remove</button>' +
        '</div>'
      );
    }).join("");
    $("hwSelectedList").querySelectorAll("[data-rm-hw]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.teacher.hwSelected.splice(Number(btn.getAttribute("data-rm-hw")), 1);
        renderHwSelected();
      });
    });
  }

  function encodeHwLink() {
    var list = state.teacher.hwSelected;
    if (!list.length) {
      toast("Add at least one game first");
      return;
    }
    var payload = {
      t: ($("hwTitleInput").value || "This Week's Practice").trim().slice(0, 80),
      n: "",
      g: list.map(function (x) { return x.id; }),
      u: Date.now()
    };
    var bytes = new TextEncoder().encode(JSON.stringify(payload));
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    var b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    var link = location.origin + "/?hw=" + b64;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function () {
        $("hwStatusMsg").textContent = "Copied link (" + list.length + " games)";
        toast("Homework link copied");
      }).catch(function () {
        $("hwStatusMsg").textContent = link;
      });
    } else {
      $("hwStatusMsg").textContent = link;
      toast("Homework link ready");
    }
  }

  /* ---------- Events & Init ---------- */
  function switchView(view) {
    state.view = view === "teacher" ? "teacher" : "student";
    $("studentView").hidden = state.view !== "student";
    $("teacherView").hidden = state.view !== "teacher";
    $("tabStudent").classList.toggle("is-active", state.view === "student");
    $("tabStudent").setAttribute("aria-selected", String(state.view === "student"));
    $("tabTeacher").classList.toggle("is-active", state.view === "teacher");
    $("tabTeacher").setAttribute("aria-selected", String(state.view === "teacher"));
    if (state.view === "teacher") renderTeacher();
    else renderStudent();
  }

  function bindEvents() {
    $("tabStudent").addEventListener("click", function () { switchView("student"); });
    $("tabTeacher").addEventListener("click", function () { switchView("teacher"); });
    $("printReportBtn").addEventListener("click", function () { window.print(); });
    $("exportCsvBtn").addEventListener("click", exportCsv);

    $("exportSnapshotBtn").addEventListener("click", function () {
      var snap = buildStudentSnapshot();
      var safeName = snap.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student";
      downloadBlob(safeName + "-progress.json", JSON.stringify(snap, null, 2), "application/json");
      toast("Snapshot downloaded");
    });

    $("studentNameInput").addEventListener("input", function () {
      var v = $("studentNameInput").value.trim();
      state.student.name = v;
      try {
        if (v) localStorage.setItem(NAME_KEY, v);
        else localStorage.removeItem(NAME_KEY);
      } catch (e) {}
    });

    $("themeToggleBtn").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", cur);
      try { localStorage.setItem("theme", cur); localStorage.setItem("siteTheme", cur); } catch (e) {}
    });

    $("courseFilterSelect").addEventListener("change", function () { renderUnitMastery(mergedGameMap()); });
    $("unitSearchInput").addEventListener("input", function () { renderUnitMastery(mergedGameMap()); });

    $("teacherSearchInput").addEventListener("input", renderTeacher);
    $("teacherSortSelect").addEventListener("change", renderTeacher);

    function openImport() { $("importSnapshotInput").click(); }
    $("importSnapshotBtn").addEventListener("click", openImport);
    $("emptyImportBtn").addEventListener("click", openImport);

    $("importSnapshotInput").addEventListener("change", function (ev) {
      var files = Array.prototype.slice.call(ev.target.files || []);
      if (!files.length) return;
      Promise.all(files.map(function (f) {
        return f.text().then(function (txt) {
          var parsed = JSON.parse(txt);
          return Array.isArray(parsed) ? parsed : [parsed];
        }).catch(function () { return []; });
      })).then(function (groups) {
        var added = 0;
        groups.forEach(function (arr) {
          arr.forEach(function (item) {
            if (item && (item.type === "ms-student-snapshot" || typeof item.totalStars === "number")) {
              state.teacher.imported.push(item);
              added += 1;
            }
          });
        });
        saveSnapshots(state.teacher.imported);
        renderTeacher();
        toast(added ? ("Imported " + added + " student snapshot" + (added === 1 ? "" : "s")) : "No valid snapshots found");
        ev.target.value = "";
      });
    });

    $("loadSelfSnapshotBtn").addEventListener("click", function () {
      var snap = buildStudentSnapshot();
      state.teacher.imported.push(snap);
      saveSnapshots(state.teacher.imported);
      renderTeacher();
      toast("Added your current progress");
    });

    $("clearSnapshotsBtn").addEventListener("click", function () {
      state.teacher.imported = [];
      saveSnapshots([]);
      renderTeacher();
      toast("Cleared imported snapshots");
    });

    $("hwSearchInput").addEventListener("input", renderHwSearch);
    $("generateHwBtn").addEventListener("click", encodeHwLink);
  }

  async function init() {
    readLocalStudentData();
    bindEvents();
    if (location.hash === "#teacher") switchView("teacher");
    else renderStudent();
    await loadSearchIndex();
    renderStudent();
    if (state.view === "teacher") renderTeacher();
    tryCloudSync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

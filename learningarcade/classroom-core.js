/* Classroom core: pure functions for attendance, stars, labels and the leaderboard.
   Used by the teacher page and the student progress card. No network calls here. */
(function (global) {
  "use strict";

  var ATTEND_POINTS = { present: 1, late: 0.5, absent: 0 };

  /* Attendance rate for one student over the sessions that were marked.
     Present = 1, late = 0.5, absent = 0. Returns null when nothing was marked. */
  function attendanceRate(studentId, attendance) {
    var marks = attendance.filter(function (a) { return a.student_id === studentId; });
    if (!marks.length) return null;
    var pts = marks.reduce(function (sum, a) { return sum + (ATTEND_POINTS[a.status] || 0); }, 0);
    return Math.round((pts / marks.length) * 100);
  }

  /* Net stars for a student: positive stars minus negative stars. */
  function starTotal(studentId, stars) {
    return stars.reduce(function (sum, s) { return s.student_id === studentId ? sum + s.delta : sum; }, 0);
  }

  /* Count of positive labels per student, e.g. { "Well done": 3 }. */
  function labelCounts(studentId, stars) {
    var out = {};
    stars.forEach(function (s) {
      if (s.student_id !== studentId || s.delta <= 0 || !s.label) return;
      out[s.label] = (out[s.label] || 0) + 1;
    });
    return out;
  }

  /* Short, plain-language reasons why a student is where they are. */
  function reasonsFor(row) {
    var parts = [];
    parts.push(row.stars + (row.stars === 1 ? " star" : " stars"));
    if (row.attendance !== null) parts.push(row.attendance + "% attendance");
    var top = Object.keys(row.labels).sort(function (a, b) { return row.labels[b] - row.labels[a]; })[0];
    if (top) parts.push(top + " ×" + row.labels[top]);
    if (row.negatives > 0) parts.push(row.negatives + " star" + (row.negatives === 1 ? "" : "s") + " taken away");
    return parts;
  }

  /* Leaderboard rows: best first. Ties on stars are broken by attendance, then by name.
     Rows with the same stars and attendance share a rank ("1, 1, 3"). */
  function buildLeaderboard(students, stars, attendance) {
    var rows = students.map(function (st) {
      var mine = stars.filter(function (s) { return s.student_id === st.id; });
      var negatives = mine.reduce(function (n, s) { return s.delta < 0 ? n + Math.abs(s.delta) : n; }, 0);
      var row = {
        id: st.id,
        name: st.name,
        stars: starTotal(st.id, stars),
        attendance: attendanceRate(st.id, attendance),
        labels: labelCounts(st.id, stars),
        negatives: negatives,
        rank: 0
      };
      row.reasons = reasonsFor(row);
      return row;
    });

    rows.sort(function (a, b) {
      if (b.stars !== a.stars) return b.stars - a.stars;
      var aa = a.attendance === null ? -1 : a.attendance;
      var bb = b.attendance === null ? -1 : b.attendance;
      if (bb !== aa) return bb - aa;
      return a.name.localeCompare(b.name);
    });

    rows.forEach(function (row, i) {
      if (i > 0) {
        var prev = rows[i - 1];
        var same = prev.stars === row.stars && prev.attendance === row.attendance;
        row.rank = same ? prev.rank : i + 1;
      } else {
        row.rank = 1;
      }
    });
    return rows;
  }

  /* A sentence explaining why the top student is top. */
  function explainTop(rows) {
    if (!rows.length) return "";
    var top = rows.filter(function (r) { return r.rank === 1; });
    if (top.length > 1) {
      return top.map(function (r) { return r.name; }).join(" and ") + " are tied at the top with " + top[0].stars + " stars.";
    }
    var t = top[0];
    var why = t.reasons.join(", ");
    return t.name + " is top because: " + why + ".";
  }

  function relativeTimeLabel(isoDate) {
    if (!isoDate) return "Never";
    var d = new Date(isoDate);
    if (isNaN(d)) return "";
    var diffMs = Date.now() - d.getTime();
    var mins = Math.floor(diffMs / 60000);
    if (mins < 2) return "Just now";
    if (mins < 60) return mins + "m ago";
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + "h ago";
    var days = Math.floor(hrs / 24);
    if (days === 1) return "Yesterday";
    if (days < 14) return days + "d ago";
    return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  /* Flexible leaderboard: mode = "class" | "arcade" | "combined".
     arcadeMap maps student.id (roster id) or member_id -> progress summary object. */
  function buildLeaderboardByMode(students, stars, attendance, arcadeMap, mode) {
    var m = (mode === "arcade" || mode === "combined") ? mode : "class";
    var map = arcadeMap || {};
    var rows = students.map(function (st) {
      var mine = stars.filter(function (s) { return s.student_id === st.id; });
      var negatives = mine.reduce(function (n, s) { return s.delta < 0 ? n + Math.abs(s.delta) : n; }, 0);
      var classStars = starTotal(st.id, stars);
      var att = attendanceRate(st.id, attendance);
      var labels = labelCounts(st.id, stars);
      var arc = map[st.id] || (st.member_id ? map[st.member_id] : null) || null;
      var arcadeStars = arc ? (Number(arc.arcade_stars) || 0) : 0;
      var gamesPlayed = arc ? (Number(arc.games_played) || 0) : 0;
      var totalPlays = arc ? (Number(arc.total_plays) || 0) : 0;
      var avgAcc = (arc && arc.avg_accuracy !== null && arc.avg_accuracy !== undefined) ? Number(arc.avg_accuracy) : null;
      var score = m === "arcade" ? arcadeStars : (m === "combined" ? (classStars + arcadeStars) : classStars);

      var reasons = [];
      if (m === "class") {
        reasons.push(classStars + (classStars === 1 ? " class star" : " class stars"));
        if (att !== null) reasons.push(att + "% attendance");
      } else if (m === "arcade") {
        reasons.push(arcadeStars + (arcadeStars === 1 ? " arcade star" : " arcade stars"));
        if (gamesPlayed > 0) reasons.push(gamesPlayed + (gamesPlayed === 1 ? " game" : " games"));
        if (avgAcc !== null) reasons.push(avgAcc + "% avg accuracy");
      } else {
        reasons.push(classStars + " class + " + arcadeStars + " arcade");
        if (att !== null) reasons.push(att + "% attendance");
        if (avgAcc !== null) reasons.push(avgAcc + "% accuracy");
      }

      var top = Object.keys(labels).sort(function (a, b) { return labels[b] - labels[a]; })[0];
      if (top && m !== "arcade") reasons.push(top + " ×" + labels[top]);

      return {
        id: st.id,
        member_id: st.member_id || null,
        name: st.name,
        stars: score,
        classStars: classStars,
        arcadeStars: arcadeStars,
        gamesPlayed: gamesPlayed,
        totalPlays: totalPlays,
        avgAccuracy: avgAcc,
        lastActiveAt: arc ? arc.last_active_at : null,
        attendance: att,
        labels: labels,
        negatives: negatives,
        reasons: reasons,
        rank: 0
      };
    });

    rows.sort(function (a, b) {
      if (b.stars !== a.stars) return b.stars - a.stars;
      if (m === "arcade") {
        var accA = a.avgAccuracy === null ? -1 : a.avgAccuracy;
        var accB = b.avgAccuracy === null ? -1 : b.avgAccuracy;
        if (accB !== accA) return accB - accA;
        if (b.totalPlays !== a.totalPlays) return b.totalPlays - a.totalPlays;
      } else {
        var aa = a.attendance === null ? -1 : a.attendance;
        var bb = b.attendance === null ? -1 : b.attendance;
        if (bb !== aa) return bb - aa;
      }
      return a.name.localeCompare(b.name);
    });

    rows.forEach(function (row, i) {
      if (i > 0) {
        var prev = rows[i - 1];
        var same = m === "arcade"
          ? (prev.stars === row.stars && prev.avgAccuracy === row.avgAccuracy)
          : (prev.stars === row.stars && prev.attendance === row.attendance);
        row.rank = same ? prev.rank : i + 1;
      } else {
        row.rank = 1;
      }
    });
    return rows;
  }

  global.ClassroomCore = {
    attendanceRate: attendanceRate,
    starTotal: starTotal,
    labelCounts: labelCounts,
    buildLeaderboard: buildLeaderboard,
    buildLeaderboardByMode: buildLeaderboardByMode,
    explainTop: explainTop,
    relativeTimeLabel: relativeTimeLabel,
    ATTEND_POINTS: ATTEND_POINTS
  };
})(typeof window !== "undefined" ? window : globalThis);

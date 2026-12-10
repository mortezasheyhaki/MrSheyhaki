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

  global.ClassroomCore = {
    attendanceRate: attendanceRate,
    starTotal: starTotal,
    labelCounts: labelCounts,
    buildLeaderboard: buildLeaderboard,
    explainTop: explainTop,
    ATTEND_POINTS: ATTEND_POINTS
  };
})(typeof window !== "undefined" ? window : globalThis);

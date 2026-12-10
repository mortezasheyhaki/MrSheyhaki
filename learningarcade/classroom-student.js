/* My Classroom (profile tab): students join with their teacher's code and see their own progress.
   Teachers see a link to their classroom. Notes are never shown to students. */
(function () {
  "use strict";

  var mount = null, sb = null, uid = null, loaded = false;
  var C = window.ClassroomCore || {};

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function niceDate(s) { if (!s) return ""; var d = new Date(s); return isNaN(d) ? s : d.toLocaleDateString(undefined, { day: "numeric", month: "short" }); }
  function msg(node, text, bad) { node.textContent = text || ""; node.style.color = bad ? "var(--bad, #e11d48)" : "var(--ok, #059669)"; }

  var STATUS = { present: ["Present", "#059669"], late: ["Late", "#d97706"], absent: ["Absent", "#e11d48"] };

  function card(title, children) {
    var c = el("section", "pf-section");
    var head = el("div", "pf-section-head");
    head.appendChild(el("div", "", ""));
    head.firstChild.appendChild(el("h2", "", title));
    c.appendChild(head);
    children.forEach(function (x) { c.appendChild(x); });
    return c;
  }

  function joinBox(onDone) {
    var wrap = el("div", "cls-join");
    wrap.appendChild(el("p", "pf-section-meta", "Enter the code your teacher gave you to see your stars, attendance and labels."));
    var row = el("div", "cls-row");
    var input = el("input", "cls-input");
    input.maxLength = 6; input.placeholder = "CODE"; input.setAttribute("aria-label", "Teacher code");
    input.style.textTransform = "uppercase";
    var btn = el("button", "cls-btn", "Join class"); btn.type = "button";
    var status = el("p", "pf-section-meta");
    var go = async function () {
      var code = input.value.trim().toUpperCase();
      if (!code) { msg(status, "Type the code first.", true); return; }
      btn.disabled = true; msg(status, "Checking code…");
      var res = await sb.rpc("join_classroom", { p_code: code });
      btn.disabled = false;
      if (res.error) { msg(status, res.error.message || "Could not join.", true); return; }
      msg(status, "You joined " + (res.data && res.data.class_name ? res.data.class_name + " with " : "") + ((res.data && res.data.teacher_name) || "your teacher") + ".");
      input.value = "";
      onDone();
    };
    btn.addEventListener("click", go);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } });
    row.appendChild(input); row.appendChild(btn);
    wrap.appendChild(row); wrap.appendChild(status);
    return wrap;
  }

  function classBlock(cls, onChange) {
    var box = el("div", "cls-block");
    var top = el("div", "cls-top");
    var label = (cls.class_name ? cls.class_name + " · " : "") + "Teacher: " + cls.teacher_name;
    top.appendChild(el("div", "cls-teacher", label));
    var leave = el("button", "cls-leave", "Leave class"); leave.type = "button";
    leave.addEventListener("click", async function () {
      var what = cls.class_name ? (cls.class_name + " (" + cls.teacher_name + ")") : (cls.teacher_name + "'s class");
      if (!confirm("Leave " + what + "? Your teacher keeps their records, but you will no longer see this progress.")) return;
      var q = sb.from("class_members").delete().eq("student_id", uid);
      q = cls.class_id ? q.eq("class_id", cls.class_id) : q.eq("teacher_id", cls.teacher_id);
      var res = await q;
      if (res.error) { alert(res.error.message); return; }
      onChange();
    });
    top.appendChild(leave);
    box.appendChild(top);

    var stats = el("div", "cls-stats");
    var att = (cls.attendance || []);
    var pts = att.reduce(function (s, a) { return s + (C.ATTEND_POINTS ? C.ATTEND_POINTS[a.status] || 0 : 0); }, 0);
    var attPct = att.length ? Math.round(pts / att.length * 100) + "%" : "—";
    [[String(cls.stars), "stars"], ["#" + cls.rank + " of " + cls.of, "class rank"], [attPct, "attendance"]].forEach(function (s) {
      var b = el("div", "cls-stat");
      b.appendChild(el("div", "cls-big", s[0]));
      b.appendChild(el("div", "cls-small", s[1]));
      stats.appendChild(b);
    });
    box.appendChild(stats);

    box.appendChild(el("h3", "cls-sub", "Attendance"));
    if (!att.length) box.appendChild(el("p", "pf-section-meta", "No attendance recorded yet."));
    att.forEach(function (a) {
      var row = el("div", "cls-row-item");
      row.appendChild(el("span", "", a.title + " · " + niceDate(a.date)));
      var st = STATUS[a.status] || ["—", "#6b7280"];
      var chip = el("span", "cls-chip", st[0]); chip.style.color = st[1]; chip.style.borderColor = st[1];
      row.appendChild(chip);
      box.appendChild(row);
    });

    box.appendChild(el("h3", "cls-sub", "Stars & labels"));
    var ev = cls.events || [];
    if (!ev.length) box.appendChild(el("p", "pf-section-meta", "No stars yet. Keep going!"));
    ev.forEach(function (e) {
      var row = el("div", "cls-row-item");
      var s = el("span", "cls-delta", (e.delta > 0 ? "+" : "") + e.delta + " ★");
      s.style.color = e.delta > 0 ? "#059669" : "#e11d48";
      row.appendChild(s);
      row.appendChild(el("span", "", (e.label ? e.label : "") + (e.session ? " · " + e.session : "") + " · " + niceDate(e.date)));
      box.appendChild(row);
    });
    return box;
  }

  async function render() {
    mount.innerHTML = "";
    var prog = await sb.rpc("my_class_progress");
    if (prog.error) { mount.appendChild(el("p", "pf-section-meta", "Could not load your classroom: " + prog.error.message)); return; }
    var classes = prog.data || [];
    var sec = el("section", "pf-section");
    var head = el("div", "pf-section-head");
    head.appendChild(el("h2", "", "My Classroom"));
    sec.appendChild(head);

    if (!classes.length) {
      sec.appendChild(joinBox(render));
      mount.appendChild(sec);
      return;
    }
    classes.forEach(function (c) { sec.appendChild(classBlock(c, render)); });
    var more = el("div", "cls-more");
    more.appendChild(el("h3", "cls-sub", "Join another class"));
    more.appendChild(joinBox(render));
    sec.appendChild(more);
    mount.appendChild(sec);
  }

  async function renderTeacher() {
    mount.innerHTML = "";
    var sec = el("section", "pf-section");
    var head = el("div", "pf-section-head");
    head.appendChild(el("h2", "", "My Classroom"));
    sec.appendChild(head);
    sec.appendChild(el("p", "pf-section-meta", "Manage your students, attendance, stars, labels, the leaderboard and notes."));
    var a = el("a", "cls-btn", "Open my classroom →");
    a.href = "/learningarcade/teacher/";
    sec.appendChild(a);
    mount.appendChild(sec);
  }

  async function init() {
    mount = document.getElementById("classroomMount");
    if (!mount) return;
    if (!(window.LAAuth && LAAuth.waitReady)) return;
    await LAAuth.waitReady(8000);
    sb = LAAuth.getClient ? LAAuth.getClient() : null;
    if (!sb) return;
    var u = await sb.auth.getUser();
    uid = u && u.data && u.data.user ? u.data.user.id : null;
    if (!uid) { mount.appendChild(el("p", "pf-section-meta", "Sign in to see your classroom.")); return; }
    var p = await sb.from("profiles").select("role").eq("id", uid).single();
    var role = p.data && p.data.role;
    var tab = document.querySelector('.pf-tab[data-tab="classroom"]');
    var load = function () { if (loaded) return; loaded = true; (role === "teacher" ? renderTeacher : render)(); };
    if (tab) tab.addEventListener("click", load);
    if (location.hash === "#classroom" || (tab && tab.classList.contains("is-on"))) load();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

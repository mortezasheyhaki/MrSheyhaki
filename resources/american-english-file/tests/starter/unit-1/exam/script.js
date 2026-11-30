/* =========================================================
   AEF Starter · Unit 1 Full Exam (File Test 1A)
   65 Scored Points + AI-Graded Writing + Bonus Speaking
   Reuses exact Unit 1 content & audio + links back to solo games
   ========================================================= */
(function () {
  "use strict";

  var DRAFT_KEY = "aef-starter-u1-exam-draft-v1";
  var EXAM_GAME_ID = "starter-u1-full-exam";

  function getApiUrl(path) {
    try {
      var h = window.location.hostname || "";
      if (h === "mrsheyhaki.ir" || h === "www.mrsheyhaki.ir" || h.endsWith(".github.io")) {
        return "https://mrsheyhaki-multiplayer.onrender.com" + path;
      }
    } catch (e) {}
    return path;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function normText(s) {
    return String(s || "")
      .replace(/[\u2018\u2019\u02BC`]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normLoose(s) {
    return normText(s)
      .toLowerCase()
      .replace(/[.!?]+$/g, "")
      .replace(/[^a-z0-9' ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* ── Exam Data (Matches Screenshots 1–7 + Existing Unit 1 Games) ── */

  var G1_ITEMS = [
    { id: "g1_1", parts: ["I ", " from Taiwan."], opts: ["am", "is"], ans: "am" },
    { id: "g1_2", parts: ["", " a good book?"], opts: ["It is", "Is it"], ans: "Is it" },
    { id: "g1_3", lines: [{ spk: "A", before: "", opts: ["Am", "Is"], after: " I late?" }, { spk: "B", text: "Yes, you are." }], ans: "Am" },
    { id: "g1_4", lines: [{ spk: "A", text: "Are you from Mexico?" }, { spk: "B", before: "Yes, ", opts: ["I am", "you are"], after: "." }], ans: "I am" },
    { id: "g1_5", lines: [{ spk: "A", text: "Is it from China?" }, { spk: "B", before: "No, ", opts: ["it's", "he's"], after: " not." }], ans: "it's" }
  ];

  var G2_ITEMS = [
    { id: "g2_1", lines: [{ text: "Excuse me. ", blank: true, after: " you Mr. Buchanan?" }], accept: ["are"], show: "Are", capHint: true },
    { id: "g2_2", lines: [{ text: "She ", blank: true, after: " very nice. She always helps us." }], accept: ["'s"], show: "'s" },
    { id: "g2_3", lines: [{ text: "I ", blank: true, after: " a teacher. I'm a student." }], accept: ["'m not"], show: "'m not" },
    { id: "g2_4", lines: [{ text: "You ", blank: true, after: " a student. You are in my class." }], accept: ["'re"], show: "'re" },
    { id: "g2_5", lines: [{ spk: "A", text: "Am I in your class?" }, { spk: "B", text: "No, you ", blank: true, after: "." }], accept: ["'re not", "aren't"], show: "'re not / aren't" }
  ];

  var V3_ITEMS = [
    { id: "v3_1", digit: "2", word: "two" },
    { id: "v3_2", digit: "7", word: "seven" },
    { id: "v3_3", digit: "4", word: "four" },
    { id: "v3_4", digit: "8", word: "eight" }
  ];

  var V4_ITEMS = [
    { id: "v4_1", word: "Monday", mask: "M__day" },
    { id: "v4_2", word: "Tuesday", mask: "__esday" },
    { id: "v4_3", word: "Wednesday", mask: "We____day" },
    { id: "v4_4", word: "Thursday", mask: "Thu_____" },
    { id: "v4_5", word: "Friday", mask: "F_____" },
    { id: "v4_6", word: "Saturday", mask: "S_t__day" }
  ];

  var P5_BANK = ["five", "please", "seven", "shower", "six"];
  var P5_ITEMS = [
    { id: "p5_1", html: 'tr<span class="ex-bold-sound">ee</span>', ans: "please", label: "tree" },
    { id: "p5_2", html: 'b<span class="ex-bold-sound">i</span>ke', ans: "five", label: "bike" },
    { id: "p5_3", html: '<span class="ex-bold-sound">i</span>sn\'t', ans: "six", label: "isn't" },
    { id: "p5_4", html: 'Engli<span class="ex-bold-sound">sh</span>', ans: "shower", label: "English" },
    { id: "p5_5", html: '<span class="ex-bold-sound">c</span>ity', ans: "seven", label: "city" }
  ];

  var PE6_BANK = [
    "Excuse me",
    "How do you spell it",
    "Can you repeat that, please",
    "How do you spell your first name",
    "to page three"
  ];
  var PE6_ITEMS = [
    { id: "pe6_1", lines: [{ before: "Please open your book ", blank: true, after: "." }], ans: "to page three" },
    { id: "pe6_2", lines: [{ spk: "A", before: "", blank: true, after: ", are you Maria Sanchez?" }, { spk: "B", text: "Yes, I am." }], ans: "Excuse me" },
    { id: "pe6_3", lines: [{ spk: "A", before: "", blank: true, after: "?" }, { spk: "B", text: "M-I-G-U-E-L." }], ans: "How do you spell your first name" },
    { id: "pe6_4", lines: [{ spk: "A", text: "My last name is Jimenez." }, { spk: "B", before: "", blank: true, after: "?" }, { spk: "A", text: "J-I-M-E-N-E-Z." }], ans: "How do you spell it" },
    { id: "pe6_5", lines: [{ spk: "A", text: 'How do you spell "phone"?' }, { spk: "B", text: "P-H-O-N-E." }, { spk: "A", before: "", blank: true, after: "?" }, { spk: "B", text: "P-H-O-N-E." }], ans: "Can you repeat that, please" }
  ];

  var EMAILS = [
    {
      to: "Lena", from: "Pen Pals International", subject: "New friend!", attach: "Photo of Akiko Ito",
      body: "Hello, Lena! This is your new pen pal in the photo. Her first name is Akiko and her last name is Ito. Have a nice day!"
    },
    {
      to: "Akiko", from: "Lena", subject: "Hello", attach: "Photo of Lena and Fadil",
      body: "Hi! My name’s Lena Taylor. I’m from Brooklyn, New York, in the US. And this is my boyfriend, Fadil, in the photo. Where are you from, Akiko?"
    },
    {
      to: "Lena", from: "Akiko", subject: "Hi!", attach: "",
      body: "Hello, Lena! Good morning from Italy. My name’s Akiko Ito. I’m in Rome, but I’m not from Italy. I’m from Japan. I’m from Kyoto and now I’m on vacation for eight days in Rome. My friend in Italy is Sofia Ricci. She’s from Milan. Where are you? Are you at home in Brooklyn? Where is your boyfriend from?"
    },
    {
      to: "Akiko", from: "Lena", subject: "Hi again!", attach: "",
      body: "Thank you for the email. Yes, I am in Brooklyn. I’m not on vacation!! Fadil isn’t from the US. He’s from Cairo in Egypt and his last name is Zaher. Akiko, it’s nice to meet you! Bye!"
    }
  ];

  var R1_ITEMS = [
    { id: "r1_1", q: "Lena's last name is _____.", opts: ["Taylor", "Popov", "Zaher"], ans: 0 },
    { id: "r1_2", q: "Lena is in…", opts: ["Brooklyn", "Rome", "Kyoto"], ans: 0 },
    { id: "r1_3", q: "Akiko is from…", opts: ["the US", "Italy", "Japan"], ans: 2 },
    { id: "r1_4", q: "Sofia is from _____.", opts: ["Egypt", "Italy", "Japan"], ans: 1 },
    { id: "r1_5", q: "Akiko is…", opts: ["eight years old", "in Rome for eight days", "in room eight"], ans: 1 },
    { id: "r1_6", q: "Sofia's last name is _____.", opts: ["Ito", "Milan", "Ricci"], ans: 2 },
    { id: "r1_7", q: "Fadil's last name is _____.", opts: ["Taylor", "Ito", "Zaher"], ans: 2 },
    { id: "r1_8", q: "Fadil isn't from _____.", opts: ["Cairo", "the US", "Egypt"], ans: 1 },
    { id: "r1_9", q: "Ito is from _____.", opts: ["Brooklyn", "Rome", "Kyoto"], ans: 2 }
  ];

  var R2_CARDS = [
    {
      rows: [
        { lbl: "First name", fixed: "Lena" },
        { lbl: "Last name", fixed: "Taylor" },
        { lbl: "From", id: "r2_1", num: 1, acc: ["the us", "us", "usa", "united states", "the united states"], show: "the US" }
      ]
    },
    {
      rows: [
        { lbl: "First name", fixed: "Akiko" },
        { lbl: "Last name", id: "r2_2", num: 2, acc: ["ito"], show: "Ito" },
        { lbl: "From", id: "r2_3", num: 3, acc: ["japan"], show: "Japan" }
      ]
    },
    {
      rows: [
        { lbl: "First name", fixed: "Sofia" },
        { lbl: "Last name", fixed: "Ricci" },
        { lbl: "From", id: "r2_4", num: 4, acc: ["italy"], show: "Italy" }
      ]
    },
    {
      rows: [
        { lbl: "First name", id: "r2_5", num: 5, acc: ["fadil"], show: "Fadil" },
        { lbl: "Last name", id: "r2_6", num: 6, acc: ["zaher"], show: "Zaher" },
        { lbl: "From", fixed: "Egypt" }
      ]
    }
  ];

  var W1_ITEMS = [
    { id: "w1_1", q: "Are you a student?", ph: "e.g. Yes, I am. / No, I'm not." },
    { id: "w1_2", q: "Is it your birthday tomorrow?", ph: "e.g. No, it isn't. / Yes, it is." },
    { id: "w1_3", q: "Are you from Mexico?", ph: "e.g. No, I'm not. / No, I'm from..." },
    { id: "w1_4", q: "Are you Miguel?", ph: "e.g. No, I'm not. / No, my name is..." },
    { id: "w1_5", q: "Are you in a classroom?", ph: "e.g. Yes, I am. / No, I'm not." }
  ];

  var W2_ITEMS = [
    { id: "w2_1", q: "What's her first name?", ph: "Write a complete sentence…" },
    { id: "w2_2", q: "What's her last name?", ph: "Write a complete sentence…" },
    { id: "w2_3", q: "Where is she from?", ph: "Write a complete sentence…" },
    { id: "w2_4", q: "Is she from China?", ph: "Write a complete sentence…" },
    { id: "w2_5", q: "Is she from Japan?", ph: "Write a complete sentence…" }
  ];

  var L1_AUDIO = "https://cdn.imgurl.ir/uploads/b40570_.mp3";
  var L1_ITEMS = [
    { id: "l1_1", q: "Today is _____.", opts: ["Wednesday", "Thursday"], ans: 0 },
    { id: "l1_2", q: "The table is for _____.", opts: ["four people", "eight people"], ans: 0 },
    { id: "l1_3", q: "The table is for _____.", opts: ["4 o'clock", "8 o'clock"], ans: 1 },
    { id: "l1_4", q: "Ralph's last name is _____.", opts: ["Lanegan", "Flanegan"], ans: 0 },
    { id: "l1_5", q: "The Townhouse is _____.", opts: ["a hotel", "a restaurant"], ans: 1 }
  ];

  var L2_AUDIO = "https://cdn.imgurl.ir/uploads/g45940_.mp3";
  var L2_ITEMS = [
    { id: "l2_1", q: "His name is _____.", opts: ["Mark Allison", "Mark Ellison"], ans: 1 },
    { id: "l2_2", q: "He's in room _____.", opts: ["311", "331"], ans: 1 },
    { id: "l2_3", q: "Ana's last name is _____.", opts: ["Gonzalez", "Gonzanez"], ans: 0 },
    { id: "l2_4", q: "She is from _____.", opts: ["Mexico", "Spain"], ans: 0 },
    { id: "l2_5", q: "The English class is on _____.", opts: ["Thursday", "Friday"], ans: 0 }
  ];

  var SPEAKING_ITEMS = [
    { q: "What's your first name?", frame: "My first name is ___." },
    { q: "How do you spell it?", frame: "Spell letter by letter, e.g. M-A-R-I-A." },
    { q: "What's your last name?", frame: "My last name is ___." },
    { q: "How do you spell it?", frame: "Spell letter by letter, e.g. G-A-R-C-I-A." },
    { q: "Where are you from?", frame: "I'm from ___." }
  ];

  var SECTIONS = [
    { index: 0, part: "Part 1 of 6", name: "Grammar", pointsLabel: "10 points", totalItems: 10 },
    { index: 1, part: "Part 2 of 6", name: "Vocabulary", pointsLabel: "10 points", totalItems: 10 },
    { index: 2, part: "Part 3 of 6", name: "Pronunciation & Practical English", pointsLabel: "10 points", totalItems: 10 },
    { index: 3, part: "Part 4 of 6", name: "Reading", pointsLabel: "15 points", totalItems: 15 },
    { index: 4, part: "Part 5 of 6", name: "Writing · AI Graded", pointsLabel: "10 points", totalItems: 10 },
    { index: 5, part: "Part 6 of 6", name: "Listening", pointsLabel: "10 points", totalItems: 10 },
    { index: 6, part: "Bonus Practice", name: "Speaking", pointsLabel: "Ungraded practice", totalItems: 0 }
  ];

  /* ── Mutable Exam State ─────────────────────────────────────── */

  var state = {
    studentName: "",
    activeSection: 0,
    elapsedSec: 0,
    hideTimer: false,
    answers: {
      g1: {},
      g2: {},
      v3: {},
      v4: {}, // id -> array of single letters matching "_" count
      p5: {},
      pe6: {},
      r1: {},
      r2: {},
      w1: {},
      w2: {},
      l1: {},
      l2: {}
    },
    submitted: false,
    results: null
  };

  var lastFocusedG2 = null;
  var p5SelectedBankWord = null;
  var p5TargetSlot = null;
  var pe6SelectedBankPhrase = null;
  var pe6TargetSlot = null;
  var timerInterval = null;
  var activeAudioPlayer = null;
  var currentTtsAudio = null;

  var $ = function (id) { return document.getElementById(id); };

  function loadDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.studentName === "string") state.studentName = parsed.studentName;
        if (typeof parsed.activeSection === "number" && parsed.activeSection >= 0 && parsed.activeSection <= 6) {
          state.activeSection = parsed.activeSection;
        }
        if (typeof parsed.elapsedSec === "number" && parsed.elapsedSec >= 0) {
          state.elapsedSec = parsed.elapsedSec;
        }
        if (parsed.answers && typeof parsed.answers === "object") {
          ["g1", "g2", "v3", "v4", "p5", "pe6", "r1", "r2", "w1", "w2", "l1", "l2"].forEach(function (k) {
            if (parsed.answers[k] && typeof parsed.answers[k] === "object") {
              state.answers[k] = parsed.answers[k];
            }
          });
        }
      }
    } catch (e) {}
  }

  function saveDraft() {
    if (state.submitted) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          studentName: state.studentName,
          activeSection: state.activeSection,
          elapsedSec: state.elapsedSec,
          answers: state.answers
        })
      );
    } catch (e) {}
  }

  function clearDraft() {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch (e) {}
  }

  /* ── Answer Counting ────────────────────────────────────────── */

  function isDayFilled(item) {
    var letters = state.answers.v4[item.id];
    var needed = (item.mask.match(/_/g) || []).length;
    if (!Array.isArray(letters) || letters.length !== needed) return false;
    return letters.every(function (ch) { return /^[a-zA-Z]$/.test(ch || ""); });
  }

  function sectionAnsweredCount(secIdx) {
    var a = state.answers;
    if (secIdx === 0) {
      var g1c = G1_ITEMS.filter(function (it) { return !!a.g1[it.id]; }).length;
      var g2c = G2_ITEMS.filter(function (it) { return normText(a.g2[it.id]).length > 0; }).length;
      return g1c + g2c;
    }
    if (secIdx === 1) {
      var v3c = V3_ITEMS.filter(function (it) { return normText(a.v3[it.id]).length > 0; }).length;
      var v4c = V4_ITEMS.filter(isDayFilled).length;
      return v3c + v4c;
    }
    if (secIdx === 2) {
      var p5c = P5_ITEMS.filter(function (it) { return !!a.p5[it.id]; }).length;
      var pe6c = PE6_ITEMS.filter(function (it) { return !!a.pe6[it.id]; }).length;
      return p5c + pe6c;
    }
    if (secIdx === 3) {
      var r1c = R1_ITEMS.filter(function (it) { return a.r1[it.id] != null; }).length;
      var r2c = 0;
      R2_CARDS.forEach(function (c) {
        c.rows.forEach(function (r) {
          if (r.id && normText(a.r2[r.id]).length > 0) r2c++;
        });
      });
      return r1c + r2c;
    }
    if (secIdx === 4) {
      var w1c = W1_ITEMS.filter(function (it) { return normText(a.w1[it.id]).length > 0; }).length;
      var w2c = W2_ITEMS.filter(function (it) { return normText(a.w2[it.id]).length > 0; }).length;
      return w1c + w2c;
    }
    if (secIdx === 5) {
      var l1c = L1_ITEMS.filter(function (it) { return a.l1[it.id] != null; }).length;
      var l2c = L2_ITEMS.filter(function (it) { return a.l2[it.id] != null; }).length;
      return l1c + l2c;
    }
    return 0;
  }

  function totalAnsweredCount() {
    var sum = 0;
    for (var i = 0; i < 6; i++) sum += sectionAnsweredCount(i);
    return sum;
  }

  function updateProgressUI() {
    var total = totalAnsweredCount();
    $("topAnswered").textContent = total + " / 65";

    SECTIONS.forEach(function (sec) {
      var count = sectionAnsweredCount(sec.index);
      var done = sec.totalItems > 0 && count === sec.totalItems;
      var label = sec.totalItems > 0 ? count + "/" + sec.totalItems : "Bonus";

      var dBtn = document.querySelector('#desktopSectionNav [data-sec="' + sec.index + '"]');
      if (dBtn) {
        dBtn.classList.toggle("is-active", sec.index === state.activeSection);
        dBtn.classList.toggle("is-done", done);
        var cEl = dBtn.querySelector(".ex-nav-count");
        if (cEl) cEl.textContent = label;
      }

      var mBtn = document.querySelector('#mobileSectionNav [data-sec="' + sec.index + '"]');
      if (mBtn) {
        mBtn.classList.toggle("is-active", sec.index === state.activeSection);
        mBtn.classList.toggle("is-done", done);
        var mcEl = mBtn.querySelector("span");
        if (mcEl) mcEl.textContent = sec.totalItems > 0 ? "(" + count + "/" + sec.totalItems + ")" : "";
      }
    });
  }

  /* ── Build Navigation ───────────────────────────────────────── */

  function buildNavs() {
    $("desktopSectionNav").innerHTML = SECTIONS.map(function (sec) {
      return (
        '<button type="button" class="ex-nav-btn" data-sec="' + sec.index + '">' +
          '<div class="ex-nav-title">' +
            '<span class="ex-nav-part">' + esc(sec.part) + "</span>" +
            '<span class="ex-nav-name">' + esc(sec.name) + "</span>" +
          "</div>" +
          '<span class="ex-nav-count">0/' + sec.totalItems + "</span>" +
        "</button>"
      );
    }).join("");

    $("mobileSectionNav").innerHTML = SECTIONS.map(function (sec, idx) {
      var shortName = idx === 2 ? "Pron & PE" : sec.name.replace(" · AI Graded", "");
      return (
        '<button type="button" class="ex-mob-tab" data-sec="' + sec.index + '">' +
          esc((idx < 6 ? (idx + 1) + ". " : "") + shortName) +
          ' <span aria-hidden="true"></span>' +
        "</button>"
      );
    }).join("");

    document.querySelectorAll("#desktopSectionNav button, #mobileSectionNav button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setSection(Number(btn.getAttribute("data-sec")));
      });
    });
  }

  function setSection(idx) {
    if (idx < 0 || idx >= SECTIONS.length) return;
    state.activeSection = idx;
    var sec = SECTIONS[idx];

    $("sectionKicker").textContent = sec.part;
    $("sectionHeading").textContent = sec.name;
    $("sectionPoints").textContent = sec.pointsLabel;

    SECTIONS.forEach(function (s) {
      var el = $("sec-" + s.index);
      if (el) el.classList.toggle("is-active", s.index === idx);
    });

    $("prevSectionBtn").disabled = idx === 0;
    $("prevSectionBtn").style.visibility = idx === 0 ? "hidden" : "visible";

    if (idx === 5) {
      $("nextSectionBtn").textContent = "Submit & Grade Exam →";
    } else if (idx === 6) {
      $("nextSectionBtn").textContent = "Submit & Grade Exam →";
    } else {
      $("nextSectionBtn").textContent = "Next: " + SECTIONS[idx + 1].name.replace(" · AI Graded", "") + " →";
    }

    updateProgressUI();
    saveDraft();

    var mBtn = document.querySelector('#mobileSectionNav [data-sec="' + idx + '"]');
    if (mBtn && typeof mBtn.scrollIntoView === "function") {
      try { mBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); } catch (e) {}
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ── Build Section 0: Grammar ───────────────────────────────── */

  function buildGrammar() {
    var g1Rows = G1_ITEMS.map(function (item, idx) {
      var picked = state.answers.g1[item.id] || "";
      var choiceHtml = function (opts) {
        return (
          '<span class="ex-inline-choice" role="group" aria-label="Question ' + (idx + 1) + '">' +
            '<button type="button" class="ex-inline-btn' + (picked === opts[0] ? " is-picked" : "") + '" data-g1="' + item.id + '" data-val="' + esc(opts[0]) + '">' + esc(opts[0]) + "</button>" +
            '<span class="ex-inline-slash">/</span>' +
            '<button type="button" class="ex-inline-btn' + (picked === opts[1] ? " is-picked" : "") + '" data-g1="' + item.id + '" data-val="' + esc(opts[1]) + '">' + esc(opts[1]) + "</button>" +
          "</span>"
        );
      };

      var content = "";
      if (item.parts) {
        content = esc(item.parts[0]) + choiceHtml(item.opts) + esc(item.parts[1]);
      } else {
        content = '<div class="ex-dialogue-lines">' +
          item.lines.map(function (ln) {
            var spk = ln.spk ? '<span class="ex-spk">' + esc(ln.spk) + "</span>" : "";
            if (ln.opts) {
              return "<div>" + spk + esc(ln.before) + choiceHtml(ln.opts) + esc(ln.after) + "</div>";
            }
            return "<div>" + spk + esc(ln.text) + "</div>";
          }).join("") +
          "</div>";
      }

      return '<div class="ex-q-row"><span class="ex-q-num">' + (idx + 1) + '</span><div class="ex-q-content">' + content + "</div></div>";
    }).join("");

    var g2Rows = G2_ITEMS.map(function (item, idx) {
      var val = state.answers.g2[item.id] || "";
      var html = '<div class="ex-dialogue-lines">' +
        item.lines.map(function (ln) {
          var spk = ln.spk ? '<span class="ex-spk">' + esc(ln.spk) + "</span>" : "";
          if (ln.blank) {
            return (
              "<div>" + spk + esc(ln.text || "") +
              '<input type="text" class="ex-blank-input" data-g2="' + item.id + '" value="' + esc(val) + '" ' +
              'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Grammar 2 question ' + (idx + 1) + '" placeholder="_____">' +
              esc(ln.after || "") + "</div>"
            );
          }
          return "<div>" + spk + esc(ln.text || "") + "</div>";
        }).join("") +
        "</div>";
      return '<div class="ex-q-row"><span class="ex-q-num">' + (idx + 1) + '</span><div class="ex-q-content">' + html + "</div></div>";
    }).join("");

    $("sec-0").innerHTML =
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">1 Underline the correct word(s).</h3><p class="ex-block-sub">Tap the correct word or phrase in each sentence.</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-example"><strong>Example:</strong> <u>He</u> / You is from Brazil.</div>' +
        '<div class="ex-q-list">' + g1Rows + "</div>" +
      "</div>" +
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">2 Complete the sentences. Use contractions where possible.</h3><p class="ex-block-sub">Type the missing form of <em>be</em> (use contractions like <code>\'m</code>, <code>\'s</code>, <code>\'re</code> where possible).</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-example"><strong>Example:</strong> Hi. <u>I\'m</u> Rosa Diaz.</div>' +
        '<div class="ex-helper-bar"><span>Mobile typing helper:</span><button type="button" class="ex-apo-btn" id="insertApoBtn">Insert apostrophe (\')</button></div>' +
        '<div class="ex-q-list">' + g2Rows + "</div>" +
      "</div>";

    $("sec-0").querySelectorAll("[data-g1]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-g1");
        var val = btn.getAttribute("data-val");
        state.answers.g1[id] = val;
        $("sec-0").querySelectorAll('[data-g1="' + id + '"]').forEach(function (b) {
          b.classList.toggle("is-picked", b.getAttribute("data-val") === val);
        });
        updateProgressUI();
        saveDraft();
      });
    });

    $("sec-0").querySelectorAll("[data-g2]").forEach(function (inp) {
      inp.addEventListener("focus", function () { lastFocusedG2 = inp; });
      inp.addEventListener("input", function () {
        state.answers.g2[inp.getAttribute("data-g2")] = inp.value;
        updateProgressUI();
        saveDraft();
      });
    });

    $("insertApoBtn").addEventListener("click", function () {
      var target = lastFocusedG2 || $("sec-0").querySelector("[data-g2]");
      if (!target) return;
      var start = target.selectionStart != null ? target.selectionStart : target.value.length;
      var end = target.selectionEnd != null ? target.selectionEnd : target.value.length;
      target.value = target.value.slice(0, start) + "'" + target.value.slice(end);
      target.focus();
      try { target.setSelectionRange(start + 1, start + 1); } catch (e) {}
      state.answers.g2[target.getAttribute("data-g2")] = target.value;
      updateProgressUI();
      saveDraft();
    });
  }

  /* ── Build Section 1: Vocabulary ────────────────────────────── */

  function buildVocabulary() {
    var v3Html = V3_ITEMS.map(function (it, idx) {
      var val = state.answers.v3[it.id] || "";
      return (
        '<div class="ex-num-card">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<span class="ex-num-digit">' + esc(it.digit) + "</span>" +
          '<input type="text" class="ex-blank-input" style="flex:1;min-width:0;width:auto;" data-v3="' + it.id + '" value="' + esc(val) + '" ' +
          'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Number ' + it.digit + ' in words" placeholder="write word">' +
        "</div>"
      );
    }).join("");

    var v4Html = V4_ITEMS.map(function (it, idx) {
      var saved = Array.isArray(state.answers.v4[it.id]) ? state.answers.v4[it.id] : [];
      var boxIdx = 0;
      var wordHtml = "";
      for (var i = 0; i < it.mask.length; i++) {
        if (it.mask.charAt(i) === "_") {
          var ch = saved[boxIdx] || "";
          wordHtml += '<input type="text" class="ex-char-box" maxlength="1" data-day="' + it.id + '" data-pos="' + boxIdx + '" value="' + esc(ch) + '" ' +
            'autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="' + esc(it.word) + " letter " + (boxIdx + 1) + '">';
          boxIdx++;
        } else {
          wordHtml += "<span>" + esc(it.word.charAt(i)) + "</span>";
        }
      }
      return (
        '<div class="ex-day-row">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<div class="ex-day-word" data-day-wrap="' + it.id + '">' + wordHtml + "</div>" +
        "</div>"
      );
    }).join("");

    $("sec-1").innerHTML =
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">3 Write the words.</h3><p class="ex-block-sub">Write each number in English.</p></div>' +
          '<div class="ex-pts-box" aria-label="4 points"><span></span><span>4</span></div>' +
        "</div>" +
        '<div class="ex-example"><strong>Example:</strong> 3 <u>three</u></div>' +
        '<div class="ex-num-word-grid">' + v3Html + "</div>" +
      "</div>" +
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">4 Write the days of the week in order, following the example.</h3><p class="ex-block-sub">Fill in the missing letters for Monday through Saturday.</p></div>' +
          '<div class="ex-pts-box" aria-label="6 points"><span></span><span>6</span></div>' +
        "</div>" +
        '<div class="ex-example"><strong>Example:</strong> Sun<u>day</u></div>' +
        '<div class="ex-days-grid">' + v4Html + "</div>" +
      "</div>";

    $("sec-1").querySelectorAll("[data-v3]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        state.answers.v3[inp.getAttribute("data-v3")] = inp.value;
        updateProgressUI();
        saveDraft();
      });
    });

    $("sec-1").querySelectorAll(".ex-char-box").forEach(function (box) {
      box.addEventListener("input", function () {
        var dayId = box.getAttribute("data-day");
        var v = box.value.replace(/[^a-zA-Z]/g, "").slice(-1);
        box.value = v;
        var wrap = $("sec-1").querySelector('[data-day-wrap="' + dayId + '"]');
        var boxes = Array.prototype.slice.call(wrap.querySelectorAll(".ex-char-box"));
        state.answers.v4[dayId] = boxes.map(function (b) { return b.value; });
        var pos = boxes.indexOf(box);
        if (v && pos < boxes.length - 1) {
          boxes[pos + 1].focus();
        } else if (v && pos === boxes.length - 1) {
          var nextWrap = wrap.closest(".ex-day-row").nextElementSibling;
          if (nextWrap) {
            var firstNext = nextWrap.querySelector(".ex-char-box");
            if (firstNext) firstNext.focus();
          }
        }
        updateProgressUI();
        saveDraft();
      });

      box.addEventListener("keydown", function (e) {
        var dayId = box.getAttribute("data-day");
        var wrap = $("sec-1").querySelector('[data-day-wrap="' + dayId + '"]');
        var boxes = Array.prototype.slice.call(wrap.querySelectorAll(".ex-char-box"));
        var pos = boxes.indexOf(box);
        if (e.key === "Backspace" && box.value === "" && pos > 0) {
          e.preventDefault();
          boxes[pos - 1].value = "";
          boxes[pos - 1].focus();
          state.answers.v4[dayId] = boxes.map(function (b) { return b.value; });
          updateProgressUI();
          saveDraft();
        } else if (e.key === "ArrowLeft" && pos > 0) {
          e.preventDefault();
          boxes[pos - 1].focus();
        } else if (e.key === "ArrowRight" && pos < boxes.length - 1) {
          e.preventDefault();
          boxes[pos + 1].focus();
        }
      });
    });
  }

  /* ── Build Section 2: Pronunciation & Practical English ─────── */

  function renderP5Interactive() {
    var usedWords = {};
    P5_ITEMS.forEach(function (it) {
      if (state.answers.p5[it.id]) usedWords[state.answers.p5[it.id]] = true;
    });

    var bankHtml =
      '<button type="button" class="ex-bank-chip is-example" disabled>phone</button>' +
      P5_BANK.map(function (w) {
        var cls = "ex-bank-chip" + (usedWords[w] ? " is-used" : "") + (p5SelectedBankWord === w ? " is-selected" : "");
        return '<button type="button" class="' + cls + '" data-p5-bank="' + esc(w) + '">' + esc(w) + "</button>";
      }).join("");

    var rowsHtml = P5_ITEMS.map(function (it, idx) {
      var val = state.answers.p5[it.id] || "";
      var slotCls = "ex-slot-btn" + (val ? " is-filled" : "") + (p5TargetSlot === it.id ? " is-target" : "");
      var slotLabel = val ? esc(val) + ' <span class="ex-slot-clear" aria-hidden="true">×</span>' : "Select word…";
      return (
        '<div class="ex-q-row">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<div class="ex-q-content" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
            '<span style="font-weight:700;">' + it.html + "</span>" +
            '<button type="button" class="' + slotCls + '" data-p5-slot="' + it.id + '">' + slotLabel + "</button>" +
          "</div>" +
        "</div>"
      );
    }).join("");

    $("p5Bank").innerHTML = bankHtml;
    $("p5List").innerHTML = rowsHtml;

    $("p5Bank").querySelectorAll("[data-p5-bank]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var word = btn.getAttribute("data-p5-bank");
        if (p5TargetSlot) {
          assignP5(p5TargetSlot, word);
          p5TargetSlot = null;
          p5SelectedBankWord = null;
        } else {
          p5SelectedBankWord = p5SelectedBankWord === word ? null : word;
        }
        renderP5Interactive();
      });
    });

    $("p5List").querySelectorAll("[data-p5-slot]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-p5-slot");
        if (p5SelectedBankWord) {
          assignP5(id, p5SelectedBankWord);
          p5SelectedBankWord = null;
          p5TargetSlot = null;
        } else if (state.answers.p5[id]) {
          delete state.answers.p5[id];
          p5TargetSlot = null;
        } else {
          p5TargetSlot = p5TargetSlot === id ? null : id;
        }
        updateProgressUI();
        saveDraft();
        renderP5Interactive();
      });
    });
  }

  function assignP5(slotId, word) {
    // Ensure word is only assigned to one blank at a time (like crossing off the word bank)
    Object.keys(state.answers.p5).forEach(function (k) {
      if (state.answers.p5[k] === word) delete state.answers.p5[k];
    });
    state.answers.p5[slotId] = word;
    updateProgressUI();
    saveDraft();
  }

  function renderPE6Interactive() {
    var usedPhrases = {};
    PE6_ITEMS.forEach(function (it) {
      if (state.answers.pe6[it.id]) usedPhrases[state.answers.pe6[it.id]] = true;
    });

    var bankHtml =
      '<button type="button" class="ex-bank-chip is-example" disabled>I don\'t know</button>' +
      PE6_BANK.map(function (p) {
        var cls = "ex-bank-chip" + (usedPhrases[p] ? " is-used" : "") + (pe6SelectedBankPhrase === p ? " is-selected" : "");
        return '<button type="button" class="' + cls + '" data-pe6-bank="' + esc(p) + '">' + esc(p) + "</button>";
      }).join("");

    var rowsHtml = PE6_ITEMS.map(function (it, idx) {
      var val = state.answers.pe6[it.id] || "";
      var slotCls = "ex-slot-btn" + (val ? " is-filled" : "") + (pe6TargetSlot === it.id ? " is-target" : "");
      var slotLabel = val ? esc(val) + ' <span class="ex-slot-clear" aria-hidden="true">×</span>' : "Select phrase…";
      var linesHtml = '<div class="ex-dialogue-lines">' +
        it.lines.map(function (ln) {
          var spk = ln.spk ? '<span class="ex-spk">' + esc(ln.spk) + "</span>" : "";
          if (ln.blank) {
            return "<div>" + spk + esc(ln.before || "") +
              '<button type="button" class="' + slotCls + '" data-pe6-slot="' + it.id + '">' + slotLabel + "</button>" +
              esc(ln.after || "") + "</div>";
          }
          return "<div>" + spk + esc(ln.text || "") + "</div>";
        }).join("") +
        "</div>";

      return '<div class="ex-q-row"><span class="ex-q-num">' + (idx + 1) + '</span><div class="ex-q-content">' + linesHtml + "</div></div>";
    }).join("");

    $("pe6Bank").innerHTML = bankHtml;
    $("pe6List").innerHTML = rowsHtml;

    $("pe6Bank").querySelectorAll("[data-pe6-bank]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var phrase = btn.getAttribute("data-pe6-bank");
        if (pe6TargetSlot) {
          assignPE6(pe6TargetSlot, phrase);
          pe6TargetSlot = null;
          pe6SelectedBankPhrase = null;
        } else {
          pe6SelectedBankPhrase = pe6SelectedBankPhrase === phrase ? null : phrase;
        }
        renderPE6Interactive();
      });
    });

    $("pe6List").querySelectorAll("[data-pe6-slot]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-pe6-slot");
        if (pe6SelectedBankPhrase) {
          assignPE6(id, pe6SelectedBankPhrase);
          pe6SelectedBankPhrase = null;
          pe6TargetSlot = null;
        } else if (state.answers.pe6[id]) {
          delete state.answers.pe6[id];
          pe6TargetSlot = null;
        } else {
          pe6TargetSlot = pe6TargetSlot === id ? null : id;
        }
        updateProgressUI();
        saveDraft();
        renderPE6Interactive();
      });
    });
  }

  function assignPE6(slotId, phrase) {
    Object.keys(state.answers.pe6).forEach(function (k) {
      if (state.answers.pe6[k] === phrase) delete state.answers.pe6[k];
    });
    state.answers.pe6[slotId] = phrase;
    updateProgressUI();
    saveDraft();
  }

  function buildPronAndPE() {
    $("sec-2").innerHTML =
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">5 Match the words with the same sound.</h3><p class="ex-block-sub">Tap a word in the box, then tap the matching slot (or tap a slot first, then tap a word).</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-bank" id="p5Bank"></div>' +
        '<div class="ex-example"><strong>Example:</strong> Mexic<u>o</u> &nbsp; <u>phone</u></div>' +
        '<div class="ex-q-list" id="p5List"></div>' +
      "</div>" +
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">6 Complete the dialogues with the phrases.</h3><p class="ex-block-sub">Choose a phrase from the box to complete each dialogue.</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-bank" id="pe6Bank"></div>' +
        '<div class="ex-example"><strong>Example:</strong> A How do you say “libro” in English? &nbsp; B <u>I don\'t know</u>.</div>' +
        '<div class="ex-q-list" id="pe6List"></div>' +
      "</div>";

    renderP5Interactive();
    renderPE6Interactive();
  }

  /* ── Build Section 3: Reading ───────────────────────────────── */

  function buildReading() {
    var emailsHtml = EMAILS.map(function (m) {
      return (
        '<article class="ex-email-card">' +
          '<div class="ex-email-meta">' +
            "<span>To:</span><b>" + esc(m.to) + "</b>" +
            "<span>From:</span><b>" + esc(m.from) + "</b>" +
            "<span>Subject:</span><b>" + esc(m.subject) + "</b>" +
            (m.attach ? "<span>Attachment:</span><b>" + esc(m.attach) + "</b>" : "") +
          "</div>" +
          '<p class="ex-email-body">' + esc(m.body) + "</p>" +
        "</article>"
      );
    }).join("");

    var r1Rows = R1_ITEMS.map(function (it, idx) {
      var picked = state.answers.r1[it.id];
      var optsHtml = it.opts.map(function (o, j) {
        return (
          '<button type="button" class="ex-opt-btn' + (picked === j ? " is-picked" : "") + '" data-r1="' + it.id + '" data-opt="' + j + '">' +
            '<span class="ex-opt-letter">' + "ABC".charAt(j) + "</span>" +
            "<span>" + esc(o) + "</span>" +
          "</button>"
        );
      }).join("");
      return (
        '<div class="ex-q-row">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<div class="ex-q-content"><div>' + esc(it.q) + '</div><div class="ex-mcq-opts">' + optsHtml + "</div></div>" +
        "</div>"
      );
    }).join("");

    var idCardsHtml = R2_CARDS.map(function (card) {
      var rows = card.rows.map(function (r) {
        if (r.id) {
          var val = state.answers.r2[r.id] || "";
          return (
            '<div class="ex-id-row">' +
              '<span class="ex-id-lbl">' + esc(r.lbl) + ":</span>" +
              '<input type="text" class="ex-id-input" data-r2="' + r.id + '" value="' + esc(val) + '" ' +
              'autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="' + r.num + '. type answer" aria-label="ID card blank ' + r.num + " " + esc(r.lbl) + '">' +
            "</div>"
          );
        }
        return '<div class="ex-id-row"><span class="ex-id-lbl">' + esc(r.lbl) + ':</span><strong style="font-weight:800;">' + esc(r.fixed) + "</strong></div>";
      }).join("");
      return '<div class="ex-id-card">' + rows + "</div>";
    }).join("");

    $("sec-3").innerHTML =
      '<div class="ex-passage-wrap" id="readingPassage">' +
        '<div class="ex-passage-head">' +
          '<span class="ex-passage-url">www.penpalsinternational.com — Find friends from around the world!</span>' +
          '<button type="button" class="ex-apo-btn" id="toggleEmailsBtn">Collapse emails</button>' +
        "</div>" +
        '<div class="ex-emails-grid" id="emailsGrid">' + emailsHtml + "</div>" +
      "</div>" +
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">1 Read the emails and check (✓) A, B, or C.</h3><p class="ex-block-sub">Choose the best answer based on the emails above.</p></div>' +
          '<div class="ex-pts-box" aria-label="9 points"><span></span><span>9</span></div>' +
        "</div>" +
        '<div class="ex-example"><strong>Example:</strong> Lena is from… &nbsp; A Egypt &nbsp; <strong>B the US ✓</strong> &nbsp; C Japan</div>' +
        '<div class="ex-q-list">' + r1Rows + "</div>" +
      "</div>" +
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">2 Read the emails again and complete the ID cards.</h3><p class="ex-block-sub">Type the missing name or country in blanks 1–6.</p></div>' +
          '<div class="ex-pts-box" aria-label="6 points"><span></span><span>6</span></div>' +
        "</div>" +
        '<div style="display:flex;justify-content:flex-end;"><a href="#readingPassage" class="ex-practice-link">↑ Jump back to emails</a></div>' +
        '<div class="ex-id-cards">' + idCardsHtml + "</div>" +
      "</div>";

    $("toggleEmailsBtn").addEventListener("click", function () {
      var grid = $("emailsGrid");
      var hidden = grid.style.display === "none";
      grid.style.display = hidden ? "" : "none";
      $("toggleEmailsBtn").textContent = hidden ? "Collapse emails" : "Show emails";
    });

    $("sec-3").querySelectorAll("[data-r1]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-r1");
        var j = Number(btn.getAttribute("data-opt"));
        state.answers.r1[id] = j;
        $("sec-3").querySelectorAll('[data-r1="' + id + '"]').forEach(function (b) {
          b.classList.toggle("is-picked", Number(b.getAttribute("data-opt")) === j);
        });
        updateProgressUI();
        saveDraft();
      });
    });

    $("sec-3").querySelectorAll("[data-r2]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        state.answers.r2[inp.getAttribute("data-r2")] = inp.value;
        updateProgressUI();
        saveDraft();
      });
    });
  }

  /* ── Build Section 4: Writing (AI Graded) ───────────────────── */

  function buildWriting() {
    var w1Rows = W1_ITEMS.map(function (it, idx) {
      var val = state.answers.w1[it.id] || "";
      return (
        '<div class="ex-q-row">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<div class="ex-q-content">' +
            "<div>" + esc(it.q) + "</div>" +
            '<input type="text" class="ex-writing-input" data-w1="' + it.id + '" value="' + esc(val) + '" ' +
            'autocomplete="off" autocapitalize="sentences" spellcheck="true" placeholder="' + esc(it.ph) + '" aria-label="Writing 1 question ' + (idx + 1) + '">' +
          "</div>" +
        "</div>"
      );
    }).join("");

    var w2Rows = W2_ITEMS.map(function (it, idx) {
      var val = state.answers.w2[it.id] || "";
      return (
        '<div class="ex-q-row">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<div class="ex-q-content">' +
            "<div>" + esc(it.q) + "</div>" +
            '<input type="text" class="ex-writing-input" data-w2="' + it.id + '" value="' + esc(val) + '" ' +
            'autocomplete="off" autocapitalize="sentences" spellcheck="true" placeholder="' + esc(it.ph) + '" aria-label="Writing 2 question ' + (idx + 1) + '">' +
          "</div>" +
        "</div>"
      );
    }).join("");

    $("sec-4").innerHTML =
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">1 Answer the questions about yourself with complete sentences.</h3><p class="ex-block-sub">Because these answers depend on you, AI checks grammar and sentence completeness when you submit.</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-example"><strong>Example:</strong> Are you from the US? &nbsp; <u>No, I\'m not.</u></div>' +
        '<div class="ex-q-list">' + w1Rows + "</div>" +
      "</div>" +
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">2 Answer the questions about Junko with complete sentences.</h3><p class="ex-block-sub">Use the ID card below and write a full sentence for each question.</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-junko-card" aria-label="Junko ID Card">' +
          "<span>First name:</span><span>Junko</span>" +
          "<span>Last name:</span><span>Tanaka</span>" +
          "<span>Country:</span><span>Japan</span>" +
        "</div>" +
        '<div class="ex-q-list">' + w2Rows + "</div>" +
      "</div>";

    $("sec-4").querySelectorAll("[data-w1]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        state.answers.w1[inp.getAttribute("data-w1")] = inp.value;
        updateProgressUI();
        saveDraft();
      });
    });

    $("sec-4").querySelectorAll("[data-w2]").forEach(function (inp) {
      inp.addEventListener("input", function () {
        state.answers.w2[inp.getAttribute("data-w2")] = inp.value;
        updateProgressUI();
        saveDraft();
      });
    });
  }

  /* ── Build Section 5: Listening ─────────────────────────────── */

  function formatSec(sec) {
    if (!isFinite(sec) || sec < 0) return "00:00";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function wireAudioPlayer(prefix, url) {
    var playBtn = $(prefix + "Play");
    var range = $(prefix + "Range");
    var timeEl = $(prefix + "Time");
    var speedBtn = $(prefix + "Speed");
    var audio = new Audio(url);
    audio.preload = "metadata";
    var slow = false;

    function syncPlayLabel() {
      playBtn.textContent = audio.paused ? "▶ Play Audio" : "❚❚ Pause";
    }

    playBtn.addEventListener("click", function () {
      if (activeAudioPlayer && activeAudioPlayer !== audio) {
        try { activeAudioPlayer.pause(); } catch (e) {}
      }
      if (audio.paused) {
        activeAudioPlayer = audio;
        audio.play().catch(function () {
          timeEl.textContent = "Audio unavailable — check connection";
        });
      } else {
        audio.pause();
      }
      syncPlayLabel();
    });

    speedBtn.addEventListener("click", function () {
      slow = !slow;
      audio.playbackRate = slow ? 0.85 : 1.0;
      speedBtn.textContent = slow ? "0.85× Slow" : "1.0× Normal";
      speedBtn.classList.toggle("is-slow", slow);
    });

    audio.addEventListener("loadedmetadata", function () {
      timeEl.textContent = formatSec(audio.currentTime) + " / " + formatSec(audio.duration);
    });

    audio.addEventListener("timeupdate", function () {
      if (audio.duration) {
        range.value = String(Math.round((audio.currentTime / audio.duration) * 100));
        timeEl.textContent = formatSec(audio.currentTime) + " / " + formatSec(audio.duration);
      }
    });

    audio.addEventListener("pause", syncPlayLabel);
    audio.addEventListener("ended", function () {
      syncPlayLabel();
      range.value = "0";
    });

    range.addEventListener("input", function () {
      if (audio.duration) {
        audio.currentTime = (Number(range.value) / 100) * audio.duration;
      }
    });
  }

  function buildListening() {
    var l1Rows = L1_ITEMS.map(function (it, idx) {
      var picked = state.answers.l1[it.id];
      var optsHtml = it.opts.map(function (o, j) {
        return (
          '<button type="button" class="ex-opt-btn' + (picked === j ? " is-picked" : "") + '" data-l1="' + it.id + '" data-opt="' + j + '">' +
            '<span class="ex-opt-letter">' + "AB".charAt(j) + "</span>" +
            "<span>" + esc(o) + "</span>" +
          "</button>"
        );
      }).join("");
      return (
        '<div class="ex-q-row">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<div class="ex-q-content"><div>' + esc(it.q) + '</div><div class="ex-mcq-opts two-col">' + optsHtml + "</div></div>" +
        "</div>"
      );
    }).join("");

    var l2Rows = L2_ITEMS.map(function (it, idx) {
      var picked = state.answers.l2[it.id];
      var optsHtml = it.opts.map(function (o, j) {
        return (
          '<button type="button" class="ex-opt-btn' + (picked === j ? " is-picked" : "") + '" data-l2="' + it.id + '" data-opt="' + j + '">' +
            '<span class="ex-opt-letter">' + "AB".charAt(j) + "</span>" +
            "<span>" + esc(o) + "</span>" +
          "</button>"
        );
      }).join("");
      return (
        '<div class="ex-q-row">' +
          '<span class="ex-q-num">' + (idx + 1) + "</span>" +
          '<div class="ex-q-content"><div>' + esc(it.q) + '</div><div class="ex-mcq-opts two-col">' + optsHtml + "</div></div>" +
        "</div>"
      );
    }).join("");

    $("sec-5").innerHTML =
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">1 Listen to Ralph talking to a receptionist. Check (✓) the correct information.</h3><p class="ex-block-sub">Play Track 1 and select A or B for each question.</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-audio-box">' +
          '<button type="button" class="ex-audio-play" id="l1Play">▶ Play Audio</button>' +
          '<div class="ex-audio-track">' +
            '<input type="range" class="ex-audio-range" id="l1Range" min="0" max="100" value="0" aria-label="Track 1 progress">' +
            '<div class="ex-audio-meta"><span>Track 1 · Ralph at the Townhouse</span><span id="l1Time">00:00 / 00:00</span></div>' +
          "</div>" +
          '<button type="button" class="ex-speed-btn" id="l1Speed">1.0× Normal</button>' +
        "</div>" +
        '<div class="ex-q-list">' + l1Rows + "</div>" +
      "</div>" +
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">2 Listen to five conversations. Check (✓) the correct answer.</h3><p class="ex-block-sub">Play Track 2 and select A or B for each conversation.</p></div>' +
          '<div class="ex-pts-box" aria-label="5 points"><span></span><span>5</span></div>' +
        "</div>" +
        '<div class="ex-audio-box">' +
          '<button type="button" class="ex-audio-play" id="l2Play">▶ Play Audio</button>' +
          '<div class="ex-audio-track">' +
            '<input type="range" class="ex-audio-range" id="l2Range" min="0" max="100" value="0" aria-label="Track 2 progress">' +
            '<div class="ex-audio-meta"><span>Track 2 · Five Conversations</span><span id="l2Time">00:00 / 00:00</span></div>' +
          "</div>" +
          '<button type="button" class="ex-speed-btn" id="l2Speed">1.0× Normal</button>' +
        "</div>" +
        '<div class="ex-q-list">' + l2Rows + "</div>" +
      "</div>";

    wireAudioPlayer("l1", L1_AUDIO);
    wireAudioPlayer("l2", L2_AUDIO);

    $("sec-5").querySelectorAll("[data-l1]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-l1");
        var j = Number(btn.getAttribute("data-opt"));
        state.answers.l1[id] = j;
        $("sec-5").querySelectorAll('[data-l1="' + id + '"]').forEach(function (b) {
          b.classList.toggle("is-picked", Number(b.getAttribute("data-opt")) === j);
        });
        updateProgressUI();
        saveDraft();
      });
    });

    $("sec-5").querySelectorAll("[data-l2]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-l2");
        var j = Number(btn.getAttribute("data-opt"));
        state.answers.l2[id] = j;
        $("sec-5").querySelectorAll('[data-l2="' + id + '"]').forEach(function (b) {
          b.classList.toggle("is-picked", Number(b.getAttribute("data-opt")) === j);
        });
        updateProgressUI();
        saveDraft();
      });
    });
  }

  /* ── Build Section 6: Bonus Speaking Practice ───────────────── */

  async function speakText(text) {
    if (currentTtsAudio) {
      try { currentTtsAudio.pause(); } catch (e) {}
      currentTtsAudio = null;
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}

    try {
      var res = await fetch(getApiUrl("/api/unit1a/tts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, speed: "slow" })
      });
      if (res.ok) {
        var data = await res.json();
        if (data && data.ok && data.audioBase64) {
          currentTtsAudio = new Audio("data:" + (data.mimeType || "audio/wav") + ";base64," + data.audioBase64);
          currentTtsAudio.play().catch(function () {});
          return;
        }
      }
    } catch (e) {}

    try {
      if (window.speechSynthesis) {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US";
        u.rate = 0.88;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function buildSpeakingBonus() {
    var rows = SPEAKING_ITEMS.map(function (it, idx) {
      return (
        '<div class="ex-speak-row">' +
          '<div>' +
            '<div class="ex-speak-q">' + (idx + 1) + ". " + esc(it.q) + "</div>" +
            '<div class="ex-speak-tip">Sample frame: ' + esc(it.frame) + "</div>" +
          "</div>" +
          '<div class="ex-speak-actions">' +
            '<button type="button" class="ex-btn-secondary" data-speak-listen="' + idx + '">Listen</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");

    $("sec-6").innerHTML =
      '<div class="ex-block">' +
        '<div class="ex-block-head">' +
          '<div><h3 class="ex-block-title">1 Ask your partner these questions.</h3><p class="ex-block-sub">Bonus speaking practice from File Test 1 Speaking. This section is ungraded and does not affect your 65-point exam score.</p></div>' +
          '<div class="ex-pts-box"><span>Practice</span><span>—</span></div>' +
        "</div>" +
        '<div class="ex-q-list">' + rows + "</div>" +
      "</div>";

    $("sec-6").querySelectorAll("[data-speak-listen]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-speak-listen"));
        speakText(SPEAKING_ITEMS[idx].q);
      });
    });
  }

  /* ── Grading Logic ──────────────────────────────────────────── */

  function clientFallbackGradeWriting(w1Arr, w2Arr) {
    var w1Models = [
      "Yes, I am. / No, I'm not.",
      "Yes, it is. / No, it isn't.",
      "Yes, I am. / No, I'm not.",
      "Yes, I am. / No, I'm not.",
      "Yes, I am. / No, I'm not."
    ];
    var w2Models = [
      "Her first name is Junko.",
      "Her last name is Tanaka.",
      "She's from Japan.",
      "No, she isn't. / No, she's not.",
      "Yes, she is."
    ];

    var w1 = w1Arr.map(function (raw, idx) {
      var low = normLoose(raw);
      if (!low || /^(yes|no)$/.test(low)) {
        return { score: 0, ok: false, feedback: "Write a complete sentence, e.g. " + w1Models[idx], modelAnswer: w1Models[idx] };
      }
      var hasBe = /\b(i'm|im|i am|it's|its|it is|isn't|isnt|is not|my name|am not)\b/.test(low);
      var ok = idx === 1
        ? hasBe && /\b(it|it's|its|isn't|isnt|birthday|tomorrow)\b/.test(low)
        : hasBe && /\b(i|i'm|im|my name)\b/.test(low);
      return {
        score: ok ? 1 : 0,
        ok: ok,
        feedback: ok ? "Complete sentence!" : "Use a complete sentence, e.g. " + w1Models[idx],
        modelAnswer: w1Models[idx]
      };
    });

    var w2 = w2Arr.map(function (raw, idx) {
      var low = normLoose(raw);
      var ok = false;
      if (idx === 0) ok = /\bjunko\b/.test(low) && /\b(is|'s|s)\b/.test(low) && /\b(her|name|she|it)\b/.test(low);
      if (idx === 1) ok = /\btanaka\b/.test(low) && /\b(is|'s|s)\b/.test(low) && /\b(her|name|she|it)\b/.test(low);
      if (idx === 2) ok = /\bjapan\b/.test(low) && /\bshe\b|\bshe's\b|\bshes\b/.test(low) && /\bfrom\b/.test(low);
      if (idx === 3) ok = /\bno\b|\bisn't\b|\bisnt\b|\bnot\b/.test(low) && /\bshe\b|\bshe's\b|\bshes\b/.test(low) && !/^yes\b/.test(low);
      if (idx === 4) ok = /\byes\b|\bfrom japan\b/.test(low) && /\bshe\b|\bshe's\b|\bshes\b/.test(low) && !/^no\b/.test(low);
      return {
        score: ok ? 1 : 0,
        ok: ok,
        feedback: ok ? "Correct!" : "Model answer: " + w2Models[idx],
        modelAnswer: w2Models[idx]
      };
    });

    return { gradedBy: "rules", writing1: w1, writing2: w2 };
  }

  async function submitAndGrade() {
    if (activeAudioPlayer) {
      try { activeAudioPlayer.pause(); } catch (e) {}
    }

    var modal = $("confirmModal");
    $("modalTitle").textContent = "Grading your exam…";
    $("modalBody").textContent = "Checking objective answers and evaluating your Writing sentences with AI.";
    $("modalActions").style.display = "none";
    modal.classList.add("is-open");

    var w1Inputs = W1_ITEMS.map(function (it) { return normText(state.answers.w1[it.id]); });
    var w2Inputs = W2_ITEMS.map(function (it) { return normText(state.answers.w2[it.id]); });

    var writingResult = null;
    try {
      var res = await fetch(getApiUrl("/api/tests/starter-unit1/grade-writing"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writing1: w1Inputs, writing2: w2Inputs })
      });
      if (res.ok) {
        var json = await res.json();
        if (json && json.ok && Array.isArray(json.writing1) && Array.isArray(json.writing2)) {
          writingResult = json;
        }
      }
    } catch (e) {}

    if (!writingResult) {
      writingResult = clientFallbackGradeWriting(w1Inputs, w2Inputs);
    }

    modal.classList.remove("is-open");
    $("modalActions").style.display = "";

    var reviewItems = [];
    var sectionsScore = {
      grammar: 0,
      vocabulary: 0,
      pronunciation: 0,
      practical: 0,
      reading: 0,
      writing: 0,
      listening: 0
    };

    // Grammar 1 (5)
    G1_ITEMS.forEach(function (it, idx) {
      var user = state.answers.g1[it.id] || "";
      var ok = normText(user).toLowerCase() === normText(it.ans).toLowerCase();
      if (ok) sectionsScore.grammar++;
      var promptText = it.parts ? it.parts[0] + "___" + it.parts[1] : it.lines.map(function (l) {
        return (l.spk ? l.spk + ": " : "") + (l.opts ? l.before + "___" + l.after : l.text);
      }).join(" / ");
      reviewItems.push({
        skill: "Grammar 1 · #" + (idx + 1),
        q: promptText,
        user: user || "—",
        model: it.ans,
        ok: ok,
        fb: ""
      });
    });

    // Grammar 2 (5)
    G2_ITEMS.forEach(function (it, idx) {
      var user = normText(state.answers.g2[it.id]);
      var low = user.toLowerCase();
      var ok = it.accept.some(function (acc) { return low === acc; });
      if (ok) sectionsScore.grammar++;
      var promptText = it.lines.map(function (l) {
        return (l.spk ? l.spk + ": " : "") + (l.blank ? (l.text || "") + "___" + (l.after || "") : l.text);
      }).join(" ");
      reviewItems.push({
        skill: "Grammar 2 · #" + (idx + 1),
        q: promptText,
        user: user || "—",
        model: it.show,
        ok: ok,
        fb: !ok && it.capHint && low === "are" ? "Check capitalization at the start of the sentence." : ""
      });
    });

    // Vocabulary 3 (4)
    V3_ITEMS.forEach(function (it, idx) {
      var user = normText(state.answers.v3[it.id]);
      var ok = user.toLowerCase() === it.word;
      if (ok) sectionsScore.vocabulary++;
      reviewItems.push({
        skill: "Vocabulary 3 · #" + (idx + 1),
        q: "Number " + it.digit,
        user: user || "—",
        model: it.word,
        ok: ok,
        fb: ""
      });
    });

    // Vocabulary 4 (6)
    V4_ITEMS.forEach(function (it, idx) {
      var letters = Array.isArray(state.answers.v4[it.id]) ? state.answers.v4[it.id] : [];
      var built = "";
      var k = 0;
      for (var i = 0; i < it.mask.length; i++) {
        if (it.mask.charAt(i) === "_") {
          built += letters[k] || "_";
          k++;
        } else {
          built += it.word.charAt(i);
        }
      }
      var hasAny = letters.some(function (ch) { return !!(ch && ch.trim()); });
      var ok = built.toLowerCase() === it.word.toLowerCase();
      if (ok) sectionsScore.vocabulary++;
      reviewItems.push({
        skill: "Vocabulary 4 · #" + (idx + 1),
        q: "Day of the week (" + it.mask + ")",
        user: hasAny ? built : "—",
        model: it.word,
        ok: ok,
        fb: ""
      });
    });

    // Pronunciation 5 (5)
    P5_ITEMS.forEach(function (it, idx) {
      var user = state.answers.p5[it.id] || "";
      var ok = user === it.ans;
      if (ok) sectionsScore.pronunciation++;
      reviewItems.push({
        skill: "Pronunciation 5 · #" + (idx + 1),
        q: "Same sound as: " + it.label,
        user: user || "—",
        model: it.ans,
        ok: ok,
        fb: ""
      });
    });

    // Practical English 6 (5)
    PE6_ITEMS.forEach(function (it, idx) {
      var user = state.answers.pe6[it.id] || "";
      var ok = user === it.ans;
      if (ok) sectionsScore.practical++;
      var promptText = it.lines.map(function (l) {
        return (l.spk ? l.spk + ": " : "") + (l.blank ? (l.before || "") + "___" + (l.after || "") : l.text);
      }).join(" ");
      reviewItems.push({
        skill: "Practical English 6 · #" + (idx + 1),
        q: promptText,
        user: user || "—",
        model: it.ans,
        ok: ok,
        fb: ""
      });
    });

    // Reading 1 (9)
    R1_ITEMS.forEach(function (it, idx) {
      var picked = state.answers.r1[it.id];
      var ok = picked === it.ans;
      if (ok) sectionsScore.reading++;
      reviewItems.push({
        skill: "Reading 1 · #" + (idx + 1),
        q: it.q,
        user: picked != null ? "ABC".charAt(picked) + " · " + it.opts[picked] : "—",
        model: "ABC".charAt(it.ans) + " · " + it.opts[it.ans],
        ok: ok,
        fb: ""
      });
    });

    // Reading 2 (6)
    R2_CARDS.forEach(function (card) {
      card.rows.forEach(function (r) {
        if (!r.id) return;
        var user = normText(state.answers.r2[r.id]);
        var ok = r.acc.indexOf(normLoose(user)) !== -1;
        if (ok) sectionsScore.reading++;
        reviewItems.push({
          skill: "Reading 2 · ID #" + r.num,
          q: r.lbl,
          user: user || "—",
          model: r.show,
          ok: ok,
          fb: ""
        });
      });
    });

    // Writing 1 (5)
    W1_ITEMS.forEach(function (it, idx) {
      var graded = writingResult.writing1[idx] || { score: 0, ok: false, feedback: "", modelAnswer: "" };
      if (graded.ok) sectionsScore.writing++;
      reviewItems.push({
        skill: "Writing 1 · #" + (idx + 1),
        q: it.q,
        user: w1Inputs[idx] || "—",
        model: graded.modelAnswer || "Yes, I am. / No, I'm not.",
        ok: !!graded.ok,
        fb: graded.feedback || ""
      });
    });

    // Writing 2 (5)
    W2_ITEMS.forEach(function (it, idx) {
      var graded = writingResult.writing2[idx] || { score: 0, ok: false, feedback: "", modelAnswer: "" };
      if (graded.ok) sectionsScore.writing++;
      reviewItems.push({
        skill: "Writing 2 · #" + (idx + 1),
        q: it.q,
        user: w2Inputs[idx] || "—",
        model: graded.modelAnswer || "",
        ok: !!graded.ok,
        fb: graded.feedback || ""
      });
    });

    // Listening 1 (5)
    L1_ITEMS.forEach(function (it, idx) {
      var picked = state.answers.l1[it.id];
      var ok = picked === it.ans;
      if (ok) sectionsScore.listening++;
      reviewItems.push({
        skill: "Listening 1 · #" + (idx + 1),
        q: it.q,
        user: picked != null ? "AB".charAt(picked) + " · " + it.opts[picked] : "—",
        model: "AB".charAt(it.ans) + " · " + it.opts[it.ans],
        ok: ok,
        fb: ""
      });
    });

    // Listening 2 (5)
    L2_ITEMS.forEach(function (it, idx) {
      var picked = state.answers.l2[it.id];
      var ok = picked === it.ans;
      if (ok) sectionsScore.listening++;
      reviewItems.push({
        skill: "Listening 2 · #" + (idx + 1),
        q: it.q,
        user: picked != null ? "AB".charAt(picked) + " · " + it.opts[picked] : "—",
        model: "AB".charAt(it.ans) + " · " + it.opts[it.ans],
        ok: ok,
        fb: ""
      });
    });

    var totalScore =
      sectionsScore.grammar +
      sectionsScore.vocabulary +
      sectionsScore.pronunciation +
      sectionsScore.practical +
      sectionsScore.reading +
      sectionsScore.writing +
      sectionsScore.listening;

    var pct = Math.round((totalScore / 65) * 100);

    state.submitted = true;
    state.results = {
      totalScore: totalScore,
      pct: pct,
      sections: sectionsScore,
      gradedBy: writingResult.gradedBy || "rules",
      reviewItems: reviewItems
    };

    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    try {
      if (window.TestScores && typeof window.TestScores.record === "function") {
        window.TestScores.record(EXAM_GAME_ID, totalScore, 65, pct);
      }
      if (window.LAStars && typeof window.LAStars.saveFromAccuracy === "function") {
        window.LAStars.saveFromAccuracy(EXAM_GAME_ID, pct);
      }
    } catch (e) {}

    renderResults("all");
  }

  function renderResults(filterMode) {
    var r = state.results;
    if (!r) return;

    $("examSidebar").style.display = "none";
    $("examPaper").style.display = "none";
    $("mobileSectionNav").style.display = "none";
    $("examShell").classList.add("is-results");
    $("resultsWrap").classList.add("is-active");
    $("topAnswered").textContent = r.totalScore + " / 65";

    var gradeBand =
      r.pct >= 90 ? "Distinction · Ready for Unit 2"
      : r.pct >= 75 ? "Merit · Strong Unit 1 Mastery"
      : r.pct >= 60 ? "Pass · Good Foundation"
      : "Keep Practicing · Review Weak Areas Below";

    var studentLine = state.studentName ? "Student: " + esc(state.studentName) + " · " : "";
    var timeLine = "Time: " + formatSec(state.elapsedSec);
    var aiLine = r.gradedBy === "ai" ? " · Writing graded by AI" : " · Writing graded by rubric";

    var skillCards = [
      { name: "Grammar", got: r.sections.grammar, max: 10, links: [{ label: "Practice Underline 1 →", href: "../underline-1/" }, { label: "Practice Contractions →", href: "../complete-contractions/" }] },
      { name: "Vocabulary", got: r.sections.vocabulary, max: 10, links: [{ label: "Practice Numbers →", href: "../number-words/" }, { label: "Practice Days →", href: "../days-order/" }] },
      { name: "Pronunciation", got: r.sections.pronunciation, max: 5, links: [{ label: "Same Sound Wheel →", href: "../same-sound-wheel/" }] },
      { name: "Practical English", got: r.sections.practical, max: 5, links: [{ label: "Dialogue Phrases →", href: "../dialogue-phrases/" }] },
      { name: "Reading", got: r.sections.reading, max: 15, links: [{ label: "Pen Pals Reading →", href: "../reading-emails/" }] },
      { name: "Writing", got: r.sections.writing, max: 10, links: [{ label: "Short Answers →", href: "../writing-short-answers/" }, { label: "About Alex →", href: "../writing-alex/" }] },
      { name: "Listening", got: r.sections.listening, max: 10, links: [{ label: "Ralph at Townhouse →", href: "../listen-ralph/" }, { label: "Five Conversations →", href: "../listen-conversations/" }] }
    ];

    var cardsHtml = skillCards.map(function (c) {
      var p = Math.round((c.got / c.max) * 100);
      var links = c.links.map(function (lnk) {
        return '<a class="ex-practice-link" href="' + lnk.href + '">' + esc(lnk.label) + "</a>";
      }).join("");
      return (
        '<div class="ex-skill-card">' +
          '<div class="ex-skill-top"><span class="ex-skill-name">' + esc(c.name) + '</span><span class="ex-skill-pts">' + c.got + " / " + c.max + "</span></div>" +
          '<div class="ex-skill-bar"><div class="ex-skill-fill" style="width:' + p + '%;"></div></div>' +
          '<div class="ex-skill-links">' + links + "</div>" +
        "</div>"
      );
    }).join("");

    var filtered = filterMode === "mistakes"
      ? r.reviewItems.filter(function (it) { return !it.ok; })
      : r.reviewItems;

    var reviewHtml = filtered.length === 0
      ? '<p style="margin:8px 0;color:var(--ex-ok);font-weight:700;">Zero mistakes — 100% score across every item!</p>'
      : filtered.map(function (it) {
          return (
            '<div class="ex-rev-item ' + (it.ok ? "is-ok" : "is-bad") + '">' +
              '<div class="ex-rev-top">' +
                "<span>" + esc(it.skill) + "</span>" +
                '<span class="ex-rev-status ' + (it.ok ? "ok" : "bad") + '">' + (it.ok ? "✓ 1 / 1" : "✕ 0 / 1") + "</span>" +
              "</div>" +
              '<div class="ex-rev-q">' + esc(it.q) + "</div>" +
              '<div class="ex-rev-ans">Your answer: <strong>' + esc(it.user) + "</strong>" +
                (!it.ok || it.skill.indexOf("Writing") === 0 ? " &nbsp;·&nbsp; Model: <strong>" + esc(it.model) + "</strong>" : "") +
              "</div>" +
              (it.fb ? '<div class="ex-rev-fb">' + esc(it.fb) + "</div>" : "") +
            "</div>"
          );
        }).join("");

    var mistakeCount = r.reviewItems.filter(function (it) { return !it.ok; }).length;

    $("resultsWrap").innerHTML =
      '<div class="ex-score-hero">' +
        "<div>" +
          '<div class="ex-score-kicker">File Test 1 A · Official Score Report</div>' +
          "<h2>" + esc(gradeBand) + "</h2>" +
          '<p class="ex-score-sub">' + studentLine + esc(timeLine + aiLine) + "</p>" +
        "</div>" +
        '<div class="ex-score-dial">' +
          '<div class="ex-score-big">' + r.totalScore + " / 65</div>" +
          '<div class="ex-score-pct">' + r.pct + "% overall</div>" +
        "</div>" +
      "</div>" +
      '<div class="ex-results-actions">' +
        '<button type="button" class="ex-btn-primary" id="retakeExamBtn" style="width:auto;">Retake Full Exam</button>' +
        '<button type="button" class="ex-btn-secondary" id="printReportBtn">Print Score Report</button>' +
        '<a class="ex-btn-secondary" href="../">← Practice Individual Activities</a>' +
      "</div>" +
      '<div class="ex-breakdown-grid">' + cardsHtml + "</div>" +
      '<div class="ex-review-panel">' +
        '<div class="ex-review-head">' +
          '<h3 style="margin:0;font-size:1.1rem;">Answer Key &amp; Detailed Review</h3>' +
          '<div class="ex-review-tabs">' +
            '<button type="button" class="ex-rev-tab' + (filterMode === "all" ? " is-active" : "") + '" data-rev-filter="all">All 65 Items</button>' +
            '<button type="button" class="ex-rev-tab' + (filterMode === "mistakes" ? " is-active" : "") + '" data-rev-filter="mistakes">Mistakes (' + mistakeCount + ")</button>" +
          "</div>" +
        "</div>" +
        '<div class="ex-review-list">' + reviewHtml + "</div>" +
      "</div>";

    $("resultsWrap").querySelectorAll("[data-rev-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        renderResults(btn.getAttribute("data-rev-filter"));
      });
    });

    $("printReportBtn").addEventListener("click", function () {
      window.print();
    });

    $("retakeExamBtn").addEventListener("click", resetExamFresh);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetExamFresh() {
    clearDraft();
    state.submitted = false;
    state.results = null;
    state.elapsedSec = 0;
    state.activeSection = 0;
    state.answers = { g1: {}, g2: {}, v3: {}, v4: {}, p5: {}, pe6: {}, r1: {}, r2: {}, w1: {}, w2: {}, l1: {}, l2: {} };

    $("examSidebar").style.display = "";
    $("examPaper").style.display = "";
    $("mobileSectionNav").style.display = "";
    $("examShell").classList.remove("is-results");
    $("resultsWrap").classList.remove("is-active");
    $("resultsWrap").innerHTML = "";

    buildAllSections();
    setSection(0);
    startTimer();
  }

  function openSubmitConfirm() {
    var answered = totalAnsweredCount();
    var remaining = 65 - answered;
    $("modalTitle").textContent = remaining > 0 ? "Submit with unanswered items?" : "Submit Unit 1 Exam?";
    $("modalBody").textContent = remaining > 0
      ? "You have answered " + answered + " of 65 scored items (" + remaining + " left blank). Submit now to grade your exam, or keep checking?"
      : "All 65 scored items are answered. Ready to grade your exam and review your Writing with AI?";
    $("modalCancelBtn").textContent = "Keep checking";
    $("modalConfirmBtn").textContent = "Submit & Grade";
    $("modalActions").style.display = "";
    $("confirmModal").classList.add("is-open");
  }

  /* ── Timer & Theme ──────────────────────────────────────────── */

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    $("timerDisplay").textContent = state.hideTimer ? "Hidden" : formatSec(state.elapsedSec);
    timerInterval = setInterval(function () {
      if (state.submitted || document.hidden) return;
      state.elapsedSec++;
      if (!state.hideTimer) $("timerDisplay").textContent = formatSec(state.elapsedSec);
      if (state.elapsedSec % 10 === 0) saveDraft();
    }, 1000);
  }

  function buildAllSections() {
    buildGrammar();
    buildVocabulary();
    buildPronAndPE();
    buildReading();
    buildWriting();
    buildListening();
    buildSpeakingBonus();
  }

  document.addEventListener("DOMContentLoaded", function () {
    loadDraft();
    buildNavs();
    buildAllSections();

    $("studentName").value = state.studentName || "";
    $("studentName").addEventListener("input", function () {
      state.studentName = $("studentName").value;
      saveDraft();
    });

    $("timerToggleBtn").addEventListener("click", function () {
      state.hideTimer = !state.hideTimer;
      $("timerToggleBtn").textContent = state.hideTimer ? "Show" : "Hide";
      $("timerDisplay").textContent = state.hideTimer ? "Hidden" : formatSec(state.elapsedSec);
    });

    $("themeToggleTop").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("mrsheyhaki-theme", next); } catch (e) {}
    });

    $("prevSectionBtn").addEventListener("click", function () {
      if (state.activeSection > 0) setSection(state.activeSection - 1);
    });

    $("nextSectionBtn").addEventListener("click", function () {
      if (state.activeSection < 5) {
        setSection(state.activeSection + 1);
      } else {
        openSubmitConfirm();
      }
    });

    var modalMode = "submit";

    $("submitExamBtn").addEventListener("click", function () {
      modalMode = "submit";
      openSubmitConfirm();
    });
    $("modalCancelBtn").addEventListener("click", function () {
      $("confirmModal").classList.remove("is-open");
    });
    $("modalConfirmBtn").addEventListener("click", function () {
      if (modalMode === "reset") {
        $("confirmModal").classList.remove("is-open");
        resetExamFresh();
      } else {
        submitAndGrade();
      }
    });

    $("resetDraftBtn").addEventListener("click", function () {
      modalMode = "reset";
      $("modalTitle").textContent = "Clear saved answers?";
      $("modalBody").textContent = "This will erase your current answers in this Unit 1 Exam and start from 0.";
      $("modalCancelBtn").textContent = "Cancel";
      $("modalConfirmBtn").textContent = "Clear & Restart";
      $("modalActions").style.display = "";
      $("confirmModal").classList.add("is-open");
    });

    // Ensure Next Section button on final sections also sets modalMode="submit"
    $("nextSectionBtn").addEventListener("click", function () {
      if (state.activeSection >= 5) modalMode = "submit";
    }, true);

    setSection(state.activeSection);
    startTimer();
  });
})();

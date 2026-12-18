/* My favorite restaurant · Teen2Teen 2 Unit 5 · one-page reading game
 * 1 read the text, 2 match the statements, 3 answer the questions. 13 points, first try counts. */
(function () {
  "use strict";
  var U4 = window.U4;
  if (!U4) return;
  var el = U4.el, GAME = "reading-sonic";

  var TEXT = [
    "There are over 3,500 in the United States, and you need a car to go to … a SONIC Drive-In! The food is amazing and it’s a really cool place to go with friends. You can eat your food in your car or go home and eat it.",
    "On the menu there’s meat and chicken, but there isn’t any fish. I like the chicken sandwich with cheese and salad. The bread is delicious! I also like the small peppers with lots of cheese. My little brother likes the kid’s menu: he has a chicken sandwich too, an apple juice box, an apple, and a toy.",
    "There are 398,929 drinks on the menu or you can make your own drink. I really like the strawberry shake. It’s red, and it’s very cold!"
  ];
  var Q1 = ["How many drinks are there on the menu in a SONIC Drive-In?", ["3,500", "398,929", "98,929"], "398,929"];
  var STMT = [["You need …", "e"], ["You can eat …", "c"], ["There isn’t any …", "f"], ["Kevin likes …", "a"], ["Kevin’s brother likes …", "d"], ["Kevin’s favorite drink is …", "b"]];
  var ENDS = { a: "the chicken sandwich.", b: "the strawberry shake.", c: "your food in your car.", d: "the kid’s menu.", e: "a car to go to a SONIC Drive-In.", f: "fish on the menu." };
  var QS = [
    ["How many SONIC Drive-Ins are there in the U.S.?", "There are over 3,500.", ["There are 398,929.", "There are over 350."]],
    ["Where can you eat your food?", "In your car or at home.", ["Only in the restaurant.", "At school."]],
    ["Is there any meat on the menu?", "Yes, there is.", ["No, there isn’t.", "Yes, there are."]],
    ["What is there with the chicken sandwich?", "There’s cheese and salad.", ["There’s fish and salad.", "There’s an apple and a toy."]],
    ["How much cheese is there with the pepper?", "There’s lots of cheese.", ["There isn’t any cheese.", "There’s one slice of bread."]],
    ["What is there on the kid’s menu?", "A chicken sandwich, an apple juice box, an apple and a toy.", ["A fish sandwich, milk and a toy.", "A chicken sandwich and a strawberry shake."]]
  ];
  var TOTAL = 1 + STMT.length + QS.length;

  var app = U4.mount({ title: "My favorite restaurant", eyebrow: "Unit 5 · Reading", backHref: "../", hasAudio: false });
  var stage = app.stage;
  var done, score, mistakes, finishBtn, active, matchState;

  function tick() {
    U4.setProgress(done / TOTAL);
    U4.setHud([{ label: "Done", value: done + "/" + TOTAL }, { label: "Score", value: score }]);
    if (finishBtn) finishBtn.disabled = done < TOTAL;
    if (done === TOTAL && finishBtn) { finishBtn.textContent = "See my score →"; finishBtn.scrollIntoView({ block: "center" }); }
  }
  function sec(n, title, sub) { return el("h3", { class: "rd-sec" }, [el("span", { text: String(n) }), title, sub ? el("small", { text: sub }) : null]); }

  // multiple-choice card
  function mc(label, q, correct, wrong, three) {
    var tries = 0, card = el("div", { class: "rd-card" });
    var opts = U4.shuffle([correct].concat(wrong)).map(function (o) {
      return el("button", { class: "rd-opt", type: "button", text: o, onclick: function () {
        if (card.classList.contains("is-done")) return;
        if (o !== correct) {
          tries++; U4.SFX.wrong(); this.classList.add("is-wrong");
          mistakes.push({ phrase: q, typed: o }); return;
        }
        U4.SFX.ok(); this.classList.add("is-right"); card.classList.add("is-done");
        if (!tries) score++; done++; tick();
      } });
    });
    card.appendChild(el("p", { class: "rd-q" }, [el("b", { text: label }), q]));
    card.appendChild(el("div", { class: "rd-opts" + (three ? " is-3" : "") }, opts));
    return card;
  }

  function matching() {
    var list = el("div", { class: "rd-list" }), tray = el("div", { class: "rd-tray" });
    matchState = STMT.map(function (s, i) {
      var fill = el("span", { class: "fill", text: "…" });
      var b = el("button", { class: "rd-stmt", type: "button", onclick: function () { select(i); } },
        [el("span", { class: "n", text: String(i + 1) }), el("span", {}, [s[0] + " ", fill])]);
      list.appendChild(b);
      return { btn: b, fill: fill, key: s[1], tries: 0, done: false };
    });
    var chips = {};
    Object.keys(ENDS).forEach(function (k) {
      var c = el("button", { class: "rd-chip", type: "button", onclick: function () { pick(k, c); } }, [el("b", { text: k }), ENDS[k]]);
      chips[k] = c; tray.appendChild(c);
    });
    function select(i) { if (matchState[i].done) return; active = i; matchState.forEach(function (m, j) { m.btn.classList.toggle("is-active", j === i && !m.done); }); }
    function pick(k, chip) {
      var m = matchState[active];
      if (!m || m.done) return;
      if (k !== m.key) {
        m.tries++; U4.SFX.wrong(); chip.classList.add("is-wrong");
        setTimeout(function () { chip.classList.remove("is-wrong"); }, 600);
        mistakes.push({ phrase: STMT[active][0], typed: ENDS[k] }); return;
      }
      U4.SFX.ok(); m.done = true; chip.classList.add("is-right");
      m.fill.textContent = ENDS[k]; m.btn.classList.remove("is-active"); m.btn.classList.add("is-done");
      if (!m.tries) score++; done++; tick();
      var nxt = matchState.findIndex(function (x) { return !x.done; });
      if (nxt >= 0) select(nxt);
    }
    select(0);
    return el("div", { class: "rd-card" }, [
      el("p", { class: "rd-hint", text: "Tap a statement, then tap the correct ending." }),
      el("div", { class: "rd-match" }, [list, tray])
    ]);
  }

  function start() {
    done = 0; score = 0; mistakes = []; active = 0;
    var page = el("div", { class: "rd" });
    page.appendChild(sec(1, "Read the text.", "Then answer the question."));
    page.appendChild(el("article", { class: "rd-article" }, [
      el("div", { class: "rd-hero", "aria-hidden": "true", text: "🍔🥤🍟" }),
      el("h2", { text: "My favorite restaurant" }),
      el("p", { class: "rd-by", text: "by Kevin" })
    ].concat(TEXT.map(function (t) { return el("p", { text: t }); }))));
    page.appendChild(mc("1.", Q1[0], Q1[2], [Q1[1][0], Q1[1][2]], true));
    page.appendChild(sec(2, "Match the parts of the statements.", "Use the information in the text."));
    page.appendChild(matching());
    page.appendChild(sec(3, "Answer the questions."));
    QS.forEach(function (q, i) { page.appendChild(mc((i + 1) + ".", q[0], q[1], q[2], false)); });
    finishBtn = el("button", { class: "u4-btn rd-finish", type: "button", text: "Finish all 13 first", disabled: "disabled", onclick: function () {
      U4.SFX.win();
      U4.finish({ gameId: GAME, correct: score, total: TOTAL, timeMs: U4.stopTimer(), mistakes: mistakes, onAgain: start, backHref: "../" });
    } });
    page.appendChild(finishBtn);
    stage.innerHTML = ""; stage.appendChild(page); window.scrollTo(0, 0);
    U4.setShortcuts([{ key: "Scroll", label: "Read & answer" }]);
    U4.startTimer(); tick();
  }
  start();
})();

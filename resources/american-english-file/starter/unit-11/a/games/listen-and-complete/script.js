(function () {
  var U = window.U11;
  U.id("starter-11a-listen-and-complete");
  U.top("Unit 11A · Listening", "Listen and complete");
  U.audio("https://cdn.imgurl.ir/uploads/j400749_.mp3", "Listen and write the missing words.");
  var TEXT = [
    "At first living in the US [was] very difficult. We [missed] our friends and family and we [didn't like] the food. It [was] difficult to find good chocolate. We also [needed] to rent a car. In London, we [don't drive], but in Durham, not many people walk or use public transportation!",
    "But we soon [started] to enjoy it. Our house [was] nice, and near a big park. Sacha [liked] his school, especially his music teacher, who [played] the trumpet! He [worked] hard and his teachers [were] very happy with him."
  ];
  var card = U.el("section", "dl-card dl-gap"), checks = [], n = 0;
  TEXT.forEach(function (para) {
    var p = U.el("p");
    para.split(/\[|\]/).forEach(function (part, i) {
      if (i % 2 === 0) { p.appendChild(document.createTextNode(part)); return; }
      var box = U.input(); box.setAttribute("aria-label", "Gap " + (++n)); p.appendChild(box);
      checks.push(function () { return U.mark(box, U.norm(box.value) === U.norm(part), part); });
    });
    card.appendChild(p);
  });
  U.section(card, checks);
})();

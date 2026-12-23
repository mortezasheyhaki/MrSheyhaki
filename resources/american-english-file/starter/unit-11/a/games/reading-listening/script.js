(function () {
  var U = window.U11;
  U.id("starter-11a-reading-listening");
  U.top("Unit 11A · Reading and listening", "Life in Durham");
  U.audio("https://cdn.imgurl.ir/uploads/j400749_.mp3", "Read and listen.");
  app("dl-text", "<p>At first living in the US was very difficult. We missed our friends and family and we didn’t like the food. It was difficult to find good chocolate. We also needed to rent a car. In London, we don’t drive, but in Durham, not many people walk or use public transportation!</p><p>But we soon started to enjoy it. Our house was nice, and near a big park. Sacha liked his school, especially his music teacher, who played the trumpet! He worked hard and his teachers were very happy with him.</p>");
  function app(cls, html) { document.getElementById("game-app").appendChild(U.el("section", "dl-card " + cls, html)); }

  function typed(title, help, list) {
    var card = U.el("section", "dl-card", "<h2>" + title + "</h2><p>" + help + "</p>"), checks = [];
    list.forEach(function (q, i) {
      var item = U.el("div", "dl-item", "<p>" + (i + 1) + ". " + q[0] + "</p>"), box = U.input();
      box.setAttribute("aria-label", q[0]); item.appendChild(box); card.appendChild(item);
      checks.push(function () { var v = U.norm(box.value); return U.mark(box, q[2].test(v) && !(q[3] && q[3].test(v)), q[1]); });
    });
    U.section(card, checks);
  }

  typed("Practice 1: Find the information", "Read the text quickly and find the answers. Write short answers.", [
    ["Where did the family live at first?", "In London.", /\b(london|england|uk|united kingdom)\b/],
    ["What two things did they miss?", "Their friends and family.", /^(?=.*\bfriends?\b)(?=.*\bfamily\b)/],
    ["What was difficult to find?", "Good chocolate.", /\bchocolate\b/],
    ["What did they need to rent?", "A car.", /\bcar\b/],
    ["Where did they live in England?", "London.", /\blondon\b/],
    ["What was near their house?", "A big park.", /\bpark\b/],
    ["What instrument did Sacha’s music teacher play?", "The trumpet.", /\btrumpet\b/],
    ["How did Sacha’s teachers feel about him?", "They were very happy with him.", /\b(happy|pleased)\b/, /\b(not|unhappy|weren't)\b/]
  ]);

  var MCQ = [
    ["What is the text mainly about?", ["A family’s difficult experience at school.", "A family’s experience of living in different places.", "A boy’s love of music and playing the trumpet.", "The differences between London and Durham."], 1],
    ["Choose the best summary of the text.", ["The family didn’t enjoy living in the US, but later they started enjoying their new life.", "The family loved everything about living in the US and didn’t want to move.", "Sacha didn’t like his school, and his teachers weren’t happy with him.", "The family had problems finding a house in England."], 0],
    ["Choose the best title for the text.", ["A Difficult School Year", "Our New Friends", "A New Life in a Different Country", "Learning to Play the Trumpet"], 2]
  ];
  var card = U.el("section", "dl-card", "<h2>Practice 2: What’s the main idea?</h2><p>Read the text. Then choose the best answer.</p>"), checks = [];
  MCQ.forEach(function (q, i) {
    var item = U.el("div", "dl-item", "<p>" + (i + 1) + ". " + q[0] + "</p>"), picked = -1;
    var opts = q[1].map(function (text, k) {
      var b = U.el("button", "dl-opt", '<span class="dl-letter">' + "ABCD"[k] + "</span>" + text); b.type = "button";
      b.onclick = function () { picked = k; opts.forEach(function (o, j) { o.classList.toggle("is-picked", j === k); o.setAttribute("aria-pressed", j === k); }); };
      item.appendChild(b); return b;
    });
    card.appendChild(item);
    checks.push(function () { opts[q[2]].classList.add("ok"); if (picked >= 0 && picked !== q[2]) opts[picked].classList.add("bad"); return picked === q[2]; });
  });
  U.section(card, checks);

  U.audio("https://cdn.imgurl.ir/uploads/q9998_.mp3", "Part 2: listen again.");
  typed("Listen again and correct the information", "Each sentence has a mistake. Write the correct sentence, or just the correct words.", [
    ["Miriam wasn’t very happy at work.", "Miriam was very happy at work.", /\bwas\b/, /wasn't|\bnot\b/],
    ["Dominic worked in an office.", "Dominic worked from home.", /\bhome\b/],
    ["Life in the US was very expensive.", "Life in the US was cheap.", /\bcheap\b|not (very )?expensive|wasn't (very )?expensive|inexpensive/],
    ["The children learned to play tennis.", "The children learned to swim.", /\bswim(ming)?\b/],
    ["The people in Durham weren’t very friendly.", "The people in Durham were very friendly.", /\bwere\b/, /weren't|\bnot\b/],
    ["The National Parks were similar to English parks.", "The National Parks were very different.", /\bdifferent\b|(not|weren't) similar/],
    ["At the blueberry farm they listened to classical music.", "They listened to country music.", /\bcountry\b/],
    ["They stayed in Durham for two years.", "They stayed in Durham for one year.", /\b(one|a|1) year\b|^(one|1)$/],
    ["They returned to England because they missed their life there.", "Because Miriam’s job finished.", /^(?=.*\b(job|work|contract)\b)(?=.*(finish|end|over))/]
  ]);
})();

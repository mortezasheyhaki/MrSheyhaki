(function () {
  var SHARED_GRAMMAR = {
    id: "grammar",
    partLabel: "Part 1",
    title: "Grammar",
    practiceLinks: [
      { label: "Practice Past Simple Complete →", href: "../past-simple-complete/" },
      { label: "Practice Dialogue Past Verbs →", href: "../dialogue-verbs/" }
    ],
    blocks: [
      {
        type: "inline-choice",
        id: "u12_g1",
        shortTitle: "Past Simple Verbs",
        title: "1. Complete the sentences with the correct simple past form.",
        items: [
          { id: "ps_1", lines: [{ before: "Sharon", after: "a new pair of shoes last week." }], opts: ["bought", "buy", "buyed"], ans: "bought" },
          { id: "ps_2", lines: [{ before: "I", after: "a long email to Maxine." }], opts: ["wrote", "write", "writed"], ans: "wrote" },
          { id: "ps_3", lines: [{ before: "Martina", after: "a taxi home last night." }], opts: ["didn't get", "get", "got"], ans: "didn't get" },
          { id: "ps_4", lines: [{ before: "Sam", after: "anything to me." }], opts: ["didn't say", "say", "said"], ans: "didn't say" },
          { id: "ps_5", lines: [{ before: "Jack", after: "his job application to the company yesterday." }], opts: ["sent", "send", "sended"], ans: "sent" },
          { id: "ps_6", lines: [{ before: "Frederique", after: "home at half past six this morning." }], opts: ["left", "leave", "leaved"], ans: "left" },
          { id: "ps_7", lines: [{ before: "Abel", after: "his friends yesterday." }], opts: ["didn't see", "see", "saw"], ans: "didn't see" },
          { id: "ps_8", lines: [{ before: "Last summer we", after: "to the USA for our holidays." }], opts: ["went", "go", "goed"], ans: "went" },
          { id: "ps_9", lines: [{ before: "Marcela", after: "a new dress last week." }], opts: ["didn't buy", "buy", "bought"], ans: "didn't buy" },
          { id: "ps_10", lines: [{ before: "We", after: "for an hour, but she didn't come." }], opts: ["waited", "wait", "waitted"], ans: "waited" },
          { id: "ps_11", lines: [{ before: "Toni", after: "some money at the airport." }], opts: ["exchanged", "exchange", "exchangeed"], ans: "exchanged" },
          { id: "ps_12", lines: [{ before: "My sister", after: "to Canada last year." }], opts: ["moved", "move", "moveed"], ans: "moved" },
          { id: "ps_13", lines: [{ before: "I", after: "you not to say that!" }], opts: ["told", "tell", "telled"], ans: "told" },
          { id: "ps_14", lines: [{ before: "A strange man", after: "next to me on the train." }], opts: ["sat", "sit", "sitted"], ans: "sat" }
        ]
      },
      {
        type: "typed-passage",
        id: "u12_g2",
        shortTitle: "Dialogue Past Verbs",
        title: "2. Complete the dialogue with the simple past form of verbs from the box.",
        subtitle: "Each verb from the box is used once. Type its past tense form in each gap.",
        bank: [
          { word: "be", struck: true },
          { word: "buy" },
          { word: "go" },
          { word: "have" },
          { word: "stay" },
          { word: "visit" }
        ],
        lines: [
          { spk: "Helen", parts: ["Hi Mark! How was your holiday?"] },
          { spk: "Mark", parts: ["It was fantastic! We ", { gapId: "dv_1", num: 1, baseVerb: "go", placeholder: "(1) past form", acc: ["went"], show: "went" }, " to Turkey."] },
          { spk: "Helen", parts: ["Turkey! That sounds amazing."] },
          { spk: "Mark", parts: ["Yes, it was. We ", { gapId: "dv_2", num: 2, baseVerb: "have", placeholder: "(2) past form", acc: ["had"], show: "had" }, " a great time. The first week we ", { gapId: "dv_3", num: 3, baseVerb: "stay", placeholder: "(3) past form", acc: ["stayed"], show: "stayed" }, " at a lovely hotel near the beach and then we ", { gapId: "dv_4", num: 4, baseVerb: "visit", placeholder: "(4) past form", acc: ["visited"], show: "visited" }, " some friends in the south of the country."] },
          { spk: "Helen", parts: ["Lucky you!"] },
          { spk: "Mark", parts: ["Oh, I ", { gapId: "dv_5", num: 5, baseVerb: "buy", placeholder: "(5) past form", acc: ["bought"], show: "bought" }, " you a souvenir. Now, where is it?"] }
        ]
      }
    ]
  };

  var SHARED_VOCAB = {
    id: "vocabulary",
    partLabel: "Part 2",
    title: "Vocabulary",
    practiceLinks: [{ label: "Practice Word Choice →", href: "../word-choice/" }],
    blocks: [
      {
        type: "inline-choice",
        id: "u12_v1",
        shortTitle: "Words & Phrases",
        title: "3. Choose the word that completes each sentence.",
        items: [
          { id: "wc_1", lines: [{ before: "We", after: "a taxi home last night." }], opts: ["did", "got", "went"], ans: "got" },
          { id: "wc_2", lines: [{ before: "I didn't have", after: "this morning." }], opts: ["breakfast", "sport", "up early"], ans: "breakfast" },
          { id: "wc_3", lines: [{ before: "We", after: "lots of housework last weekend." }], opts: ["did", "got", "went"], ans: "did" },
          { id: "wc_4", lines: [{ before: "We checked", after: "the hotel yesterday." }], opts: ["at", "into", "onto"], ans: "into" },
          { id: "wc_5", lines: [{ before: "Steve didn't go", after: "last night." }], opts: ["home", "homework", "housework"], ans: "home" }
        ]
      }
    ]
  };

  var SHARED_PRON = {
    id: "pronunciation",
    partLabel: "Part 3",
    title: "Pronunciation",
    practiceLinks: [{ label: "Practice Different Sound →", href: "../different-sound/" }],
    blocks: [
      {
        type: "mcq",
        id: "u12_p1",
        shortTitle: "Different Sound",
        title: "4. Which word has a different sound?",
        cols: 3,
        items: [
          { id: "ds_1", q: "Which word has a different sound?", opts: ["looked", "stopped", "waited"], ans: 2 },
          { id: "ds_2", q: "Which word has a different sound?", opts: ["bought", "saw", "was"], ans: 2 },
          { id: "ds_3", q: "Which word has a different sound?", opts: ["hated", "liked", "needed"], ans: 1 },
          { id: "ds_4", q: "Which word has a different sound?", opts: ["got", "went", "was"], ans: 1 },
          { id: "ds_5", q: "Which word has a different sound?", opts: ["played", "cooked", "watched"], ans: 0 }
        ]
      }
    ]
  };

  window.UNIT_EXAM_CONFIG = {
    examGameId: "starter-u12-full-exam",
    unitLabel: "Unit 12 Exam",
    eyebrow: "AEF Starter · File Test 12",
    title: "Unit 12 Complete Exam",
    sidebarTitle: "File Test 12 · Unit 12",
    backHref: "../",
    defaultForm: "A",
    forms: {
      A: {
        label: "Form A (Version 1)",
        eyebrow: "AEF Starter · File Test 12 A",
        title: "Unit 12 Complete Exam · Form A",
        sidebarTitle: "File Test 12 A · Unit 12",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          SHARED_PRON,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Vacations T/F 1 →", href: "../listen-vacations-tf/" },
              { label: "Practice Listening Questions 1 →", href: "../listen-questions-1/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "u12a_l1",
                shortTitle: "Vacations · T/F",
                title: "5. Listen to Yasmin and Laura talking about vacations. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/q1779_.mp3", label: "Unit 12 · Vacations" },
                cols: 2,
                items: [
                  { id: "vt1_1", q: "Yasmin went to Costa Rica on vacation.", opts: ["True", "False"], ans: 0 },
                  { id: "vt1_2", q: "Yasmin is tired after her vacation.", opts: ["True", "False"], ans: 1 },
                  { id: "vt1_3", q: "Yasmin didn’t stay in a hotel.", opts: ["True", "False"], ans: 0 },
                  { id: "vt1_4", q: "Laura moved to Mexico last year.", opts: ["True", "False"], ans: 1 },
                  { id: "vt1_5", q: "Yasmin bought some gifts for Laura.", opts: ["True", "False"], ans: 0 }
                ]
              },
              {
                type: "mcq",
                id: "u12a_l2",
                shortTitle: "Questions · Set 1",
                title: "6. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/r135030_.mp3", label: "Unit 12 · Questions Audio" },
                cols: 3,
                items: [
                  { id: "lq1_1", q: "What didn’t Max do?", opts: ["check in", "pack his passport", "book a taxi"], ans: 2 },
                  { id: "lq1_2", q: "Why did Carmen stay at home yesterday?", opts: ["She was on vacation.", "She had a lot of work to do.", "The office was closed."], ans: 1 },
                  { id: "lq1_3", q: "What did Alonso do on the weekend?", opts: ["He read a book.", "He passed his driver’s test.", "He worked."], ans: 0 },
                  { id: "lq1_4", q: "What did the man like about the vacation?", opts: ["the coffee", "the food", "the weather"], ans: 1 },
                  { id: "lq1_5", q: "What kind of movie did the woman see last night?", opts: ["horror", "comedy", "action"], ans: 2 }
                ]
              }
            ]
          }
        ]
      },
      B: {
        label: "Form B (Version 2)",
        eyebrow: "AEF Starter · File Test 12 B",
        title: "Unit 12 Complete Exam · Form B",
        sidebarTitle: "File Test 12 B · Unit 12",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          SHARED_PRON,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Vacations T/F 2 →", href: "../listen-vacations-tf-2/" },
              { label: "Practice Listening Questions 2 →", href: "../listen-questions-2/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "u12b_l1",
                shortTitle: "Vacations · T/F 2",
                title: "5. Listen to Yasmin and Laura talking about vacations. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/q1779_.mp3", label: "Unit 12 · Vacations" },
                cols: 2,
                items: [
                  { id: "vt2_1", q: "Yasmin went to the beach for her vacation.", opts: ["True", "False"], ans: 1 },
                  { id: "vt2_2", q: "Yasmin didn’t like the views.", opts: ["True", "False"], ans: 1 },
                  { id: "vt2_3", q: "Laura went camping on her last vacation.", opts: ["True", "False"], ans: 0 },
                  { id: "vt2_4", q: "It rained when Laura was in Mexico.", opts: ["True", "False"], ans: 0 },
                  { id: "vt2_5", q: "Laura packed an umbrella.", opts: ["True", "False"], ans: 1 }
                ]
              },
              {
                type: "mcq",
                id: "u12b_l2",
                shortTitle: "Questions · Set 2",
                title: "6. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/r135030_.mp3", label: "Unit 12 · Questions Audio" },
                cols: 3,
                items: [
                  { id: "lq2_1", q: "What did Max do online?", opts: ["check in", "get his passport", "book a taxi"], ans: 0 },
                  { id: "lq2_2", q: "What did Filipe do yesterday?", opts: ["He stayed at home.", "He had meetings in the office.", "He was on vacation."], ans: 1 },
                  { id: "lq2_3", q: "What did Asya do on the weekend?", opts: ["She read a book.", "She studied.", "She worked."], ans: 1 },
                  { id: "lq2_4", q: "What didn’t the man like about the vacation?", opts: ["the views", "the food", "the weather"], ans: 2 },
                  { id: "lq2_5", q: "What kind of movie did the woman want to see last night?", opts: ["horror", "comedy", "action"], ans: 1 }
                ]
              }
            ]
          }
        ]
      }
    }
  };
})();

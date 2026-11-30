(function () {
  var SHARED_GRAMMAR = {
    id: "grammar",
    partLabel: "Part 1",
    title: "Grammar",
    practiceLinks: [
      { label: "Practice Simple Past Forms →", href: "../simple-past-forms/" },
      { label: "Practice Past Verbs Complete →", href: "../past-verbs-complete/" }
    ],
    blocks: [
      {
        type: "inline-choice",
        id: "u11_g1",
        shortTitle: "Simple Past Forms",
        title: "1. Choose the correct simple past form.",
        items: [
          { id: "sp_1", lines: [{ before: "My father didn’t", after: "the suitcases." }], opts: ["carry", "carried"], ans: "carry" },
          { id: "sp_2", lines: [{ before: "What time did you", after: "to the supermarket?" }], opts: ["go", "went"], ans: "go" },
          { id: "sp_3", lines: [{ before: "It didn’t", after: "yesterday." }], opts: ["rain", "rained"], ans: "rain" },
          { id: "sp_4", lines: [{ before: "Where", after: "that dress? It’s beautiful." }], opts: ["did you get", "you got"], ans: "did you get" },
          { id: "sp_5", lines: [{ before: "", after: "lunch at home?" }], opts: ["Had you", "Did you have"], ans: "Did you have" }
        ]
      },
      {
        type: "inline-choice",
        id: "u11_g2",
        shortTitle: "Past Verbs",
        title: "2. Complete with the correct past simple form.",
        items: [
          { id: "pv_1", lines: [{ before: "I", after: "Spanish at school." }], opts: ["studied", "study", "studyed"], ans: "studied", hint: "Past simple of “study”" },
          { id: "pv_2", lines: [{ before: "Roberto", after: "pasta for lunch." }], opts: ["had", "have", "haved"], ans: "had", hint: "Past simple of “have”" },
          { id: "pv_3", lines: [{ before: "We", after: "to the museum last weekend." }], opts: ["went", "go", "goed"], ans: "went", hint: "Past simple of “go”" },
          { id: "pv_4", lines: [{ before: "They", after: "to look at the views." }], opts: ["stopped", "stop", "stoped"], ans: "stopped", hint: "Past simple of “stop”" },
          { id: "pv_5", lines: [{ before: "Maggie", after: "a taxi to the airport really early this morning." }], opts: ["got", "get", "getted"], ans: "got", hint: "Past simple of “get”" }
        ]
      }
    ]
  };

  var SHARED_VOCAB = {
    id: "vocabulary",
    partLabel: "Part 2",
    title: "Vocabulary",
    practiceLinks: [
      { label: "Practice Verbs from Box →", href: "../verbs-from-box/" },
      { label: "Practice Words & Phrases →", href: "../words-and-phrases/" }
    ],
    blocks: [
      {
        type: "inline-choice",
        id: "u11_v1",
        shortTitle: "Verbs in the Past",
        title: "3. Choose the correct past tense verb.",
        items: [
          { id: "vb_1", lines: [{ before: "I", after: "reading the book yesterday." }], opts: ["finished", "finish", "finishd"], ans: "finished" },
          { id: "vb_2", lines: [{ before: "Keiko", after: "to stay at home." }], opts: ["decided", "decide", "decidded"], ans: "decided" },
          { id: "vb_3", lines: [{ before: "We", after: "from London to Brussels by train." }], opts: ["traveled", "travel", "traveld"], ans: "traveled" },
          { id: "vb_4", lines: [{ before: "They", after: "at the end of the film." }], opts: ["cried", "cry", "cryed"], ans: "cried" },
          { id: "vb_5", lines: [{ before: "The weather was awful on our holiday. It", after: "every day!" }], opts: ["rained", "rain", "rainned"], ans: "rained" }
        ]
      },
      {
        type: "inline-choice",
        id: "u11_v2",
        shortTitle: "Words & Phrases",
        title: "4. Choose the word that completes each phrase.",
        items: [
          { id: "wp_1", lines: [{ before: "I usually", after: "up late at the weekend." }], opts: ["have", "get", "go"], ans: "get" },
          { id: "wp_2", lines: [{ before: "Pat didn’t do her", after: "after school." }], opts: ["homework", "lunch", "shower"], ans: "homework" },
          { id: "wp_3", lines: [{ before: "We", after: "out last night." }], opts: ["did", "had", "went"], ans: "went" },
          { id: "wp_4", lines: [{ before: "I love to do", after: "." }], opts: ["a coffee", "to bed", "yoga"], ans: "yoga" },
          { id: "wp_5", lines: [{ before: "", after: "a nice day!" }], opts: ["Do", "Have", "Get"], ans: "Have" }
        ]
      }
    ]
  };

  var SHARED_PRON = {
    id: "pronunciation",
    partLabel: "Part 3",
    title: "Pronunciation",
    practiceLinks: [{ label: "Practice -ed Sounds →", href: "../ed-sounds/" }],
    blocks: [
      {
        type: "mcq",
        id: "u11_p1",
        shortTitle: "-ed Sounds",
        title: "5. Choose the correct -ed ending sound.",
        cols: 3,
        items: [
          { id: "ed_1", q: "Which sound does “cooked” have?", opts: ["played /d/", "liked /t/", "wanted /ɪd/"], ans: 1 },
          { id: "ed_2", q: "Which sound does “invited” have?", opts: ["played /d/", "liked /t/", "wanted /ɪd/"], ans: 2 },
          { id: "ed_3", q: "Which sound does “lived” have?", opts: ["played /d/", "liked /t/", "wanted /ɪd/"], ans: 0 },
          { id: "ed_4", q: "Which sound does “painted” have?", opts: ["played /d/", "liked /t/", "wanted /ɪd/"], ans: 2 },
          { id: "ed_5", q: "Which sound does “relaxed” have?", opts: ["played /d/", "liked /t/", "wanted /ɪd/"], ans: 1 }
        ]
      }
    ]
  };

  window.UNIT_EXAM_CONFIG = {
    examGameId: "starter-u11-full-exam",
    unitLabel: "Unit 11 Exam",
    eyebrow: "AEF Starter · File Test 11",
    title: "Unit 11 Complete Exam",
    sidebarTitle: "File Test 11 · Unit 11",
    backHref: "../",
    defaultForm: "A",
    forms: {
      A: {
        label: "Form A (Version 1)",
        eyebrow: "AEF Starter · File Test 11 A",
        title: "Unit 11 Complete Exam · Form A",
        sidebarTitle: "File Test 11 A · Unit 11",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          SHARED_PRON,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Ellen’s Trip 1 →", href: "../listen-ellen-trip/" },
              { label: "Practice Conversations T/F 1 →", href: "../true-false-conversations/" }
            ],
            blocks: [
              {
                type: "inline-choice",
                id: "u11a_l1",
                shortTitle: "Ellen’s Trip",
                title: "6. Listen to Ellen talking about New York. Choose the correct option.",
                audio: { url: "https://cdn.imgurl.ir/uploads/q383797_.mp3", label: "Unit 11 · Ellen’s Trip" },
                items: [
                  { id: "et1_1", lines: [{ before: "Ellen arrived back from New York", after: "." }], opts: ["last night", "this morning"], ans: "last night" },
                  { id: "et1_2", lines: [{ before: "Ellen was in New York on", after: "." }], opts: ["business", "vacation"], ans: "business" },
                  { id: "et1_3", lines: [{ before: "Ellen was in New York for", after: "." }], opts: ["two days", "three days"], ans: "three days" },
                  { id: "et1_4", lines: [{ before: "Ellen had a meal at a restaurant that cost", after: "for one person." }], opts: ["$18", "$80"], ans: "$80" },
                  { id: "et1_5", lines: [{ before: "Ellen", after: "the flight home." }], opts: ["enjoyed", "hated"], ans: "hated" }
                ]
              },
              {
                type: "mcq",
                id: "u11a_l2",
                shortTitle: "Conversations · T/F",
                title: "7. Listen to five conversations. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/a51058_.mp3", label: "Unit 11 · Conversations" },
                cols: 2,
                items: [
                  { id: "tf1_1", q: "There’s a hotel on the left next to the bank.", opts: ["True", "False"], ans: 1 },
                  { id: "tf1_2", q: "The woman did yoga on Sunday.", opts: ["True", "False"], ans: 0 },
                  { id: "tf1_3", q: "The man watched the soccer game last night.", opts: ["True", "False"], ans: 1 },
                  { id: "tf1_4", q: "The woman rented a car when she was in Vancouver.", opts: ["True", "False"], ans: 0 },
                  { id: "tf1_5", q: "The Japanese restaurant is between the bank and the supermarket.", opts: ["True", "False"], ans: 0 }
                ]
              }
            ]
          }
        ]
      },
      B: {
        label: "Form B (Version 2)",
        eyebrow: "AEF Starter · File Test 11 B",
        title: "Unit 11 Complete Exam · Form B",
        sidebarTitle: "File Test 11 B · Unit 11",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          SHARED_PRON,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Ellen’s Trip 2 →", href: "../listen-ellen-trip-2/" },
              { label: "Practice Conversations T/F 2 →", href: "../true-false-conversations-2/" }
            ],
            blocks: [
              {
                type: "inline-choice",
                id: "u11b_l1",
                shortTitle: "Ellen’s Trip 2",
                title: "6. Listen to Ellen talking about New York. Choose the correct option.",
                audio: { url: "https://cdn.imgurl.ir/uploads/q383797_.mp3", label: "Unit 11 · Ellen’s Trip" },
                items: [
                  { id: "et2_1", lines: [{ before: "Ellen is tired because she arrived", after: "late last night." }], opts: ["in New York", "back from New York"], ans: "back from New York" },
                  { id: "et2_2", lines: [{ before: "Ellen rented", after: "when she was in New York." }], opts: ["an apartment", "a car"], ans: "a car" },
                  { id: "et2_3", lines: [{ before: "Ellen’s friends live", after: "." }], opts: ["in New York", "near New York"], ans: "near New York" },
                  { id: "et2_4", lines: [{ before: "Ellen", after: "New York." }], opts: ["liked", "didn’t like"], ans: "didn’t like" },
                  { id: "et2_5", lines: [{ before: "Ellen had a party", after: "with her friends." }], opts: ["in the park", "on the beach"], ans: "on the beach" }
                ]
              },
              {
                type: "mcq",
                id: "u11b_l2",
                shortTitle: "Conversations · T/F 2",
                title: "7. Listen to five conversations. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/a51058_.mp3", label: "Unit 11 · Conversations" },
                cols: 2,
                items: [
                  { id: "tf2_1", q: "There’s a hotel on the corner of South Road and First Avenue.", opts: ["True", "False"], ans: 0 },
                  { id: "tf2_2", q: "The weather was nice on Sunday.", opts: ["True", "False"], ans: 0 },
                  { id: "tf2_3", q: "The man watched a movie on TV last night.", opts: ["True", "False"], ans: 0 },
                  { id: "tf2_4", q: "The woman stayed in the city.", opts: ["True", "False"], ans: 1 },
                  { id: "tf2_5", q: "The Japanese restaurant is across from the supermarket.", opts: ["True", "False"], ans: 1 }
                ]
              }
            ]
          }
        ]
      }
    }
  };
})();

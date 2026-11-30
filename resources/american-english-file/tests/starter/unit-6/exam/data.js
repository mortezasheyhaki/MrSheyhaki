(function () {
  var SHARED_VOCAB = {
    id: "vocabulary",
    partLabel: "Part 2",
    title: "Vocabulary",
    practiceLinks: [{ label: "Practice Jobs Wheel →", href: "../jobs-wheel-4/" }],
    blocks: [
      {
        type: "bank-match",
        id: "u6_v1",
        shortTitle: "Jobs & Workplaces",
        title: "4. Match each job with the place of work.",
        bank: ["office", "hospital", "school", "street", "restaurant"],
        items: [
          { id: "jw_1", label: "receptionist", ans: "office" },
          { id: "jw_2", label: "doctor", ans: "hospital" },
          { id: "jw_3", label: "teacher", ans: "school" },
          { id: "jw_4", label: "policeman", ans: "street" },
          { id: "jw_5", label: "waitress", ans: "restaurant" }
        ]
      }
    ]
  };

  var SHARED_PRON = {
    id: "pronunciation",
    partLabel: "Part 3",
    title: "Pronunciation",
    practiceLinks: [{ label: "Practice Different Sound →", href: "../different-sound-6/" }],
    blocks: [
      {
        type: "mcq",
        id: "u6_p1",
        shortTitle: "Different Sound",
        title: "5. Which word has a different sound?",
        cols: 2,
        items: [
          { id: "ds_1", q: "Which word has a different sound?", opts: ["takes", "writes", "does", "likes"], ans: 2 },
          { id: "ds_2", q: "Which word has a different sound?", opts: ["usually", "yellow", "beautiful", "uniform"], ans: 1 },
          { id: "ds_3", q: "Which word has a different sound?", opts: ["finishes", "watches", "teaches", "likes"], ans: 3 },
          { id: "ds_4", q: "Which word has a different sound?", opts: ["beautiful", "university", "young", "usually"], ans: 2 }
        ]
      }
    ]
  };

  window.UNIT_EXAM_CONFIG = {
    examGameId: "starter-u6-full-exam",
    unitLabel: "Unit 6 Exam",
    eyebrow: "AEF Starter · File Test 6",
    title: "Unit 6 Complete Exam",
    sidebarTitle: "File Test 6 · Unit 6",
    backHref: "../",
    defaultForm: "A",
    forms: {
      A: {
        label: "Form A (Version 1)",
        eyebrow: "AEF Starter · File Test 6 A",
        title: "Unit 6 Complete Exam · Form A",
        sidebarTitle: "File Test 6 A · Unit 6",
        sections: [
          {
            id: "grammar",
            partLabel: "Part 1",
            title: "Grammar",
            practiceLinks: [
              { label: "Practice Shen’s Week →", href: "../frequency-shen/" },
              { label: "Practice Underline Word 1 →", href: "../underline-1/" },
              { label: "Practice Jenny’s Day →", href: "../jennys-day/" }
            ],
            blocks: [
              {
                type: "reading-card",
                id: "u6a_tbl",
                kind: "table",
                title: "Shen’s Weekly Schedule",
                subtitle: "Look at the chart to choose always, usually, sometimes, or never",
                table: {
                  caption: "Shen's weekly activities",
                  headers: ["Activity", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                  rows: [
                    { label: "eat fast food", cells: [0, 0, 0, 0, 0, 0, 0] },
                    { label: "watch TV", cells: [0, 0, 0, 0, 0, 1, 1] },
                    { label: "drink coffee", cells: [1, 1, 1, 1, 1, 1, 1] },
                    { label: "work late", cells: [1, 1, 1, 1, 0, 0, 0] }
                  ]
                }
              },
              {
                type: "inline-choice",
                id: "u6a_g1",
                shortTitle: "Shen’s Week",
                title: "1. Complete the sentences about Shen.",
                items: [
                  { id: "sh_1", lines: [{ before: "Shen", after: "eats fast food." }], opts: ["always", "usually", "sometimes", "never"], ans: "never" },
                  { id: "sh_2", lines: [{ before: "Shen", after: "watches TV." }], opts: ["always", "usually", "sometimes", "never"], ans: "sometimes" },
                  { id: "sh_3", lines: [{ before: "Shen", after: "drinks coffee." }], opts: ["always", "usually", "sometimes", "never"], ans: "always" },
                  { id: "sh_4", lines: [{ before: "Shen", after: "works late." }], opts: ["always", "usually", "sometimes", "never"], ans: "usually" }
                ]
              },
              {
                type: "inline-choice",
                id: "u6a_g2",
                shortTitle: "Underline Word 1",
                title: "2. Choose the correct word.",
                items: [
                  { id: "u1_1", lines: [{ before: "Olivia", after: "work at 4:00." }], opts: ["finish", "finishes"], ans: "finishes" },
                  { id: "u1_2", lines: [{ before: "They", after: "work late every evening." }], opts: ["don’t", "doesn’t"], ans: "don’t" },
                  { id: "u1_3", lines: [{ before: "My daughter always", after: "to the gym in the morning." }], opts: ["go", "goes"], ans: "goes" },
                  { id: "u1_4", lines: [{ before: "Jonas and his wife", after: "Spanish, English, and Portuguese." }], opts: ["speak", "speaks"], ans: "speak" },
                  { id: "u1_5", lines: [{ before: "", after: "Mike work on Saturday?" }], opts: ["Does", "Do"], ans: "Does" },
                  { id: "u1_6", lines: [{ before: "Ali and Salma", after: "TV in the evening." }], opts: ["watch", "watches"], ans: "watch" }
                ]
              },
              {
                type: "inline-choice",
                id: "u6a_g3",
                shortTitle: "Jenny’s Day",
                title: "3. Complete the text about Jenny’s day.",
                items: [
                  { id: "jd_1", lines: [{ before: "She", after: "a shower before work." }], opts: ["takes", "take", "starts"], ans: "takes" },
                  { id: "jd_2", lines: [{ before: "She usually", after: "toast for breakfast." }], opts: ["eats", "eat", "watches"], ans: "eats" },
                  { id: "jd_3", lines: [{ before: "She", after: "work at 8:30 in the morning" }], opts: ["starts", "start", "finishes"], ans: "starts" },
                  { id: "jd_4", lines: [{ before: "and", after: "work at 3:40 in the afternoon." }], opts: ["finishes", "finish", "takes"], ans: "finishes" },
                  { id: "jd_5", lines: [{ before: "At night, Jenny", after: "the news on TV." }], opts: ["watches", "watch", "eats"], ans: "watches" }
                ]
              }
            ]
          },
          SHARED_VOCAB,
          SHARED_PRON,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Ana-Maria T/F 1 →", href: "../listen-ana-tf/" },
              { label: "Practice Five Conversations 1 →", href: "../listen-conversations/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "u6a_l1",
                shortTitle: "Ana-Maria · T/F",
                title: "6. Listen to Ana-Maria. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/f467101_.mp3", label: "Unit 6 · Ana-Maria" },
                cols: 2,
                items: [
                  { id: "a1_1", q: "Ana-Maria works on TV.", opts: ["True", "False"], ans: 1 },
                  { id: "a1_2", q: "She usually gets up at six o’clock in the morning.", opts: ["True", "False"], ans: 1 },
                  { id: "a1_3", q: "She always walks to work.", opts: ["True", "False"], ans: 0 },
                  { id: "a1_4", q: "She always works on the weekend.", opts: ["True", "False"], ans: 1 },
                  { id: "a1_5", q: "After work, she usually goes to the gym.", opts: ["True", "False"], ans: 0 }
                ]
              },
              {
                type: "mcq",
                id: "u6a_l2",
                shortTitle: "Five Conversations",
                title: "7. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/p792941_.mp3", label: "Unit 6 · Conversations" },
                cols: 3,
                items: [
                  { id: "c1_1", q: "What does the woman sometimes have for lunch?", opts: ["a sandwich", "a salad", "fruit"], ans: 2 },
                  { id: "c1_2", q: "Where does Emily’s husband work?", opts: ["at home", "in a school", "at a college"], ans: 0 },
                  { id: "c1_3", q: "What time do Alex and Elmira go to the movies?", opts: ["four-thirty", "five o’clock", "six o’clock"], ans: 1 },
                  { id: "c1_4", q: "What time is the tour today?", opts: ["10 o’clock", "1:30", "3 o’clock"], ans: 0 },
                  { id: "c1_5", q: "How does the first man usually go to work?", opts: ["on foot", "by train", "by car"], ans: 1 }
                ]
              }
            ]
          }
        ]
      },
      B: {
        label: "Form B (Version 2)",
        eyebrow: "AEF Starter · File Test 6 B",
        title: "Unit 6 Complete Exam · Form B",
        sidebarTitle: "File Test 6 B · Unit 6",
        sections: [
          {
            id: "grammar",
            partLabel: "Part 1",
            title: "Grammar",
            practiceLinks: [
              { label: "Practice Sophie’s Week →", href: "../frequency-sophie/" },
              { label: "Practice Underline Word 2 →", href: "../underline-2/" },
              { label: "Practice Sara’s Day →", href: "../saras-day/" }
            ],
            blocks: [
              {
                type: "reading-card",
                id: "u6b_tbl",
                kind: "table",
                title: "Sophie’s Weekly Schedule",
                subtitle: "Look at the chart to choose always, usually, sometimes, or never",
                table: {
                  caption: "Sophie's weekly activities",
                  headers: ["Activity", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
                  rows: [
                    { label: "eat a big breakfast", cells: [0, 0, 0, 0, 0, 0, 0] },
                    { label: "work at home", cells: [1, 1, 1, 1, 0, 0, 0] },
                    { label: "go to the gym", cells: [1, 1, 1, 1, 1, 1, 1] },
                    { label: "read the newspaper", cells: [0, 0, 0, 0, 1, 0, 1] }
                  ]
                }
              },
              {
                type: "inline-choice",
                id: "u6b_g1",
                shortTitle: "Sophie’s Week",
                title: "1. Complete the sentences about Sophie.",
                items: [
                  { id: "so_1", lines: [{ before: "Sophie", after: "eats a big breakfast." }], opts: ["always", "usually", "sometimes", "never"], ans: "never" },
                  { id: "so_2", lines: [{ before: "Sophie", after: "works at home." }], opts: ["always", "usually", "sometimes", "never"], ans: "usually" },
                  { id: "so_3", lines: [{ before: "Sophie", after: "goes to the gym." }], opts: ["always", "usually", "sometimes", "never"], ans: "always" },
                  { id: "so_4", lines: [{ before: "Sophie", after: "reads the newspaper." }], opts: ["always", "usually", "sometimes", "never"], ans: "sometimes" }
                ]
              },
              {
                type: "inline-choice",
                id: "u6b_g2",
                shortTitle: "Underline Word 2",
                title: "2. Choose the correct word.",
                items: [
                  { id: "u2_1", lines: [{ before: "What", after: "your wife do?" }], opts: ["does", "do"], ans: "does" },
                  { id: "u2_2", lines: [{ before: "They", after: "work late every evening." }], opts: ["don’t", "doesn’t"], ans: "don’t" },
                  { id: "u2_3", lines: [{ before: "My son", after: "to college every day." }], opts: ["go", "goes"], ans: "goes" },
                  { id: "u2_4", lines: [{ before: "Martina and her husband", after: "Spanish, English, and Portuguese." }], opts: ["speak", "speaks"], ans: "speak" },
                  { id: "u2_5", lines: [{ before: "Jose and Maria", after: "TV in the evening." }], opts: ["watch", "watches"], ans: "watch" },
                  { id: "u2_6", lines: [{ before: "Amy", after: "work at 5:00." }], opts: ["finish", "finishes"], ans: "finishes" }
                ]
              },
              {
                type: "inline-choice",
                id: "u6b_g3",
                shortTitle: "Sara’s Day",
                title: "3. Complete the text about Sara’s day.",
                items: [
                  { id: "sd_1", lines: [{ before: "She always", after: "a shower in the morning." }], opts: ["takes", "take", "starts"], ans: "takes" },
                  { id: "sd_2", lines: [{ before: "She", after: "work at 8:15 in the morning" }], opts: ["starts", "start", "eats"], ans: "starts" },
                  { id: "sd_3", lines: [{ before: "and", after: "at 4:00 in the afternoon." }], opts: ["finishes", "finish", "eats"], ans: "finishes" },
                  { id: "sd_4", lines: [{ before: "Sara", after: "a sandwich for lunch." }], opts: ["eats", "eat", "finishes"], ans: "eats" },
                  { id: "sd_5", lines: [{ before: "At night, Sara", after: "the radio." }], opts: ["listens to", "listen to", "watches"], ans: "listens to" }
                ]
              }
            ]
          },
          SHARED_VOCAB,
          SHARED_PRON,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Ana-Maria T/F 2 →", href: "../listen-ana-tf-2/" },
              { label: "Practice Five Conversations 2 →", href: "../listen-conversations-2/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "u6b_l1",
                shortTitle: "Ana-Maria · T/F 2",
                title: "6. Listen to Ana-Maria. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/f467101_.mp3", label: "Unit 6 · Ana-Maria" },
                cols: 2,
                items: [
                  { id: "a2_1", q: "Ana-Maria works at a newspaper.", opts: ["True", "False"], ans: 0 },
                  { id: "a2_2", q: "She always finishes work at 3 o’clock.", opts: ["True", "False"], ans: 1 },
                  { id: "a2_3", q: "Sometimes she doesn’t have breakfast.", opts: ["True", "False"], ans: 0 },
                  { id: "a2_4", q: "She doesn’t work in an office.", opts: ["True", "False"], ans: 1 },
                  { id: "a2_5", q: "She never reads the newspaper.", opts: ["True", "False"], ans: 0 }
                ]
              },
              {
                type: "mcq",
                id: "u6b_l2",
                shortTitle: "Five Conversations 2",
                title: "7. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/p792941_.mp3", label: "Unit 6 · Conversations" },
                cols: 3,
                items: [
                  { id: "c2_1", q: "What does the man usually have for lunch?", opts: ["a salad or a sandwich", "he never has lunch", "fruit"], ans: 0 },
                  { id: "c2_2", q: "Where does Emily’s husband work?", opts: ["in a school", "at a college", "at home"], ans: 2 },
                  { id: "c2_3", q: "What time does Elmira usually finish work on Fridays?", opts: ["four-thirty", "five o’clock", "six o’clock"], ans: 0 },
                  { id: "c2_4", q: "When is the tour today?", opts: ["there is no tour today", "in the morning", "in the afternoon"], ans: 1 },
                  { id: "c2_5", q: "How does the second man usually go to work?", opts: ["on foot", "by train", "by car"], ans: 2 }
                ]
              }
            ]
          }
        ]
      }
    }
  };
})();

(function () {
  var SHARED_GRAMMAR = {
    id: "grammar",
    partLabel: "Part 1",
    title: "Grammar",
    practiceLinks: [
      { label: "Practice Object Pronouns →", href: "../object-pronouns/" },
      { label: "Practice Word Order →", href: "../word-order/" },
      { label: "Practice Write Dates →", href: "../write-dates/" }
    ],
    blocks: [
      {
        type: "inline-choice",
        id: "u7_g1",
        shortTitle: "Object Pronouns",
        title: "1. Complete with the correct object pronoun.",
        items: [
          { id: "op_1", lines: [{ spk: "A", before: "Please call", after: "tomorrow. I want to talk to you." }, { spk: "B", text: "OK. Is 10 o’clock a good time?" }], opts: ["me", "you", "him", "her", "it", "us", "them"], ans: "me" },
          { id: "op_2", lines: [{ spk: "A", text: "Do people in your family eat a lot of cheese?" }, { spk: "B", before: "Yes, they do. They like", after: "a lot." }], opts: ["me", "you", "him", "her", "it", "us", "them"], ans: "it" },
          { id: "op_3", lines: [{ spk: "A", text: "You love your husband a lot, right?" }, { spk: "B", before: "Yes, I really love", after: "." }], opts: ["me", "you", "him", "her", "it", "us", "them"], ans: "him" },
          { id: "op_4", lines: [{ spk: "A", before: "What’s that? Is it for", after: "?" }, { spk: "B", text: "Yes, coffee for you and me." }], opts: ["me", "you", "him", "her", "it", "us", "them"], ans: "us" },
          { id: "op_5", lines: [{ spk: "A", text: "Are the children in the backyard?" }, { spk: "B", before: "I don’t see", after: "." }], opts: ["me", "you", "him", "her", "it", "us", "them"], ans: "them" }
        ]
      },
      {
        type: "word-order",
        id: "u7_g2",
        shortTitle: "Word Order",
        title: "2. Put the words in the right order to make questions.",
        items: [
          { id: "wo_1", tiles: ["he", "do", "weekend", "what", "on", "does", "the"], endMark: "?", acc: ["what does he do on the weekend"], show: "What does he do on the weekend?" },
          { id: "wo_2", tiles: ["the", "watch", "in", "Li", "evening", "TV", "usually", "does"], endMark: "?", acc: ["does li usually watch tv in the evening"], show: "Does Li usually watch TV in the evening?" },
          { id: "wo_3", tiles: ["you", "on", "up", "what", "Sunday", "time", "do", "get"], endMark: "?", acc: ["what time do you get up on sunday"], show: "What time do you get up on Sunday?" },
          { id: "wo_4", tiles: ["favorite", "is", "your", "day", "what", "of", "part", "the"], endMark: "?", acc: ["what is your favorite part of the day"], show: "What is your favorite part of the day?" },
          { id: "wo_5", tiles: ["relax", "you", "on", "how", "weekend", "do", "the"], endMark: "?", acc: ["how do you relax on the weekend"], show: "How do you relax on the weekend?" }
        ]
      },
      {
        type: "mcq",
        id: "u7_g3",
        shortTitle: "Write the Dates",
        title: "3. Choose the correct written date.",
        cols: 3,
        items: [
          { id: "wd_1", q: "12/31", opts: ["December thirty-first", "December thirteenth", "November thirty-first"], ans: 0 },
          { id: "wd_2", q: "02/01", opts: ["February first", "February second", "January first"], ans: 0 },
          { id: "wd_3", q: "11/09", opts: ["November ninth", "November nineteenth", "September ninth"], ans: 0 },
          { id: "wd_4", q: "05/24", opts: ["May fourteenth", "June twenty-fourth", "May twenty-fourth"], ans: 2 },
          { id: "wd_5", q: "06/19", opts: ["June ninth", "June nineteenth", "July nineteenth"], ans: 1 }
        ]
      }
    ]
  };

  var SHARED_VOCAB = {
    id: "vocabulary",
    partLabel: "Part 2",
    title: "Vocabulary",
    practiceLinks: [
      { label: "Practice Kinds of Movies →", href: "../movie-kinds/" },
      { label: "Practice Match Verbs →", href: "../match-verbs/" }
    ],
    blocks: [
      {
        type: "inline-choice",
        id: "u7_v1",
        shortTitle: "Kinds of Movies",
        title: "4. Complete the sentences with kinds of movies.",
        items: [
          { id: "mk_1", lines: [{ before: "My sister doesn’t watch", after: "movies; they are too scary." }], opts: ["horror", "science fiction", "action", "western", "comedy"], ans: "horror" },
          { id: "mk_2", lines: [{ before: "Lots of", after: "movies are set in space." }], opts: ["horror", "science fiction", "action", "western", "comedy"], ans: "science fiction" },
          { id: "mk_3", lines: [{ before: "Ready Player One and Mad Max are", after: "movies." }], opts: ["horror", "science fiction", "action", "western", "comedy"], ans: "action" },
          { id: "mk_4", lines: [{ before: "In a", after: ", there are men on horses and they have guns." }], opts: ["horror", "science fiction", "action", "western", "comedy"], ans: "western" },
          { id: "mk_5", lines: [{ before: "It was a very funny", after: "." }], opts: ["horror", "science fiction", "action", "western", "comedy"], ans: "comedy" }
        ]
      },
      {
        type: "bank-match",
        id: "u7_v2",
        shortTitle: "Match the Verbs",
        title: "5. Match each verb with the correct phrase.",
        bank: ["friends", "at home", "at night", "to the beach", "computer games"],
        items: [
          { id: "mv_1", before: "meet", ans: "friends" },
          { id: "mv_2", before: "stay", ans: "at home" },
          { id: "mv_3", before: "go out", ans: "at night" },
          { id: "mv_4", before: "go", ans: "to the beach" },
          { id: "mv_5", before: "play", ans: "computer games" }
        ]
      }
    ]
  };

  window.UNIT_EXAM_CONFIG = {
    examGameId: "starter-u7-full-exam",
    unitLabel: "Unit 7 Exam",
    eyebrow: "AEF Starter · File Test 7",
    title: "Unit 7 Complete Exam",
    sidebarTitle: "File Test 7 · Unit 7",
    backHref: "../",
    defaultForm: "A",
    forms: {
      A: {
        label: "Form A (Version 1)",
        eyebrow: "AEF Starter · File Test 7 A",
        title: "Unit 7 Complete Exam · Form A",
        sidebarTitle: "File Test 7 A · Unit 7",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          {
            id: "pronunciation",
            partLabel: "Part 3",
            title: "Pronunciation",
            practiceLinks: [{ label: "Practice Same Sound Wheel →", href: "../sound-match/" }],
            blocks: [
              {
                type: "bank-match",
                id: "u7a_p1",
                shortTitle: "Same Sound",
                title: "6. Match the words with the same sound.",
                bank: ["their", "out", "watch", "who", "thanks"],
                items: [
                  { id: "sm_1", label: "chair", ans: "their" },
                  { id: "sm_2", label: "how", ans: "out" },
                  { id: "sm_3", label: "when", ans: "watch" },
                  { id: "sm_4", label: "husband", ans: "who" },
                  { id: "sm_5", label: "ninth", ans: "thanks" }
                ]
              }
            ]
          },
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Weekends T/F 1 →", href: "../listen-weekends-tf/" },
              { label: "Practice Questions 1 →", href: "../listen-weekends-questions/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "u7a_l1",
                shortTitle: "Weekends T/F",
                title: "7. Listen to the conversation. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/z73816_.mp3", label: "Unit 7 · Weekends Audio" },
                cols: 2,
                items: [
                  { id: "wt1_1", q: "The man usually works late on the weekend.", opts: ["True", "False"], ans: 0 },
                  { id: "wt1_2", q: "He is never tired after work.", opts: ["True", "False"], ans: 1 },
                  { id: "wt1_3", q: "The woman always goes out with her friends on the weekend.", opts: ["True", "False"], ans: 0 },
                  { id: "wt1_4", q: "She usually goes to the restaurant where her brother works.", opts: ["True", "False"], ans: 1 },
                  { id: "wt1_5", q: "The man usually plays soccer on Sunday mornings.", opts: ["True", "False"], ans: 0 }
                ]
              },
              {
                type: "mcq",
                id: "u7a_l2",
                shortTitle: "Conversations · Q1",
                title: "8. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/z497220_.mp3", label: "Unit 7 · Questions Audio" },
                cols: 3,
                items: [
                  { id: "wq1_1", q: "What kind of movie do the two people go to see?", opts: ["an action movie", "a western", "a science fiction movie"], ans: 2 },
                  { id: "wq1_2", q: "What does the director ask the actor to say?", opts: ["Don’t talk to her!", "Don’t talk to him!", "Don’t talk to me!"], ans: 0 },
                  { id: "wq1_3", q: "What does Juan usually do on Saturday?", opts: ["He plays tennis.", "He works.", "He goes to the mountains with his family."], ans: 2 },
                  { id: "wq1_4", q: "What kind of movies does the man like?", opts: ["American movies", "French and Mexican movies", "Chinese movies"], ans: 1 },
                  { id: "wq1_5", q: "When is Ben’s birthday?", opts: ["July 26th", "August 5th", "August 6th"], ans: 1 }
                ]
              }
            ]
          }
        ]
      },
      B: {
        label: "Form B (Version 2)",
        eyebrow: "AEF Starter · File Test 7 B",
        title: "Unit 7 Complete Exam · Form B",
        sidebarTitle: "File Test 7 B · Unit 7",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          {
            id: "pronunciation",
            partLabel: "Part 3",
            title: "Pronunciation",
            practiceLinks: [{ label: "Practice Match Same Sounds →", href: "../same-sound-match-2/" }],
            blocks: [
              {
                type: "bank-match",
                id: "u7b_p1",
                shortTitle: "Same Sound Match",
                title: "6. Match two words from the box to each sound.",
                bank: ["eight", "great", "there", "wear", "coffee", "watch", "zoo", "friends", "blue", "you"],
                items: [
                  { id: "sm2_1", label: "name (1)", ans: "eight" },
                  { id: "sm2_2", label: "name (2)", ans: "great" },
                  { id: "sm2_3", label: "airport (1)", ans: "there" },
                  { id: "sm2_4", label: "airport (2)", ans: "wear" },
                  { id: "sm2_5", label: "stop (1)", ans: "coffee" },
                  { id: "sm2_6", label: "stop (2)", ans: "watch" },
                  { id: "sm2_7", label: "zebra (1)", ans: "zoo" },
                  { id: "sm2_8", label: "zebra (2)", ans: "friends" },
                  { id: "sm2_9", label: "too (1)", ans: "blue" },
                  { id: "sm2_10", label: "too (2)", ans: "you" }
                ]
              }
            ]
          },
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Weekends T/F 2 →", href: "../listen-weekends-tf-2/" },
              { label: "Practice Questions 2 →", href: "../listen-weekends-questions-2/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "u7b_l1",
                shortTitle: "Weekends T/F 2",
                title: "7. Listen to the conversation. Choose True or False.",
                audio: { url: "https://cdn.imgurl.ir/uploads/z73816_.mp3", label: "Unit 7 · Weekends Audio" },
                cols: 2,
                items: [
                  { id: "wt2_1", q: "The man and woman are married.", opts: ["True", "False"], ans: 1 },
                  { id: "wt2_2", q: "The man usually works on the weekend.", opts: ["True", "False"], ans: 0 },
                  { id: "wt2_3", q: "The woman never goes out on the weekend.", opts: ["True", "False"], ans: 1 },
                  { id: "wt2_4", q: "Her favorite part of the weekend is Saturday night.", opts: ["True", "False"], ans: 1 },
                  { id: "wt2_5", q: "The man usually gets up at 8 o’clock on Sunday mornings.", opts: ["True", "False"], ans: 0 }
                ]
              },
              {
                type: "mcq",
                id: "u7b_l2",
                shortTitle: "Conversations · Q2",
                title: "8. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/z497220_.mp3", label: "Unit 7 · Questions Audio" },
                cols: 3,
                items: [
                  { id: "wq2_1", q: "What kinds of movies doesn’t the woman like?", opts: ["action movies", "westerns", "science fiction movies"], ans: 1 },
                  { id: "wq2_2", q: "What does the director want the actor to do first?", opts: ["say “Don’t talk to her!”", "walk to Max", "sit down"], ans: 1 },
                  { id: "wq2_3", q: "What does Juan usually do on Saturday?", opts: ["He plays tennis.", "He works.", "He goes to the mountains with his family."], ans: 2 },
                  { id: "wq2_4", q: "What are the woman’s favorite kinds of movies?", opts: ["American movies", "French and Mexican movies", "Chinese movies"], ans: 2 },
                  { id: "wq2_5", q: "When is Megan’s birthday?", opts: ["July 26th", "July 27th", "August 5th"], ans: 1 }
                ]
              }
            ]
          }
        ]
      }
    }
  };
})();

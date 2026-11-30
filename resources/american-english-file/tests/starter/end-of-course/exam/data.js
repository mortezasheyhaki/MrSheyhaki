(function () {
  var SHARED_GRAMMAR = {
    id: "grammar",
    partLabel: "Part 1",
    title: "Grammar",
    practiceLinks: [
      { label: "Practice Complete Sentences →", href: "../complete-sentences/" },
      { label: "Practice Verb Forms Text →", href: "../complete-text/" },
      { label: "Practice Word Order →", href: "../word-order/" }
    ],
    blocks: [
      {
        type: "inline-choice",
        id: "eoc_g1",
        shortTitle: "Complete Sentences",
        title: "1. Complete the sentences.",
        items: [
          { id: "cs_1", lines: [{ spk: "A", text: "Hello. Are you Michael?" }, { spk: "B", before: "No, I", after: "." }], opts: ["'m not", "isn't", "not"], ans: "'m not" },
          { id: "cs_2", lines: [{ spk: "A", text: "What nationality are Hye Jin and Jisu?" }, { spk: "B", before: "They", after: "." }], opts: ["'re Korea", "Korean", "'re Korean"], ans: "'re Korean" },
          { id: "cs_3", lines: [{ before: "", after: "you speak Spanish?" }], opts: ["Are", "Do", "Does"], ans: "Do" },
          { id: "cs_4", lines: [{ before: "Are", after: "your sunglasses?" }], opts: ["this", "that", "these"], ans: "these" },
          { id: "cs_5", lines: [{ spk: "A", text: "What’s your mother’s name?" }, { spk: "B", before: "", after: "name’s Isabella." }], opts: ["Her", "Our", "She’s"], ans: "Her" },
          { id: "cs_6", lines: [{ before: "This is", after: "." }], opts: ["a tablet expensive", "a expensive tablet", "an expensive tablet"], ans: "an expensive tablet" },
          { id: "cs_7", lines: [{ before: "Does your father", after: "in an office?" }], opts: ["work", "works", "working"], ans: "work" },
          { id: "cs_8", lines: [{ before: "", after: "late on Friday night." }], opts: ["Go out we never", "Never we go out", "We never go out"], ans: "We never go out" },
          { id: "cs_9", lines: [{ before: "Where’s Kaito? I need to talk to", after: "." }], opts: ["he", "him", "his"], ans: "him" },
          { id: "cs_10", lines: [{ before: "I’m sorry. You", after: "use your cell phone here." }], opts: ["aren’t", "can’t", "don’t"], ans: "can’t" },
          { id: "cs_11", lines: [{ before: "I really hate", after: "for clothes." }], opts: ["shop", "shoping", "shopping"], ans: "shopping" },
          { id: "cs_12", lines: [{ spk: "A", text: "Hi. What’s Emily doing right now?" }, { spk: "B", before: "She’s in her bedroom", after: "music." }], opts: ["listen to", "listening to", "listens to"], ans: "listening to" },
          { id: "cs_13", lines: [{ before: "Are there", after: "pillows on the bed?" }], opts: ["a", "any", "some"], ans: "any" },
          { id: "cs_14", lines: [{ before: "Where", after: "on vacation last year?" }], opts: ["did you go", "you did go", "did you went"], ans: "did you go" },
          { id: "cs_15", lines: [{ before: "I", after: "an amazing soccer game last night." }], opts: ["see", "seed", "saw"], ans: "saw" }
        ]
      },
      {
        type: "inline-choice",
        id: "eoc_g2",
        shortTitle: "Verb Forms in Text",
        title: "2. Complete the text with the correct simple present or simple past verb form.",
        items: [
          { id: "vt_1", lines: [{ before: "She", after: "married." }], opts: ["isn’t", "aren’t", "not be"], ans: "isn’t", hint: "(not be)" },
          { id: "vt_2", lines: [{ before: "She", after: "a boyfriend." }], opts: ["has", "have", "had"], ans: "has", hint: "(have)" },
          { id: "vt_3", lines: [{ before: "His name is Kwon and he", after: "in a factory." }], opts: ["works", "work", "worked"], ans: "works", hint: "(work)" },
          { id: "vt_4", lines: [{ before: "Yoon", after: "to Seoul in 2010." }], opts: ["moved", "move", "moves"], ans: "moved", hint: "(move)" },
          { id: "vt_5", lines: [{ before: "Before that, she", after: "a student." }], opts: ["was", "be", "were"], ans: "was", hint: "(be)" },
          { id: "vt_6", lines: [{ before: "She", after: "in the US." }], opts: ["studied", "study", "studyed"], ans: "studied", hint: "(study)" },
          { id: "vt_7", lines: [{ before: "When she", after: "college." }], opts: ["finished", "finish", "finishes"], ans: "finished", hint: "(finish)" },
          { id: "vt_8", lines: [{ before: "She", after: "a job." }], opts: ["didn’t get", "don’t get", "get"], ans: "didn’t get", hint: "(not get)" },
          { id: "vt_9", lines: [{ before: "She", after: "to Australia." }], opts: ["went", "go", "goes"], ans: "went", hint: "(go)" },
          { id: "vt_10", lines: [{ before: "and", after: "around the country for a year." }], opts: ["traveled", "travel", "traveling"], ans: "traveled", hint: "(travel)" }
        ]
      },
      {
        type: "word-order",
        id: "eoc_g3",
        shortTitle: "Word Order",
        title: "3. Put the words in the right order to make sentences or questions.",
        items: [
          { id: "wo_1", tiles: ["up", "weekend", "on", "do", "get", "when", "the", "you"], endMark: "?", acc: ["when do you get up on the weekend"], show: "When do you get up on the weekend?" },
          { id: "wo_2", tiles: ["wearing", "Tina", "a", "red", "is", "dress", "beautiful"], endMark: ".", acc: ["tina is wearing a beautiful red dress"], show: "Tina is wearing a beautiful red dress." },
          { id: "wo_3", tiles: ["Samantha", "housework", "always", "Saturday", "does", "on"], endMark: ".", acc: ["samantha always does housework on saturday"], show: "Samantha always does housework on Saturday." },
          { id: "wo_4", tiles: ["there", "a", "restaurant", "is", "here", "Japanese", "near"], endMark: "?", acc: ["is there a japanese restaurant near here"], show: "Is there a Japanese restaurant near here?" },
          { id: "wo_5", tiles: ["you", "did", "do", "night", "what", "last"], endMark: "?", acc: ["what did you do last night"], show: "What did you do last night?" }
        ]
      }
    ]
  };

  var SHARED_VOCAB = {
    id: "vocabulary",
    partLabel: "Part 2",
    title: "Vocabulary",
    practiceLinks: [
      { label: "Practice Write One Word →", href: "../fill-letters/" },
      { label: "Practice Choose A, B or C →", href: "../choose-abc/" },
      { label: "Practice Missing Word →", href: "../missing-word/" }
    ],
    blocks: [
      {
        type: "inline-choice",
        id: "eoc_v1",
        shortTitle: "Write One Word",
        title: "4. Choose the word that completes each sentence.",
        items: [
          { id: "fl_1", lines: [{ before: "My sister has two children — a son and a", after: "." }], opts: ["daughter", "husband", "shirt"], ans: "daughter", hint: "starts with “d”" },
          { id: "fl_2", lines: [{ before: "Yvonne is married. Her", after: "is Brazilian." }], opts: ["husband", "daughter", "coffee"], ans: "husband", hint: "starts with “h”" },
          { id: "fl_3", lines: [{ before: "I always have milk and sugar in my", after: "." }], opts: ["coffee", "rice", "jacket"], ans: "coffee", hint: "starts with “c”" },
          { id: "fl_4", lines: [{ before: "In Japan, people eat a lot of", after: "and noodles." }], opts: ["rice", "coffee", "shirt"], ans: "rice", hint: "starts with “r”" },
          { id: "fl_5", lines: [{ before: "What time do you usually eat", after: "in the morning?" }], opts: ["breakfast", "husband", "play"], ans: "breakfast", hint: "starts with “br”" },
          { id: "fl_6", lines: [{ before: "Winnie", after: "economics in college." }], opts: ["studies", "studied", "play"], ans: ["studies", "studied"], hint: "starts with “st”" },
          { id: "fl_7", lines: [{ before: "Would you like to", after: "tennis this Saturday?" }], opts: ["play", "buy", "studies"], ans: "play", hint: "starts with “pl”" },
          { id: "fl_8", lines: [{ before: "How much is this mug? I want to", after: "a present for my brother." }], opts: ["buy", "breakfast", "coffee"], ans: "buy", hint: "starts with “b”" },
          { id: "fl_9", lines: [{ before: "When it’s cold I usually wear a coat or a", after: "." }], opts: ["jacket", "shirt", "play"], ans: "jacket", hint: "starts with “j”" },
          { id: "fl_10", lines: [{ before: "I wear a suit, a tie, and a", after: "to work every day." }], opts: ["shirt", "jacket", "rice"], ans: "shirt", hint: "starts with “sh”" }
        ]
      },
      {
        type: "inline-choice",
        id: "eoc_v2",
        shortTitle: "Choose A, B or C",
        title: "5. Complete the sentences with the correct word.",
        items: [
          { id: "ca_1", lines: [{ before: "I’m very", after: ". I need some water." }], opts: ["hungry", "thirsty", "tired"], ans: "thirsty" },
          { id: "ca_2", lines: [{ before: "When it rains, you need", after: "." }], opts: ["a camera", "an ID card", "an umbrella"], ans: "an umbrella" },
          { id: "ca_3", lines: [{ before: "Hiro is 75 years old. He doesn’t work now. He’s", after: "." }], opts: ["at home", "a factory worker", "retired"], ans: "retired" },
          { id: "ca_4", lines: [{ spk: "A", text: "Is your new car fast?" }, { spk: "B", before: "No, it isn’t. It’s very", after: "." }], opts: ["big", "dirty", "slow"], ans: "slow" },
          { id: "ca_5", lines: [{ before: "What", after: "is her dress?" }], opts: ["clean", "color", "green"], ans: "color" },
          { id: "ca_6", lines: [{ before: "Would you like some orange", after: "?" }], opts: ["beer", "juice", "milk"], ans: "juice" },
          { id: "ca_7", lines: [{ before: "My daughter", after: "a lot of coffee in the morning." }], opts: ["does", "drinks", "eats"], ans: "drinks" },
          { id: "ca_8", lines: [{ before: "What time did you", after: "your house this morning?" }], opts: ["arrive", "go", "leave"], ans: "leave" },
          { id: "ca_9", lines: [{ before: "I’m not", after: "a taxi. It’s very expensive!" }], opts: ["taking", "staying", "waiting"], ans: "taking" },
          { id: "ca_10", lines: [{ before: "Isaac always takes a", after: "in the morning." }], opts: ["breakfast", "gym", "shower"], ans: "shower" },
          { id: "ca_11", lines: [{ before: "We sometimes go", after: "for our vacations." }], opts: ["camping", "flying", "staying"], ans: "camping" },
          { id: "ca_12", lines: [{ before: "I miss my family, so I", after: "home a lot." }], opts: ["wait", "call", "work"], ans: "call" },
          { id: "ca_13", lines: [{ before: "Yesterday at 3 p.m. Sandra was", after: "her car." }], opts: ["at", "in", "on"], ans: "in" },
          { id: "ca_14", lines: [{ before: "Does the hotel have a swimming", after: "?" }], opts: ["gym", "lift", "pool"], ans: "pool" },
          { id: "ca_15", lines: [{ before: "Ben", after: "his girlfriend some chocolates." }], opts: ["decided", "had", "sent"], ans: "sent" }
        ]
      },
      {
        type: "inline-choice",
        id: "eoc_v3",
        shortTitle: "Missing Word",
        title: "6. Find the word that completes each pattern.",
        items: [
          { id: "mw_1", lines: [{ before: "man — men, person —", after: "" }], opts: ["people", "men", "children"], ans: "people" },
          { id: "mw_2", lines: [{ before: "Korea — Korean, Brazil —", after: "" }], opts: ["Brazilian", "Korean", "Brazil"], ans: "Brazilian" },
          { id: "mw_3", lines: [{ before: "big — small, beautiful —", after: "" }], opts: ["ugly", "big", "small"], ans: "ugly" },
          { id: "mw_4", lines: [{ before: "teacher — school, nurse —", after: "" }], opts: ["hospital", "nurse", "office"], ans: "hospital" },
          { id: "mw_5", lines: [{ before: "September — October, November —", after: "" }], opts: ["December", "June", "May"], ans: "December" },
          { id: "mw_6", lines: [{ before: "pack — suitcase, book —", after: "" }], opts: ["tickets", "bookcase", "library"], ans: "tickets" },
          { id: "mw_7", lines: [{ before: "Monday — Tuesday, Wednesday —", after: "" }], opts: ["Thursday", "Friday", "Saturday"], ans: "Thursday" },
          { id: "mw_8", lines: [{ before: "cheap — expensive, easy —", after: "" }], opts: ["difficult", "expensive", "cheap"], ans: "difficult" },
          { id: "mw_9", lines: [{ before: "three — third, four —", after: "" }], opts: ["fourth", "fifth", "forth"], ans: "fourth" },
          { id: "mw_10", lines: [{ before: "TV — watch, radio —", after: "" }], opts: ["listen to", "read", "talk"], ans: "listen to" },
          { id: "mw_11", lines: [{ before: "car — parking lot, gift —", after: "" }], opts: ["store", "road", "shopping"], ans: "store" },
          { id: "mw_12", lines: [{ before: "great — amazing, terrible —", after: "" }], opts: ["awful", "nice", "funny"], ans: "awful" },
          { id: "mw_13", lines: [{ before: "brother — sister, husband —", after: "" }], opts: ["wife", "mother", "friend"], ans: "wife" },
          { id: "mw_14", lines: [{ before: "buy — presents, rent —", after: "" }], opts: ["a car", "apartment", "house"], ans: "a car" },
          { id: "mw_15", lines: [{ before: "sun — glasses, key —", after: "" }], opts: ["chain", "door", "house"], ans: "chain" }
        ]
      }
    ]
  };

  var SHARED_READING = {
    id: "reading",
    partLabel: "Part 3",
    shortTitle: "Reading & Match",
    title: "Reading & Practical English",
    practiceLinks: [{ label: "Practice Match Questions →", href: "../match-sets/" }],
    blocks: [
      {
        type: "bank-match",
        id: "eoc_r1",
        shortTitle: "Match Questions · Set 1",
        title: "7. Set 1: Match each question with its answer.",
        bank: [
          "I have a reservation for eight o’clock.",
          "With ice?",
          "That’s $6.75, please.",
          "It’s a quarter after nine.",
          "Yes, but don’t worry."
        ],
        items: [
          { id: "ms_1", label: "How can I help you?", ans: "I have a reservation for eight o’clock." },
          { id: "ms_2", label: "Can I have a soda, please?", ans: "With ice?" },
          { id: "ms_3", label: "How much is it?", ans: "That’s $6.75, please." },
          { id: "ms_4", label: "Excuse me. What time is it?", ans: "It’s a quarter after nine." },
          { id: "ms_5", label: "Sorry, am I late?", ans: "Yes, but don’t worry." }
        ]
      },
      {
        type: "bank-match",
        id: "eoc_r2",
        shortTitle: "Match Questions · Set 2",
        title: "8. Set 2: Match each question with its answer.",
        bank: [
          "It’s on the sixteenth of March.",
          "No, thanks. I’m not very hungry.",
          "Yes, there’s one on Brook Road next to the hotel.",
          "Yes. I’d love to.",
          "Sorry, I’m not sure. I don’t live near here."
        ],
        items: [
          { id: "ms_6", label: "When’s Nicole’s birthday?", ans: "It’s on the sixteenth of March." },
          { id: "ms_7", label: "Would you like a slice of pizza?", ans: "No, thanks. I’m not very hungry." },
          { id: "ms_8", label: "Is there a souvenir store near here?", ans: "Yes, there’s one on Brook Road next to the hotel." },
          { id: "ms_9", label: "Would you like to go to the movies tonight?", ans: "Yes. I’d love to." },
          { id: "ms_10", label: "Excuse me. Where’s the station?", ans: "Sorry, I’m not sure. I don’t live near here." }
        ]
      }
    ]
  };

  window.UNIT_EXAM_CONFIG = {
    examGameId: "starter-eoc-full-exam",
    unitLabel: "End-of-Course Exam",
    eyebrow: "AEF Starter · End-of-Course Test",
    title: "Starter End-of-Course Exam",
    sidebarTitle: "End-of-Course Exam",
    backHref: "../",
    defaultForm: "A",
    forms: {
      A: {
        label: "Form A (Version 1)",
        eyebrow: "AEF Starter · End-of-Course Test A",
        title: "Starter End-of-Course Exam · Form A",
        sidebarTitle: "End-of-Course · Form A",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          SHARED_READING,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Conversations 1 →", href: "../listen-conversations/" },
              { label: "Practice Phone Call 1 →", href: "../listen-phone-call/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "eoc_a_l1",
                shortTitle: "Conversations 1",
                title: "9. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/r6845_.mp3", label: "End of Course · Conversations" },
                cols: 3,
                items: [
                  { id: "ec1_1", q: "How does the man spell his name?", opts: ["Bruno Sousa", "Bruno Susa", "Bruno Suosa"], ans: 0 },
                  { id: "ec1_2", q: "How much does the woman spend?", opts: ["$15", "$19.50", "$13"], ans: 2 },
                  { id: "ec1_3", q: "What does the woman do on Sundays when the weather is bad?", opts: ["She goes for a walk in the mountains.", "She goes to the gym.", "She goes to work."], ans: 1 },
                  { id: "ec1_4", q: "Where is the museum?", opts: ["next to the parking lot", "between the supermarket and the hospital", "across from the supermarket"], ans: 2 },
                  { id: "ec1_5", q: "What time is it now?", opts: ["8:15", "8:20", "8:30"], ans: 1 }
                ]
              },
              {
                type: "mcq",
                id: "eoc_a_l2",
                shortTitle: "Phone Call 1",
                title: "10. Listen to Tyler’s phone call. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/a673422_.mp3", label: "End of Course · Phone Call" },
                cols: 3,
                items: [
                  { id: "ep1_1", q: "Right now, Tyler is in ________.", opts: ["Brazil", "Ecuador", "Argentina"], ans: 1 },
                  { id: "ep1_2", q: "He arrived ________.", opts: ["last night", "last Saturday", "this morning"], ans: 0 },
                  { id: "ep1_3", q: "For breakfast, Yasmin had ________.", opts: ["cheese and bread", "a lot of coffee", "fruit and yogurt"], ans: 2 },
                  { id: "ep1_4", q: "When they were in Argentina, ________.", opts: ["they walked every morning", "Yasmin went to the swimming pool every morning", "it wasn’t cold"], ans: 1 },
                  { id: "ep1_5", q: "Tyler ________ a sweater.", opts: ["bought", "packed", "didn’t pack"], ans: 2 }
                ]
              }
            ]
          }
        ]
      },
      B: {
        label: "Form B (Version 2)",
        eyebrow: "AEF Starter · End-of-Course Test B",
        title: "Starter End-of-Course Exam · Form B",
        sidebarTitle: "End-of-Course · Form B",
        sections: [
          SHARED_GRAMMAR,
          SHARED_VOCAB,
          SHARED_READING,
          {
            id: "listening",
            partLabel: "Part 4",
            title: "Listening",
            practiceLinks: [
              { label: "Practice Conversations 2 →", href: "../listen-conversations-2/" },
              { label: "Practice Phone Call 2 →", href: "../listen-phone-call-2/" }
            ],
            blocks: [
              {
                type: "mcq",
                id: "eoc_b_l1",
                shortTitle: "Conversations 2",
                title: "9. Listen to five conversations. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/r6845_.mp3", label: "End of Course · Conversations" },
                cols: 3,
                items: [
                  { id: "ec2_1", q: "Where does the man live?", opts: ["Peru", "Brazil", "Mexico"], ans: 0 },
                  { id: "ec2_2", q: "How much is the yellow key chain?", opts: ["$5", "$6.50", "$13"], ans: 1 },
                  { id: "ec2_3", q: "What does the woman do on Sundays when the weather is nice?", opts: ["She goes for a walk in the mountains.", "She goes to the swimming pool.", "She goes to work."], ans: 0 },
                  { id: "ec2_4", q: "Where is the parking lot?", opts: ["across from the hospital", "between the school and bank", "next to the supermarket"], ans: 2 },
                  { id: "ec2_5", q: "Where is Amelia waiting when Fernanda leaves her house?", opts: ["in a taxi", "sitting at a table in the restaurant", "outside the restaurant"], ans: 2 }
                ]
              },
              {
                type: "mcq",
                id: "eoc_b_l2",
                shortTitle: "Phone Call 2",
                title: "10. Listen to Tyler’s phone call. Choose A, B, or C.",
                audio: { url: "https://cdn.imgurl.ir/uploads/a673422_.mp3", label: "End of Course · Phone Call" },
                cols: 3,
                items: [
                  { id: "ep2_1", q: "Tyler is ________.", opts: ["in a café", "at home", "in a hotel"], ans: 2 },
                  { id: "ep2_2", q: "For breakfast, Tyler had ________.", opts: ["cheese and bread", "fruit and yogurt", "tea"], ans: 0 },
                  { id: "ep2_3", q: "Yasmin loved ________.", opts: ["Argentina", "Brazil", "Ecuador"], ans: 0 },
                  { id: "ep2_4", q: "When they were in Argentina, ________.", opts: ["they walked every morning", "Tyler went to the swimming pool every morning", "it was cold"], ans: 2 },
                  { id: "ep2_5", q: "Tyler didn’t pack ________.", opts: ["a T-shirt", "his sunglasses", "a sweater"], ans: 2 }
                ]
              }
            ]
          }
        ]
      }
    }
  };
})();

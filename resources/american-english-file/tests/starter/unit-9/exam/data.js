window.UNIT_EXAM_CONFIG = {
  examGameId: "starter-u9-full-exam",
  unitLabel: "Unit 9 Exam",
  eyebrow: "AEF Starter · File Test 9",
  title: "Unit 9 Complete Exam",
  sidebarTitle: "File Test 9 · Unit 9",
  backHref: "../",
  defaultForm: "A",
  forms: {
    A: {
      label: "Form A (Version 1)",
      eyebrow: "AEF Starter · File Test 9 A",
      title: "Unit 9 Complete Exam · Form A",
      sidebarTitle: "File Test 9 A · Unit 9",
      sections: [
        {
          id: "grammar",
          partLabel: "Part 1",
          title: "Grammar",
          practiceLinks: [
            { label: "Practice Present Continuous 1 →", href: "../present-continuous/" },
            { label: "Practice Simple or Continuous 1 →", href: "../simple-or-continuous/" },
            { label: "Practice Email Verbs 1 →", href: "../email-verbs/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u9a_g1",
              shortTitle: "Present Continuous",
              title: "1. Complete with the present continuous form.",
              items: [
                { id: "pc1_1", lines: [{ before: "Sam", after: "a meal for his friends." }], opts: ["is cooking", "cooks", "cooking"], ans: "is cooking", hint: "Present continuous of “cook”" },
                { id: "pc1_2", lines: [{ before: "Megan", after: ". She wants to buy some books." }], opts: ["is shopping", "shops", "shopping"], ans: "is shopping", hint: "Present continuous of “shop”" },
                { id: "pc1_3", lines: [{ before: "We", after: "in a hotel downtown." }], opts: ["are staying", "stay", "staying"], ans: "are staying", hint: "Present continuous of “stay”" },
                { id: "pc1_4", lines: [{ before: "The children", after: "their homework in their bedrooms." }], opts: ["are doing", "do", "doing"], ans: "are doing", hint: "Present continuous of “do”" },
                { id: "pc1_5", lines: [{ before: "I", after: "a great time in San Juan." }], opts: ["am having", "have", "having"], ans: "am having", hint: "Present continuous of “have”" }
              ]
            },
            {
              type: "inline-choice",
              id: "u9a_g2",
              shortTitle: "Simple or Continuous",
              title: "2. Choose simple present or present continuous.",
              items: [
                { id: "sc1_1", lines: [{ before: "We always", after: "on Friday nights." }], opts: ["go out", "are going out"], ans: "go out" },
                { id: "sc1_2", lines: [{ before: "Jorge", after: "for his flight right now." }], opts: ["waits", "is waiting"], ans: "is waiting" },
                { id: "sc1_3", lines: [{ before: "Angela sometimes", after: "in a restaurant." }], opts: ["works", "is working"], ans: "works" },
                { id: "sc1_4", lines: [{ before: "That’s my sister over there. She", after: "a blue sweater." }], opts: ["wears", "is wearing"], ans: "is wearing" },
                { id: "sc1_5", lines: [{ before: "Roberto", after: "an email to his sister right now." }], opts: ["writes", "is writing"], ans: "is writing" }
              ]
            },
            {
              type: "inline-choice",
              id: "u9a_g3",
              shortTitle: "Email Verbs",
              title: "3. Choose the correct verb in the email.",
              items: [
                { id: "ev1_1", lines: [{ before: "I’m", after: "my suitcase." }], opts: ["packing", "pack", "staying"], ans: "packing" },
                { id: "ev1_2", lines: [{ before: "You can see us", after: "at the airport." }], opts: ["arriving", "arrive", "buying"], ans: "arriving" },
                { id: "ev1_3", lines: [{ before: "We’re", after: "at a fantastic hotel downtown." }], opts: ["staying", "stay", "renting"], ans: "staying" },
                { id: "ev1_4", lines: [{ before: "We’re", after: "presents for our friends." }], opts: ["buying", "buy", "packing"], ans: "buying" },
                { id: "ev1_5", lines: [{ before: "We’re", after: "a car here for a week!" }], opts: ["renting", "rent", "arriving"], ans: "renting" }
              ]
            }
          ]
        },
        {
          id: "vocabulary",
          partLabel: "Part 2",
          shortTitle: "Vocab & Dialogues",
          title: "Vocabulary & Practical English",
          practiceLinks: [
            { label: "Practice Clothes 1 →", href: "../clothes/" },
            { label: "Practice Dialogues 1 →", href: "../dialogues/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u9a_v1",
              shortTitle: "Clothes",
              title: "4. Choose the correct clothing word.",
              items: [
                { id: "cl1_1", lines: [{ before: "I always wear", after: "when I play tennis." }], opts: ["sneakers", "jacket", "shorts"], ans: "sneakers", hint: "Starts with “sn”" },
                { id: "cl1_2", lines: [{ before: "I’m wearing a", after: "because the classroom is cold." }], opts: ["sweater", "shirt", "shorts"], ans: "sweater", hint: "Starts with “sw”" },
                { id: "cl1_3", lines: [{ before: "Do you know where my", after: "is? It’s raining." }], opts: ["coat", "hat", "boots"], ans: "coat", hint: "Starts with “c”" },
                { id: "cl1_4", lines: [{ before: "I work in a bank. I wear a", after: ", a shirt, and tie every day." }], opts: ["suit", "jacket", "boots"], ans: "suit", hint: "Starts with “s”" },
                { id: "cl1_5", lines: [{ before: "Ian likes wearing", after: "and a T-shirt on the weekends." }], opts: ["jeans", "dress", "hat"], ans: "jeans", hint: "Starts with “j”" }
              ]
            },
            {
              type: "inline-choice",
              id: "u9a_pe",
              shortTitle: "Dialogues",
              title: "5. Complete the dialogues with the correct phrase.",
              items: [
                { id: "dl1_1", lines: [{ spk: "A", text: "Would you like to go to the soccer game tomorrow evening?" }, { spk: "B", before: "", after: "." }, { spk: "A", text: "Great! I’ll get tickets!" }], opts: ["I’d love to", "No, thanks", "Sorry, I can’t"], ans: "I’d love to" },
                { id: "dl1_2", lines: [{ spk: "A", text: "Let’s meet at 8 o’clock at the restaurant." }, { spk: "B", before: "OK.", after: "at 8 o’clock." }], opts: ["See you there", "How about a cup of coffee", "Sorry, I can’t"], ans: "See you there" },
                { id: "dl1_3", lines: [{ spk: "A", text: "Would you like a sandwich?" }, { spk: "B", before: "", after: ". I’m not hungry." }], opts: ["No, thanks", "I’d love to", "See you there"], ans: "No, thanks" },
                { id: "dl1_4", lines: [{ spk: "A", before: "", after: "?" }, { spk: "B", text: "Oh, yes, please." }, { spk: "A", text: "Do you take milk and sugar?" }], opts: ["How about a cup of coffee", "No, thanks", "See you there"], ans: "How about a cup of coffee" },
                { id: "dl1_5", lines: [{ spk: "A", text: "Would you like to go to the movies Friday evening?" }, { spk: "B", before: "", after: ". I’m busy this Friday." }], opts: ["Sorry, I can’t", "I’d love to", "See you there"], ans: "Sorry, I can’t" }
              ]
            }
          ]
        },
        {
          id: "listening",
          partLabel: "Part 3",
          title: "Listening",
          practiceLinks: [
            { label: "Practice Phone T/F 1 →", href: "../listen-eva-tf/" },
            { label: "Practice Airport Questions 1 →", href: "../listen-airport-questions/" }
          ],
          blocks: [
            {
              type: "mcq",
              id: "u9a_l1",
              shortTitle: "Phone · True or False",
              title: "6. Listen to Eva and Gabriel on the phone. Choose True or False.",
              audio: { url: "https://cdn.imgurl.ir/uploads/u996188_.mp3", label: "Unit 9 · Phone Call" },
              cols: 2,
              items: [
                { id: "ev1_l1", q: "Gabriel is at work.", opts: ["True", "False"], ans: 1 },
                { id: "ev1_l2", q: "Eva is doing the housework.", opts: ["True", "False"], ans: 0 },
                { id: "ev1_l3", q: "Silvia is helping her mother.", opts: ["True", "False"], ans: 1 },
                { id: "ev1_l4", q: "Eva thinks Silvia is probably talking to her friends.", opts: ["True", "False"], ans: 0 },
                { id: "ev1_l5", q: "Gabriel isn’t stopping at the supermarket.", opts: ["True", "False"], ans: 1 }
              ]
            },
            {
              type: "mcq",
              id: "u9a_l2",
              shortTitle: "Airport · Questions",
              title: "7. Listen to five conversations. Choose A, B, or C.",
              audio: { url: "https://cdn.imgurl.ir/uploads/f124205_.mp3", label: "Unit 9 · Airport Audio" },
              cols: 3,
              items: [
                { id: "aq1_1", q: "Why is the woman getting a taxi to the airport?", opts: ["because it’s expensive", "because it’s fast", "because it’s slow"], ans: 1 },
                { id: "aq1_2", q: "Where are Paul’s parents staying?", opts: ["at Paul’s apartment", "with Paul’s friends", "at a hotel"], ans: 2 },
                { id: "aq1_3", q: "What would the woman like for lunch?", opts: ["a burger", "a sandwich", "she isn’t hungry"], ans: 2 },
                { id: "aq1_4", q: "Where is the man?", opts: ["leaving the train station", "arriving at the bus stop", "outside the restaurant"], ans: 1 },
                { id: "aq1_5", q: "The man is wearing …", opts: ["a black hat", "a green hat", "a green coat"], ans: 2 }
              ]
            }
          ]
        }
      ]
    },
    B: {
      label: "Form B (Version 2)",
      eyebrow: "AEF Starter · File Test 9 B",
      title: "Unit 9 Complete Exam · Form B",
      sidebarTitle: "File Test 9 B · Unit 9",
      sections: [
        {
          id: "grammar",
          partLabel: "Part 1",
          title: "Grammar",
          practiceLinks: [
            { label: "Practice Present Continuous 2 →", href: "../present-continuous-2/" },
            { label: "Practice Simple or Continuous 2 →", href: "../simple-or-continuous-2/" },
            { label: "Practice Email Verbs 2 →", href: "../email-verbs-2/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u9b_g1",
              shortTitle: "Present Continuous 2",
              title: "1. Complete with the present continuous form.",
              items: [
                { id: "pc2_1", lines: [{ before: "Rachel", after: ". She wants to buy some new clothes." }], opts: ["is shopping", "shops", "shopping"], ans: "is shopping", hint: "Present continuous of “shop”" },
                { id: "pc2_2", lines: [{ before: "Alexia", after: "her friends at the theater." }], opts: ["is meeting", "meets", "meeting"], ans: "is meeting", hint: "Present continuous of “meet”" },
                { id: "pc2_3", lines: [{ before: "We", after: "a great time right now." }], opts: ["are having", "have", "having"], ans: "are having", hint: "Present continuous of “have”" },
                { id: "pc2_4", lines: [{ before: "Lee", after: "a meal for his wife." }], opts: ["is cooking", "cooks", "cooking"], ans: "is cooking", hint: "Present continuous of “cook”" },
                { id: "pc2_5", lines: [{ before: "I", after: "with some friends." }], opts: ["am staying", "stay", "staying"], ans: "am staying", hint: "Present continuous of “stay”" }
              ]
            },
            {
              type: "inline-choice",
              id: "u9b_g2",
              shortTitle: "Simple or Continuous 2",
              title: "2. Choose simple present or present continuous.",
              items: [
                { id: "sc2_1", lines: [{ before: "Max sometimes", after: "in a coffee shop on the weekends." }], opts: ["works", "is working"], ans: "works" },
                { id: "sc2_2", lines: [{ before: "Julio", after: "an email to his mother right now." }], opts: ["writes", "is writing"], ans: "is writing" },
                { id: "sc2_3", lines: [{ before: "That’s my girlfriend over there. She", after: "a red dress." }], opts: ["wears", "is wearing"], ans: "is wearing" },
                { id: "sc2_4", lines: [{ before: "We usually", after: "TV after work." }], opts: ["watch", "are watching"], ans: "watch" },
                { id: "sc2_5", lines: [{ before: "Charlotte", after: "for her train right now." }], opts: ["waits", "is waiting"], ans: "is waiting" }
              ]
            },
            {
              type: "inline-choice",
              id: "u9b_g3",
              shortTitle: "Email Verbs 2",
              title: "3. Choose the correct verb in the email.",
              items: [
                { id: "ev2_1", lines: [{ before: "The first photo is me", after: "the house." }], opts: ["leaving", "leave", "waiting"], ans: "leaving" },
                { id: "ev2_2", lines: [{ before: "You can see us", after: "a taxi to the airport." }], opts: ["taking", "take", "wearing"], ans: "taking" },
                { id: "ev2_3", lines: [{ before: "You can see me", after: "for the flight." }], opts: ["waiting", "wait", "leaving"], ans: "waiting" },
                { id: "ev2_4", lines: [{ before: "We’re", after: "a car in Taipei for a few days." }], opts: ["renting", "rent", "wearing"], ans: "renting" },
                { id: "ev2_5", lines: [{ before: "I’m", after: "sunglasses and I’m at the beach." }], opts: ["wearing", "wear", "taking"], ans: "wearing" }
              ]
            }
          ]
        },
        {
          id: "vocabulary",
          partLabel: "Part 2",
          shortTitle: "Vocab & Dialogues",
          title: "Vocabulary & Practical English",
          practiceLinks: [
            { label: "Practice Clothes 2 →", href: "../clothes-2/" },
            { label: "Practice Dialogues 2 →", href: "../dialogues-2/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u9b_v1",
              shortTitle: "Clothes 2",
              title: "4. Choose the correct clothing word.",
              items: [
                { id: "cl2_1", lines: [{ before: "I’m wearing a", after: "because the classroom is cold." }], opts: ["sweater", "jacket", "hat"], ans: "sweater", hint: "Starts with “sw”" },
                { id: "cl2_2", lines: [{ before: "Do you know where my", after: "is? It’s raining outside." }], opts: ["coat", "hat", "boots"], ans: "coat", hint: "Starts with “c”" },
                { id: "cl2_3", lines: [{ before: "I work in a bank. I wear a", after: ", a shirt, and tie every day." }], opts: ["suit", "jacket", "boots"], ans: "suit", hint: "Starts with “s”" },
                { id: "cl2_4", lines: [{ before: "A lot of people are wearing T-shirts,", after: ", and sunglasses." }], opts: ["shorts", "jacket", "coat"], ans: "shorts", hint: "Starts with “sh”" },
                { id: "cl2_5", lines: [{ before: "You look nice. Is that a new", after: "?" }], opts: ["dress", "jacket", "tie"], ans: "dress", hint: "Starts with “dr”" }
              ]
            },
            {
              type: "inline-choice",
              id: "u9b_pe",
              shortTitle: "Dialogues 2",
              title: "5. Complete the dialogues with the correct phrase.",
              items: [
                { id: "dl2_1", lines: [{ spk: "A", text: "Would you like a sandwich?" }, { spk: "B", before: "", after: ". I’m not hungry." }], opts: ["No, thanks", "I’d love to", "See you there"], ans: "No, thanks" },
                { id: "dl2_2", lines: [{ spk: "A", text: "Would you like to go to the movies on Saturday?" }, { spk: "B", before: "", after: ". I’m busy this Saturday." }], opts: ["Sorry, I can’t", "I’d love to", "How about a cup of coffee"], ans: "Sorry, I can’t" },
                { id: "dl2_3", lines: [{ spk: "A", before: "", after: "?" }, { spk: "B", text: "Oh, yes, please." }, { spk: "A", text: "Do you take milk and sugar?" }], opts: ["How about a cup of coffee", "No, thanks", "See you there"], ans: "How about a cup of coffee" },
                { id: "dl2_4", lines: [{ spk: "A", text: "Let’s meet at 7 o’clock at the theater." }, { spk: "B", before: "OK.", after: "at 7 o’clock." }], opts: ["See you there", "How about a cup of coffee", "Sorry, I can’t"], ans: "See you there" },
                { id: "dl2_5", lines: [{ spk: "A", text: "Would you like to go to the soccer game tomorrow evening?" }, { spk: "B", before: "", after: "." }, { spk: "A", text: "Great! I’ll get tickets!" }], opts: ["I’d love to", "No, thanks", "Sorry, I can’t"], ans: "I’d love to" }
              ]
            }
          ]
        },
        {
          id: "listening",
          partLabel: "Part 3",
          title: "Listening",
          practiceLinks: [
            { label: "Practice Phone T/F 2 →", href: "../listen-eva-tf-2/" },
            { label: "Practice Airport Questions 2 →", href: "../listen-airport-questions-2/" }
          ],
          blocks: [
            {
              type: "mcq",
              id: "u9b_l1",
              shortTitle: "Phone · True or False 2",
              title: "6. Listen to Eva and Gabriel on the phone. Choose True or False.",
              audio: { url: "https://cdn.imgurl.ir/uploads/u996188_.mp3", label: "Unit 9 · Phone Call" },
              cols: 2,
              items: [
                { id: "ev2_l1", q: "Gabriel is driving home.", opts: ["True", "False"], ans: 0 },
                { id: "ev2_l2", q: "Eva doesn’t usually do the housework.", opts: ["True", "False"], ans: 1 },
                { id: "ev2_l3", q: "Silvia is in her bedroom doing her homework.", opts: ["True", "False"], ans: 1 },
                { id: "ev2_l4", q: "Adam is staying with his friend Flavio.", opts: ["True", "False"], ans: 0 },
                { id: "ev2_l5", q: "Gabriel is stopping at the supermarket.", opts: ["True", "False"], ans: 0 }
              ]
            },
            {
              type: "mcq",
              id: "u9b_l2",
              shortTitle: "Airport · Questions 2",
              title: "7. Listen to five conversations. Choose A, B, or C.",
              audio: { url: "https://cdn.imgurl.ir/uploads/f124205_.mp3", label: "Unit 9 · Airport Audio" },
              cols: 3,
              items: [
                { id: "aq2_1", q: "Why doesn’t the woman get the bus to the airport?", opts: ["because it’s expensive", "because it’s fast", "because it’s slow"], ans: 2 },
                { id: "aq2_2", q: "Where is Paul staying on vacation?", opts: ["at his friend’s apartment", "with his parents", "at a hotel"], ans: 0 },
                { id: "aq2_3", q: "What would the woman like for lunch?", opts: ["a burger", "a sandwich", "she isn’t hungry"], ans: 2 },
                { id: "aq2_4", q: "Where is the woman?", opts: ["leaving the train station", "arriving at the bus stop", "outside the restaurant"], ans: 0 },
                { id: "aq2_5", q: "What is the man wearing?", opts: ["a black coat", "a green coat", "a black hat"], ans: 1 }
              ]
            }
          ]
        }
      ]
    }
  }
};

window.UNIT_EXAM_CONFIG = {
  examGameId: "starter-u8-full-exam",
  unitLabel: "Unit 8 Exam",
  eyebrow: "AEF Starter · File Test 8",
  title: "Unit 8 Complete Exam",
  sidebarTitle: "File Test 8 · Unit 8",
  backHref: "../",
  defaultForm: "A",
  forms: {
    A: {
      label: "Form A (Version 1)",
      eyebrow: "AEF Starter · File Test 8 A",
      title: "Unit 8 Complete Exam · Form A",
      sidebarTitle: "File Test 8 A · Unit 8",
      sections: [
        {
          id: "grammar",
          partLabel: "Part 1",
          title: "Grammar",
          practiceLinks: [
            { label: "Practice Can / Can’t 1 →", href: "../can-cant/" },
            { label: "Practice Verb + ing 1 →", href: "../verb-ing/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u8a_g1",
              shortTitle: "Can or Can’t",
              title: "1. Complete with can or can’t.",
              items: [
                { id: "c1_1", lines: [{ spk: "A", before: "When", after: "you come?" }, { spk: "B", text: "I can come at 10 o’clock." }], opts: ["can", "can’t"], ans: "can" },
                { id: "c1_2", lines: [{ spk: "A", text: "Can your sister speak English?" }, { spk: "B", before: "No, she", after: "." }], opts: ["can", "can’t"], ans: "can’t" },
                { id: "c1_3", lines: [{ spk: "A", text: "Can we take photos in the museum?" }, { spk: "B", before: "No, you", after: "." }], opts: ["can", "can’t"], ans: "can’t" },
                { id: "c1_4", lines: [{ spk: "A", text: "Can you help me?" }, { spk: "B", before: "Yes, I", after: "." }], opts: ["can", "can’t"], ans: "can" },
                { id: "c1_5", lines: [{ spk: "A", before: "Oh, no! We", after: "park here." }, { spk: "B", text: "Don’t worry! We can park over there." }], opts: ["can", "can’t"], ans: "can’t" }
              ]
            },
            {
              type: "inline-choice",
              id: "u8a_g2",
              shortTitle: "Verb + ing",
              title: "2. Choose the correct verb + -ing form.",
              items: [
                { id: "v1_1", lines: [{ before: "Do you like", after: "in the ocean?" }], opts: ["swimming", "swim", "watching"], ans: "swimming" },
                { id: "v1_2", lines: [{ before: "My son hates", after: "the car in the city." }], opts: ["driving", "drive", "cooking"], ans: "driving" },
                { id: "v1_3", lines: [{ before: "Felix loves", after: "shopping." }], opts: ["going", "go", "getting"], ans: "going" },
                { id: "v1_4", lines: [{ before: "Hiro doesn’t like", after: "up early." }], opts: ["getting", "get", "swimming"], ans: "getting" },
                { id: "v1_5", lines: [{ before: "My favorite dish is pad thai. I really like", after: "it." }], opts: ["cooking", "cook", "watching"], ans: "cooking" }
              ]
            }
          ]
        },
        {
          id: "vocabulary",
          partLabel: "Part 2",
          title: "Vocabulary",
          practiceLinks: [
            { label: "Practice Phrases 1 →", href: "../phrases-box/" },
            { label: "Practice Underline Verbs 1 →", href: "../underline-verbs/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u8a_v1",
              shortTitle: "Verb Phrases",
              title: "3. Choose the correct verb to complete each phrase.",
              items: [
                { id: "p1_1", lines: [{ before: "", after: "your cell phone" }], opts: ["use", "change", "take"], ans: "use" },
                { id: "p1_2", lines: [{ before: "", after: "money" }], opts: ["pay", "have", "park"], ans: "pay" },
                { id: "p1_3", lines: [{ before: "", after: "by credit card" }], opts: ["pay", "use", "park"], ans: "pay" },
                { id: "p1_4", lines: [{ before: "", after: "a cup of coffee" }], opts: ["have", "take", "park"], ans: "have" },
                { id: "p1_5", lines: [{ before: "", after: "here" }], opts: ["park", "take", "use"], ans: "park" }
              ]
            },
            {
              type: "inline-choice",
              id: "u8a_v2",
              shortTitle: "Underline Verbs",
              title: "4. Choose the correct verb.",
              items: [
                { id: "uv1_1", lines: [{ before: "Do you always", after: "for your husband?" }], opts: ["cook", "eat"], ans: "cook" },
                { id: "uv1_2", lines: [{ before: "My daughter loves", after: "tennis." }], opts: ["doing", "playing"], ans: "playing" },
                { id: "uv1_3", lines: [{ before: "We like", after: "for walks on Sundays." }], opts: ["doing", "going"], ans: "going" },
                { id: "uv1_4", lines: [{ before: "My sister loves", after: "out at restaurants." }], opts: ["cooking", "eating"], ans: "eating" },
                { id: "uv1_5", lines: [{ before: "I don’t always", after: "clothes when I go shopping." }], opts: ["buy", "make"], ans: "buy" }
              ]
            }
          ]
        },
        {
          id: "pronunciation",
          partLabel: "Part 3",
          title: "Pronunciation",
          practiceLinks: [{ label: "Practice Same Sound 1 →", href: "../same-sound/" }],
          blocks: [
            {
              type: "inline-choice",
              id: "u8a_p1",
              shortTitle: "Same Sound",
              title: "5. Choose the word with the same sound.",
              items: [
                { id: "s1_1", lines: [{ before: "Same sound as “food”:", after: "" }], opts: ["school", "book", "going"], ans: "school" },
                { id: "s1_2", lines: [{ before: "Same sound as “cook”:", after: "" }], opts: ["book", "school", "cat"], ans: "book" },
                { id: "s1_3", lines: [{ before: "Same sound as “singer”:", after: "" }], opts: ["going", "plays", "cat"], ans: "going" },
                { id: "s1_4", lines: [{ before: "Same sound as “can”:", after: "" }], opts: ["cat", "sorry", "plays"], ans: "cat" },
                { id: "s1_5", lines: [{ before: "Same sound as “zebra”:", after: "" }], opts: ["plays", "sorry", "school"], ans: "plays" }
              ]
            }
          ]
        },
        {
          id: "listening",
          partLabel: "Part 4",
          title: "Listening",
          practiceLinks: [
            { label: "Practice Rosa Questions 1 →", href: "../listen-rosa-questions/" },
            { label: "Practice Conversations T/F 1 →", href: "../listen-likes-tf/" }
          ],
          blocks: [
            {
              type: "mcq",
              id: "u8a_l1",
              shortTitle: "Rosa · Questions",
              title: "6. Listen to Rosa. Choose A, B, or C.",
              audio: { url: "https://cdn.imgurl.ir/uploads/p182407_.mp3", label: "Unit 8 · Rosa" },
              cols: 3,
              items: [
                { id: "r1_1", q: "Rosa doesn’t like...", opts: ["going for walks", "doing yoga", "being hot"], ans: 2 },
                { id: "r1_2", q: "She likes...", opts: ["bike riding", "running", "watching sports"], ans: 0 },
                { id: "r1_3", q: "She enjoys eating out and camping...", opts: ["on the weekend", "with her friends", "with her family"], ans: 1 },
                { id: "r1_4", q: "Rosa and her boyfriend like...", opts: ["swimming", "taking photos", "eating out"], ans: 0 },
                { id: "r1_5", q: "Rosa hates…", opts: ["driving", "flying", "traveling"], ans: 1 }
              ]
            },
            {
              type: "mcq",
              id: "u8a_l2",
              shortTitle: "Conversations · T/F",
              title: "7. Listen to five conversations. Choose True or False.",
              audio: { url: "https://cdn.imgurl.ir/uploads/e261319_.mp3", label: "Unit 8 · Conversations" },
              cols: 2,
              items: [
                { id: "lt1_1", q: "You can’t take photos in the museum.", opts: ["True", "False"], ans: 0 },
                { id: "lt1_2", q: "The man loves cooking Chinese food.", opts: ["True", "False"], ans: 0 },
                { id: "lt1_3", q: "The woman can park here.", opts: ["True", "False"], ans: 1 },
                { id: "lt1_4", q: "The woman can’t shop now.", opts: ["True", "False"], ans: 1 },
                { id: "lt1_5", q: "The man likes playing sports.", opts: ["True", "False"], ans: 1 }
              ]
            }
          ]
        }
      ]
    },
    B: {
      label: "Form B (Version 2)",
      eyebrow: "AEF Starter · File Test 8 B",
      title: "Unit 8 Complete Exam · Form B",
      sidebarTitle: "File Test 8 B · Unit 8",
      sections: [
        {
          id: "grammar",
          partLabel: "Part 1",
          title: "Grammar",
          practiceLinks: [
            { label: "Practice Can / Can’t 2 →", href: "../can-cant-2/" },
            { label: "Practice Verb + ing 2 →", href: "../verb-ing-2/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u8b_g1",
              shortTitle: "Can or Can’t 2",
              title: "1. Complete with can or can’t.",
              items: [
                { id: "c2_1", lines: [{ spk: "A", text: "Can your mother speak Spanish?" }, { spk: "B", before: "No, she", after: "." }], opts: ["can", "can’t"], ans: "can’t" },
                { id: "c2_2", lines: [{ spk: "A", text: "Can I sit here?" }, { spk: "B", before: "Yes, you", after: "." }], opts: ["can", "can’t"], ans: "can" },
                { id: "c2_3", lines: [{ spk: "A", before: "Oh, no! We", after: "park here." }, { spk: "B", text: "Don’t worry! We can park over there." }], opts: ["can", "can’t"], ans: "can’t" },
                { id: "c2_4", lines: [{ spk: "A", text: "Can we take photos here?" }, { spk: "B", before: "No, you", after: "." }], opts: ["can", "can’t"], ans: "can’t" },
                { id: "c2_5", lines: [{ spk: "A", before: "When", after: "you come?" }, { spk: "B", text: "I can come at 5:30." }], opts: ["can", "can’t"], ans: "can" }
              ]
            },
            {
              type: "inline-choice",
              id: "u8b_g2",
              shortTitle: "Verb + ing 2",
              title: "2. Choose the correct verb + -ing form.",
              items: [
                { id: "v2_1", lines: [{ before: "Mike loves", after: "shopping." }], opts: ["going", "go", "watching"], ans: "going" },
                { id: "v2_2", lines: [{ before: "I really like", after: "tacos. They’re my favorite dish." }], opts: ["cooking", "cook", "driving"], ans: "cooking" },
                { id: "v2_3", lines: [{ before: "My husband hates", after: "the car in the city." }], opts: ["driving", "drive", "swimming"], ans: "driving" },
                { id: "v2_4", lines: [{ before: "Do you like", after: "in the ocean?" }], opts: ["swimming", "swim", "getting"], ans: "swimming" },
                { id: "v2_5", lines: [{ before: "Jasmina doesn’t like", after: "up early." }], opts: ["getting", "get", "cooking"], ans: "getting" }
              ]
            }
          ]
        },
        {
          id: "vocabulary",
          partLabel: "Part 2",
          title: "Vocabulary",
          practiceLinks: [
            { label: "Practice Phrases 2 →", href: "../phrases-box-2/" },
            { label: "Practice Underline Verbs 2 →", href: "../underline-verbs-2/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u8b_v1",
              shortTitle: "Verb Phrases 2",
              title: "3. Choose the correct verb to complete each phrase.",
              items: [
                { id: "p2_1", lines: [{ before: "", after: "here" }], opts: ["park", "take", "use"], ans: "park" },
                { id: "p2_2", lines: [{ before: "", after: "by credit card" }], opts: ["pay", "have", "use"], ans: "pay" },
                { id: "p2_3", lines: [{ before: "", after: "a photo" }], opts: ["take", "have", "park"], ans: "take" },
                { id: "p2_4", lines: [{ before: "", after: "your cell phone" }], opts: ["use", "change", "pay"], ans: "use" },
                { id: "p2_5", lines: [{ before: "", after: "a glass of orange juice" }], opts: ["have", "take", "pay"], ans: "have" }
              ]
            },
            {
              type: "inline-choice",
              id: "u8b_v2",
              shortTitle: "Underline Verbs 2",
              title: "4. Choose the correct verb.",
              items: [
                { id: "uv2_1", lines: [{ before: "I don’t always", after: "clothes when I go shopping." }], opts: ["buy", "make"], ans: "buy" },
                { id: "uv2_2", lines: [{ before: "We like", after: "for walks on the weekend." }], opts: ["doing", "going"], ans: "going" },
                { id: "uv2_3", lines: [{ before: "Do you always", after: "for your family?" }], opts: ["cook", "eat"], ans: "cook" },
                { id: "uv2_4", lines: [{ before: "My daughter loves", after: "yoga." }], opts: ["doing", "going"], ans: "doing" },
                { id: "uv2_5", lines: [{ before: "My parents hate", after: "out at restaurants." }], opts: ["cooking", "eating"], ans: "eating" }
              ]
            }
          ]
        },
        {
          id: "pronunciation",
          partLabel: "Part 3",
          title: "Pronunciation",
          practiceLinks: [{ label: "Practice Same Sound 2 →", href: "../same-sound-2/" }],
          blocks: [
            {
              type: "inline-choice",
              id: "u8b_p1",
              shortTitle: "Same Sound 2",
              title: "5. Choose the word with the same sound.",
              items: [
                { id: "s2_1", lines: [{ before: "Same sound as “can”:", after: "" }], opts: ["bag", "good", "soon"], ans: "bag" },
                { id: "s2_2", lines: [{ before: "Same sound as “doing”:", after: "" }], opts: ["singer", "dresses", "good"], ans: "singer" },
                { id: "s2_3", lines: [{ before: "Same sound as “glasses”:", after: "" }], opts: ["dresses", "bag", "soon"], ans: "dresses" },
                { id: "s2_4", lines: [{ before: "Same sound as “cook”:", after: "" }], opts: ["good", "soon", "bag"], ans: "good" },
                { id: "s2_5", lines: [{ before: "Same sound as “food”:", after: "" }], opts: ["soon", "dresses", "singer"], ans: "soon" }
              ]
            }
          ]
        },
        {
          id: "listening",
          partLabel: "Part 4",
          title: "Listening",
          practiceLinks: [
            { label: "Practice Rosa Questions 2 →", href: "../listen-rosa-questions-2/" },
            { label: "Practice Conversations T/F 2 →", href: "../listen-likes-tf-2/" }
          ],
          blocks: [
            {
              type: "mcq",
              id: "u8b_l1",
              shortTitle: "Rosa · Questions 2",
              title: "6. Listen to Rosa. Choose A, B, or C.",
              audio: { url: "https://cdn.imgurl.ir/uploads/p182407_.mp3", label: "Unit 8 · Rosa" },
              cols: 3,
              items: [
                { id: "r2_1", q: "In her free time, Rosa enjoys ...", opts: ["doing yoga", "running", "watching sports"], ans: 0 },
                { id: "r2_2", q: "She doesn’t like ...", opts: ["bike riding", "swimming", "running"], ans: 2 },
                { id: "r2_3", q: "With her friends, she enjoys ...", opts: ["camping and eating out", "taking photos", "swimming"], ans: 0 },
                { id: "r2_4", q: "When they travel to other countries, her boyfriend likes taking photos of ...", opts: ["places they visit", "people they meet", "their friends"], ans: 1 },
                { id: "r2_5", q: "Rosa likes …", opts: ["driving", "flying", "taking photos"], ans: 0 }
              ]
            },
            {
              type: "mcq",
              id: "u8b_l2",
              shortTitle: "Conversations · T/F 2",
              title: "7. Listen to five conversations. Choose True or False.",
              audio: { url: "https://cdn.imgurl.ir/uploads/e261319_.mp3", label: "Unit 8 · Conversations" },
              cols: 2,
              items: [
                { id: "lt2_1", q: "You can’t take photos outside the museum.", opts: ["True", "False"], ans: 1 },
                { id: "lt2_2", q: "The woman loves Chinese food.", opts: ["True", "False"], ans: 1 },
                { id: "lt2_3", q: "The woman can park near the farmers’ market.", opts: ["True", "False"], ans: 0 },
                { id: "lt2_4", q: "The stores are open.", opts: ["True", "False"], ans: 1 },
                { id: "lt2_5", q: "The man doesn’t like playing sports.", opts: ["True", "False"], ans: 0 }
              ]
            }
          ]
        }
      ]
    }
  }
};

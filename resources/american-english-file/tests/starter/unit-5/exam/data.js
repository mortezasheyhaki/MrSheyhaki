window.UNIT_EXAM_CONFIG = {
  examGameId: "starter-u5-full-exam",
  unitLabel: "Unit 5 Exam",
  eyebrow: "AEF Starter · File Test 5",
  title: "Unit 5 Complete Exam",
  sidebarTitle: "File Test 5 · Unit 5",
  backHref: "../",
  sections: [
    {
      id: "grammar",
      partLabel: "Part 1",
      title: "Grammar",
      practiceLinks: [
        { label: "Practice Do / Don’t →", href: "../do-dont/" },
        { label: "Practice Present Simple →", href: "../present-simple/" }
      ],
      blocks: [
        {
          type: "mcq",
          id: "u5_g1",
          shortTitle: "Do / Don’t",
          title: "1. Complete the dialogues with do or don’t.",
          cols: 3,
          items: [
            { id: "dd_1", lines: [{ spk: "A", text: "______ people in your family drink a lot of coffee?" }, { spk: "B", text: "No, they ______." }], opts: ["Do / don't", "Do / do", "Does / don't"], ans: 0 },
            { id: "dd_2", lines: [{ spk: "A", text: "______ you live in Los Angeles?" }, { spk: "B", text: "Yes, I ______." }], opts: ["Do / don't", "Do / do", "Does / do"], ans: 1 },
            { id: "dd_3", lines: [{ spk: "A", text: "______ you eat meat?" }, { spk: "B", text: "No, I ______. I’m a vegetarian." }], opts: ["Do / don't", "Do / do", "Does / don't"], ans: 0 }
          ]
        },
        {
          type: "mcq",
          id: "u5_g2",
          shortTitle: "Present Simple",
          title: "2. Complete the sentences with (+) positive or (−) negative forms.",
          cols: 3,
          items: [
            { id: "ps_1", q: "I ______ orange juice. (like / −)", opts: ["don't like", "like", "doesn't like"], ans: 0 },
            { id: "ps_2", q: "My friends ______ a lot of burgers. (eat / +)", opts: ["eat", "don't eat", "eats"], ans: 0 },
            { id: "ps_3", q: "They ______ a lot of TV. (watch / −)", opts: ["don't watch", "watch", "doesn't watch"], ans: 0 },
            { id: "ps_4", q: "We ______ the radio in the morning. (listen to / +)", opts: ["listen to", "don't listen to", "listens to"], ans: 0 }
          ]
        }
      ]
    },
    {
      id: "vocabulary",
      partLabel: "Part 2",
      title: "Vocabulary",
      practiceLinks: [
        { label: "Practice Verb Phrases →", href: "../verb-phrases/" },
        { label: "Practice Food Words →", href: "../food-words/" }
      ],
      blocks: [
        {
          type: "bank-match",
          id: "u5_v1",
          shortTitle: "Verb Phrases",
          title: "3. Match the verbs with the phrases.",
          bank: ["have", "study", "go", "drink", "work"],
          items: [
            { id: "vp_1", before: "", after: "a dog", ans: "have" },
            { id: "vp_2", before: "", after: "English", ans: "study" },
            { id: "vp_3", before: "", after: "to English classes", ans: "go" },
            { id: "vp_4", before: "", after: "tea", ans: "drink" },
            { id: "vp_5", before: "", after: "in a bank", ans: "work" }
          ]
        },
        {
          type: "inline-choice",
          id: "u5_v2",
          shortTitle: "Food Words",
          title: "4. Choose the correct food word.",
          items: [
            { id: "fw_1", lines: [{ before: "Do you want", after: "in your coffee?" }], opts: ["sugar", "butter", "egg"], ans: "sugar" },
            { id: "fw_2", lines: [{ before: "I really like", after: "sandwiches." }], opts: ["grilled cheese", "toast", "pasta"], ans: "grilled cheese" },
            { id: "fw_3", lines: [{ before: "Today’s lunch is vegetable", after: "and bread." }], opts: ["meat", "butter", "soup"], ans: "soup" },
            { id: "fw_4", lines: [{ before: "In Japan, a lot of people eat fish with", after: "." }], opts: ["water", "rice", "cereal"], ans: "rice" },
            { id: "fw_5", lines: [{ before: "Do you want toast for", after: "?" }], opts: ["fruit", "potatoes", "breakfast"], ans: "breakfast" }
          ]
        }
      ]
    },
    {
      id: "pronunciation",
      partLabel: "Part 3",
      shortTitle: "Pronunciation & Time",
      title: "Pronunciation & Practical English",
      practiceLinks: [
        { label: "Practice Same Sound →", href: "../same-sound/" },
        { label: "Practice Time Dialogues →", href: "../time-dialogues/" }
      ],
      blocks: [
        {
          type: "bank-match",
          id: "u5_p1",
          shortTitle: "Same Sound",
          title: "5. Match the words with the same sound.",
          bank: ["orange", "coffee", "where", "go", "live"],
          items: [
            { id: "ss_1", label: "juice", ans: "orange" },
            { id: "ss_2", label: "what", ans: "coffee" },
            { id: "ss_3", label: "work", ans: "where" },
            { id: "ss_4", label: "sugar", ans: "go" },
            { id: "ss_5", label: "very", ans: "live" }
          ]
        },
        {
          type: "inline-choice",
          id: "u5_pe",
          shortTitle: "Time Dialogues",
          title: "6. Complete the time dialogues.",
          items: [
            { id: "td_1", lines: [{ spk: "A", text: "What time is it?" }, { spk: "B", before: "It’s 10 p.m. That’s ten", after: "." }], opts: ["o'clock", "half", "late", "to", "a quarter"], ans: "o'clock" },
            { id: "td_2", lines: [{ spk: "A", text: "What time is it?" }, { spk: "B", before: "It’s 7:30. That’s", after: "past seven." }], opts: ["o'clock", "half", "late", "to", "a quarter"], ans: "half" },
            { id: "td_3", lines: [{ spk: "A", text: "Oh, no! It’s 9:15." }, { spk: "B", before: "Oh, we’re", after: "!" }], opts: ["o'clock", "half", "late", "to", "a quarter"], ans: "late" },
            { id: "td_4", lines: [{ spk: "A", text: "What time do you go to work?" }, { spk: "B", before: "At twenty", after: "nine. That’s 8:40." }], opts: ["o'clock", "half", "late", "to", "a quarter"], ans: "to" },
            { id: "td_5", lines: [{ spk: "A", text: "Is it 2:45?" }, { spk: "B", before: "Yes, it is. It’s", after: "to three." }], opts: ["o'clock", "half", "late", "to", "a quarter"], ans: "a quarter" }
          ]
        }
      ]
    },
    {
      id: "reading",
      partLabel: "Part 4",
      title: "Reading",
      practiceLinks: [
        { label: "Practice Roommate Wanted →", href: "../reading-maite/" }
      ],
      blocks: [
        {
          type: "reading-card",
          id: "u5_r_card",
          kind: "article",
          title: "Roommate wanted",
          subtitle: "Read the ad carefully",
          paragraphs: [
            "Hi. Are you a woman between 18 and 28 years old? Do you want to live in a nice apartment with a nice roommate? Do you want to live with two cats?",
            "My name is Maite Lopez. I'm from Mexico, but I live in the US here in Seattle. I want a roommate in my new apartment. I'm 23 years old. I'm not married and I don't have children. I have two cats named Fluff and Floss.",
            "The apartment is big and has two bedrooms, but it doesn't have a backyard. It has a nice kitchen, and I eat breakfast and dinner at home. I eat lunch out with my friends. I don't eat meat, and on weekends I usually have a big breakfast.",
            "I'm a college student and I study languages. I go to class every morning at 9:00. I have lunch with my friends in the café at the university. I go home at 4:30. I'm usually tired in the evening, so I watch TV or read. I listen to music, too.",
            "On weekends I work in a small café, and on Saturday evening I go to the movies with my friends.",
            "I speak Spanish, English, and French, but not Italian. It would be great to have a roommate to practice my English with! My cell phone number is (206) 555-4387, and my email address is maite@email.com."
          ]
        },
        {
          type: "inline-choice",
          id: "u5_r1",
          shortTitle: "Maite Details",
          title: "7. What does Maite say? Choose the correct option.",
          items: [
            { id: "rm_1", lines: [{ before: "I am", after: "years old." }], opts: ["23", "28"], ans: "23" },
            { id: "rm_2", lines: [{ before: "I am from", after: "." }], opts: ["the US", "Mexico"], ans: "Mexico" },
            { id: "rm_3", lines: [{ before: "I", after: "married." }], opts: ["am", "am not"], ans: "am not" },
            { id: "rm_4", lines: [{ before: "I have", after: "." }], opts: ["a dog", "two cats"], ans: "two cats" },
            { id: "rm_5", lines: [{ before: "I don't eat", after: "." }], opts: ["breakfast", "meat"], ans: "meat" },
            { id: "rm_6", lines: [{ before: "I", after: "at the university." }], opts: ["study", "work"], ans: "study" },
            { id: "rm_7", lines: [{ before: "I", after: "on weekends." }], opts: ["don't work", "work"], ans: "work" },
            { id: "rm_8", lines: [{ before: "I go to the movies in the", after: "." }], opts: ["afternoon", "evening"], ans: "evening" }
          ]
        },
        {
          type: "mcq",
          id: "u5_r2",
          shortTitle: "Maite Comprehension",
          title: "8. Read the text again. Choose A, B, or C.",
          cols: 3,
          items: [
            { id: "mc_1", q: "My last name is…", opts: ["Lopez", "Perez", "Sanchez"], ans: 0 },
            { id: "mc_2", q: "My apartment doesn't have a…", opts: ["bedroom", "backyard", "kitchen"], ans: 1 },
            { id: "mc_3", q: "I eat… at home.", opts: ["breakfast and lunch", "lunch and dinner", "breakfast and dinner"], ans: 2 },
            { id: "mc_4", q: "I have lunch with my…", opts: ["brother", "roommate", "friends"], ans: 2 },
            { id: "mc_5", q: "In the evening I'm…", opts: ["cold", "hungry", "tired"], ans: 2 },
            { id: "mc_6", q: "In the evening I usually…", opts: ["study", "work in a café", "watch TV"], ans: 2 },
            { id: "mc_7", q: "I work in a… on the weekend.", opts: ["café", "movie theater", "university"], ans: 0 },
            { id: "mc_8", q: "I speak…", opts: ["English and Italian", "Spanish and Italian", "Spanish and French"], ans: 2 }
          ]
        }
      ]
    },
    {
      id: "listening",
      partLabel: "Part 5",
      title: "Listening",
      practiceLinks: [
        { label: "Practice Rob and Keiko →", href: "../listen-rob-keiko/" },
        { label: "Practice True or False →", href: "../listen-true-false/" }
      ],
      blocks: [
        {
          type: "mcq",
          id: "u5_l1",
          shortTitle: "Rob & Keiko",
          title: "9. Listen to Rob and Keiko. Choose the correct person.",
          audio: { url: "https://cdn.imgurl.ir/uploads/t47509_.mp3", label: "Unit 5 · Rob & Keiko" },
          cols: 2,
          items: [
            { id: "rk_1", q: "I have a traditional English breakfast when I'm in a hotel.", opts: ["Rob", "Keiko"], ans: 0 },
            { id: "rk_2", q: "I usually have toast and coffee.", opts: ["Rob", "Keiko"], ans: 0 },
            { id: "rk_3", q: "I like healthy food.", opts: ["Rob", "Keiko"], ans: 1 },
            { id: "rk_4", q: "I usually have fruit for breakfast.", opts: ["Rob", "Keiko"], ans: 1 },
            { id: "rk_5", q: "My parents usually have soup, rice and vegetables for breakfast.", opts: ["Rob", "Keiko"], ans: 1 }
          ]
        },
        {
          type: "mcq",
          id: "u5_l2",
          shortTitle: "True or False",
          title: "10. Listen to five conversations. Choose True or False.",
          audio: { url: "https://cdn.imgurl.ir/uploads/a78835_.mp3", label: "Unit 5 · Conversations" },
          cols: 2,
          items: [
            { id: "tf_1", q: "The woman is late for her flight.", opts: ["True", "False"], ans: 1 },
            { id: "tf_2", q: "The man has chicken for lunch.", opts: ["True", "False"], ans: 1 },
            { id: "tf_3", q: "The man and woman usually go to the gym after work.", opts: ["True", "False"], ans: 0 },
            { id: "tf_4", q: "The man is hungry.", opts: ["True", "False"], ans: 1 },
            { id: "tf_5", q: "The woman is on vacation.", opts: ["True", "False"], ans: 0 }
          ]
        }
      ]
    }
  ]
};

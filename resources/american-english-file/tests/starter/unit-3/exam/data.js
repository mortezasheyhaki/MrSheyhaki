window.UNIT_EXAM_CONFIG = {
  examGameId: "starter-u3-full-exam",
  unitLabel: "Unit 3 Exam",
  eyebrow: "AEF Starter · File Test 3 A",
  title: "Unit 3 Complete Exam",
  sidebarTitle: "File Test 3 · Unit 3",
  backHref: "../",
  sections: [
    {
      id: "grammar",
      partLabel: "Part 1",
      title: "Grammar",
      practiceLinks: [
        { label: "Practice Choose Correct Word →", href: "../choose-correct-word/" }
      ],
      blocks: [
        {
          type: "inline-choice",
          id: "u3_g1",
          shortTitle: "Choose Correct Word",
          title: "1. Choose the correct word.",
          subtitle: "Tap the singular, plural, or article form that completes each sentence.",
          items: [
            { id: "g1_1", lines: [{ before: "They’re his", after: "." }], opts: ["book", "books"], ans: "books", hint: "Singular or plural" },
            { id: "g1_2", lines: [{ before: "It’s not my", after: "." }], opts: ["coat", "coats"], ans: "coat", hint: "Singular or plural" },
            { id: "g1_3", lines: [{ before: "They’re", after: "." }], opts: ["watchs", "watches"], ans: "watches", hint: "Spelling · plural" },
            { id: "g1_4", lines: [{ before: "Where are the", after: "?" }], opts: ["dictionary", "dictionaries"], ans: "dictionaries", hint: "Singular or plural" },
            { id: "g1_5", lines: [{ before: "It’s", after: "ID card." }], opts: ["an", "a"], ans: "an", hint: "a / an" },
            { id: "g1_6", lines: [{ before: "It’s", after: "umbrella." }], opts: ["an", "a"], ans: "an", hint: "a / an" },
            { id: "g1_7", lines: [{ before: "They’re his", after: "." }], opts: ["bag", "bags"], ans: "bags", hint: "Singular or plural" }
          ]
        }
      ]
    },
    {
      id: "vocabulary",
      partLabel: "Part 2",
      shortTitle: "Vocab & Practical",
      title: "Vocabulary & Practical English",
      practiceLinks: [
        { label: "Practice Words in the Box →", href: "../words-in-the-box/" },
        { label: "Practice Odd One Out →", href: "../odd-one-out/" },
        { label: "Practice Café Dialogue →", href: "../cafe-dialogue/" }
      ],
      blocks: [
        {
          type: "bank-match",
          id: "u3_v1",
          shortTitle: "Words in the Box",
          title: "2. Complete the sentences with words from the box.",
          subtitle: "One word in the box is not needed.",
          bank: ["photo", "passport", "sunglasses", "phone", "bag", "key"],
          items: [
            { id: "wb_1", lines: [{ spk: "A", before: "What’s in your", after: "?" }, { spk: "B", text: "I have my wallet and my keys." }], ans: "bag" },
            { id: "wb_2", lines: [{ before: "Excuse me. Can I see your", after: "or ID card, please?" }], ans: "passport" },
            { id: "wb_3", lines: [{ spk: "A", before: "Excuse me. Can you take a", after: "for us?" }, { spk: "B", text: "Yes. Sure." }, { spk: "A", text: "Here’s my camera. Just press this button." }], ans: "photo" },
            { id: "wb_4", lines: [{ spk: "A", before: "You’re in room 115. Here’s your", after: "." }, { spk: "B", text: "Thank you." }], ans: "key" },
            { id: "wb_5", lines: [{ spk: "A", before: "How much are the", after: "?" }, { spk: "B", text: "They’re £18.50." }], ans: "sunglasses" }
          ]
        },
        {
          type: "mcq",
          id: "u3_v2",
          shortTitle: "Odd One Out",
          title: "3. Choose the odd word out.",
          subtitle: "Tap the word that does not belong in each group.",
          cols: 2,
          items: [
            { id: "ooo_1", q: "Group 1", opts: ["phone", "laptop", "camera", "sunglasses"], ans: 3 },
            { id: "ooo_2", q: "Group 2", opts: ["student", "credit card", "mobile phone", "key ring"], ans: 0 },
            { id: "ooo_3", q: "Group 3", opts: ["credit card", "ID card", "photo", "umbrella"], ans: 3 },
            { id: "ooo_4", q: "Group 4", opts: ["photo", "cap", "scarf", "T-shirt"], ans: 0 },
            { id: "ooo_5", q: "Group 5", opts: ["purse", "teddy", "wallet", "credit card"], ans: 1 }
          ]
        },
        {
          type: "bank-match",
          id: "u3_pe",
          shortTitle: "Café Dialogue",
          title: "4. Complete the café dialogue with words from the box.",
          bank: ["much", "else", "please", "pounds", "Here"],
          items: [
            { id: "cd_1", lines: [{ spk: "Waiter", text: "Hi. Welcome to Emma’s Café." }, { spk: "Woman", before: "Hi. A tuna sandwich,", after: "." }], ans: "please" },
            { id: "cd_2", lines: [{ spk: "Waiter", before: "Anything", after: "?" }], ans: "else" },
            { id: "cd_3", lines: [{ spk: "Woman", before: "No, thanks. How", after: "is it?" }], ans: "much" },
            { id: "cd_4", lines: [{ spk: "Waiter", before: "It’s two", after: "and 75 pence, please." }], ans: "pounds" },
            { id: "cd_5", lines: [{ spk: "Woman", before: "", after: "you are." }], ans: "Here" }
          ]
        }
      ]
    },
    {
      id: "writing",
      partLabel: "Part 3",
      shortTitle: "Writing · AI Graded",
      title: "Writing · AI Graded",
      practiceLinks: [
        { label: "Practice Answer Questions →", href: "../answer-the-questions/" }
      ],
      blocks: [
        {
          type: "writing-ai",
          id: "u3_w",
          unitId: "unit-3",
          shortTitle: "Personal Possessions",
          title: "5. Answer the questions with complete sentences.",
          subtitle: "Pay attention to singular (“It’s…”) vs. plural (“They’re…” for keys).",
          groups: [
            {
              example: "Where’s your wallet? → <strong>It’s in my bag.</strong>",
              items: [
                { id: "w1_1", q: "What are three things in your bag or pocket?", hint: "I have a …, …, and … in my bag.", model: "I have a phone, keys, and a wallet in my bag." },
                { id: "w1_2", q: "How much is a Coke at a restaurant?", hint: "It’s …", model: "It’s two dollars." },
                { id: "w1_3", q: "Where is your phone charger?", hint: "It’s … (singular)", model: "It’s in my bag." },
                { id: "w1_4", q: "Where are your keys?", hint: "They’re … (plural)", model: "They’re in my pocket." },
                { id: "w1_5", q: "Where is your ID card?", hint: "It’s … (singular)", model: "It’s in my wallet." }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "listening",
      partLabel: "Part 4",
      title: "Listening",
      practiceLinks: [
        { label: "Practice Airport True/False →", href: "../airport-true-false/" },
        { label: "Practice Five Conversations →", href: "../listen-conversations/" }
      ],
      blocks: [
        {
          type: "mcq",
          id: "u3_l1",
          shortTitle: "Airport True/False",
          title: "6. Listen to Andy at the airport. Choose True or False.",
          audio: { url: "https://cdn.imgurl.ir/uploads/m62947_.mp3", label: "Unit 3 · Airport Audio" },
          cols: 2,
          items: [
            { id: "atf_1", q: "Andy’s passport is in his pocket.", opts: ["True", "False"], ans: 0 },
            { id: "atf_2", q: "His house keys are in the bag.", opts: ["True", "False"], ans: 0 },
            { id: "atf_3", q: "His wallet is in the bag.", opts: ["True", "False"], ans: 0 },
            { id: "atf_4", q: "His mobile phone is in the bag.", opts: ["True", "False"], ans: 1 },
            { id: "atf_5", q: "His glasses are in the bag.", opts: ["True", "False"], ans: 0 }
          ]
        },
        {
          type: "mcq",
          id: "u3_l2",
          shortTitle: "Five Conversations",
          title: "7. Listen to five conversations. Choose A, B, or C.",
          audio: { url: "https://cdn.imgurl.ir/uploads/f15086_.mp3", label: "Unit 3 · Conversations Audio" },
          cols: 3,
          items: [
            { id: "lc_1", q: "The woman wants to buy …", opts: ["a T-shirt", "a football scarf", "a football shirt"], ans: 0 },
            { id: "lc_2", q: "The chicken sandwich is …", opts: ["£5.15", "£5.50", "£7.50"], ans: 1 },
            { id: "lc_3", q: "The man’s glasses are …", opts: ["in his bag", "on the table", "in his pocket"], ans: 1 },
            { id: "lc_4", q: "The woman has …", opts: ["a coffee with milk", "a tea with milk", "a tea and no milk"], ans: 2 },
            { id: "lc_5", q: "The big caps are …", opts: ["£2.99", "£4.99", "£5.99"], ans: 1 }
          ]
        }
      ]
    }
  ]
};

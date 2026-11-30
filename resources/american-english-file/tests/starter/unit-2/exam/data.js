window.UNIT_EXAM_CONFIG = {
  examGameId: "starter-u2-full-exam",
  unitLabel: "Unit 2 Exam",
  eyebrow: "AEF Starter · File Test 2 A",
  title: "Unit 2 Complete Exam",
  sidebarTitle: "File Test 2 · Unit 2",
  backHref: "../",
  sections: [
    {
      id: "grammar",
      partLabel: "Part 1",
      title: "Grammar",
      practiceLinks: [
        { label: "Practice Underline Word →", href: "../underline-correct-word/" },
        { label: "Practice Complete Questions →", href: "../complete-questions/" }
      ],
      blocks: [
        {
          type: "inline-choice",
          id: "u2_g1",
          shortTitle: "Underline Correct Word",
          title: "1. Choose the correct word(s).",
          subtitle: "Tap the correct word in each sentence or dialogue.",
          items: [
            { id: "g1_1", lines: [{ before: "Are", after: "Italian?" }], opts: ["he", "they"], ans: "they" },
            { id: "g1_2", lines: [{ before: "", after: "from Canada?" }], opts: ["Are you", "You are"], ans: "Are you" },
            { id: "g1_3", lines: [{ before: "", after: "aren’t Canadian." }, { text: "Tom is from the US, and Patricia is from Mexico." }], opts: ["You", "They"], ans: "They" },
            { id: "g1_4", lines: [{ spk: "A", text: "Are you Colombian?" }, { spk: "B", before: "No, we", after: "." }], opts: ["isn’t", "aren’t"], ans: "aren’t" },
            { id: "g1_5", lines: [{ before: "They are from Japan.", after: "Japanese." }], opts: ["It’s", "They’re"], ans: "They’re" }
          ]
        },
        {
          type: "inline-choice",
          id: "u2_g2",
          shortTitle: "Complete Questions",
          title: "2. Complete the questions.",
          subtitle: "Choose the question word or verb that completes each sentence.",
          items: [
            { id: "g2_1", lines: [{ before: "", after: "you students?" }], opts: ["Are", "Is", "Am"], ans: "Are" },
            { id: "g2_2", lines: [{ before: "", after: "old are they?" }], opts: ["How", "What", "Who"], ans: "How" },
            { id: "g2_3", lines: [{ spk: "A", before: "", after: "are you?" }, { spk: "B", text: "Fine, thanks." }], opts: ["How", "What", "Where"], ans: "How" },
            { id: "g2_4", lines: [{ spk: "A", before: "", after: "is Marco?" }, { spk: "B", text: "He’s my friend." }], opts: ["Who", "What", "Where"], ans: "Who" },
            { id: "g2_5", lines: [{ before: "", after: "’s your name?" }], opts: ["What", "Where", "How"], ans: "What" }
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
        { label: "Practice Write Numbers →", href: "../write-numbers/" },
        { label: "Practice Check Answer →", href: "../check-correct-answer/" }
      ],
      blocks: [
        {
          type: "typed",
          id: "u2_v1",
          shortTitle: "Write Numbers",
          title: "3. Write the numbers in words.",
          subtitle: "Spell each number out in English.",
          example: "24 → <strong>twenty-four</strong>",
          items: [
            { id: "vn_1", before: "75 →", placeholder: "seventy-five", acc: ["seventy-five", "seventy five"], show: "seventy-five" },
            { id: "vn_2", before: "16 →", placeholder: "sixteen", acc: ["sixteen"], show: "sixteen" },
            { id: "vn_3", before: "42 →", placeholder: "forty-two", acc: ["forty-two", "forty two"], show: "forty-two" },
            { id: "vn_4", before: "13 →", placeholder: "thirteen", acc: ["thirteen"], show: "thirteen" },
            { id: "vn_5", before: "30 →", placeholder: "thirty", acc: ["thirty"], show: "thirty" }
          ]
        },
        {
          type: "mcq",
          id: "u2_pe",
          shortTitle: "Personal Info Replies",
          title: "4. Check (✓) the correct answer.",
          subtitle: "Read each question and choose the correct response.",
          cols: 2,
          items: [
            { id: "pe_1", q: "A: What’s your cell phone number?", opts: ["K16 4PX", "555-409-6300"], ans: 1 },
            { id: "pe_2", q: "A: What’s your address?", opts: ["It’s 16 Park Avenue.", "It’s room 18."], ans: 0 },
            { id: "pe_3", q: "A: What’s your zip code?", opts: ["28657", "M11 4XC"], ans: 0 },
            { id: "pe_4", q: "A: What nationality are you?", opts: ["I’m China.", "I’m Chinese."], ans: 1 },
            { id: "pe_5", q: "A: What’s your email?", opts: ["It’s molly26@mail.com.", "It’s 72 Oak Street."], ans: 0 }
          ]
        }
      ]
    },
    {
      id: "pronunciation",
      partLabel: "Part 3",
      title: "Pronunciation",
      practiceLinks: [
        { label: "Practice Same Sound →", href: "../match-same-sound/" }
      ],
      blocks: [
        {
          type: "bank-match",
          id: "u2_p1",
          shortTitle: "Same Sound",
          title: "5. Match the words with the same sound.",
          subtitle: "Tap a word in the box, then tap the matching word slot.",
          bank: ["teacher", "jazz", "house", "shower", "no"],
          items: [
            { id: "p_1", label: "Chilean", ans: "teacher" },
            { id: "p_2", label: "Argentina", ans: "jazz" },
            { id: "p_3", label: "he", ans: "house" },
            { id: "p_4", label: "Turkish", ans: "shower" },
            { id: "p_5", label: "zero", ans: "no" }
          ]
        }
      ]
    },
    {
      id: "reading",
      partLabel: "Part 4",
      title: "Reading",
      practiceLinks: [
        { label: "Practice Hotel Booking →", href: "../reading-hotel-booking/" }
      ],
      blocks: [
        {
          type: "reading-card",
          id: "u2_r_card",
          kind: "form",
          title: "Hotel Booking Form",
          subtitle: "Read carefully before answering Parts 6 & 7",
          cards: [
            {
              title: "Hotel Details",
              rows: [
                { label: "Hotel", value: "Ambassador Hotel" },
                { label: "Address", value: "14 Clark Avenue, Sunny, NY 85512" },
                { label: "Phone", value: "555-323-4938" },
                { label: "Email", value: "ambassador@mail.co.us" }
              ]
            },
            {
              title: "Guest Information",
              rows: [
                { label: "First name", value: "Alex" },
                { label: "Last name", value: "Sanchez" },
                { label: "Email", value: "a.sanchez@qcom.es" },
                { label: "Phone", value: "(03442) 45-0442" },
                { label: "Address", value: "Av H Yrigoyen 739, Entre Rios, Argentina" },
                { label: "Nationality", value: "Argentinian" },
                { label: "Passport number", value: "ZA553802" }
              ]
            }
          ]
        },
        {
          type: "bank-match",
          id: "u2_r1",
          shortTitle: "Match Booking Info",
          title: "6. Match the booking details with the words in the box.",
          bank: [
            "hotel’s address",
            "Alex’s email address",
            "nationality",
            "Alex’s phone number",
            "hotel’s phone number",
            "passport number",
            "zip code"
          ],
          items: [
            { id: "rm_1", label: "14 Clark Avenue", ans: "hotel’s address" },
            { id: "rm_2", label: "a.sanchez@qcom.es", ans: "Alex’s email address" },
            { id: "rm_3", label: "Argentinian", ans: "nationality" },
            { id: "rm_4", label: "(03442) 45-0442", ans: "Alex’s phone number" },
            { id: "rm_5", label: "555-323-4938", ans: "hotel’s phone number" },
            { id: "rm_6", label: "ZA553802", ans: "passport number" },
            { id: "rm_7", label: "85512", ans: "zip code" }
          ]
        },
        {
          type: "typed",
          id: "u2_r2",
          shortTitle: "Booking Questions",
          title: "7. Answer the questions about the booking form.",
          subtitle: "Complete each short answer using information from the form.",
          items: [
            { id: "rq_1", q: "What is the name of the hotel?", before: "It’s", placeholder: "hotel name", acc: ["Ambassador Hotel"], show: "Ambassador Hotel" },
            { id: "rq_2", q: "What street is the hotel on?", before: "It’s on", placeholder: "street name", acc: ["Clark Avenue", "14 Clark Avenue"], show: "Clark Avenue" },
            { id: "rq_3", q: "What is the hotel’s phone number?", before: "It’s", placeholder: "phone number", acc: ["555-323-4938", "5553234938"], show: "555-323-4938" },
            { id: "rq_4", q: "What is Alex’s nationality?", before: "He’s", placeholder: "nationality", acc: ["Argentinian"], show: "Argentinian" },
            { id: "rq_5", q: "What is Alex’s email address?", before: "It’s", placeholder: "email", acc: ["a.sanchez@qcom.es", "a.sanchez@gcom.es"], show: "a.sanchez@qcom.es" },
            { id: "rq_6", q: "What is the hotel’s zip code?", before: "It’s", placeholder: "zip code", acc: ["85512"], show: "85512" },
            { id: "rq_7", q: "What is Alex’s passport number?", before: "It’s", placeholder: "passport", acc: ["ZA553802"], show: "ZA553802" },
            { id: "rq_8", q: "What is the hotel’s email address?", before: "It’s", placeholder: "email", acc: ["ambassador@mail.co.us"], show: "ambassador@mail.co.us" }
          ]
        }
      ]
    },
    {
      id: "writing",
      partLabel: "Part 5",
      shortTitle: "Writing · AI Graded",
      title: "Writing · AI Graded",
      practiceLinks: [
        { label: "Practice About You Writing →", href: "../writing-about-you/" }
      ],
      blocks: [
        {
          type: "writing-ai",
          id: "u2_w",
          unitId: "unit-2",
          shortTitle: "About You",
          title: "8. Answer the questions with complete sentences.",
          subtitle: "Personal answers are accepted — be sure to write full sentences (e.g. “I’m 22 years old.”, not just “22”).",
          groups: [
            {
              heading: "Part A · About Yourself",
              example: "Where do you live? → <strong>I live in Toronto.</strong>",
              items: [
                { id: "w1_1", q: "How old are you?", hint: "Start with: I’m … / I am …", model: "I’m 22 years old." },
                { id: "w1_2", q: "Where are you from?", hint: "Start with: I’m from …", model: "I’m from Iran." },
                { id: "w1_3", q: "What’s your phone number?", hint: "Start with: It’s …", model: "It’s 555-302-4190." },
                { id: "w1_4", q: "What’s your zip code?", hint: "Start with: It’s …", model: "It’s 10025." },
                { id: "w1_5", q: "What’s your email address?", hint: "Start with: It’s …", model: "It’s sara@mail.com." }
              ]
            },
            {
              heading: "Part B · About a Male Friend or Family Member",
              example: "Who is he? → <strong>He’s my friend.</strong>",
              items: [
                { id: "w2_1", q: "What’s his name?", hint: "Start with: His name is … / He’s …", model: "His name is Ali." },
                { id: "w2_2", q: "Where is he from?", hint: "Start with: He’s from …", model: "He’s from Mexico." },
                { id: "w2_3", q: "How old is he?", hint: "Start with: He’s …", model: "He’s 28 years old." },
                { id: "w2_4", q: "Is he married?", hint: "Yes, he is. / No, he isn’t.", model: "Yes, he is. / No, he isn’t." },
                { id: "w2_5", q: "What’s his address?", hint: "Start with: His address is … / He lives …", model: "His address is 14 Oak Street." }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "listening",
      partLabel: "Part 6",
      title: "Listening",
      practiceLinks: [
        { label: "Practice Phone Booking →", href: "../listen-phone-booking/" },
        { label: "Practice Five Conversations →", href: "../listen-conversations-abc/" }
      ],
      blocks: [
        {
          type: "multi-check",
          id: "u2_l1",
          shortTitle: "Phone Booking",
          title: "9. Listen to Ibrahim book a vacation over the phone.",
          subtitle: "Check (✓) the 5 pieces of information he gives.",
          exactPick: 5,
          audio: { url: "https://cdn.imgurl.ir/uploads/l46779_.mp3", label: "Unit 2 Listening · Track" },
          items: [
            { id: "pb_1", label: "vacation country", answer: true },
            { id: "pb_2", label: "last name", answer: true },
            { id: "pb_3", label: "email address", answer: false },
            { id: "pb_4", label: "phone number", answer: true },
            { id: "pb_5", label: "passport number", answer: false },
            { id: "pb_6", label: "address", answer: false },
            { id: "pb_7", label: "credit card number", answer: true },
            { id: "pb_8", label: "nationality", answer: true }
          ]
        },
        {
          type: "mcq",
          id: "u2_l2",
          shortTitle: "Five Conversations",
          title: "10. Listen to five conversations. Choose A, B, or C.",
          audio: { url: "https://cdn.imgurl.ir/uploads/l46779_.mp3", label: "Unit 2 Listening · Track" },
          cols: 3,
          items: [
            { id: "lc_1", q: "Where are Reiko and Mei from?", opts: ["the US", "China", "Japan"], ans: 2 },
            { id: "lc_2", q: "How old is Max?", opts: ["17", "70", "18"], ans: 0 },
            { id: "lc_3", q: "What is May’s email address?", opts: ["May.Chang@super.com", "May.Yang@super.com", "May.Yang@super.co.us"], ans: 2 },
            { id: "lc_4", q: "How do you spell Robert’s last name?", opts: ["A-N-D-E-R-S-A-N", "A-N-D-E-R-S-E-N", "A-N-D-E-R-S-O-N"], ans: 1 },
            { id: "lc_5", q: "What nationality is Tomas?", opts: ["Venezuelan", "American", "Colombian"], ans: 2 }
          ]
        }
      ]
    }
  ]
};

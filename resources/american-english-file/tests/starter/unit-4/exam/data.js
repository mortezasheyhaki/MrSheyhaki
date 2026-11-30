window.UNIT_EXAM_CONFIG = {
  examGameId: "starter-u4-full-exam",
  unitLabel: "Unit 4 Exam",
  eyebrow: "AEF Starter · File Test 4",
  title: "Unit 4 Complete Exam",
  sidebarTitle: "File Test 4 · Unit 4",
  backHref: "../",
  sections: [
    {
      id: "grammar",
      partLabel: "Part 1",
      title: "Grammar",
      practiceLinks: [
        { label: "Practice Tick Sentence →", href: "../tick-correct-sentence/" },
        { label: "Practice Possessive Adjectives →", href: "../possessive-adjectives/" },
        { label: "Practice Man / Woman / Child →", href: "../man-woman-child/" }
      ],
      blocks: [
        {
          type: "mcq",
          id: "u4_g1",
          shortTitle: "Tick Correct Sentence",
          title: "1. Choose the correct sentence (A or B).",
          subtitle: "Pay attention to adjective order, plural forms, and possessives.",
          cols: 2,
          items: [
            { id: "ts_1", q: "1. Adjective before noun", opts: ["This is a restaurant expensive.", "This is an expensive restaurant."], ans: 1 },
            { id: "ts_2", q: "2. Word order", opts: ["Your children are beautiful.", "Your beautiful are children."], ans: 0 },
            { id: "ts_3", q: "3. Nationality + noun", opts: ["It’s Mexican food.", "It’s food Mexican."], ans: 0 },
            { id: "ts_4", q: "4. Plural possessive", opts: ["This is my parent’s car.", "This is my parents’ car."], ans: 1 },
            { id: "ts_5", q: "5. Adjective form", opts: ["These are olds houses.", "These are old houses."], ans: 1 },
            { id: "ts_6", q: "6. Nationality + noun", opts: ["It’s Chinese food.", "It’s food Chinese."], ans: 0 },
            { id: "ts_7", q: "7. Adjective form", opts: ["These are olds books.", "These are old books."], ans: 1 },
            { id: "ts_8", q: "8. Plural possessive", opts: ["This is my parent’s house.", "This is my parents’ house."], ans: 1 },
            { id: "ts_9", q: "9. Word order", opts: ["Your daughter is beautiful.", "Your beautiful is daughter."], ans: 0 },
            { id: "ts_10", q: "10. Adjective before noun", opts: ["This is a hotel expensive.", "This is an expensive hotel."], ans: 1 }
          ]
        },
        {
          type: "inline-choice",
          id: "u4_g2",
          shortTitle: "Possessive Adjectives",
          title: "2. Complete with the correct possessive adjective.",
          subtitle: "Choose from my, your, his, her, its, our, or their.",
          items: [
            { id: "pa_1", lines: [{ before: "They’re from Vietnam.", after: "names are Bihn and Vu." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "their" },
            { id: "pa_2", lines: [{ spk: "A", before: "What’s", after: "name?" }, { spk: "B", text: "I’m Julia. Nice to meet you." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "your" },
            { id: "pa_3", lines: [{ before: "He’s Chilean.", after: "name is Roberto." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "his" },
            { id: "pa_4", lines: [{ before: "It’s a good hotel, and", after: "restaurant is fantastic." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "its" },
            { id: "pa_5", lines: [{ before: "They’re Mexican.", after: "last name is Romero." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "their" },
            { id: "pa_6", lines: [{ before: "I know a very good restaurant in Paris.", after: "name is Café des Fleurs." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "its" },
            { id: "pa_7", lines: [{ before: "", after: "name is Tina. She’s Brazilian." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "her" },
            { id: "pa_8", lines: [{ before: "Lisa and Amy are American, but", after: "husbands are British." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "their" },
            { id: "pa_9", lines: [{ spk: "A", text: "We’re Jane and Mark Kelley. We have a reservation." }, { spk: "B", before: "You’re in room 22. This is", after: "key." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "your" },
            { id: "pa_10", lines: [{ before: "Here are", after: "coffees. The cappuccino is for you, the latte is for Tom, and the Americano is for me." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "our" },
            { id: "pa_11", lines: [{ before: "I’m Azra, and this is", after: "husband, Ahmet." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "my" },
            { id: "pa_12", lines: [{ spk: "A", text: "Are those your children?" }, { spk: "B", before: "No, they aren’t.", after: "children are over there." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: ["our", "my"] },
            { id: "pa_13", lines: [{ before: "This is my sister.", after: "name is Dani." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "her" },
            { id: "pa_14", lines: [{ before: "We have a new house.", after: "new address is 5 Green Street." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "our" },
            { id: "pa_15", lines: [{ before: "He’s American but", after: "wife is from Turkey." }], opts: ["my", "your", "his", "her", "its", "our", "their"], ans: "his" }
          ]
        },
        {
          type: "inline-choice",
          id: "u4_g3",
          shortTitle: "Man / Woman / Child",
          title: "3. Complete with man, men, woman, women, child, or children.",
          items: [
            { id: "mw_1", lines: [{ before: "My daughter. She’s two. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "child" },
            { id: "mw_2", lines: [{ before: "My son and daughter. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "children" },
            { id: "mw_3", lines: [{ before: "My brother. He’s 19. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "man" },
            { id: "mw_4", lines: [{ before: "My grandfathers. They are 75 and 80. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "men" },
            { id: "mw_5", lines: [{ before: "My sister. She’s 19. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "woman" },
            { id: "mw_6", lines: [{ before: "My brothers. They are 18 and 21. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "men" },
            { id: "mw_7", lines: [{ before: "My wife. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "woman" },
            { id: "mw_8", lines: [{ before: "My daughter. She’s four. →", after: "" }], opts: ["man", "men", "woman", "women", "child", "children"], ans: "child" }
          ]
        }
      ]
    },
    {
      id: "vocabulary",
      partLabel: "Part 2",
      title: "Vocabulary",
      practiceLinks: [
        { label: "Practice Tick Correct Answer →", href: "../tick-correct-answer/" }
      ],
      blocks: [
        {
          type: "mcq",
          id: "u4_v1",
          shortTitle: "Opposite Adjectives",
          title: "4. Check (✓) the correct reply.",
          cols: 2,
          items: [
            { id: "ta_1", q: "Are your sunglasses new?", opts: ["No, they’re small.", "No, they’re old."], ans: 1 },
            { id: "ta_2", q: "Is that an expensive phone?", opts: ["No, it’s a cheap phone.", "No, it’s a long phone."], ans: 0 },
            { id: "ta_3", q: "Is the test easy?", opts: ["No, it’s short.", "No, it’s difficult."], ans: 1 },
            { id: "ta_4", q: "Is your football shirt clean?", opts: ["No, it’s dirty.", "No, it’s ugly."], ans: 0 },
            { id: "ta_5", q: "Is that car fast?", opts: ["No, it’s slow.", "No, it’s cheap."], ans: 0 }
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
        { label: "Practice Family Questions →", href: "../family-questions/" }
      ],
      blocks: [
        {
          type: "writing-ai",
          id: "u4_w",
          unitId: "unit-4",
          shortTitle: "Family Questions",
          title: "5. Answer the questions about your family with complete sentences.",
          subtitle: "Part A is about a man in your family (use he / his). Part B is about a woman in your family (use she / her).",
          groups: [
            {
              heading: "Part A · A Man in Your Family",
              example: "Who is he? → <strong>He’s my brother.</strong>",
              items: [
                { id: "w1_1", q: "Who is he?", hint: "He’s my … (brother, father, husband, son…)", model: "He’s my brother." },
                { id: "w1_2", q: "What’s his name?", hint: "His name is …", model: "His name is David." },
                { id: "w1_3", q: "Where is he from?", hint: "He’s from …", model: "He’s from Tehran." },
                { id: "w1_4", q: "How old is he?", hint: "He’s … years old.", model: "He’s 40 years old." },
                { id: "w1_5", q: "Is he married?", hint: "Yes, he is. / No, he isn’t.", model: "Yes, he is. / No, he isn’t." }
              ]
            },
            {
              heading: "Part B · A Woman in Your Family",
              example: "Who is she? → <strong>She’s my sister.</strong>",
              items: [
                { id: "w2_1", q: "Who is she?", hint: "She’s my … (sister, mother, wife, daughter…)", model: "She’s my sister." },
                { id: "w2_2", q: "What’s her name?", hint: "Her name is …", model: "Her name is Sara." },
                { id: "w2_3", q: "Where is she from?", hint: "She’s from …", model: "She’s from Shiraz." },
                { id: "w2_4", q: "How old is she?", hint: "She’s … years old.", model: "She’s 35 years old." },
                { id: "w2_5", q: "Is she married?", hint: "Yes, she is. / No, she isn’t.", model: "Yes, she is. / No, she isn’t." }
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
        { label: "Practice Who Are the People? →", href: "../who-are-the-people/" }
      ],
      blocks: [
        {
          type: "mcq",
          id: "u4_l1",
          shortTitle: "Who Are the People?",
          title: "6. Listen to Carly talk about her family photos. Choose True or False.",
          audio: { url: "https://cdn.imgurl.ir/uploads/p0482_AEF3e_Starter_SB_4_mp3cut_net2.mp3", label: "Unit 4A · Family Audio" },
          cols: 2,
          items: [
            { id: "wp_1", q: "Paul is Carly’s brother, and he is thirty years old.", opts: ["True", "False"], ans: 0 },
            { id: "wp_2", q: "Hayley is Paul’s wife.", opts: ["True", "False"], ans: 1 },
            { id: "wp_3", q: "Shira is Carly’s sister.", opts: ["True", "False"], ans: 1 },
            { id: "wp_4", q: "Nicole and John are married.", opts: ["True", "False"], ans: 1 },
            { id: "wp_5", q: "Buddy is Carly’s dog.", opts: ["True", "False"], ans: 0 }
          ]
        }
      ]
    }
  ]
};

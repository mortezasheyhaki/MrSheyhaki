window.UNIT_EXAM_CONFIG = {
  examGameId: "starter-u10-full-exam",
  unitLabel: "Unit 10 Exam",
  eyebrow: "AEF Starter · File Test 10",
  title: "Unit 10 Complete Exam",
  sidebarTitle: "File Test 10 · Unit 10",
  backHref: "../",
  defaultForm: "A",
  forms: {
    A: {
      label: "Form A (Version 1)",
      eyebrow: "AEF Starter · File Test 10 A",
      title: "Unit 10 Complete Exam · Form A",
      sidebarTitle: "File Test 10 A · Unit 10",
      sections: [
        {
          id: "grammar",
          partLabel: "Part 1",
          title: "Grammar",
          practiceLinks: [
            { label: "Practice There is / are 1 →", href: "../there-is-are/" },
            { label: "Practice Was / Were 1 →", href: "../was-were/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u10a_g1",
              shortTitle: "There is / are",
              title: "1. Complete with there is / are or some / any.",
              items: [
                { id: "t1_1", lines: [{ before: "There", after: "great views from some of the rooms." }], opts: ["is", "are"], ans: "are" },
                { id: "t1_2", lines: [{ before: "There", after: "any people on the beach." }], opts: ["are", "aren’t"], ans: "aren’t" },
                { id: "t1_3", lines: [{ before: "There are", after: "nice pictures on the wall." }], opts: ["some", "any"], ans: "some" },
                { id: "t1_4", lines: [{ before: "Are there", after: "tables in the backyard?" }], opts: ["some", "any"], ans: "any" },
                { id: "t1_5", lines: [{ before: "There are", after: "beautiful places to visit." }], opts: ["some", "any"], ans: "some" }
              ]
            },
            {
              type: "inline-choice",
              id: "u10a_g2",
              shortTitle: "Was / Were",
              title: "2. Complete with was, wasn’t, were, or weren’t.",
              items: [
                { id: "w1_1", lines: [{ before: "", after: "he late for work this morning?" }], opts: ["Was", "Were"], ans: "Was" },
                { id: "w1_2", lines: [{ before: "We", after: "at home yesterday. We were at the swimming pool." }], opts: ["were", "weren’t"], ans: "weren’t" },
                { id: "w1_3", lines: [{ before: "Lily", after: "in class yesterday." }], opts: ["wasn’t", "weren’t"], ans: "wasn’t" },
                { id: "w1_4", lines: [{ before: "", after: "you in Brazil on vacation last year?" }], opts: ["Was", "Were"], ans: "Were" },
                { id: "w1_5", lines: [{ before: "They", after: "famous." }], opts: ["wasn’t", "weren’t"], ans: "weren’t" }
              ]
            }
          ]
        },
        {
          id: "prepositions",
          partLabel: "Part 2",
          shortTitle: "Prepositions",
          title: "Vocabulary & Prepositions",
          practiceLinks: [
            { label: "Practice In, On, Under 1 →", href: "../in-on-under/" },
            { label: "Practice In, At, On 1 →", href: "../in-at-on/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u10a_v1",
              shortTitle: "In / On / Under",
              title: "3. Complete with in, on, or under.",
              items: [
                { id: "iou1_1", lines: [{ before: "My room was", after: "the third floor of the hotel." }], opts: ["in", "on", "under"], ans: "on" },
                { id: "iou1_2", lines: [{ before: "There was a nice place to sit", after: "the trees." }], opts: ["in", "on", "under"], ans: "under" },
                { id: "iou1_3", lines: [{ before: "When I travel, I put my clothes", after: "a suitcase." }], opts: ["in", "on", "under"], ans: "in" },
                { id: "iou1_4", lines: [{ before: "Let’s meet", after: "the big clock in town." }], opts: ["in", "on", "under"], ans: "under" },
                { id: "iou1_5", lines: [{ before: "Please don’t leave your clothes", after: "the floor." }], opts: ["in", "on", "under"], ans: "on" }
              ]
            },
            {
              type: "inline-choice",
              id: "u10a_v2",
              shortTitle: "In / At / On",
              title: "4. Complete the story with in, at, or on.",
              items: [
                { id: "iao1_1", lines: [{ before: "Yuka lives in Tokyo. She works", after: "a store, but she doesn’t go to work every day." }], opts: ["in", "at", "on"], ans: "in" },
                { id: "iao1_2", lines: [{ before: "Today she isn’t at work and she isn’t", after: "home." }], opts: ["in", "at", "on"], ans: "at" },
                { id: "iao1_3", lines: [{ before: "Right now she’s", after: "a plane." }], opts: ["in", "at", "on"], ans: "on" },
                { id: "iao1_4", lines: [{ before: "She is flying to Buenos Aires to meet her boyfriend, Juan. He lives", after: "Buenos Aires." }], opts: ["in", "at", "on"], ans: "in" },
                { id: "iao1_5", lines: [{ before: "He studies medicine", after: "a university there." }], opts: ["in", "at", "on"], ans: "at" }
              ]
            }
          ]
        },
        {
          id: "listening",
          partLabel: "Part 3",
          title: "Listening",
          practiceLinks: [
            { label: "Practice Hotel T/F 1 →", href: "../listen-hotel-tf/" },
            { label: "Practice Hotel Questions 1 →", href: "../listen-hotel-questions/" }
          ],
          blocks: [
            {
              type: "mcq",
              id: "u10a_l1",
              shortTitle: "Hotel · True or False",
              title: "5. Listen to the hotel conversation. Choose True or False.",
              audio: { url: "https://cdn.imgurl.ir/uploads/q5702_.mp3", label: "Unit 10 · Hotel Check-in" },
              cols: 2,
              items: [
                { id: "ht1_1", q: "There is a view of the mountains from one room.", opts: ["True", "False"], ans: 0 },
                { id: "ht1_2", q: "There isn’t an elevator.", opts: ["True", "False"], ans: 1 },
                { id: "ht1_3", q: "The first room the woman sees is small.", opts: ["True", "False"], ans: 0 },
                { id: "ht1_4", q: "The room on the second floor has a view of the mountains.", opts: ["True", "False"], ans: 1 },
                { id: "ht1_5", q: "There are three restaurants near the hotel.", opts: ["True", "False"], ans: 0 }
              ]
            },
            {
              type: "mcq",
              id: "u10a_l2",
              shortTitle: "Hotel · Questions",
              title: "6. Listen to five conversations. Choose A, B, or C.",
              audio: { url: "https://cdn.imgurl.ir/uploads/c023295_.mp3", label: "Unit 10 · Questions Audio" },
              cols: 3,
              items: [
                { id: "hq1_1", q: "Where was the man at 7 o’clock yesterday?", opts: ["at the swimming pool", "on the bus", "at home"], ans: 2 },
                { id: "hq1_2", q: "What does the man say is fantastic in the hotel?", opts: ["the views", "the gym", "the swimming pool"], ans: 0 },
                { id: "hq1_3", q: "Where was the remote control?", opts: ["on the table", "under the table", "under the chair"], ans: 2 },
                { id: "hq1_4", q: "Where was the woman on Saturday?", opts: ["at the beach", "in the backyard", "in the park"], ans: 1 },
                { id: "hq1_5", q: "Where was Anton at 7 p.m. last night?", opts: ["at home", "at a shopping mall", "at a movie theater"], ans: 1 }
              ]
            }
          ]
        }
      ]
    },
    B: {
      label: "Form B (Version 2)",
      eyebrow: "AEF Starter · File Test 10 B",
      title: "Unit 10 Complete Exam · Form B",
      sidebarTitle: "File Test 10 B · Unit 10",
      sections: [
        {
          id: "grammar",
          partLabel: "Part 1",
          title: "Grammar",
          practiceLinks: [
            { label: "Practice There is / are 2 →", href: "../there-is-are-2/" },
            { label: "Practice Was / Were 2 →", href: "../was-were-2/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u10b_g1",
              shortTitle: "There is / are 2",
              title: "1. Complete with there is / are or some / any.",
              items: [
                { id: "t2_1", lines: [{ before: "There", after: "any people in the park." }], opts: ["are", "aren’t"], ans: "aren’t" },
                { id: "t2_2", lines: [{ before: "Are there", after: "chairs in the yard?" }], opts: ["some", "any"], ans: "any" },
                { id: "t2_3", lines: [{ before: "There are", after: "beautiful places to visit." }], opts: ["some", "any"], ans: "some" },
                { id: "t2_4", lines: [{ before: "There", after: "great views from some of the rooms." }], opts: ["is", "are"], ans: "are" },
                { id: "t2_5", lines: [{ before: "There are", after: "nice pictures on the wall." }], opts: ["some", "any"], ans: "some" }
              ]
            },
            {
              type: "inline-choice",
              id: "u10b_g2",
              shortTitle: "Was / Were 2",
              title: "2. Complete with was, wasn’t, were, or weren’t.",
              items: [
                { id: "w2_1", lines: [{ before: "He", after: "at home last night." }], opts: ["wasn’t", "weren’t"], ans: "wasn’t" },
                { id: "w2_2", lines: [{ before: "", after: "she late for work this morning?" }], opts: ["Was", "Were"], ans: "Was" },
                { id: "w2_3", lines: [{ before: "", after: "you in China on vacation last year?" }], opts: ["Was", "Were"], ans: "Were" },
                { id: "w2_4", lines: [{ before: "They", after: "on a bus yesterday." }], opts: ["were", "wasn’t"], ans: "were" },
                { id: "w2_5", lines: [{ before: "Alejandra", after: "in class on Tuesday." }], opts: ["wasn’t", "weren’t"], ans: "wasn’t" }
              ]
            }
          ]
        },
        {
          id: "prepositions",
          partLabel: "Part 2",
          shortTitle: "Prepositions",
          title: "Vocabulary & Prepositions",
          practiceLinks: [
            { label: "Practice In, On, Under 2 →", href: "../in-on-under-2/" },
            { label: "Practice In, At, On 2 →", href: "../in-at-on-2/" }
          ],
          blocks: [
            {
              type: "inline-choice",
              id: "u10b_v1",
              shortTitle: "In / On / Under 2",
              title: "3. Complete with in, on, or under.",
              items: [
                { id: "iou2_1", lines: [{ before: "When I go on vacation, I pack my clothes", after: "a suitcase." }], opts: ["in", "on", "under"], ans: "in" },
                { id: "iou2_2", lines: [{ before: "Please don’t leave your clothes", after: "the floor." }], opts: ["in", "on", "under"], ans: "on" },
                { id: "iou2_3", lines: [{ before: "There was a nice place to sit", after: "the trees." }], opts: ["in", "on", "under"], ans: "under" },
                { id: "iou2_4", lines: [{ before: "My room was", after: "the second floor of the hotel." }], opts: ["in", "on", "under"], ans: "on" },
                { id: "iou2_5", lines: [{ before: "Let’s meet", after: "the big clock in town." }], opts: ["in", "on", "under"], ans: "under" }
              ]
            },
            {
              type: "inline-choice",
              id: "u10b_v2",
              shortTitle: "In / At / On 2",
              title: "4. Complete the story with in, at, or on.",
              items: [
                { id: "iao2_1", lines: [{ before: "Paula lives in Lima, Peru. She works", after: "a university, but she doesn’t go to work every day." }], opts: ["in", "at", "on"], ans: "at" },
                { id: "iao2_2", lines: [{ before: "Sometimes she works", after: "home." }], opts: ["in", "at", "on"], ans: "at" },
                { id: "iao2_3", lines: [{ before: "There’s a small room next to her bedroom and she works", after: "this room." }], opts: ["in", "at", "on"], ans: "in" },
                { id: "iao2_4", lines: [{ before: "Paula isn’t at home right now. She’s", after: "a bus." }], opts: ["in", "at", "on"], ans: "on" },
                { id: "iao2_5", lines: [{ before: "She wants to meet some friends", after: "the bus stop downtown." }], opts: ["in", "at", "on"], ans: "at" }
              ]
            }
          ]
        },
        {
          id: "listening",
          partLabel: "Part 3",
          title: "Listening",
          practiceLinks: [
            { label: "Practice Hotel T/F 2 →", href: "../listen-hotel-tf-2/" },
            { label: "Practice Hotel Questions 2 →", href: "../listen-hotel-questions-2/" }
          ],
          blocks: [
            {
              type: "mcq",
              id: "u10b_l1",
              shortTitle: "Hotel · True or False 2",
              title: "5. Listen to the hotel conversation. Choose True or False.",
              audio: { url: "https://cdn.imgurl.ir/uploads/q5702_.mp3", label: "Unit 10 · Hotel Check-in" },
              cols: 2,
              items: [
                { id: "ht2_1", q: "There is a view of the mountains from the room on the third floor.", opts: ["True", "False"], ans: 0 },
                { id: "ht2_2", q: "The woman needs a family room.", opts: ["True", "False"], ans: 0 },
                { id: "ht2_3", q: "There is a view from the family room.", opts: ["True", "False"], ans: 1 },
                { id: "ht2_4", q: "There’s a bath in the bathroom.", opts: ["True", "False"], ans: 1 },
                { id: "ht2_5", q: "There is a fast-food restaurant near the hotel.", opts: ["True", "False"], ans: 0 }
              ]
            },
            {
              type: "mcq",
              id: "u10b_l2",
              shortTitle: "Hotel · Questions 2",
              title: "6. Listen to five conversations. Choose A, B, or C.",
              audio: { url: "https://cdn.imgurl.ir/uploads/c023295_.mp3", label: "Unit 10 · Questions Audio" },
              cols: 3,
              items: [
                { id: "hq2_1", q: "Where was the man at 5 o’clock yesterday?", opts: ["at the swimming pool", "on the bus", "at home"], ans: 0 },
                { id: "hq2_2", q: "What does the man say is near the hotel?", opts: ["a gym", "a swimming pool", "a park"], ans: 2 },
                { id: "hq2_3", q: "Where was the remote control?", opts: ["on the table", "under the chair", "under the table"], ans: 1 },
                { id: "hq2_4", q: "Where was the man on Saturday?", opts: ["at the beach", "in the backyard", "in the park"], ans: 2 },
                { id: "hq2_5", q: "Where was Anton at 8:30 p.m. last night?", opts: ["at home", "at a shopping mall", "at a movie theater"], ans: 2 }
              ]
            }
          ]
        }
      ]
    }
  }
};

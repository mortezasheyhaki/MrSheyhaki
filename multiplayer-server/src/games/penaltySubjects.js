/* Penalty Shootout – SUBJECTS (server copy, generated from multiplayer/penalty-shootout/subjects.js; keep both in sync).
   Penalty Shootout – SUBJECTS (question banks).
   To add a subject: copy one block below, change the text, and add it to the list.
   Each question needs:
     q      the question or sentence shown to the player
     answer the one right answer (shown on a chip)
     wrong  a list of wrong answers (the game picks some of them at random)
     hint   (optional) a small extra line under the question
     prompt (optional) a line above this question that overrides the subject prompt
     type   "write" for a writing box: the player types the answer instead of tapping a chip.
            answer   the answer shown when it is wrong (write it as the model answer)
            answers  (optional) every accepted spelling/form, e.g. ["aren't playing", "are not playing"]
            strict   (optional) true = capitals and punctuation must match exactly (sentence reordering)
            Without type, a question uses chips: the right answer plus the wrong ones.
   Subject settings:
     id     a short unique name (letters, numbers, dashes)
     title  the name on the subject card          emoji  the icon on the card
     tag    the small label (book · unit · skill)
     prompt the line above the question           chips  how many answer chips to show (2–4)
*/
export const PS_SUBJECTS = [
  {
    id: "t2t1-u07-home",
    title: "Home vocabulary",
    tag: "Teen2Teen 1 · Unit 7",
    emoji: "🏠",
    prompt: "Which one is it?",
    chips: 3,
    questions: [
      {"q": "You sleep in this room.", "answer": "a bedroom", "wrong": ["a kitchen", "a bathroom", "a living room"]},
      {"q": "You take a shower or a bath in this room.", "answer": "a bathroom", "wrong": ["a bedroom", "a kitchen", "a living room"]},
      {"q": "You watch TV and relax with your family in this room.", "answer": "a living room", "wrong": ["a kitchen", "a bathroom"]},
      {"q": "You cook food in this room.", "answer": "a kitchen", "wrong": ["a bedroom", "a bathroom", "a living room"]},
      {"q": "You do your homework at this piece of furniture.", "answer": "a desk", "wrong": ["a bed", "a sofa"]},
      {"q": "You sleep on this every night.", "answer": "a bed", "wrong": ["a desk", "a chair", "a fridge", "a bathtub"]},
      {"q": "You stand under this to wash your body.", "answer": "a shower", "wrong": ["a toilet", "a desk", "a fridge", "a chair"]},
      {"q": "You fill this with water and sit in it to get clean.", "answer": "a bathtub", "wrong": ["a desk", "a sofa", "a chair", "a fridge"]},
      {"q": "You sit on this when you use the toilet.", "answer": "a toilet", "wrong": ["a fridge", "a desk", "a shower", "a bathtub"]},
      {"q": "You sit on this soft seat in the living room.", "answer": "a sofa", "wrong": ["a desk", "a fridge", "a bathtub", "a toilet"]},
      {"q": "You sit on this at a table or a desk.", "answer": "a chair", "wrong": ["a fridge", "a bed", "a shower", "a sink"]},
      {"q": "You keep food and drinks cold in this.", "answer": "a fridge", "wrong": ["a desk", "a chair", "a sofa", "a bed"]},
      {"q": "You wash your hands in this.", "answer": "a sink", "wrong": ["a bed", "a sofa", "a fridge", "a desk", "a chair"]}
    ]
  },
  {
    id: "t2t1-u12-should",
    title: "Should or shouldn't?",
    tag: "Teen2Teen 1 · Unit 12",
    emoji: "👍",
    prompt: "Choose the correct answer.",
    chips: 2,
    questions: [
      {"q": "Should I visit the museum today?", "hint": "It is closed on Mondays.", "answer": "No, you shouldn't.", "wrong": ["Yes, you should."]},
      {"q": "Should she buy that expensive dress?", "hint": "It costs too much money.", "answer": "No, she shouldn't.", "wrong": ["Yes, she should."]},
      {"q": "Should they travel to the mountains in winter?", "hint": "It is very cold and snowy there.", "answer": "No, they shouldn't.", "wrong": ["Yes, they should."]},
      {"q": "Should we take an umbrella to London?", "hint": "It rains a lot there in the spring.", "answer": "Yes, we should.", "wrong": ["No, we shouldn't."]},
      {"q": "Should he eat the spicy soup?", "hint": "He doesn't like hot food.", "answer": "No, he shouldn't.", "wrong": ["Yes, he should."]},
      {"q": "Should I call a taxi to the airport?", "hint": "The airport is very far from here.", "answer": "Yes, you should.", "wrong": ["No, you shouldn't."]},
      {"q": "Should my parents book a hotel room?", "hint": "All the good hotels are full this weekend.", "answer": "Yes, they should.", "wrong": ["No, they shouldn't."]},
      {"q": "Should we swim in the ocean right now?", "hint": "The water is very cold and dangerous today.", "answer": "No, we shouldn't.", "wrong": ["Yes, we should."]},
      {"q": "Should I try the local street food?", "hint": "The food here is famous and delicious!", "answer": "Yes, you should.", "wrong": ["No, you shouldn't."]},
      {"q": "Should she go to the party tonight?", "hint": "She has a big exam tomorrow morning.", "answer": "No, she shouldn't.", "wrong": ["Yes, she should."]}
    ]
  },
  {
    id: "present-continuous",
    title: "Present Continuous",
    tag: "Grammar · Present continuous",
    emoji: "🏃",
    prompt: "Choose the correct answer.",
    chips: 3,
    questions: [
      {q: "She ____ reading a book.", answer: "is", wrong: ["am", "are"], prompt: "Choose the correct “be” verb."},
      {q: "They ____ playing football.", answer: "are", wrong: ["am", "is"], prompt: "Choose the correct “be” verb."},
      {q: "I ____ doing my homework.", answer: "am", wrong: ["is", "are"], prompt: "Choose the correct “be” verb."},
      {q: "He ____ watching TV.", answer: "is", wrong: ["am", "are"], prompt: "Choose the correct “be” verb."},
      {q: "We ____ cooking dinner.", answer: "are", wrong: ["am", "is"], prompt: "Choose the correct “be” verb."},
      {q: "You ____ listening to music.", answer: "are", wrong: ["am", "is"], prompt: "Choose the correct “be” verb."},
      {q: "The cat ____ sleeping on the sofa.", answer: "is", wrong: ["am", "are"], prompt: "Choose the correct “be” verb."},
      {q: "My friends ____ coming to my house.", answer: "are", wrong: ["am", "is"], prompt: "Choose the correct “be” verb."},
      {q: "It ____ raining outside.", answer: "is", wrong: ["am", "are"], prompt: "Choose the correct “be” verb."},
      {q: "The children ____ drawing pictures.", answer: "are", wrong: ["am", "is"], prompt: "Choose the correct “be” verb."},
      {q: "make → ____", answer: "making", wrong: ["makeing"], prompt: "Choose the correct -ing form."},
      {q: "run → ____", answer: "running", wrong: ["runing"], prompt: "Choose the correct -ing form."},
      {q: "sit → ____", answer: "sitting", wrong: ["siting"], prompt: "Choose the correct -ing form."},
      {q: "write → ____", answer: "writing", wrong: ["writeing"], prompt: "Choose the correct -ing form."},
      {q: "swim → ____", answer: "swimming", wrong: ["swiming"], prompt: "Choose the correct -ing form."},
      {q: "come → ____", answer: "coming", wrong: ["comeing"], prompt: "Choose the correct -ing form."},
      {q: "get → ____", answer: "getting", wrong: ["geting"], prompt: "Choose the correct -ing form."},
      {q: "dance → ____", answer: "dancing", wrong: ["danceing"], prompt: "Choose the correct -ing form."},
      {q: "stop → ____", answer: "stopping", wrong: ["stoping"], prompt: "Choose the correct -ing form."},
      {q: "lie → ____", answer: "lying", wrong: ["lieing"], prompt: "Choose the correct -ing form."},
      {type: "write", q: "play → ____", answer: "playing", prompt: "Write the -ing form.", answers: ["playing"]},
      {type: "write", q: "read → ____", answer: "reading", prompt: "Write the -ing form.", answers: ["reading"]},
      {type: "write", q: "begin → ____", answer: "beginning", prompt: "Write the -ing form.", answers: ["beginning"]},
      {type: "write", q: "take → ____", answer: "taking", prompt: "Write the -ing form.", answers: ["taking"]},
      {type: "write", q: "shop → ____", answer: "shopping", prompt: "Write the -ing form.", answers: ["shopping"]},
      {type: "write", q: "study → ____", answer: "studying", prompt: "Write the -ing form.", answers: ["studying"]},
      {type: "write", q: "clap → ____", answer: "clapping", prompt: "Write the -ing form.", answers: ["clapping"]},
      {type: "write", q: "ride → ____", answer: "riding", prompt: "Write the -ing form.", answers: ["riding"]},
      {type: "write", q: "fly → ____", answer: "flying", prompt: "Write the -ing form.", answers: ["flying"]},
      {type: "write", q: "put → ____", answer: "putting", prompt: "Write the -ing form.", answers: ["putting"]},
      {type: "write", q: "have → ____", answer: "having", prompt: "Write the -ing form.", answers: ["having"]},
      {type: "write", q: "travel → ____", answer: "travelling", prompt: "Write the -ing form.", answers: ["travelling", "traveling"]},
      {type: "write", q: "Look! The dog is ____ its food.", answer: "eating", prompt: "Write the correct verb in the -ing form.", hint: "Word box: eat · swim · study · wait · build"},
      {type: "write", q: "My brother is ____ for the bus right now.", answer: "waiting", prompt: "Write the correct verb in the -ing form.", hint: "Word box: eat · swim · study · wait · build"},
      {type: "write", q: "They are ____ a sandcastle on the beach.", answer: "building", prompt: "Write the correct verb in the -ing form.", hint: "Word box: eat · swim · study · wait · build"},
      {type: "write", q: "She is ____ for her exam at the moment.", answer: "studying", prompt: "Write the correct verb in the -ing form.", hint: "Word box: eat · swim · study · wait · build"},
      {type: "write", q: "We are ____ in the pool today.", answer: "swimming", prompt: "Write the correct verb in the -ing form.", hint: "Word box: eat · swim · study · wait · build"},
      {type: "write", q: "is / She / dinner / cooking / .", answer: "She is cooking dinner.", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "playing / are / The kids / outside / .", answer: "The kids are playing outside.", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "am / I / to music / listening / .", answer: "I am listening to music.", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "not / He / sleeping / is / .", answer: "He is not sleeping.", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "are / We / not / working / today / .", answer: "We are not working today.", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "isn't / She / TV / watching / .", answer: "She isn't watching TV.", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "you / Are / coming / to the party / ?", answer: "Are you coming to the party?", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "is / What / doing / he / ?", answer: "What is he doing?", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "they / Are / playing / tennis / ?", answer: "Are they playing tennis?", prompt: "Put the words in order. Remember capital letters and punctuation.", strict: true},
      {type: "write", q: "She ____ ____ (read) a magazine right now.", answer: "is reading", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["is reading"]},
      {type: "write", q: "They ____ ____ (not / play) video games at the moment.", answer: "aren't playing", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["aren't playing", "are not playing"]},
      {type: "write", q: "____ you ____ (study) for the test?", answer: "Are you studying", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["Are you studying"]},
      {type: "write", q: "We ____ ____ (wait) for the train.", answer: "are waiting", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["are waiting"]},
      {type: "write", q: "He ____ ____ (not / listen) to the teacher.", answer: "isn't listening", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["isn't listening", "is not listening"]},
      {type: "write", q: "____ she ____ (work) in the garden?", answer: "Is she working", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["Is she working"]},
      {type: "write", q: "I ____ ____ (write) an email to my friend.", answer: "am writing", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["am writing"]},
      {type: "write", q: "The baby ____ ____ (not / sleep) right now.", answer: "isn't sleeping", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["isn't sleeping", "is not sleeping"]},
      {type: "write", q: "____ they ____ (come) to the meeting?", answer: "Are they coming", prompt: "Fill in the blanks. Write the verb forms (positive, negative or question).", answers: ["Are they coming"]}
    ]
  },
  {
    id: "present-continuous-vs-simple-present",
    title: "Present Continuous vs Simple Present",
    tag: "Grammar · Mixed contrast",
    emoji: "⚡",
    prompt: "Choose the correct answer.",
    chips: 3,
    questions: [
      {q: "Which of these words isn't used with the present simple?", answer: "now", wrong: ["always", "never"]},
      {q: "Which time word isn't used with the present continuous?", answer: "Sometimes", wrong: ["Today", "Now"]},
      {q: "Where ____ you going right now?", answer: "are", wrong: ["do", "is"]},
      {q: "I can't talk right now because I ____ lunch.", answer: "am having", wrong: ["have", "having"]},
      {q: "I usually ____ jeans, but today I ____ jeans.", answer: "wear / am not wearing", wrong: ["am wearing / don't wear", "wear / don't wear"]},
      {q: "Emmanuelle and Fred ____ Paris, so they ____ their holiday.", answer: "don't like / aren't enjoying", wrong: ["aren't liking / don't enjoy", "don't like / don't enjoy"]},
      {q: "Lilly ____ cake, but today she ____ chocolate cake.", answer: "doesn't usually eat / is eating", wrong: ["isn't usually eating / eats", "doesn't usually eat / eats"]},
      {q: "My brother and sister are making dinner ____.", answer: "at the moment", wrong: ["usually", "on Saturdays"]},
      {q: "Which sentence is correct?", answer: "I usually play football after school on Wednesdays.", wrong: ["I'm usually playing football after school on Wednesdays."]},
      {q: "Which sentence is correct?", answer: "I don't see my grandmother every day.", wrong: ["I'm not seeing my grandmother every day.", "I not see my grandmother every day."]},
      {q: "Correct this: I'm not knowing how to cook.", answer: "I don't know how to cook.", wrong: ["I'm not know how to cook.", "I not knowing how to cook."]},
      {q: "Correct this: Sarah and Michael watching a film.", answer: "Sarah and Michael are watching a film.", wrong: ["Sarah and Michael is watching a film.", "Sarah and Michael watch a film."]},
      {q: "Where / Lana / go to school? (every day)", answer: "Where does Lana go to school?", wrong: ["Where is Lana go to school?", "Where Lana goes to school?"]},
      {q: "Correct this: Who are George live with?", answer: "Who does George live with?", wrong: ["Who is George live with?", "Who George lives with?"]},
      {q: "I'm not in the office today, because ____.", answer: "I'm visiting my aunt.", wrong: ["I visiting my aunt.", "I visit my aunt."]},
      {q: "Which sentence has the correct negative form?", answer: "He isn't wearing a jacket.", wrong: ["He doesn't wearing a jacket.", "He not is wearing a jacket."]},
      {type: "write", q: "I can't talk right now because I ____ (do) my homework.", answer: "am doing", answers: ["am doing", "'m doing"], prompt: "Write the missing verb form."},
      {type: "write", q: "Where ____ your friends going right now?", answer: "are", answers: ["are"], prompt: "Write the missing word."},
      {type: "write", q: "Correct the mistake: What is your friends doing?", answer: "What are your friends doing?", answers: ["What are your friends doing?", "What are your friends doing"]},
      {type: "write", q: "Correct the mistake: I'm not understanding this exercise.", answer: "I don't understand this exercise.", answers: ["I don't understand this exercise.", "I do not understand this exercise."]},
      {type: "write", q: "Emma and Jack ____ (not / study) right now.", answer: "aren't studying", answers: ["aren't studying", "are not studying"], prompt: "Write the negative verb form."},
      {type: "write", q: "Where / Lana / go / right now?", answer: "Where is Lana going right now?", answers: ["Where is Lana going right now?", "Where's Lana going right now?"], prompt: "Write the full question."},
      {type: "write", q: "Correct the mistake: Who are George talking to?", answer: "Who is George talking to?", answers: ["Who is George talking to?", "Who's George talking to?"], prompt: "Write the corrected question."},
      {type: "write", q: "What / you / do / right now?", answer: "What are you doing right now?", answers: ["What are you doing right now?", "What're you doing right now?"], prompt: "Make a Present Continuous question."}
    ]
  },
  {
    id: "simple-present",
    title: "Simple Present",
    tag: "Vocabulary · Do you...? & Routines",
    emoji: "📅",
    prompt: "Choose the correct verb or form.",
    chips: 3,
    questions: [
      {q: "Do you ____ in a small apartment?", answer: "live", wrong: ["watch", "drink"]},
      {q: "Do you ____ tea in the evening?", answer: "drink", wrong: ["eat", "speak"]},
      {q: "Do you ____ fruit every day?", answer: "eat", wrong: ["read", "listen"]},
      {q: "Do you ____ to rock music?", answer: "listen", wrong: ["watch", "speak"]},
      {q: "Do you ____ three languages?", answer: "speak", wrong: ["need", "live"]},
      {q: "Do you ____ breakfast with your family?", answer: "have", wrong: ["work", "go"]},
      {q: "Do you ____ shows on Netflix?", answer: "watch", wrong: ["read", "listen"]},
      {q: "Do you ____ the news on your phone?", answer: "read", wrong: ["eat", "drink"]},
      {q: "Do you ____ on weekends or in a bank?", answer: "work", wrong: ["like", "drink"]},
      {q: "Do you ____ Spanish on Saturday afternoons?", answer: "study", wrong: ["live", "have"]},
      {q: "Do you ____ to English class on Tuesdays?", answer: "go", wrong: ["watch", "need"]},
      {q: "Do you ____ new clothes or a new car?", answer: "need", wrong: ["speak", "read"]},
      {q: "Do you ____ cats or oranges?", answer: "like", wrong: ["work", "listen"]},
      {q: "Do you ____ a new house or apartment?", answer: "want", wrong: ["listen", "eat"]},
      {q: "____ you have a blue car or a tablet?", answer: "Do", wrong: ["Does", "Are"]},
      {q: "____ she drink coffee in the morning?", answer: "Does", wrong: ["Do", "Is"]},
      {q: "He ____ eat fast food every day.", answer: "doesn't", wrong: ["don't", "isn't"]},
      {q: "My sister ____ Chinese food on Fridays.", answer: "eats", wrong: ["eat", "eating"]},
      {type: "write", q: "Do you ____ brothers and sisters? / a cat or a dog?", answer: "have", answers: ["have"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"},
      {type: "write", q: "Do you ____ TV on your phone? / YouTube videos?", answer: "watch", answers: ["watch"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"},
      {type: "write", q: "Do you ____ to pop music? / to classical music?", answer: "listen", answers: ["listen"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"},
      {type: "write", q: "Do you ____ a newspaper? / magazines?", answer: "read", answers: ["read"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"},
      {type: "write", q: "Do you ____ meat? / a lot of chocolate?", answer: "eat", answers: ["eat"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"},
      {type: "write", q: "Do you ____ orange juice? / tea?", answer: "drink", answers: ["drink"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"},
      {type: "write", q: "Do you ____ Spanish? / Arabic?", answer: "speak", answers: ["speak"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"},
      {type: "write", q: "Do you ____ to a gym? / to the movies on weekends?", answer: "go", answers: ["go"], prompt: "Choose a verb from the word box.", hint: "Word box: drink · eat · go · have · listen · live · need · read · speak · watch"}
    ]
  },
  {
    id: "would-you",
    title: "Would You",
    tag: "Grammar · Would you like to...? & Why",
    emoji: "💬",
    prompt: "Choose the correct answer.",
    chips: 3,
    questions: [
      {q: "____ you like to travel around the world? Why?", answer: "Would", wrong: ["Do", "Are"]},
      {q: "Would you like ____ in a rock band? Why or why not?", answer: "to play", wrong: ["play", "playing"]},
      {q: "A: Would you like to write a book? — B: Yes, I ____! Because I love stories.", answer: "would", wrong: ["do", "am"]},
      {q: "A: Would you like to be in a movie? — B: No, I ____ like to, because I'm shy.", answer: "wouldn't", wrong: ["don't", "can't"]},
      {q: "A: Would you like to work in a restaurant? — B: Yes, because ____.", answer: "I love cooking food", wrong: ["I hate kitchens", "I don't eat dinner"]},
      {q: "A: Would you like to have a big, fast car? — B: No, I wouldn't. ____", answer: "Because gas is expensive.", wrong: ["Because I love fast cars.", "Yes, I would love to."]},
      {q: "Would you like to ____ to painting classes? Why?", answer: "go", wrong: ["going", "went"]},
      {q: "To ask for a partner's reason after 'Would you like to...?', we ask:", answer: "Why? / Why not?", wrong: ["When are you?", "Who does it?"]},
      {q: "A: Would you like to be a journalist? — B: Yes, I'd love to ____ I enjoy interviewing people.", answer: "because", wrong: ["so", "but"]},
      {q: "A: Would you like to meet a famous person? — B: Yes! ____ I want a photo with them.", answer: "Because", wrong: ["Why not", "Would"]},
      {q: "Would you like ____ Chinese? Why or why not?", answer: "to learn", wrong: ["learn", "learning"]},
      {q: "A: Would you like to play soccer for the New England Revolution? — B: Yes, because ____.", answer: "soccer is my favorite sport", wrong: ["I don't like sports", "I can't run"]},
      {q: "A: Would you like to work for a computer company? — B: No, I wouldn't, because ____.", answer: "I don't like sitting all day", wrong: ["I love coding", "computers are fun"]},
      {q: "Would you like to live in a ____ country? Why or why not?", answer: "different", wrong: ["difference", "differently"]},
      {q: "Would you like to ____ cooking lessons? Why?", answer: "take", wrong: ["taking", "took"]},
      {q: "Would you like to learn ____ a musical instrument? Why?", answer: "to play", wrong: ["play", "played"]},
      {type: "write", q: "____ you like to travel around the world? Why?", answer: "Would", answers: ["Would"], prompt: "Write the missing word."},
      {type: "write", q: "Would you like ____ ____ a book? Why or why not?", answer: "to write", answers: ["to write"], prompt: "Complete with 'to' + verb."},
      {type: "write", q: "No, I ____ like to work in a restaurant because it is stressful.", answer: "wouldn't", answers: ["wouldn't", "would not"], prompt: "Write the negative word."},
      {type: "write", q: "Yes, I would like to be a journalist ____ I love writing stories.", answer: "because", answers: ["because"], prompt: "Write the reason word (Why?)."},
      {type: "write", q: "you / Would / to / a famous person / meet / like / ?", answer: "Would you like to meet a famous person?", prompt: "Put the words in order. Remember capitals and ?.", strict: true},
      {type: "write", q: "take / Would / cooking lessons / you / to / like / ?", answer: "Would you like to take cooking lessons?", prompt: "Put the words in order. Remember capitals and ?.", strict: true}
    ]
  }
];

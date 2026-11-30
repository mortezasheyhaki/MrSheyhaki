/* Where is he/she from? – AEF Starter Unit 1B (Speak, Type & Smart Deduction) */
(function () {
  "use strict";

  var GAME_ID = "starter-1b-is-he-she";

  var CELEBS = [
    {
      id: 1,
      name: "Salma Hayek",
      country: "Mexico",
      flag: "🇲🇽",
      gender: "she",
      regionTags: ["North America", "Latin America"],
      uncertainRegions: ["South America"],
      aliases: ["mexico", "mexican"],
      clues: [
        "She is from North America, south of the United States.",
        "People speak Spanish in her country.",
        "She is a famous actress. Her country starts with M."
      ],
      photo: "https://cdn.imgurl.ir/uploads/o40057_1.png",
      photoFull: "https://cdn.imgurl.ir/uploads/w489627_1.png"
    },
    {
      id: 2,
      name: "Mark Zuckerberg",
      country: "the United States",
      flag: "🇺🇸",
      gender: "he",
      regionTags: ["North America"],
      uncertainRegions: [],
      aliases: ["the united states", "united states", "usa", "the usa", "us", "the us", "america", "u s", "u s a", "american"],
      clues: [
        "He is from North America.",
        "People speak English in his country. Think of New York and California.",
        "He started Facebook. His country is the U..."
      ],
      photo: "https://cdn.imgurl.ir/uploads/d842558_2.png",
      photoFull: "https://cdn.imgurl.ir/uploads/j657300_2.png"
    },
    {
      id: 3,
      name: "Ken Watanabe",
      country: "Japan",
      flag: "🇯🇵",
      gender: "he",
      regionTags: ["Asia", "East Asia"],
      uncertainRegions: [],
      aliases: ["japan", "japanese"],
      clues: [
        "He is from East Asia — an island country.",
        "Tokyo is the capital city of his country.",
        "He is a famous actor. His country starts with J."
      ],
      photo: "https://cdn.imgurl.ir/uploads/e283783_3.png",
      photoFull: "https://cdn.imgurl.ir/uploads/j70620_3.png"
    },
    {
      id: 4,
      name: "Eugene Trinh",
      country: "Vietnam",
      flag: "🇻🇳",
      gender: "he",
      regionTags: ["Asia", "Southeast Asia"],
      uncertainRegions: [],
      aliases: ["vietnam", "viet nam", "vietnamese"],
      clues: [
        "He is from Southeast Asia.",
        "Hanoi and Ho Chi Minh City are in his country.",
        "He was a NASA astronaut. His country starts with V."
      ],
      photo: "https://cdn.imgurl.ir/uploads/h345371_4.png",
      photoFull: "https://cdn.imgurl.ir/uploads/p866735_4.png"
    },
    {
      id: 5,
      name: "Isabel Allende",
      country: "Chile",
      flag: "🇨🇱",
      gender: "she",
      regionTags: ["South America", "Latin America"],
      uncertainRegions: [],
      aliases: ["chile", "chilean"],
      clues: [
        "She is from South America.",
        "Her country is long and narrow on the Pacific coast. People speak Spanish there.",
        "She is a famous writer. Her country starts with C."
      ],
      photo: "https://cdn.imgurl.ir/uploads/m976473_5.png",
      photoFull: "https://cdn.imgurl.ir/uploads/b105327_5.png"
    },
    {
      id: 6,
      name: "Wang Hao",
      country: "China",
      flag: "🇨🇳",
      gender: "he",
      regionTags: ["Asia", "East Asia"],
      uncertainRegions: [],
      aliases: ["china", "chinese", "prc"],
      clues: [
        "He is from East Asia.",
        "Beijing and Shanghai are in his country.",
        "He is a table tennis champion. His country starts with C."
      ],
      photo: "https://cdn.imgurl.ir/uploads/k45244_6.png",
      photoFull: "https://cdn.imgurl.ir/uploads/h943399_6.png"
    },
    {
      id: 7,
      name: "Pedro Almodóvar",
      country: "Spain",
      flag: "🇪🇸",
      gender: "he",
      regionTags: ["Europe"],
      uncertainRegions: [],
      aliases: ["spain", "spanish"],
      clues: [
        "He is from Europe.",
        "Madrid and Barcelona are in his country. People speak Spanish there.",
        "He is a famous film director. His country starts with S."
      ],
      photo: "https://cdn.imgurl.ir/uploads/j61939_7.png",
      photoFull: "https://cdn.imgurl.ir/uploads/s222546_7.png"
    },
    {
      id: 8,
      name: "Ryan Reynolds",
      country: "Canada",
      flag: "🇨🇦",
      gender: "he",
      regionTags: ["North America"],
      uncertainRegions: [],
      aliases: ["canada", "canadian"],
      clues: [
        "He is from North America, north of the United States.",
        "Toronto and Vancouver are in his country. The flag has a red maple leaf.",
        "He is a famous actor. His country starts with C."
      ],
      photo: "https://cdn.imgurl.ir/uploads/o53825_8.png",
      photoFull: "https://cdn.imgurl.ir/uploads/v646821_8.png"
    },
    {
      id: 9,
      name: "Chee-Yun",
      country: "South Korea",
      flag: "🇰🇷",
      gender: "she",
      regionTags: ["Asia", "East Asia"],
      uncertainRegions: [],
      aliases: ["south korea", "korea", "korean", "south korean", "republic of korea"],
      clues: [
        "She is from East Asia.",
        "Seoul is the capital city of her country.",
        "She is a famous violinist. Her country is South K..."
      ],
      photo: "https://cdn.imgurl.ir/uploads/p291111_9.png",
      photoFull: "https://cdn.imgurl.ir/uploads/b91968_9.png"
    },
    {
      id: 10,
      name: "Emma Watson",
      country: "England",
      flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
      gender: "she",
      regionTags: ["Europe"],
      uncertainRegions: [],
      aliases: ["england", "english", "uk", "the uk", "united kingdom", "britain", "great britain", "british"],
      clues: [
        "She is from Europe.",
        "London is the capital city of her country.",
        "She played Hermione in Harry Potter. Her country starts with E."
      ],
      photo: "https://cdn.imgurl.ir/uploads/l60550_10.png",
      photoFull: "https://cdn.imgurl.ir/uploads/i7872_10.png"
    },
    {
      id: 11,
      name: "Orhan Pamuk",
      country: "Turkey",
      flag: "🇹🇷",
      gender: "he",
      regionTags: ["Middle East"],
      uncertainRegions: ["Europe", "Asia"],
      aliases: ["turkey", "turkiye", "turkish"],
      clues: [
        "He is from a country between Europe and Asia.",
        "Istanbul is the most famous city in his country.",
        "He won the Nobel Prize for Literature. His country starts with T."
      ],
      photo: "https://cdn.imgurl.ir/uploads/x470214_11.png",
      photoFull: "https://cdn.imgurl.ir/uploads/s326902_11.png"
    },
    {
      id: 12,
      name: "Gisele Bündchen",
      country: "Brazil",
      flag: "🇧🇷",
      gender: "she",
      regionTags: ["South America", "Latin America"],
      uncertainRegions: [],
      aliases: ["brazil", "brasil", "brazilian"],
      clues: [
        "She is from South America.",
        "Rio de Janeiro is in her country. People speak Portuguese there.",
        "She is a famous supermodel. Her country starts with B."
      ],
      photo: "https://cdn.imgurl.ir/uploads/q981359_12.png",
      photoFull: "https://cdn.imgurl.ir/uploads/g29664_12.png"
    }
  ];

  var REGION_QUESTIONS = [
    { key: "region:europe", region: "Europe", q: function (g) { return "Is " + g + " from Europe?"; } },
    { key: "region:asia", region: "Asia", q: function (g) { return "Is " + g + " from Asia?"; } },
    { key: "region:north america", region: "North America", q: function (g) { return "Is " + g + " from North America?"; } },
    { key: "region:south america", region: "South America", q: function (g) { return "Is " + g + " from South America?"; } }
  ];

  var FREESTYLE_TREE = {
    he: [
      { key: "region:europe", region: "Europe", kind: "REGION", q: "Is he from Europe?" },
      { key: "region:north america", region: "North America", kind: "REGION", q: "Is he from North America?" },
      { key: "region:south america", region: "South America", kind: "REGION", q: "Is he from South America?" },
      { key: "region:asia", region: "Asia", kind: "REGION", q: "Is he from Asia?" },
      { key: "attr:actor", kind: "ATTRIBUTE", q: "Is he an actor?" },
      { key: "attr:music", kind: "ATTRIBUTE", q: "Is he a singer or musician?" },
      { key: "attr:sport", kind: "ATTRIBUTE", q: "Is he a sports player?" },
      { key: "country:the united states", targetCountry: "the United States", kind: "COUNTRY", q: "Is he from the United States?" },
      { key: "country:england", targetCountry: "England", kind: "COUNTRY", q: "Is he from England?" },
      { key: "country:spain", targetCountry: "Spain", kind: "COUNTRY", q: "Is he from Spain?" },
      { key: "country:brazil", targetCountry: "Brazil", kind: "COUNTRY", q: "Is he from Brazil?" },
      { key: "country:argentina", targetCountry: "Argentina", kind: "COUNTRY", q: "Is he from Argentina?" },
      { key: "country:canada", targetCountry: "Canada", kind: "COUNTRY", q: "Is he from Canada?" },
      { key: "country:portugal", targetCountry: "Portugal", kind: "COUNTRY", q: "Is he from Portugal?" },
      { key: "country:france", targetCountry: "France", kind: "COUNTRY", q: "Is he from France?" },
      { key: "country:south korea", targetCountry: "South Korea", kind: "COUNTRY", q: "Is he from South Korea?" },
      { key: "country:japan", targetCountry: "Japan", kind: "COUNTRY", q: "Is he from Japan?" },
      { key: "country:iran", targetCountry: "Iran", kind: "COUNTRY", q: "Is he from Iran?" }
    ],
    she: [
      { key: "region:north america", region: "North America", kind: "REGION", q: "Is she from North America?" },
      { key: "region:europe", region: "Europe", kind: "REGION", q: "Is she from Europe?" },
      { key: "region:south america", region: "South America", kind: "REGION", q: "Is she from South America?" },
      { key: "region:asia", region: "Asia", kind: "REGION", q: "Is she from Asia?" },
      { key: "attr:music", kind: "ATTRIBUTE", q: "Is she a singer or musician?" },
      { key: "attr:actor", kind: "ATTRIBUTE", q: "Is she an actor?" },
      { key: "attr:sport", kind: "ATTRIBUTE", q: "Is she a sports player?" },
      { key: "country:the united states", targetCountry: "the United States", kind: "COUNTRY", q: "Is she from the United States?" },
      { key: "country:england", targetCountry: "England", kind: "COUNTRY", q: "Is she from England?" },
      { key: "country:colombia", targetCountry: "Colombia", kind: "COUNTRY", q: "Is she from Colombia?" },
      { key: "country:brazil", targetCountry: "Brazil", kind: "COUNTRY", q: "Is she from Brazil?" },
      { key: "country:mexico", targetCountry: "Mexico", kind: "COUNTRY", q: "Is she from Mexico?" },
      { key: "country:canada", targetCountry: "Canada", kind: "COUNTRY", q: "Is she from Canada?" },
      { key: "country:spain", targetCountry: "Spain", kind: "COUNTRY", q: "Is she from Spain?" },
      { key: "country:south korea", targetCountry: "South Korea", kind: "COUNTRY", q: "Is she from South Korea?" },
      { key: "country:iran", targetCountry: "Iran", kind: "COUNTRY", q: "Is she from Iran?" }
    ]
  };

  var FREESTYLE_STARS = [
    { name: "Taylor Swift", gender: "she", region: "North America", country: "the United States", attr: "music" },
    { name: "Beyoncé", gender: "she", region: "North America", country: "the United States", attr: "music" },
    { name: "Billie Eilish", gender: "she", region: "North America", country: "the United States", attr: "music" },
    { name: "Ariana Grande", gender: "she", region: "North America", country: "the United States", attr: "music" },
    { name: "Zendaya", gender: "she", region: "North America", country: "the United States", attr: "actor" },
    { name: "Emma Watson", gender: "she", region: "Europe", country: "England", attr: "actor" },
    { name: "Adele", gender: "she", region: "Europe", country: "England", attr: "music" },
    { name: "Dua Lipa", gender: "she", region: "Europe", country: "England", attr: "music" },
    { name: "Shakira", gender: "she", region: "South America", country: "Colombia", attr: "music" },
    { name: "Gisele Bündchen", gender: "she", region: "South America", country: "Brazil", attr: "actor" },
    { name: "Salma Hayek", gender: "she", region: "North America", country: "Mexico", attr: "actor" },
    { name: "Celine Dion", gender: "she", region: "North America", country: "Canada", attr: "music" },
    { name: "Penélope Cruz", gender: "she", region: "Europe", country: "Spain", attr: "actor" },
    { name: "Jennie", gender: "she", region: "Asia", country: "South Korea", attr: "music" },
    { name: "Googoosh", gender: "she", region: "Asia", country: "Iran", attr: "music" },
    { name: "Brad Pitt", gender: "he", region: "North America", country: "the United States", attr: "actor" },
    { name: "Tom Cruise", gender: "he", region: "North America", country: "the United States", attr: "actor" },
    { name: "LeBron James", gender: "he", region: "North America", country: "the United States", attr: "sport" },
    { name: "Ed Sheeran", gender: "he", region: "Europe", country: "England", attr: "music" },
    { name: "Harry Styles", gender: "he", region: "Europe", country: "England", attr: "music" },
    { name: "Cristiano Ronaldo", gender: "he", region: "Europe", country: "Portugal", attr: "sport" },
    { name: "Kylian Mbappé", gender: "he", region: "Europe", country: "France", attr: "sport" },
    { name: "Lionel Messi", gender: "he", region: "South America", country: "Argentina", attr: "sport" },
    { name: "Neymar", gender: "he", region: "South America", country: "Brazil", attr: "sport" },
    { name: "Ryan Reynolds", gender: "he", region: "North America", country: "Canada", attr: "actor" },
    { name: "Justin Bieber", gender: "he", region: "North America", country: "Canada", attr: "music" },
    { name: "Pedro Almodóvar", gender: "he", region: "Europe", country: "Spain", attr: "actor" },
    { name: "Jungkook", gender: "he", region: "Asia", country: "South Korea", attr: "music" },
    { name: "Ken Watanabe", gender: "he", region: "Asia", country: "Japan", attr: "actor" },
    { name: "Jackie Chan", gender: "he", region: "Asia", country: "China", attr: "actor" },
    { name: "Ali Daei", gender: "he", region: "Asia", country: "Iran", attr: "sport" }
  ];

  var POSE = {
    waiting:  "https://cdn.imgurl.ir/uploads/a41577_waiting.png",
    thinking: "https://cdn.imgurl.ir/uploads/l567467_thinking.png",
    asking:   "https://cdn.imgurl.ir/uploads/y384181_asking.png",
    picking:  "https://cdn.imgurl.ir/uploads/m599486_picking.png",
    success:  "https://cdn.imgurl.ir/uploads/q30412_success.png"
  };

  var app = document.getElementById("game-app");
  if (!app) return;

  var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recognition = null;
  var ttsAudioCache = {};
  var activeAudio = null;
  var speakRequestSeq = 0;

  var mode = "start"; // start | part1 | part1-win | part2-pick | part2 | part2-win
  var secret = null;
  var usedSecrets = [];
  var guesses = 0;
  var askedCountries = [];
  var part1Done = false;
  var part2Done = false;

  var part2SubMode = "classic"; // classic | freestyle
  var playerRole = null;
  var genderHint = ""; // "" | "he" | "she"
  var remainingCandidates = [];
  var part2History = [];
  var askedQuestions = [];
  var askedKeys = [];
  var excludedRegions = [];
  var excludedCountries = [];
  var excludedNames = [];
  var confirmedRegion = "";
  var confirmedCountry = "";
  var confirmedAttr = "";
  var lastQuestion = "";
  var lastQuestionKind = "REGION";
  var lastQuestionKey = "";
  var lastTargetCountry = "";
  var lastGuessedName = "";
  var waitingForAnswer = false;
  var isBusy = false;
  var isListening = false;
  var voiceOn = true;
  var slowSpeed = false;
  var lastSpokenText = "";

  function norm(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/[^a-z0-9'\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getEndpointUrl(apiPath) {
    var h = String(location.hostname || "").toLowerCase();
    var isStatic = h === "mrsheyhaki.ir" || h === "www.mrsheyhaki.ir" || h.endsWith(".github.io");
    var savedApi = "";
    try { savedApi = String(localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
    return isStatic
      ? ((savedApi || "https://mrsheyhaki-multiplayer.onrender.com") + apiPath)
      : apiPath;
  }

  function sfxOk() {
    if (window.LASfx && window.LASfx.correct) {
      try { window.LASfx.correct(); } catch (e) {}
    }
  }

  function sfxBad() {
    if (window.LASfx && window.LASfx.wrong) {
      try { window.LASfx.wrong(); } catch (e) {}
    }
  }

  /* ---------- Pronoun & Answer Parsing Helpers ---------- */

  function detectPronoun(text) {
    var n = " " + norm(text) + " ";
    var hasShe = /\b(she|she's|shes|her|hers|woman|girl|female|actress)\b/.test(n);
    var hasHe = /\b(he|he's|hes|him|his|man|boy|male|actor)\b/.test(n);
    if (hasShe && !hasHe) return "she";
    if (hasHe && !hasShe) return "he";
    if (hasShe && hasHe) return "both";
    return "";
  }

  function parseAnswerType(text) {
    var n = " " + norm(text) + " ";
    if (!n.trim()) return "UNCLEAR";
    var hasNo = /\b(no|nope|nah|not|isn't|isnt|aren't|arent|never|wrong|false)\b/.test(n);
    var hasYes = /\b(yes|yeah|yep|yup|ya|correct|right|true|sure|definitely)\b/.test(n) ||
      (/\b(he is|she is|it is)\b/.test(n) && !/\b(isn't|isnt|not)\b/.test(n));
    if (hasNo && !hasYes) return "NO";
    if (hasYes && !hasNo) return "YES";
    if (hasNo) return "NO";
    if (hasYes) return "YES";
    return "UNCLEAR";
  }

  function matchCountryFromText(text) {
    var n = norm(text);
    if (!n) return null;
    var pairs = [];
    CELEBS.forEach(function (c) {
      c.aliases.forEach(function (alias) {
        pairs.push({ alias: norm(alias), celeb: c });
      });
    });
    pairs.sort(function (a, b) { return b.alias.length - a.alias.length; });
    for (var i = 0; i < pairs.length; i++) {
      var esc = pairs[i].alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var re = new RegExp("(?:^|\\s)" + esc + "(?:$|\\s)");
      if (re.test(n)) return pairs[i].celeb;
    }
    return null;
  }

  function enforceGenderInQuestion(q, g) {
    var gender = g === "she" ? "she" : "he";
    var text = String(q || "").trim();
    if (!text) return "";
    if (gender === "she") {
      text = text
        .replace(/\bIs he\b/g, "Is she")
        .replace(/\bis he\b/g, "is she")
        .replace(/\bHe is\b/g, "She is")
        .replace(/\bhe is\b/g, "she is")
        .replace(/\bHe's\b/g, "She's")
        .replace(/\bhe's\b/g, "she's")
        .replace(/\bHe\b/g, "She")
        .replace(/\bhe\b/g, "she")
        .replace(/\bHis\b/g, "Her")
        .replace(/\bhis\b/g, "her")
        .replace(/\bHim\b/g, "Her")
        .replace(/\bhim\b/g, "her")
        .replace(/\ba man\b/gi, "a woman");
    } else {
      text = text
        .replace(/\bIs she\b/g, "Is he")
        .replace(/\bis she\b/g, "is he")
        .replace(/\bShe is\b/g, "He is")
        .replace(/\bshe is\b/g, "he is")
        .replace(/\bShe's\b/g, "He's")
        .replace(/\bshe's\b/g, "he's")
        .replace(/\bShe\b/g, "He")
        .replace(/\bshe\b/g, "he")
        .replace(/\bHer\b/g, "His")
        .replace(/\bher\b/g, "his")
        .replace(/\ba woman\b/gi, "a man");
    }
    if (text.slice(-1) !== "?") text += "?";
    return text;
  }

  function pushUnique(arr, val) {
    if (!val) return;
    var nVal = norm(val);
    var exists = arr.some(function (x) { return norm(x) === nVal; });
    if (!exists) arr.push(val);
  }

  function hasKey(key) {
    if (!key) return false;
    var k = String(key).toLowerCase();
    return askedKeys.indexOf(k) !== -1;
  }

  function hasQuestionText(q) {
    var nq = norm(q);
    if (!nq) return false;
    return askedQuestions.some(function (x) { return norm(x) === nq; });
  }

  function isExcluded(kind, targetCountry, guessedName, qText) {
    var nq = norm(qText);
    if (kind === "COUNTRY" && targetCountry) {
      if (excludedCountries.some(function (c) { return norm(c) === norm(targetCountry); })) return true;
    }
    if (kind === "NAME" && guessedName) {
      if (excludedNames.some(function (nm) { return norm(nm) === norm(guessedName); })) return true;
    }
    if (kind === "REGION" && nq) {
      if (excludedRegions.some(function (r) { return nq.indexOf(norm(r)) !== -1; })) return true;
    }
    return false;
  }

  /* ---------- Voice & TTS (matches Unit 1A Chat + Browser Reliability) ---------- */

  var AUTOPLAY_TIP = "Tap 🔊 or Speak/Ask to hear Sam.";
  var SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
  var cachedEnglishVoice = null;
  var activeUtterance = null;
  var sharedAudio = null;
  var audioUnlocked = false;
  var serverTtsDisabled = false;
  var micSessionSeq = 0;

  function setSpeakingUi(isSpeaking) {
    var charImg = document.getElementById("ish-char");
    var replayBtn = document.getElementById("ish-replay-btn");
    if (charImg) charImg.classList.toggle("is-speaking", Boolean(isSpeaking));
    if (replayBtn) replayBtn.classList.toggle("is-speaking", Boolean(isSpeaking));
  }

  function clearAutoplayTip() {
    var el = document.getElementById("ish-tip");
    if (el && el.textContent === AUTOPLAY_TIP) {
      showTip("");
    }
  }

  function ensureSharedAudio() {
    if (sharedAudio) return sharedAudio;
    try {
      sharedAudio = new Audio();
      sharedAudio.preload = "auto";
    } catch (e) {
      sharedAudio = null;
    }
    return sharedAudio;
  }

  function unlockAudioGesture() {
    if (audioUnlocked) return;
    var el = ensureSharedAudio();
    if (!el) return;
    try {
      el.muted = true;
      el.src = SILENT_WAV;
      var p = el.play();
      if (p && typeof p.then === "function") {
        p.then(function () {
          try {
            el.pause();
            el.currentTime = 0;
          } catch (e) {}
          el.muted = false;
          audioUnlocked = true;
        }).catch(function () {
          el.muted = false;
        });
      } else {
        el.muted = false;
        audioUnlocked = true;
      }
    } catch (e) {
      el.muted = false;
    }
  }

  document.addEventListener("pointerdown", unlockAudioGesture, { passive: true });
  document.addEventListener("keydown", unlockAudioGesture, { passive: true });

  function stopSpeech() {
    speakRequestSeq += 1;
    setSpeakingUi(false);
    if (activeAudio) {
      try {
        activeAudio.onplay = null;
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (e) {}
      activeAudio = null;
    }
    if (activeUtterance) {
      try {
        activeUtterance.onstart = null;
        activeUtterance.onend = null;
        activeUtterance.onerror = null;
      } catch (e) {}
      activeUtterance = null;
    }
    if ("speechSynthesis" in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
    }
  }

  function pickBestEnglishVoice() {
    if (!("speechSynthesis" in window) || !window.speechSynthesis.getVoices) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    var enVoices = voices.filter(function (v) {
      return v && v.lang && /^en([-_]|$)/i.test(v.lang);
    });
    if (!enVoices.length) return null;

    var patterns = [
      /Microsoft.*Natural/i,
      /Google US English/i,
      /Samantha/i,
      /Ava|Allison|Jenny|Aria|Guy/i,
      /Google UK English/i,
      /Daniel|Serena/i,
      /en-US/i
    ];
    for (var i = 0; i < patterns.length; i++) {
      for (var j = 0; j < enVoices.length; j++) {
        if (patterns[i].test(enVoices[j].name + " " + enVoices[j].lang)) {
          cachedEnglishVoice = enVoices[j];
          return enVoices[j];
        }
      }
    }
    cachedEnglishVoice = enVoices[0];
    return enVoices[0];
  }

  if ("speechSynthesis" in window) {
    try {
      pickBestEnglishVoice();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", pickBestEnglishVoice);
      }
    } catch (e) {}
  }

  function startUtterance(text, seq) {
    if (seq !== speakRequestSeq || !("speechSynthesis" in window)) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      var u = new SpeechSynthesisUtterance(String(text || ""));
      activeUtterance = u; // Retain reference to prevent Chrome/Safari GC drop
      var best = pickBestEnglishVoice() || cachedEnglishVoice;
      if (best) u.voice = best;
      u.lang = (best && best.lang) || "en-US";
      u.rate = slowSpeed ? 0.78 : 0.94;
      u.pitch = 1.02;
      u.onstart = function () {
        clearAutoplayTip();
        if (seq === speakRequestSeq) setSpeakingUi(true);
      };
      u.onend = function () {
        if (activeUtterance === u) activeUtterance = null;
        if (seq === speakRequestSeq) setSpeakingUi(false);
      };
      u.onerror = function () {
        if (activeUtterance === u) activeUtterance = null;
        if (seq === speakRequestSeq) setSpeakingUi(false);
      };
      window.speechSynthesis.speak(u);
    } catch (e) {
      activeUtterance = null;
      setSpeakingUi(false);
    }
  }

  function speakBrowserFallback(text, seq) {
    if (seq !== speakRequestSeq || !("speechSynthesis" in window)) return;
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        setTimeout(function () {
          startUtterance(text, seq);
        }, 45);
      } else {
        startUtterance(text, seq);
      }
    } catch (e) {
      setSpeakingUi(false);
    }
  }

  function playWavDataUrl(dataUrl, seq, fallbackText) {
    if (seq !== speakRequestSeq) return;
    try {
      var audio = ensureSharedAudio() || new Audio();
      activeAudio = audio;
      audio.muted = false;
      audio.onplay = function () {
        clearAutoplayTip();
        if (seq === speakRequestSeq) setSpeakingUi(true);
      };
      audio.onended = function () {
        if (activeAudio === audio) activeAudio = null;
        if (seq === speakRequestSeq) setSpeakingUi(false);
      };
      audio.onerror = function () {
        if (activeAudio === audio) activeAudio = null;
        if (seq === speakRequestSeq) setSpeakingUi(false);
        speakBrowserFallback(fallbackText, seq);
      };
      audio.src = dataUrl;
      var p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function (err) {
          if (activeAudio === audio) activeAudio = null;
          setSpeakingUi(false);
          if (err && err.name === "NotAllowedError") {
            var tipEl = document.getElementById("ish-tip");
            if (tipEl && tipEl.hidden) {
              showTip(AUTOPLAY_TIP);
            }
            return;
          }
          speakBrowserFallback(fallbackText, seq);
        });
      }
    } catch (e) {
      speakBrowserFallback(fallbackText, seq);
    }
  }

  async function speakText(text, forceSpeak) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return;
    lastSpokenText = clean;
    if (!voiceOn && !forceSpeak) return;

    stopSpeech();
    var mySeq = speakRequestSeq;
    var speedMode = slowSpeed ? "slow" : "normal";
    var cacheKey = speedMode + "::" + clean;

    if (ttsAudioCache[cacheKey]) {
      playWavDataUrl(ttsAudioCache[cacheKey], mySeq, clean);
      return;
    }

    if (serverTtsDisabled) {
      speakBrowserFallback(clean, mySeq);
      return;
    }

    unlockAudioGesture();

    try {
      var resp = await fetch(getEndpointUrl("/api/unit1a/tts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, speed: speedMode })
      });
      if (mySeq !== speakRequestSeq) return;
      var data = await resp.json().catch(function () { return null; });
      if (resp.ok && data && data.ok && data.audioBase64) {
        var dataUrl = "data:" + (data.mimeType || "audio/wav") + ";base64," + data.audioBase64;
        ttsAudioCache[cacheKey] = dataUrl;
        playWavDataUrl(dataUrl, mySeq, clean);
        return;
      }
      if (data && data.useBrowserTts && resp.ok) {
        serverTtsDisabled = true;
      }
    } catch (e) {}

    if (mySeq !== speakRequestSeq) return;
    speakBrowserFallback(clean, mySeq);
  }

  /* ---------- UI Helpers ---------- */

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    return attr === "dark" ? "dark" : "light";
  }

  function headerControlsHtml() {
    var isDark = currentTheme() === "dark";
    return (
      '<div class="ish-top-actions">' +
        '<button type="button" class="ish-icon-btn" id="ish-theme-btn" aria-pressed="' + (isDark ? "true" : "false") + '" title="Toggle light or dark theme" aria-label="Toggle theme">' + (isDark ? "☀️" : "🌙") + "</button>" +
        '<button type="button" class="ish-icon-btn" id="ish-voice-btn" aria-pressed="' + (voiceOn ? "true" : "false") + '" title="Toggle AI voice" aria-label="Toggle AI voice">' + (voiceOn ? "🔊" : "🔇") + "</button>" +
        '<button type="button" class="ish-icon-btn ish-speed-btn" id="ish-speed-btn" aria-pressed="' + (slowSpeed ? "true" : "false") + '" title="Toggle normal / slow voice speed">' + (slowSpeed ? "🐢 0.8×" : "1×") + "</button>" +
      "</div>"
    );
  }

  function wireHeaderControls() {
    var tBtn = document.getElementById("ish-theme-btn");
    var vBtn = document.getElementById("ish-voice-btn");
    var sBtn = document.getElementById("ish-speed-btn");

    if (tBtn) {
      tBtn.onclick = function () {
        var next = currentTheme() === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("mrsheyhaki-theme", next); } catch (e) {}
        tBtn.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
        tBtn.textContent = next === "dark" ? "☀️" : "🌙";
      };
    }

    if (vBtn) {
      vBtn.onclick = function () {
        voiceOn = !voiceOn;
        vBtn.setAttribute("aria-pressed", voiceOn ? "true" : "false");
        vBtn.textContent = voiceOn ? "🔊" : "🔇";
        if (!voiceOn) {
          stopSpeech();
        } else if (lastSpokenText && (mode === "part1" || mode === "part2")) {
          speakText(lastSpokenText, true);
        }
      };
    }

    if (sBtn) {
      sBtn.onclick = function () {
        slowSpeed = !slowSpeed;
        sBtn.setAttribute("aria-pressed", slowSpeed ? "true" : "false");
        sBtn.textContent = slowSpeed ? "🐢 0.8×" : "1×";
        if (voiceOn && lastSpokenText && (mode === "part1" || mode === "part2")) {
          speakText(lastSpokenText, true);
        }
      };
    }
  }

  function wireReplayButton() {
    var rBtn = document.getElementById("ish-replay-btn");
    if (rBtn) {
      rBtn.onclick = function () {
        if (lastSpokenText) speakText(lastSpokenText, true);
      };
    }
  }

  function wireImageFallbacks() {
    app.querySelectorAll("img").forEach(function (img) {
      if (img.dataset.ishFallbackBound === "1") return;
      img.dataset.ishFallbackBound = "1";
      img.addEventListener("error", function () {
        if (img.dataset.ishFallbackDone === "1") return;
        img.dataset.ishFallbackDone = "1";
        var parent = img.parentElement;
        if (!parent) return;
        img.style.display = "none";
        if (img.classList.contains("ish-card-photo") || parent.classList.contains("ish-pick-photo-wrap")) {
          var box = document.createElement("div");
          box.className = "ish-photo-fallback";
          box.textContent = img.dataset.initials || "★";
          parent.appendChild(box);
        }
      });
    });
  }

  function showBanner(type, msg) {
    var el = document.getElementById("ish-banner");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      el.className = "ish-banner";
      return;
    }
    el.hidden = false;
    el.className = "ish-banner " + (type === "err" ? "is-err" : "is-warn");
    el.textContent = msg;
  }

  function showTip(msg) {
    var el = document.getElementById("ish-tip");
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = msg;
  }

  function setPose(src, alt) {
    var img = document.getElementById("ish-char");
    if (img) {
      img.src = src;
      img.alt = alt || "";
    }
  }

  function setBubble(html, speakStr) {
    var el = document.getElementById("ish-bubble");
    if (el) el.innerHTML = html;
    if (speakStr) speakText(speakStr, false);
  }

  function syncFormDisabled(disabled) {
    var input = document.getElementById("ish-input");
    var send = document.querySelector(".ish-send");
    var mic = document.getElementById("ish-mic-btn");
    var micLabel = document.getElementById("ish-mic-label");
    var clueBtn = document.getElementById("ish-clue-btn");
    if (input) input.disabled = disabled;
    if (send) send.disabled = disabled;
    if (clueBtn) clueBtn.disabled = disabled;
    if (mic) {
      mic.disabled = disabled || !SpeechRecognition;
      mic.classList.toggle("is-listening", isListening);
    }
    if (micLabel) {
      micLabel.textContent = !SpeechRecognition ? "Mic N/A" : isListening ? "Listening…" : "Speak";
    }
    document.querySelectorAll(".ish-chip, .ish-ans").forEach(function (b) {
      b.disabled = disabled;
    });
  }

  function abortMic() {
    micSessionSeq += 1;
    if (recognition) {
      try {
        recognition.onstart = null;
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.abort();
      } catch (e) {}
      recognition = null;
    }
    if (isListening) {
      isListening = false;
      syncFormDisabled(isBusy);
    }
  }

  function setupMicHandler(onTranscript) {
    var micBtn = document.getElementById("ish-mic-btn");
    if (!micBtn) return;
    if (!SpeechRecognition) {
      micBtn.disabled = true;
      micBtn.title = "Voice recognition requires Chrome, Edge, or Safari";
      var lbl = document.getElementById("ish-mic-label");
      if (lbl) lbl.textContent = "Mic N/A";
      return;
    }
    micBtn.onclick = function () {
      if (isBusy) return;
      if (isListening && recognition) {
        try { recognition.stop(); } catch (e) { abortMic(); }
        return;
      }
      try {
        stopSpeech();
        abortMic();
        var myMicSeq = ++micSessionSeq;
        var rec = new SpeechRecognition();
        recognition = rec;
        rec.lang = "en-US";
        rec.interimResults = false;
        rec.maxAlternatives = 3;
        rec.continuous = false;

        rec.onstart = function () {
          if (myMicSeq !== micSessionSeq) return;
          isListening = true;
          showBanner(null, "");
          syncFormDisabled(false);
        };
        rec.onresult = function (event) {
          if (myMicSeq !== micSessionSeq) return;
          var transcript = "";
          if (event && event.results && event.results[0] && event.results[0][0]) {
            transcript = String(event.results[0][0].transcript || "").trim();
          }
          isListening = false;
          syncFormDisabled(isBusy);
          if (transcript) {
            onTranscript(transcript);
          } else {
            showBanner("warn", "I didn't hear clear English words. Try again or type below.");
          }
        };
        rec.onerror = function (e) {
          if (myMicSeq !== micSessionSeq) return;
          isListening = false;
          syncFormDisabled(isBusy);
          var code = e && e.error ? e.error : "";
          if (code === "not-allowed" || code === "service-not-allowed") {
            showBanner("err", "Microphone blocked. Allow mic permission in your browser or type below.");
          } else if (code === "audio-capture") {
            showBanner("err", "No microphone found. Check your mic device or type below.");
          } else if (code === "no-speech") {
            showBanner("warn", "No voice detected. Tap Speak and talk right away, or type below.");
          } else if (code !== "aborted") {
            showBanner("warn", "Could not recognize voice. Try speaking again or type below.");
          }
        };
        rec.onend = function () {
          if (myMicSeq !== micSessionSeq) return;
          if (isListening) {
            isListening = false;
            syncFormDisabled(isBusy);
          }
        };
        rec.start();
      } catch (e) {
        isListening = false;
        syncFormDisabled(isBusy);
        showBanner("err", "Microphone could not start. Allow mic permission or type below.");
      }
    };
  }

  function initialsFor(name) {
    return String(name || "")
      .split(/\s+/)
      .slice(0, 2)
      .map(function (w) { return w.charAt(0).toUpperCase(); })
      .join("") || "★";
  }

  function cardHTML(celeb, showName, customGender) {
    var g = celeb ? celeb.gender : (customGender || "");
    var subText = showName && celeb && celeb.country
      ? celeb.flag + " " + celeb.country + " · " + (g === "she" ? "She (woman)" : "He (man)")
      : g === "she"
        ? "Woman · Use she"
        : g === "he"
          ? "Man · Use he"
          : "Choose He or She";
    var subClass = g === "she" ? "is-she" : g === "he" ? "is-he" : "";

    if (!celeb) {
      return (
        '<div class="ish-card">' +
          '<div class="ish-photo-fallback">★</div>' +
          '<div class="ish-card-foot">' +
            '<div class="ish-card-name">Your Secret Star</div>' +
            '<div class="ish-card-sub ' + subClass + '" id="ish-card-gender">' + escapeHtml(subText) + "</div>" +
          "</div>" +
        "</div>"
      );
    }

    return (
      '<div class="ish-card">' +
        '<span class="ish-card-num">' + celeb.id + "</span>" +
        '<img class="ish-card-photo" src="' + celeb.photo + '" alt="' + escapeHtml(showName ? celeb.name : "Mystery celebrity") + '" referrerpolicy="no-referrer" data-initials="' + escapeHtml(initialsFor(celeb.name)) + '">' +
        '<div class="ish-card-foot">' +
          '<div class="ish-card-name">' + (showName ? escapeHtml(celeb.name) : "Mystery Star") + "</div>" +
          '<div class="ish-card-sub ' + subClass + '" id="ish-card-gender">' + escapeHtml(subText) + "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function pickSecret() {
    var pool = CELEBS.filter(function (c) { return usedSecrets.indexOf(c.name) === -1; });
    if (pool.length < 3) {
      usedSecrets = [];
      pool = CELEBS.slice();
    }
    secret = pool[Math.floor(Math.random() * pool.length)];
    usedSecrets.push(secret.name);
    guesses = 0;
    askedCountries = [];
  }

  function calcStars() {
    if (part1Done && part2Done) return 3;
    if (part1Done || part2Done) return 2;
    return guesses > 0 ? 1 : 0;
  }

  function saveStars() {
    var stars = calcStars();
    if (window.LAStars) {
      try {
        LAStars.recordPlay(GAME_ID);
        LAStars.save(GAME_ID, stars);
      } catch (e) {}
    }
    return stars;
  }

  /* ---------- SCREENS ---------- */

  function showStart() {
    mode = "start";
    abortMic();
    stopSpeech();
    isBusy = false;
    isListening = false;

    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="../" aria-label="Back to Unit 1B games">←</a>' +
        '<div class="ish-title-group">' +
          '<span class="ish-title">Where is he / she from?</span>' +
          '<span class="ish-subtitle">American English File Starter · Unit 1B</span>' +
        "</div>" +
        headerControlsHtml() +
      "</header>" +
      '<section class="ish-start">' +
        '<div class="ish-start-hero">' +
          '<img src="' + POSE.waiting + '" alt="Sam" class="ish-char-img" referrerpolicy="no-referrer">' +
          "<h1>Where is he / she from?</h1>" +
          '<p class="ish-desc">Speak or type with Sam to practice <strong>Is he/she from…?</strong>, <strong>Yes, he/she is.</strong>, and <strong>No, he/she isn’t.</strong></p>' +
          '<div class="ish-start-cta">' +
            '<button type="button" class="ish-btn" id="ish-go">Start Part 1</button>' +
            '<button type="button" class="ish-btn secondary" id="ish-go-2">Jump to Part 2</button>' +
          "</div>" +
        "</div>" +
        '<div class="ish-start-side">' +
          '<div class="ish-parts">' +
            '<button type="button" class="ish-part-card" id="ish-card-p1">' +
              '<span class="ish-part-num">1</span>' +
              "<div><strong>Part 1 · Guess the country</strong><p>Look at the photo and ask <em>Is he/she from…?</em> Use A0 clues if you need help.</p></div>" +
            "</button>" +
            '<button type="button" class="ish-part-card" id="ish-card-p2">' +
              '<span class="ish-part-num">2</span>' +
              "<div><strong>Part 2 · Sam guesses your star</strong><p>Pick one of 12 stars or think of ANY celebrity and answer Sam’s Yes/No questions.</p></div>" +
            "</button>" +
          "</div>" +
          '<div class="ish-grammar-box" aria-label="He and She grammar guide">' +
            '<div class="ish-grammar-col">' +
              '<div class="ish-grammar-head is-he">He (a man)</div>' +
              "<ul>" +
                "<li>Where is <strong>he</strong> from?</li>" +
                "<li>Is <strong>he</strong> from Japan?</li>" +
                "<li>Yes, <strong>he</strong> is. / No, <strong>he</strong> isn’t.</li>" +
              "</ul>" +
            "</div>" +
            '<div class="ish-grammar-col">' +
              '<div class="ish-grammar-head is-she">She (a woman)</div>' +
              "<ul>" +
                "<li>Where is <strong>she</strong> from?</li>" +
                "<li>Is <strong>she</strong> from Mexico?</li>" +
                "<li>Yes, <strong>she</strong> is. / No, <strong>she</strong> isn’t.</li>" +
              "</ul>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</section>";

    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-go").onclick = startPart1;
    document.getElementById("ish-card-p1").onclick = startPart1;
    document.getElementById("ish-go-2").onclick = startPart2Pick;
    document.getElementById("ish-card-p2").onclick = startPart2Pick;
  }

  /* ---------- PART 1: PLAYER GUESSES COUNTRY ---------- */

  function startPart1() {
    mode = "part1";
    abortMic();
    stopSpeech();
    if (window.LAFinish) LAFinish.startTimer();
    pickSecret();
    isBusy = false;
    isListening = false;
    var g = secret.gender;

    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="#" id="ish-back" aria-label="Back to menu">←</a>' +
        '<div class="ish-title-group">' +
          '<span class="ish-title">Part 1 · Guess the country</span>' +
          '<span class="ish-subtitle">Ask Sam: Is ' + g + ' from …?</span>' +
        "</div>" +
        headerControlsHtml() +
      "</header>" +
      '<div class="ish-workspace">' +
        '<section class="ish-stage-card">' +
          '<div class="ish-stage-pair">' +
            '<div class="ish-char-side">' +
              '<img id="ish-char" class="ish-char-img" src="' + POSE.asking + '" alt="Sam asking" referrerpolicy="no-referrer">' +
            "</div>" +
            cardHTML(secret, false) +
          "</div>" +
          '<div class="ish-bubble-row">' +
            '<div id="ish-bubble" class="ish-bubble">Where is <em>' + g + '</em> from?</div>' +
            '<button type="button" class="ish-replay-btn" id="ish-replay-btn" title="Listen again" aria-label="Listen again">🔊</button>' +
          "</div>" +
          '<div id="ish-tip" class="ish-tip" hidden></div>' +
        "</section>" +
        '<section class="ish-deck-card">' +
          '<div class="ish-deck-head">' +
            '<span class="ish-deck-title">Tap a country or ask Sam</span>' +
            '<span class="ish-deck-meta" id="ish-guess-count">Guesses: 0</span>' +
          "</div>" +
          '<div id="ish-banner" class="ish-banner" hidden></div>' +
          '<div class="ish-country-grid" id="ish-country-chips">' +
            CELEBS.map(function (c) {
              return (
                '<button type="button" class="ish-chip" data-country="' + escapeHtml(c.country) + '">' +
                  '<span aria-hidden="true">' + c.flag + "</span>" +
                  "<span>" + escapeHtml(c.country) + "</span>" +
                "</button>"
              );
            }).join("") +
          "</div>" +
          '<form class="ish-form" id="ish-form" autocomplete="off">' +
            '<button type="button" class="ish-mic-btn" id="ish-mic-btn"><span aria-hidden="true">🎙️</span><span id="ish-mic-label">Speak</span></button>' +
            '<input type="text" class="ish-input" id="ish-input" placeholder="Is ' + g + ' from Mexico?" maxlength="120" spellcheck="false">' +
            '<button type="submit" class="ish-send">Ask</button>' +
          "</form>" +
          '<div class="ish-hint">' +
            '<span>Tap a country to fill <strong>Is ' + g + ' from …?</strong> (tap twice to ask)</span>' +
            '<button type="button" class="ish-clue-btn" id="ish-clue-btn">💡 A0 Clue</button>' +
          "</div>" +
        "</section>" +
      "</div>";

    wireHeaderControls();
    wireReplayButton();
    wireImageFallbacks();
    speakText("Where is " + g + " from?", false);

    document.getElementById("ish-back").onclick = function (e) {
      e.preventDefault();
      stopSpeech();
      showStart();
    };

    document.getElementById("ish-clue-btn").onclick = function () {
      submitPart1("", true);
    };

    document.querySelectorAll("#ish-country-chips .ish-chip").forEach(function (btn) {
      btn.onclick = function () {
        if (isBusy) return;
        var input = document.getElementById("ish-input");
        if (!input || input.disabled) return;
        var phrase = "Is " + g + " from " + btn.dataset.country + "?";
        if (norm(input.value) === norm(phrase)) {
          input.value = "";
          submitPart1(phrase, false);
        } else {
          input.value = phrase;
          input.focus();
        }
      };
    });

    document.getElementById("ish-form").onsubmit = function (e) {
      e.preventDefault();
      var input = document.getElementById("ish-input");
      if (!input) return;
      var val = input.value.trim();
      if (!val) return;
      input.value = "";
      submitPart1(val, false);
    };

    setupMicHandler(function (spoken) {
      submitPart1(spoken, false);
    });

    setTimeout(function () {
      var input = document.getElementById("ish-input");
      if (input && window.innerWidth >= 900) input.focus();
    }, 120);
  }

  function evaluatePart1Locally(rawText, requestClue) {
    var g = secret.gender; // strictly locked to secret's true gender
    var gCap = g === "she" ? "She" : "He";
    var personWord = g === "she" ? "a woman" : "a man";

    if (requestClue) {
      var clueIdx = Math.min(secret.clues.length - 1, guesses);
      return {
        isGuess: false,
        isCorrect: false,
        guessedCountry: "",
        aiReply: "Here is a clue!",
        clueText: secret.clues[clueIdx],
        grammarTip: "Ask: \"Is " + g + " from …?\""
      };
    }

    var matched = matchCountryFromText(rawText);
    var usedPronoun = detectPronoun(rawText);
    var wrongPronoun = (usedPronoun === "he" && g === "she") || (usedPronoun === "she" && g === "he") || usedPronoun === "both";

    if (!matched) {
      return {
        isGuess: false,
        isCorrect: false,
        guessedCountry: "",
        aiReply: "I didn't hear a country from the board. Try \"Is " + g + " from Brazil?\"",
        clueText: "",
        grammarTip: wrongPronoun
          ? "Watch he/she! This star is " + personWord + " — use \"" + g + "\": \"Is " + g + " from Mexico?\""
          : "Tap a country card on the right or ask \"Is " + g + " from …?\""
      };
    }

    var isCorrect = norm(matched.country) === norm(secret.country);
    var tip = "";
    if (wrongPronoun) {
      tip = "Watch he/she! " + secret.name + " is " + personWord + " — use \"" + g + "\": \"Is " + g + " from " + matched.country + "?\"";
    } else if (!/^is\s+(he|she)\s+from\b/i.test(rawText)) {
      tip = "Nice! Full question: \"Is " + g + " from " + matched.country + "?\"";
    }

    if (isCorrect) {
      return {
        isGuess: true,
        isCorrect: true,
        guessedCountry: matched.country,
        aiReply: "Yes, " + g + " is!",
        clueText: "",
        grammarTip: tip
      };
    }

    var clueText = guesses >= 1 ? secret.clues[Math.min(secret.clues.length - 1, guesses - 1)] : "";
    return {
      isGuess: true,
      isCorrect: false,
      guessedCountry: matched.country,
      aiReply: "No, " + g + " isn't from " + matched.country + ". " + gCap + " is from somewhere else.",
      clueText: clueText,
      grammarTip: tip
    };
  }

  async function submitPart1(rawText, requestClue) {
    if (isBusy) return;
    abortMic();
    isBusy = true;
    showBanner(null, "");
    syncFormDisabled(true);

    try {
      var r = evaluatePart1Locally(rawText, requestClue);

      if (r.isGuess) {
        guesses += 1;
        var gc = document.getElementById("ish-guess-count");
        if (gc) gc.textContent = "Guesses: " + guesses;
        if (r.guessedCountry && askedCountries.indexOf(r.guessedCountry) === -1) {
          askedCountries.push(r.guessedCountry);
          document.querySelectorAll("#ish-country-chips .ish-chip").forEach(function (btn) {
            if (!r.isCorrect && norm(btn.dataset.country) === norm(r.guessedCountry)) {
              btn.classList.add("is-ruled-out");
            }
          });
        }
      }

      if (r.isCorrect) {
        part1Done = true;
        sfxOk();
        setPose(POSE.success, "Yes!");
        var nameEl = document.querySelector(".ish-card-name");
        if (nameEl) nameEl.textContent = secret.name;
        var subEl = document.getElementById("ish-card-gender");
        if (subEl) subEl.textContent = secret.flag + " " + secret.country;
        showTip(r.grammarTip ? "✏️ " + r.grammarTip : "");
        setBubble(
          escapeHtml(r.aiReply) + "<br><strong>" + escapeHtml(secret.name) + "</strong> is from <strong>" + escapeHtml(secret.country) + "</strong> 🎉",
          r.aiReply + " " + (secret.gender === "she" ? "She" : "He") + " is from " + secret.country + "!"
        );
        mode = "part1-win";
        setTimeout(showPart1Win, 1650);
        return;
      }

      if (r.isGuess) sfxBad();
      setPose(POSE.waiting, "Waiting");

      var tipParts = [];
      if (r.grammarTip) tipParts.push("✏️ " + r.grammarTip);
      if (r.clueText) tipParts.push("💡 Clue: " + r.clueText);
      showTip(tipParts.join("  ·  "));

      var spoken = r.clueText && !requestClue
        ? r.aiReply + " " + r.clueText
        : r.aiReply;
      var bubbleHtml = escapeHtml(r.aiReply) +
        (r.clueText && !requestClue ? '<br><span class="ish-soft">' + escapeHtml(r.clueText) + "</span>" : "");
      setBubble(bubbleHtml, spoken);
    } finally {
      if (mode === "part1") {
        isBusy = false;
        syncFormDisabled(false);
        var input = document.getElementById("ish-input");
        if (input && window.innerWidth >= 900) input.focus();
      }
    }
  }

  function showPart1Win() {
    mode = "part1-win";
    isBusy = false;
    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="../" aria-label="Back to Unit 1B">←</a>' +
        '<div class="ish-title-group">' +
          '<span class="ish-title">Part 1 complete</span>' +
          '<span class="ish-subtitle">' + escapeHtml(secret.name) + " · " + escapeHtml(secret.country) + "</span>" +
        "</div>" +
        headerControlsHtml() +
      "</header>" +
      '<section class="ish-win">' +
        '<img src="' + POSE.success + '" class="ish-char-img" style="width:168px" alt="Sam celebrating" referrerpolicy="no-referrer">' +
        "<h1>You found it!</h1>" +
        "<p><strong>" + escapeHtml(secret.name) + "</strong> is from <strong>" + escapeHtml(secret.country) + "</strong> " + secret.flag + "</p>" +
        '<p class="ish-soft">You asked ' + guesses + " time" + (guesses === 1 ? "" : "s") + ".</p>" +
        '<div class="ish-win-actions">' +
          '<button type="button" class="ish-btn" id="ish-to-2">Play Part 2 →</button>' +
          '<button type="button" class="ish-btn secondary" id="ish-again-1">New star (Part 1)</button>' +
        "</div>" +
      "</section>";
    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-to-2").onclick = startPart2Pick;
    document.getElementById("ish-again-1").onclick = startPart1;
  }

  /* ---------- PART 2: SMART GEOGRAPHIC DEDUCTION + FREESTYLE ---------- */

  function startPart2Pick() {
    mode = "part2-pick";
    abortMic();
    stopSpeech();
    isBusy = false;
    playerRole = null;

    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="#" id="ish-back" aria-label="Back to menu">←</a>' +
        '<div class="ish-title-group">' +
          '<span class="ish-title">Part 2 · Choose a star</span>' +
          '<span class="ish-subtitle">Pick a card or think of ANY famous person</span>' +
        "</div>" +
        headerControlsHtml() +
      "</header>" +
      '<div class="ish-pick-screen">' +
        '<div class="ish-pick-hero">' +
          '<div class="ish-pick-hero-left">' +
            '<img class="ish-char-img" src="' + POSE.picking + '" alt="Sam ready to guess" referrerpolicy="no-referrer">' +
            '<div class="ish-pick-hero-copy">' +
              "<h2>Think of ANY Celebrity</h2>" +
              "<p>Pick <strong>He</strong> or <strong>She</strong> and Sam will guess who you are thinking of!</p>" +
            "</div>" +
          "</div>" +
          '<div class="ish-freestyle-box">' +
            '<button type="button" class="ish-freestyle-btn is-he" id="ish-free-he">✨ Any Man (He)</button>' +
            '<button type="button" class="ish-freestyle-btn is-she" id="ish-free-she">✨ Any Woman (She)</button>' +
          "</div>" +
        "</div>" +
        '<div class="ish-pick-grid">' +
          CELEBS.map(function (c) {
            return (
              '<button type="button" class="ish-pick" data-id="' + c.id + '">' +
                '<div class="ish-pick-photo-wrap">' +
                  '<span class="ish-card-num">' + c.id + "</span>" +
                  '<img src="' + (c.photoFull || c.photo) + '" alt="' + escapeHtml(c.name) + '" referrerpolicy="no-referrer" data-initials="' + escapeHtml(initialsFor(c.name)) + '">' +
                "</div>" +
                '<div class="ish-pick-info">' +
                  "<strong>" + escapeHtml(c.name) + "</strong>" +
                  '<div class="ish-pick-meta">' +
                    "<span>" + c.flag + " " + escapeHtml(c.country) + "</span>" +
                    '<span class="ish-pronoun-tag ' + (c.gender === "she" ? "is-she" : "is-he") + '">' + (c.gender === "she" ? "She" : "He") + "</span>" +
                  "</div>" +
                "</div>" +
              "</button>"
            );
          }).join("") +
        "</div>" +
      "</div>";

    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-back").onclick = function (e) {
      e.preventDefault();
      showStart();
    };
    document.getElementById("ish-free-he").onclick = function () {
      beginPart2("freestyle", null, "he");
    };
    document.getElementById("ish-free-she").onclick = function () {
      beginPart2("freestyle", null, "she");
    };
    document.querySelectorAll(".ish-pick").forEach(function (btn) {
      btn.onclick = function () {
        var picked = CELEBS.find(function (c) { return c.id === Number(btn.dataset.id); });
        if (picked) beginPart2("classic", picked, picked.gender);
      };
    });
  }

  function renderPart2AnswerChips() {
    var box = document.getElementById("ish-ans-chips");
    if (!box) return;
    var g = (part2SubMode === "classic" && playerRole) ? playerRole.gender : genderHint;

    if (g === "she") {
      box.innerHTML =
        '<button type="button" class="ish-ans is-yes" data-ans="Yes, she is.">Yes, she is.</button>' +
        '<button type="button" class="ish-ans is-no" data-ans="No, she isn’t.">No, she isn’t.</button>';
    } else if (g === "he") {
      box.innerHTML =
        '<button type="button" class="ish-ans is-yes" data-ans="Yes, he is.">Yes, he is.</button>' +
        '<button type="button" class="ish-ans is-no" data-ans="No, he isn’t.">No, he isn’t.</button>';
    } else {
      box.innerHTML =
        '<button type="button" class="ish-ans is-he" data-ans="He (a man)">He (a man)</button>' +
        '<button type="button" class="ish-ans is-she" data-ans="She (a woman)">She (a woman)</button>';
    }

    box.querySelectorAll(".ish-ans").forEach(function (btn) {
      btn.disabled = isBusy || !waitingForAnswer;
      btn.onclick = function () {
        if (isBusy || !waitingForAnswer) return;
        submitPart2("answer", btn.dataset.ans);
      };
    });
  }

  function renderTrailAndBoard() {
    var trailList = document.getElementById("ish-trail-list");
    var trailCount = document.getElementById("ish-trail-count");
    if (trailList) {
      if (!part2History.length) {
        trailList.innerHTML = '<div class="ish-soft">Answers will appear here as Sam narrows it down.</div>';
      } else {
        trailList.innerHTML = part2History.map(function (h, idx) {
          var isYes = h.type === "YES";
          return (
            '<div class="ish-trail-item">' +
              "<span>" + (idx + 1) + ". " + escapeHtml(h.q) + "</span>" +
              '<span class="ish-trail-ans ' + (isYes ? "is-yes" : "is-no") + '">' + escapeHtml(h.a) + "</span>" +
            "</div>"
          );
        }).join("");
        trailList.scrollTop = trailList.scrollHeight;
      }
    }

    if (part2SubMode === "classic" && playerRole) {
      var remainingNames = remainingCandidates.map(function (nm) { return norm(nm); });
      if (trailCount) {
        trailCount.textContent = remainingCandidates.length + " left";
      }
      document.querySelectorAll("#ish-board-grid .ish-mini-card").forEach(function (card) {
        var name = norm(card.dataset.name);
        card.classList.toggle("is-out", remainingNames.indexOf(name) === -1);
      });
    } else if (trailCount) {
      trailCount.textContent = part2History.length + " Q&A";
    }

    var genderEl = document.getElementById("ish-card-gender");
    if (genderEl && part2SubMode === "freestyle") {
      if (genderHint === "she") {
        genderEl.textContent = "Woman · Locked: she";
        genderEl.className = "ish-card-sub is-she";
      } else if (genderHint === "he") {
        genderEl.textContent = "Man · Locked: he";
        genderEl.className = "ish-card-sub is-he";
      }
    }
  }

  function beginPart2(subMode, chosenCeleb, initialGender) {
    mode = "part2";
    abortMic();
    stopSpeech();
    part2SubMode = subMode;
    playerRole = chosenCeleb || null;
    genderHint = chosenCeleb ? chosenCeleb.gender : (initialGender || "");
    remainingCandidates = CELEBS
      .filter(function (c) { return !genderHint || c.gender === genderHint; })
      .map(function (c) { return c.name; });
    part2History = [];
    askedQuestions = [];
    askedKeys = [];
    excludedRegions = [];
    excludedCountries = [];
    excludedNames = [];
    confirmedRegion = "";
    confirmedCountry = "";
    confirmedAttr = "";
    lastQuestion = "";
    lastQuestionKind = "REGION";
    lastQuestionKey = "";
    lastTargetCountry = "";
    lastGuessedName = "";
    waitingForAnswer = false;
    isBusy = false;
    isListening = false;

    var matchingBoard = part2SubMode === "classic" && playerRole
      ? CELEBS.filter(function (c) { return c.gender === playerRole.gender; })
      : [];

    var placeholderStr = genderHint === "she"
      ? "Yes, she is. / No, she isn't."
      : genderHint === "he"
        ? "Yes, he is. / No, he isn't."
        : "He (a man) or She (a woman)";

    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="#" id="ish-back" aria-label="Back to star picker">←</a>' +
        '<div class="ish-title-group">' +
          '<span class="ish-title">Part 2 · Answer Sam</span>' +
          '<span class="ish-subtitle">' + (subMode === "freestyle" ? "Freestyle AI Mind Reader" : "Classic Board · Sam guesses your star") + "</span>" +
        "</div>" +
        headerControlsHtml() +
      "</header>" +
      '<div class="ish-workspace">' +
        '<section class="ish-stage-card">' +
          '<div class="ish-stage-pair">' +
            '<div class="ish-char-side">' +
              '<img id="ish-char" class="ish-char-img" src="' + POSE.thinking + '" alt="Sam thinking" referrerpolicy="no-referrer">' +
            "</div>" +
            cardHTML(playerRole, true, genderHint) +
          "</div>" +
          '<div class="ish-bubble-row">' +
            '<div id="ish-bubble" class="ish-bubble">Thinking of a question…</div>' +
            '<button type="button" class="ish-replay-btn" id="ish-replay-btn" title="Listen again" aria-label="Listen again">🔊</button>' +
          "</div>" +
          '<div id="ish-tip" class="ish-tip" hidden></div>' +
          '<div class="ish-trail" id="ish-trail">' +
            '<div class="ish-trail-head">' +
              "<span>Sam’s Notebook</span>" +
              '<span id="ish-trail-count">' + (subMode === "classic" ? remainingCandidates.length + " left" : "0 Q&A") + "</span>" +
            "</div>" +
            '<div class="ish-trail-list" id="ish-trail-list"></div>' +
          "</div>" +
        "</section>" +
        '<section class="ish-deck-card">' +
          '<div class="ish-deck-head">' +
            '<span class="ish-deck-title">Your Answer</span>' +
            '<span class="ish-deck-meta" id="ish-pronoun-lock">' +
              (genderHint === "she" ? "Pronoun: she / she isn’t" : genderHint === "he" ? "Pronoun: he / he isn’t" : "Step 1: Choose He or She") +
            "</span>" +
          "</div>" +
          '<div id="ish-banner" class="ish-banner" hidden></div>' +
          '<div class="ish-ans-grid" id="ish-ans-chips"></div>' +
          '<form class="ish-form" id="ish-form" autocomplete="off">' +
            '<button type="button" class="ish-mic-btn" id="ish-mic-btn"><span aria-hidden="true">🎙️</span><span id="ish-mic-label">Speak</span></button>' +
            '<input type="text" class="ish-input" id="ish-input" placeholder="' + placeholderStr + '" maxlength="80" spellcheck="false" disabled>' +
            '<button type="submit" class="ish-send" disabled>Say</button>' +
          "</form>" +
          '<div class="ish-hint">' +
            '<span>' + (playerRole ? "Secret: <strong>" + escapeHtml(playerRole.name) + "</strong> (" + escapeHtml(playerRole.country) + ")" : "Think of any famous person!") + "</span>" +
            '<button type="button" class="ish-link-btn" id="ish-switch-star">Choose another star</button>' +
          "</div>" +
          (matchingBoard.length
            ? '<div class="ish-board-mini" id="ish-board-mini">' +
                '<div class="ish-trail-head"><span>Possible ' + (playerRole.gender === "she" ? "Women" : "Men") + " (" + matchingBoard.length + ")</span></div>" +
                '<div class="ish-board-grid" id="ish-board-grid">' +
                  matchingBoard.map(function (c) {
                    var isTarget = playerRole && c.id === playerRole.id;
                    return (
                      '<div class="ish-mini-card' + (isTarget ? " is-target" : "") + '" data-name="' + escapeHtml(c.name) + '">' +
                        '<img src="' + c.photo + '" alt="' + escapeHtml(c.name) + '" referrerpolicy="no-referrer">' +
                        "<span>" + escapeHtml(c.name) + "</span>" +
                      "</div>"
                    );
                  }).join("") +
                "</div>" +
              "</div>"
            : "") +
        "</section>" +
      "</div>";

    wireHeaderControls();
    wireReplayButton();
    wireImageFallbacks();
    renderPart2AnswerChips();
    renderTrailAndBoard();

    document.getElementById("ish-back").onclick = function (e) {
      e.preventDefault();
      abortMic();
      stopSpeech();
      startPart2Pick();
    };
    document.getElementById("ish-switch-star").onclick = function () {
      abortMic();
      stopSpeech();
      startPart2Pick();
    };

    document.getElementById("ish-form").onsubmit = function (e) {
      e.preventDefault();
      var input = document.getElementById("ish-input");
      if (!input || !waitingForAnswer) return;
      var val = input.value.trim();
      if (!val) return;
      input.value = "";
      submitPart2("answer", val);
    };

    setupMicHandler(function (spoken) {
      if (waitingForAnswer) submitPart2("answer", spoken);
    });

    submitPart2("start", "");
  }

  function filterClassicCandidates(candidates, g, answerType, kind, targetCountry, guessedName, qText) {
    var list = candidates.filter(function (name) {
      var c = CELEBS.find(function (x) { return norm(x.name) === norm(name); });
      return c && c.gender === g;
    });

    if (answerType === "YES") {
      if (kind === "COUNTRY" && targetCountry) {
        list = list.filter(function (name) {
          var c = CELEBS.find(function (x) { return norm(x.name) === norm(name); });
          return c && norm(c.country) === norm(targetCountry);
        });
      } else if (kind === "REGION") {
        var qn = norm(qText);
        var reg = REGION_QUESTIONS.find(function (r) { return qn.indexOf(norm(r.region)) !== -1; });
        if (reg) {
          list = list.filter(function (name) {
            var c = CELEBS.find(function (x) { return norm(x.name) === norm(name); });
            return c && (c.regionTags.indexOf(reg.region) !== -1 || c.uncertainRegions.indexOf(reg.region) !== -1);
          });
        }
      }
    } else if (answerType === "NO") {
      if (kind === "COUNTRY" && targetCountry) {
        list = list.filter(function (name) {
          var c = CELEBS.find(function (x) { return norm(x.name) === norm(name); });
          return c && norm(c.country) !== norm(targetCountry);
        });
      } else if (kind === "NAME" && guessedName) {
        list = list.filter(function (name) {
          return norm(name) !== norm(guessedName);
        });
      } else if (kind === "REGION") {
        var qn2 = norm(qText);
        var reg2 = REGION_QUESTIONS.find(function (r) { return qn2.indexOf(norm(r.region)) !== -1; });
        if (reg2) {
          list = list.filter(function (name) {
            var c = CELEBS.find(function (x) { return norm(x.name) === norm(name); });
            return c && c.regionTags.indexOf(reg2.region) === -1;
          });
        }
      }
    }
    return list;
  }

  function pickClassicNextQuestion(candidates, g) {
    var objs = candidates
      .map(function (name) { return CELEBS.find(function (x) { return norm(x.name) === norm(name); }); })
      .filter(Boolean);

    if (objs.length === 1) {
      var only = objs[0];
      var nameKey = "name:" + norm(only.name);
      var nameQ = "Is " + g + " " + only.name + "?";
      if (!hasKey(nameKey) && !hasQuestionText(nameQ) && !isExcluded("NAME", "", only.name, nameQ)) {
        return {
          nextQuestion: nameQ,
          questionKind: "NAME",
          questionKey: nameKey,
          targetCountry: only.country,
          guessedName: only.name
        };
      }
    }

    if (objs.length > 2) {
      var bestReg = null;
      var bestDiff = Infinity;
      REGION_QUESTIONS.forEach(function (r) {
        var qText = r.q(g);
        if (hasKey(r.key) || hasQuestionText(qText) || isExcluded("REGION", "", "", qText)) return;
        var yesCount = objs.filter(function (c) { return c.regionTags.indexOf(r.region) !== -1; }).length;
        var noCount = objs.filter(function (c) {
          return c.regionTags.indexOf(r.region) === -1 && c.uncertainRegions.indexOf(r.region) === -1;
        }).length;
        if (yesCount > 0 && noCount > 0) {
          var diff = Math.abs(yesCount - noCount);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestReg = {
              nextQuestion: qText,
              questionKind: "REGION",
              questionKey: r.key,
              targetCountry: "",
              guessedName: ""
            };
          }
        }
      });
      if (bestReg) return bestReg;
    }

    for (var i = 0; i < objs.length; i++) {
      var c = objs[i];
      var cKey = "country:" + norm(c.country);
      var cQ = "Is " + g + " from " + c.country + "?";
      if (!hasKey(cKey) && !hasQuestionText(cQ) && !isExcluded("COUNTRY", c.country, "", cQ)) {
        return {
          nextQuestion: cQ,
          questionKind: "COUNTRY",
          questionKey: cKey,
          targetCountry: c.country,
          guessedName: ""
        };
      }
    }

    for (var j = 0; j < objs.length; j++) {
      var c2 = objs[j];
      var nKey = "name:" + norm(c2.name);
      var nQ = "Is " + g + " " + c2.name + "?";
      if (!hasKey(nKey) && !hasQuestionText(nQ) && !isExcluded("NAME", "", c2.name, nQ)) {
        return {
          nextQuestion: nQ,
          questionKind: "NAME",
          questionKey: nKey,
          targetCountry: c2.country,
          guessedName: c2.name
        };
      }
    }

    return null;
  }

  function pickFreestyleFallbackLocal(g) {
    var gender = g === "she" ? "she" : "he";
    var pool = FREESTYLE_TREE[gender];
    var regCountryMap = {
      "europe": ["England", "Spain", "France", "Portugal", "Italy", "Germany"],
      "north america": ["the United States", "Canada", "Mexico"],
      "south america": ["Brazil", "Argentina", "Colombia", "Chile"],
      "asia": ["South Korea", "Japan", "China", "Vietnam", "India", "Iran"]
    };

    if (confirmedCountry) {
      var countryStars = FREESTYLE_STARS.filter(function (s) {
        return s.gender === gender &&
          norm(s.country) === norm(confirmedCountry) &&
          (!confirmedAttr || s.attr === confirmedAttr) &&
          !isExcluded("NAME", "", s.name, "") &&
          !hasKey("name:" + norm(s.name)) &&
          !hasQuestionText("Is " + gender + " " + s.name + "?");
      });
      if (countryStars.length) {
        var st = countryStars[0];
        return {
          nextQuestion: "Is " + gender + " " + st.name + "?",
          questionKind: "NAME",
          questionKey: "name:" + norm(st.name),
          targetCountry: st.country,
          guessedName: st.name
        };
      }
    }

    if (confirmedRegion && regCountryMap[norm(confirmedRegion)] && !confirmedCountry) {
      var list = regCountryMap[norm(confirmedRegion)];
      for (var k = 0; k < list.length; k++) {
        var cname = list[k];
        var ckey = "country:" + norm(cname);
        var cq = "Is " + gender + " from " + cname + "?";
        if (!hasKey(ckey) && !hasQuestionText(cq) && !isExcluded("COUNTRY", cname, "", cq)) {
          return { nextQuestion: cq, questionKind: "COUNTRY", questionKey: ckey, targetCountry: cname, guessedName: "" };
        }
      }
    }

    for (var i = 0; i < pool.length; i++) {
      var item = pool[i];
      if (confirmedRegion && item.kind === "REGION") continue;
      if (confirmedCountry && (item.kind === "REGION" || item.kind === "COUNTRY")) continue;
      if (confirmedAttr && item.kind === "ATTRIBUTE") continue;
      if (hasKey(item.key) || hasQuestionText(item.q)) continue;
      if (isExcluded(item.kind, item.targetCountry || "", "", item.q)) continue;
      return {
        nextQuestion: item.q,
        questionKind: item.kind,
        questionKey: item.key,
        targetCountry: item.targetCountry || "",
        guessedName: ""
      };
    }

    var remStars = FREESTYLE_STARS.filter(function (s) {
      return s.gender === gender &&
        (!confirmedRegion || norm(s.region) === norm(confirmedRegion)) &&
        (!confirmedAttr || s.attr === confirmedAttr) &&
        !isExcluded("COUNTRY", s.country, "", "") &&
        !isExcluded("NAME", "", s.name, "") &&
        !hasKey("name:" + norm(s.name)) &&
        !hasQuestionText("Is " + gender + " " + s.name + "?");
    });
    if (remStars.length) {
      var s2 = remStars[0];
      return {
        nextQuestion: "Is " + gender + " " + s2.name + "?",
        questionKind: "NAME",
        questionKey: "name:" + norm(s2.name),
        targetCountry: s2.country,
        guessedName: s2.name
      };
    }

    return {
      nextQuestion: "Is " + gender + " famous in movies, music, or sports?",
      questionKind: "ATTRIBUTE",
      questionKey: "attr:global-" + askedQuestions.length,
      targetCountry: "",
      guessedName: ""
    };
  }

  function applyQuestionState(qObj, reactionText, coachingTip) {
    var g = genderHint || (playerRole ? playerRole.gender : "he");
    var enforced = g ? enforceGenderInQuestion(qObj.nextQuestion, g) : qObj.nextQuestion;
    lastQuestion = enforced;
    lastQuestionKind = qObj.questionKind || "ATTRIBUTE";
    lastQuestionKey = qObj.questionKey || ("q:" + norm(enforced));
    lastTargetCountry = qObj.targetCountry || "";
    lastGuessedName = qObj.guessedName || "";

    pushUnique(askedQuestions, lastQuestion);
    pushUnique(askedKeys, lastQuestionKey);

    showTip(coachingTip ? "✏️ " + coachingTip : "");
    setPose(POSE.asking, "Asking");

    var spokenOut = (reactionText ? reactionText + " " : "") + lastQuestion;
    var htmlOut = (reactionText ? '<span class="ish-soft">' + escapeHtml(reactionText) + "</span><br>" : "") +
      "<strong>" + escapeHtml(lastQuestion) + "</strong>";
    setBubble(htmlOut, spokenOut);
    waitingForAnswer = true;
  }

  async function submitPart2(action, rawAnswer) {
    if (isBusy) return;
    abortMic();
    isBusy = true;
    waitingForAnswer = false;
    showBanner(null, "");
    syncFormDisabled(true);

    try {
      // CLASSIC MODE — 100% deterministic, zero-repeat, strictly gender-locked
      if (part2SubMode === "classic" && playerRole) {
        var g = playerRole.gender; // NEVER overwritten
        genderHint = g;

        if (action === "start") {
          var firstQ = pickClassicNextQuestion(remainingCandidates, g);
          applyQuestionState(firstQ, "", "");
          return;
        }

        var ansType = parseAnswerType(rawAnswer);
        var userPronoun = detectPronoun(rawAnswer);
        var pronounTip = "";
        if ((userPronoun === "he" && g === "she") || (userPronoun === "she" && g === "he")) {
          pronounTip = "Watch he/she! " + playerRole.name + " is " + (g === "she" ? "a woman" : "a man") + " — say \"" +
            (ansType === "YES" ? "Yes, " + g + " is." : "No, " + g + " isn’t.") + "\"";
        }

        if (ansType === "UNCLEAR") {
          sfxBad();
          setPose(POSE.asking, "Asking");
          showTip(pronounTip || "Please answer: \"Yes, " + g + " is.\" or \"No, " + g + " isn’t.\"");
          setBubble(escapeHtml(lastQuestion), "");
          waitingForAnswer = true;
          return;
        }

        // Guard against accidental wrong Yes/No on exact country or exact name
        if (lastQuestionKind === "COUNTRY" && lastTargetCountry) {
          var shouldBeYesCountry = norm(lastTargetCountry) === norm(playerRole.country);
          if (shouldBeYesCountry && ansType === "NO") {
            sfxBad();
            setPose(POSE.asking, "Asking");
            showTip("Wait — " + playerRole.name + " IS from " + playerRole.country + "! Try: Yes, " + g + " is.");
            setBubble(escapeHtml(lastQuestion), "");
            waitingForAnswer = true;
            return;
          }
          if (!shouldBeYesCountry && ansType === "YES") {
            sfxBad();
            setPose(POSE.asking, "Asking");
            showTip("Remember: " + playerRole.name + " is from " + playerRole.country + "! Try: No, " + g + " isn’t.");
            setBubble(escapeHtml(lastQuestion), "");
            waitingForAnswer = true;
            return;
          }
        }
        if (lastQuestionKind === "NAME" && lastGuessedName) {
          var isPlayerCard = norm(lastGuessedName) === norm(playerRole.name);
          if (isPlayerCard && ansType === "NO") {
            sfxBad();
            setPose(POSE.asking, "Asking");
            showTip("Wait — your secret star IS " + playerRole.name + "! Tap: Yes, " + g + " is.");
            setBubble(escapeHtml(lastQuestion), "");
            waitingForAnswer = true;
            return;
          }
          if (!isPlayerCard && ansType === "YES") {
            sfxBad();
            setPose(POSE.asking, "Asking");
            showTip("Wait — your card is " + playerRole.name + ", not " + lastGuessedName + "! Tap: No, " + g + " isn’t.");
            setBubble(escapeHtml(lastQuestion), "");
            waitingForAnswer = true;
            return;
          }
        }

        // Record Q&A & exclusions
        var cleanLabel = ansType === "YES" ? "Yes, " + g + " is." : "No, " + g + " isn’t.";
        part2History.push({ q: lastQuestion, a: cleanLabel, type: ansType, key: lastQuestionKey });
        pushUnique(askedQuestions, lastQuestion);
        pushUnique(askedKeys, lastQuestionKey);

        if (ansType === "YES" && lastQuestionKind === "NAME" && lastGuessedName) {
          part2Done = true;
          sfxOk();
          setPose(POSE.success, "Found it!");
          showTip(pronounTip ? "✏️ " + pronounTip : "");
          setBubble(
            "Yes, " + g + " is! <strong>" + escapeHtml(playerRole.name) + "</strong> is from <strong>" + escapeHtml(playerRole.country) + "</strong>! 🎉",
            "Yes, " + g + " is! " + playerRole.name + " is from " + playerRole.country + "!"
          );
          renderTrailAndBoard();
          mode = "part2-win";
          setTimeout(showPart2Win, 1650);
          return;
        }

        if (ansType === "NO") {
          if (lastQuestionKind === "COUNTRY" && lastTargetCountry) pushUnique(excludedCountries, lastTargetCountry);
          if (lastQuestionKind === "NAME" && lastGuessedName) pushUnique(excludedNames, lastGuessedName);
          if (lastQuestionKind === "REGION") {
            var regHit = REGION_QUESTIONS.find(function (r) { return norm(lastQuestion).indexOf(norm(r.region)) !== -1; });
            if (regHit) pushUnique(excludedRegions, regHit.region);
          }
        }

        remainingCandidates = filterClassicCandidates(
          remainingCandidates,
          g,
          ansType,
          lastQuestionKind,
          lastTargetCountry,
          lastGuessedName,
          lastQuestion
        );

        renderTrailAndBoard();

        if (remainingCandidates.length === 0) {
          // Recover cleanly to playerRole's direct guess only if geography contradicted, without ever looping
          remainingCandidates = [playerRole.name];
        }

        var nextClassic = pickClassicNextQuestion(remainingCandidates, g);
        if (!nextClassic) {
          part2Done = true;
          sfxOk();
          setPose(POSE.success, "Found it!");
          setBubble(
            "I know! It’s <strong>" + escapeHtml(playerRole.name) + "</strong> from <strong>" + escapeHtml(playerRole.country) + "</strong>! 🎉",
            "It is " + playerRole.name + " from " + playerRole.country + "!"
          );
          mode = "part2-win";
          setTimeout(showPart2Win, 1650);
          return;
        }

        var reaction = ansType === "YES" ? "Great — yes, " + g + " is!" : "Got it — not that.";
        applyQuestionState(nextClassic, reaction, pronounTip);
        return;
      }

      // FREESTYLE MODE ("Think of ANY Celebrity")
      if (action === "start" && !genderHint) {
        lastQuestion = "Is your star a man (he) or a woman (she)?";
        lastQuestionKind = "GENDER";
        lastQuestionKey = "gender:choose";
        setPose(POSE.asking, "Asking");
        setBubble(
          '<span class="ish-soft">Think of any famous person!</span><br><strong>Is your star a man (he) or a woman (she)?</strong>',
          "Think of any famous person! Is your star a man or a woman?"
        );
        waitingForAnswer = true;
        return;
      }

      if (!genderHint) {
        var pickedGender = detectPronoun(rawAnswer);
        if (pickedGender !== "he" && pickedGender !== "she") {
          sfxBad();
          setPose(POSE.asking, "Asking");
          showTip("Tap He (a man) or She (a woman) first!");
          waitingForAnswer = true;
          return;
        }
        genderHint = pickedGender;
        var lockMeta = document.getElementById("ish-pronoun-lock");
        if (lockMeta) lockMeta.textContent = genderHint === "she" ? "Pronoun: she / she isn’t" : "Pronoun: he / he isn’t";
        var inp = document.getElementById("ish-input");
        if (inp) inp.placeholder = genderHint === "she" ? "Yes, she is. / No, she isn't." : "Yes, he is. / No, he isn't.";

        part2History.push({
          q: "Man (he) or woman (she)?",
          a: genderHint === "she" ? "She (woman)" : "He (man)",
          type: "YES",
          key: "gender:choose"
        });
        renderTrailAndBoard();

        var firstFree = pickFreestyleFallbackLocal(genderHint);
        applyQuestionState(firstFree, "Got it — " + (genderHint === "she" ? "a woman (she)" : "a man (he)") + "!", "");
        return;
      }

      if (action === "start") {
        var initialFree = pickFreestyleFallbackLocal(genderHint);
        applyQuestionState(initialFree, "Think of any famous " + (genderHint === "she" ? "woman" : "man") + "!", "");
        return;
      }

      var freeAnsType = parseAnswerType(rawAnswer);
      var freePronoun = detectPronoun(rawAnswer);
      var freeTip = "";
      if ((freePronoun === "he" && genderHint === "she") || (freePronoun === "she" && genderHint === "he")) {
        freeTip = "Watch he/she! Use \"" + genderHint + "\" — \"" + (freeAnsType === "YES" ? "Yes, " + genderHint + " is." : "No, " + genderHint + " isn’t.") + "\"";
      }

      if (freeAnsType === "UNCLEAR") {
        sfxBad();
        setPose(POSE.asking, "Asking");
        showTip(freeTip || "Please answer \"Yes, " + genderHint + " is.\" or \"No, " + genderHint + " isn’t.\"");
        waitingForAnswer = true;
        return;
      }

      var freeCleanAns = freeAnsType === "YES" ? "Yes, " + genderHint + " is." : "No, " + genderHint + " isn’t.";
      part2History.push({ q: lastQuestion, a: freeCleanAns, type: freeAnsType, key: lastQuestionKey });
      pushUnique(askedQuestions, lastQuestion);
      pushUnique(askedKeys, lastQuestionKey);

      if (freeAnsType === "YES" && lastQuestionKind === "NAME" && lastGuessedName) {
        part2Done = true;
        playerRole = { name: lastGuessedName, country: confirmedCountry || "around the world", gender: genderHint };
        sfxOk();
        setPose(POSE.success, "Found it!");
        showTip(freeTip ? "✏️ " + freeTip : "");
        setBubble(
          "Yes, " + genderHint + " is! You thought of <strong>" + escapeHtml(lastGuessedName) + "</strong>! 🎉",
          "Yes, " + genderHint + " is! " + lastGuessedName + "!"
        );
        renderTrailAndBoard();
        mode = "part2-win";
        setTimeout(showPart2Win, 1650);
        return;
      }

      if (freeAnsType === "YES") {
        if (lastQuestionKind === "REGION") {
          var regYes = REGION_QUESTIONS.find(function (r) { return norm(lastQuestion).indexOf(norm(r.region)) !== -1; });
          if (regYes) confirmedRegion = regYes.region;
        } else if (lastQuestionKind === "COUNTRY" && lastTargetCountry) {
          confirmedCountry = lastTargetCountry;
        } else if (lastQuestionKind === "ATTRIBUTE") {
          if (/actor/i.test(lastQuestion)) confirmedAttr = "actor";
          else if (/singer|musician/i.test(lastQuestion)) confirmedAttr = "music";
          else if (/sport/i.test(lastQuestion)) confirmedAttr = "sport";
        }
      } else if (freeAnsType === "NO") {
        if (lastQuestionKind === "COUNTRY" && lastTargetCountry) pushUnique(excludedCountries, lastTargetCountry);
        if (lastQuestionKind === "NAME" && lastGuessedName) pushUnique(excludedNames, lastGuessedName);
        if (lastQuestionKind === "REGION") {
          var regNo = REGION_QUESTIONS.find(function (r) { return norm(lastQuestion).indexOf(norm(r.region)) !== -1; });
          if (regNo) pushUnique(excludedRegions, regNo.region);
        }
      }

      renderTrailAndBoard();
      setPose(POSE.thinking, "Thinking");

      var nextQuestionObj = null;
      var reactionStr = freeAnsType === "YES" ? "Okay, yes " + genderHint + " is!" : "Got it, not that.";

      try {
        var payload = {
          mode: "freestyle",
          action: "answer",
          genderHint: genderHint,
          userText: freeCleanAns,
          askedQuestions: askedQuestions,
          askedKeys: askedKeys,
          excludedRegions: excludedRegions,
          excludedCountries: excludedCountries,
          excludedNames: excludedNames,
          confirmedRegion: confirmedRegion,
          confirmedCountry: confirmedCountry,
          confirmedAttr: confirmedAttr,
          lastQuestion: lastQuestion,
          lastQuestionKind: lastQuestionKind,
          lastQuestionKey: lastQuestionKey,
          lastTargetCountry: lastTargetCountry,
          lastGuessedName: lastGuessedName,
          history: part2History
        };
        var resp = await fetch(getEndpointUrl("/api/unit1b/is-he-she/part2"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        var data = await resp.json().catch(function () { return null; });
        var r = data && data.ok && data.result ? data.result : null;
        if (r && r.nextQuestion) {
          var sanitized = enforceGenderInQuestion(r.nextQuestion, genderHint);
          var rKind = String(r.questionKind || "ATTRIBUTE").toUpperCase();
          var rKey = String(r.questionKey || ("q:" + norm(sanitized))).toLowerCase();
          var rCountry = String(r.targetCountry || "");
          var rName = String(r.guessedName || "");
          var dup = hasQuestionText(sanitized) || hasKey(rKey) || isExcluded(rKind, rCountry, rName, sanitized);
          if (!dup) {
            nextQuestionObj = {
              nextQuestion: sanitized,
              questionKind: rKind,
              questionKey: rKey,
              targetCountry: rCountry,
              guessedName: rName
            };
            if (r.aiReaction) reactionStr = r.aiReaction;
          }
        }
      } catch (e) {}

      if (!nextQuestionObj) {
        nextQuestionObj = pickFreestyleFallbackLocal(genderHint);
      }

      applyQuestionState(nextQuestionObj, reactionStr, freeTip);
    } finally {
      if (mode === "part2") {
        isBusy = false;
        renderPart2AnswerChips();
        syncFormDisabled(false);
        var input = document.getElementById("ish-input");
        if (input && window.innerWidth >= 900) input.focus();
      }
    }
  }

  function showPart2Win() {
    mode = "part2-win";
    isBusy = false;
    var stars = saveStars();
    if (window.LAFinish) {
      var timeMs = LAFinish.stopTimer();
      var accuracy = stars === 3 ? 100 : stars === 2 ? 80 : stars === 1 ? 50 : 20;
      LAFinish.show({
        gameId: GAME_ID,
        score: accuracy,
        total: 100,
        stars: stars,
        timeMs: timeMs,
        onAgain: function () {
          part1Done = false;
          part2Done = false;
          startPart1();
        },
        onModes: function () { showStart(); },
        backHref: "../",
        save: false
      });
      return;
    }
    app.innerHTML =
      '<header class="ish-topbar">' +
        '<a class="ish-back" href="../" aria-label="Back to Unit 1B">←</a>' +
        '<div class="ish-title-group">' +
          '<span class="ish-title">Part 2 complete</span>' +
          '<span class="ish-subtitle">Great job!</span>' +
        "</div>" +
        headerControlsHtml() +
      "</header>" +
      '<section class="ish-win">' +
        '<img src="' + POSE.success + '" class="ish-char-img" style="width:168px" alt="Sam celebrating" referrerpolicy="no-referrer">' +
        '<div class="ish-stars" aria-hidden="true">' +
          "<span>" + (stars >= 1 ? "⭐" : "☆") + "</span>" +
          "<span>" + (stars >= 2 ? "⭐" : "☆") + "</span>" +
          "<span>" + (stars >= 3 ? "⭐" : "☆") + "</span>" +
        "</div>" +
        "<h1>Sam found it!</h1>" +
        (playerRole ? "<p><strong>" + escapeHtml(playerRole.name) + "</strong>" + (playerRole.country ? " · " + escapeHtml(playerRole.country) : "") + "</p>" : "") +
        '<div class="ish-win-actions">' +
          '<button type="button" class="ish-btn" id="ish-again">Play again</button>' +
          '<button type="button" class="ish-btn secondary" id="ish-home">Back to games</button>' +
        "</div>" +
      "</section>";
    wireHeaderControls();
    wireImageFallbacks();
    document.getElementById("ish-again").onclick = function () {
      part1Done = false;
      part2Done = false;
      startPart1();
    };
    document.getElementById("ish-home").onclick = function () {
      window.location.href = "../";
    };
  }

  showStart();
})();

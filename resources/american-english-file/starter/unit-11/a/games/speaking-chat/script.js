/* Speak with Sam · American English File Starter Unit 11A (CEFR A1)
   Polished Voice Studio: Real Gemini TTS voices, live SpeechRecognition + Gemini Transcribe fallback,
   2-step Answer/Ask stepper, grouped textbook rail, coach audio playback, and Free Q&A starters. */
(function () {
  "use strict";

  var GAME_ID = "starter-11a-speaking-chat";
  var SAM_AVATAR = "/src/assets/images/sam_ai_classmate_avatar_1798067510453.jpg";
  var VOICES = [
    { id: "Puck", label: "Puck · Warm" },
    { id: "Kore", label: "Kore · Clear" },
    { id: "Zephyr", label: "Zephyr · Bright" },
    { id: "Charon", label: "Charon · Calm" },
    { id: "Fenrir", label: "Fenrir · Deep" },
  ];

  var TOPICS = [
    { when: "This morning", verb: "listen to the radio", question: "Did you listen to the radio this morning?", answerFrame: "I listened / didn't listen to the radio this morning.", answerSample: "I listened to the radio this morning.", askFrame: "Did you listen to the radio this morning?" },
    { when: "This morning", verb: "walk to work or school", question: "Did you walk to school this morning?", answerFrame: "I walked / didn't walk to school this morning.", answerSample: "I walked to school this morning.", askFrame: "Did you walk to work or school this morning?" },
    { when: "This morning", verb: "arrive late at work or school", question: "Did you arrive late this morning?", answerFrame: "I arrived / didn't arrive late this morning.", answerSample: "I didn't arrive late this morning.", askFrame: "Did you arrive late this morning?" },
    { when: "Last night", verb: "call a friend", question: "Did you call a friend last night?", answerFrame: "I called / didn't call a friend last night.", answerSample: "I called a friend last night.", askFrame: "Did you call a friend last night?" },
    { when: "Last night", verb: "watch TV", question: "Did you watch TV last night?", answerFrame: "I watched / didn't watch TV last night.", answerSample: "I watched TV last night.", askFrame: "Did you watch TV last night?" },
    { when: "Last night", verb: "study English", question: "Did you study English last night?", answerFrame: "I studied / didn't study English last night.", answerSample: "I studied English last night.", askFrame: "Did you study English last night?" },
    { when: "Last weekend", verb: "play a sport or a game", question: "Did you play a game last weekend?", answerFrame: "I played / didn't play a game last weekend.", answerSample: "I played a game last weekend.", askFrame: "Did you play a sport or a game last weekend?" },
    { when: "Last weekend", verb: "cook lunch or dinner", question: "Did you cook lunch last weekend?", answerFrame: "I cooked / didn't cook lunch last weekend.", answerSample: "I cooked dinner last weekend.", askFrame: "Did you cook lunch or dinner last weekend?" },
    { when: "Last weekend", verb: "help in the house", question: "Did you help in the house last weekend?", answerFrame: "I helped / didn't help in the house last weekend.", answerSample: "I helped in the house last weekend.", askFrame: "Did you help in the house last weekend?" },
  ];

  var TIME_GROUPS = [
    { name: "This morning", icon: "M12 3v2M12 19v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M3 12h2M19 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", indices: [0, 1, 2] },
    { name: "Last night", icon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z", indices: [3, 4, 5] },
    { name: "Last weekend", icon: "M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z", indices: [6, 7, 8] },
  ];

  var FREE_OPENERS = [
    "Hi! I’m Sam. Ask me a question about my weekend, or tell me: what did you do last night?",
    "Hey! Let’s practice English. Did you do something fun yesterday? You can ask me a question too!",
  ];

  var FREE_STARTERS = [
    "What did you do last weekend?",
    "Did you watch TV last night?",
    "Did you cook dinner yesterday?",
    "Did you walk to school today?",
  ];

  var host = location.hostname.toLowerCase();
  var savedApi = "";
  try { savedApi = (localStorage.getItem("laAdminApiBase") || "").replace(/\/+$/, ""); } catch (e) {}
  var API = /^(www\.)?mrsheyhaki\.ir$|\.github\.io$/.test(host) ? (savedApi || "https://mrsheyhaki-multiplayer.onrender.com") : "";

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var hasMediaRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

  // State
  var gameMode = "guided"; // "guided" | "free"
  var started = false;
  var finished = false;
  var topicIdx = 0;
  var turnMode = "answer"; // "answer" | "ask" | "free"
  var tries = 0;
  var score = 0;
  var completedTopics = [];
  var history = [];
  var busy = false;
  var slow = false;
  var voice = "Puck";
  var autoSend = false;
  var hintOpen = false;
  var lastSamLine = "";
  var runId = 0;
  var player = new Audio();
  var audioCache = new Map();
  var rec = null;
  var mediaRec = null;
  var mediaStream = null;
  var mediaChunks = [];
  var recordTimer = null;
  var thinkingRow = null;

  try {
    var savedVoice = localStorage.getItem("sam-voice-id");
    if (VOICES.some(function (v) { return v.id === savedVoice; })) voice = savedVoice;
    autoSend = localStorage.getItem("sam-auto-send") === "1";
  } catch (e) {}

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgIcon(pathD, size, filled) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", String(size || 18));
    svg.setAttribute("height", String(size || 18));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", filled ? "currentColor" : "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.1");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", pathD);
    svg.appendChild(path);
    return svg;
  }

  function getGroupIcon(whenName) {
    for (var g = 0; g < TIME_GROUPS.length; g++) {
      if (TIME_GROUPS[g].name === whenName) return TIME_GROUPS[g].icon;
    }
    return TIME_GROUPS[0].icon;
  }

  function makeAvatarImg(cls, fallbackCls) {
    var img = document.createElement("img");
    img.src = SAM_AVATAR;
    img.alt = "Sam";
    img.className = cls;
    img.setAttribute("referrerpolicy", "no-referrer");
    img.onerror = function () {
      var fb = el("div", fallbackCls, "S");
      fb.setAttribute("aria-hidden", "true");
      if (img.parentNode) img.parentNode.replaceChild(fb, img);
    };
    return img;
  }

  // ── Build UI skeleton via safe DOM APIs ──────────────────────────────────
  var app = document.getElementById("game-app");
  app.textContent = "";

  // Top bar
  var topbar = el("header", "sc-topbar");
  var topLeft = el("div", "sc-top-left");
  var backLink = el("a", "sc-icon-btn");
  backLink.href = "../";
  backLink.setAttribute("aria-label", "Back to Unit 11A games");
  backLink.appendChild(svgIcon("M15 18l-6-6 6-6", 20));
  var headingWrap = el("div", "sc-heading-wrap");
  headingWrap.appendChild(el("p", "sc-kicker", "Unit 11A · Simple Past · CEFR A1"));
  headingWrap.appendChild(el("h1", "sc-title", "Speak with Sam"));

  var mobileCallMeta = el("div", "sc-mobile-call-meta");
  mobileCallMeta.appendChild(makeAvatarImg("sc-mobile-call-av", "sc-mobile-call-av-fb"));
  var mobileCallCopy = el("div", "sc-mobile-call-copy");
  mobileCallCopy.appendChild(el("span", "sc-mobile-call-name", "Sam"));
  var mobileCallStatus = el("span", "sc-mobile-call-status", "Ready");
  mobileCallCopy.appendChild(mobileCallStatus);
  mobileCallMeta.appendChild(mobileCallCopy);

  topLeft.appendChild(backLink);
  topLeft.appendChild(headingWrap);
  topLeft.appendChild(mobileCallMeta);

  var topRight = el("div", "sc-top-right");
  var metricsEl = el("span", "sc-metrics");
  var themeBtn = el("button", "sc-icon-btn sc-theme-desktop");
  themeBtn.type = "button";
  themeBtn.setAttribute("aria-label", "Switch light or dark theme");
  var drawerBtn = el("button", "sc-icon-btn sc-drawer-btn");
  drawerBtn.type = "button";
  drawerBtn.setAttribute("aria-label", "Open voice and topics menu");
  drawerBtn.setAttribute("aria-expanded", "false");
  drawerBtn.appendChild(svgIcon("M4 6h16M4 12h16M4 18h10", 20));
  function syncThemeIcon() {
    themeBtn.textContent = "";
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.appendChild(svgIcon(isDark
      ? "M12 3v2M12 19v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M3 12h2M19 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"
      : "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z", 18));
  }
  syncThemeIcon();
  function toggleTheme() {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("mrsheyhaki-theme", next); } catch (e) {}
    syncThemeIcon();
  }
  themeBtn.addEventListener("click", toggleTheme);
  topRight.appendChild(metricsEl);
  topRight.appendChild(themeBtn);
  topRight.appendChild(drawerBtn);
  topbar.appendChild(topLeft);
  topbar.appendChild(topRight);
  app.appendChild(topbar);

  // Toolbar row
  var toolbar = el("div", "sc-toolbar");
  var modeBar = el("div", "sc-mode-bar");
  modeBar.setAttribute("role", "group");
  modeBar.setAttribute("aria-label", "Practice mode");
  var btnGuided = el("button", "sc-mode-btn", "Guided Practice");
  btnGuided.type = "button";
  btnGuided.setAttribute("aria-pressed", "true");
  btnGuided.insertBefore(svgIcon("M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11", 15), btnGuided.firstChild);

  var btnFree = el("button", "sc-mode-btn", "Free Q&A");
  btnFree.type = "button";
  btnFree.setAttribute("aria-pressed", "false");
  btnFree.insertBefore(svgIcon("M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", 15), btnFree.firstChild);

  modeBar.appendChild(btnGuided);
  modeBar.appendChild(btnFree);
  var toolbarHint = el("p", "sc-toolbar-hint", "Use full simple-past sentences · Speak or type");
  toolbar.appendChild(modeBar);
  toolbar.appendChild(toolbarHint);
  app.appendChild(toolbar);

  // Two-column workspace
  var grid = el("div", "sc-grid");

  // Backdrop for mobile bottom sheet drawer
  var sheetBackdrop = el("div", "sc-sheet-backdrop");
  sheetBackdrop.setAttribute("aria-hidden", "true");
  app.appendChild(sheetBackdrop);

  // Left: Sam Voice Studio card (slides up as bottom sheet on mobile)
  var samPanel = el("aside", "sc-panel sc-sam-panel");
  samPanel.setAttribute("aria-label", "Sam voice and topics");
  samPanel.appendChild(el("div", "sc-sheet-handle"));

  var sheetHead = el("div", "sc-sheet-head");
  sheetHead.appendChild(el("h2", "sc-sheet-title", "Voice & Topics"));
  var sheetCloseBtn = el("button", "sc-icon-btn");
  sheetCloseBtn.type = "button";
  sheetCloseBtn.setAttribute("aria-label", "Close voice and topics menu");
  sheetCloseBtn.appendChild(svgIcon("M18 6L6 18M6 6l12 12", 18));
  sheetHead.appendChild(sheetCloseBtn);
  samPanel.appendChild(sheetHead);

  var sheetModes = el("div", "sc-sheet-modes");
  var sheetGuidedBtn = el("button", "sc-btn-soft", "Guided (9)");
  sheetGuidedBtn.type = "button";
  var sheetFreeBtn = el("button", "sc-btn-soft", "Free Q&A");
  sheetFreeBtn.type = "button";
  var sheetThemeBtn = el("button", "sc-btn-soft", "Switch theme");
  sheetThemeBtn.type = "button";
  sheetThemeBtn.style.gridColumn = "1 / -1";
  var sheetAutoWrap = el("label", "sc-auto-toggle");
  sheetAutoWrap.style.display = "inline-flex";
  sheetAutoWrap.style.gridColumn = "1 / -1";
  sheetAutoWrap.style.minHeight = "36px";
  var sheetAutoChk = el("input");
  sheetAutoChk.type = "checkbox";
  sheetAutoChk.checked = autoSend;
  sheetAutoWrap.appendChild(sheetAutoChk);
  sheetAutoWrap.appendChild(document.createTextNode("Auto-send after speaking"));
  sheetModes.appendChild(sheetGuidedBtn);
  sheetModes.appendChild(sheetFreeBtn);
  sheetModes.appendChild(sheetThemeBtn);
  sheetModes.appendChild(sheetAutoWrap);
  samPanel.appendChild(sheetModes);

  var samIdentity = el("div", "sc-sam-identity");
  var avatarStage = el("div", "sc-avatar-stage");
  avatarStage.appendChild(el("div", "sc-avatar-aura"));
  avatarStage.appendChild(el("div", "sc-avatar-ring"));
  avatarStage.appendChild(makeAvatarImg("sc-avatar-img", "sc-avatar-fallback"));
  var samCopy = el("div", "sc-sam-copy");
  samCopy.appendChild(el("h2", "sc-sam-name", "Sam"));
  samCopy.appendChild(el("p", "sc-sam-meta", "AI Classmate · A1 English"));
  var stateLine = el("div", "sc-state-line");
  stateLine.setAttribute("aria-live", "polite");
  var wave = el("span", "sc-wave");
  for (var w = 0; w < 7; w++) wave.appendChild(el("i"));
  var stateText = el("span", "", "Ready");
  stateLine.appendChild(wave);
  stateLine.appendChild(stateText);
  samCopy.appendChild(stateLine);
  samIdentity.appendChild(avatarStage);
  samIdentity.appendChild(samCopy);
  samPanel.appendChild(samIdentity);

  samPanel.appendChild(el("hr", "sc-divider"));

  // Voice controls
  var voiceGroup = el("div", "sc-control-group");
  var voiceLabel = el("label", "sc-label", "Sam’s voice");
  voiceLabel.setAttribute("for", "sc-voice-select");
  var voiceRow = el("div", "sc-voice-row");
  var voiceSelect = el("select", "sc-select");
  voiceSelect.id = "sc-voice-select";
  VOICES.forEach(function (v) {
    var opt = el("option", "", v.label);
    opt.value = v.id;
    if (v.id === voice) opt.selected = true;
    voiceSelect.appendChild(opt);
  });
  var speedBtn = el("button", "sc-btn-soft", "1×");
  speedBtn.type = "button";
  speedBtn.setAttribute("aria-label", "Toggle slow voice speed");
  var replayBtn = el("button", "sc-btn-soft");
  replayBtn.type = "button";
  replayBtn.setAttribute("aria-label", "Replay Sam’s last line");
  replayBtn.title = "Replay";
  replayBtn.disabled = true;
  replayBtn.appendChild(svgIcon("M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07", 16));
  voiceRow.appendChild(voiceSelect);
  voiceRow.appendChild(speedBtn);
  voiceRow.appendChild(replayBtn);
  voiceGroup.appendChild(voiceLabel);
  voiceGroup.appendChild(voiceRow);
  samPanel.appendChild(voiceGroup);

  // Grouped topic progress rail
  var progressGroup = el("div", "sc-control-group");
  var progressHead = el("div", "sc-progress-head");
  var progressTitle = el("span", "", "Unit 11A Topics");
  var progressCount = el("span", "", "0 / " + TOPICS.length);
  progressHead.appendChild(progressTitle);
  progressHead.appendChild(progressCount);
  var progressTrack = el("div", "sc-progress-track");
  var progressFill = el("div", "sc-progress-fill");
  progressTrack.appendChild(progressFill);

  var topicGroupsWrap = el("div", "sc-topic-groups");
  var topicRowEls = [];
  TIME_GROUPS.forEach(function (grp) {
    var gBlock = el("div");
    var gTitle = el("p", "sc-topic-group-title");
    gTitle.appendChild(svgIcon(grp.icon, 13));
    gTitle.appendChild(document.createTextNode(grp.name));
    var ul = el("ul", "sc-topic-list");
    grp.indices.forEach(function (idx) {
      var li = el("li", "sc-topic-item");
      li.appendChild(el("span", "sc-topic-verb", TOPICS[idx].verb));
      var mk = el("span", "sc-topic-mark", "");
      li.appendChild(mk);
      ul.appendChild(li);
      topicRowEls[idx] = { li: li, mark: mk };
    });
    gBlock.appendChild(gTitle);
    gBlock.appendChild(ul);
    topicGroupsWrap.appendChild(gBlock);
  });

  progressGroup.appendChild(progressHead);
  progressGroup.appendChild(progressTrack);
  progressGroup.appendChild(topicGroupsWrap);
  samPanel.appendChild(progressGroup);

  // Right: Conversation Stage
  var stagePanel = el("section", "sc-panel sc-stage-panel");

  // Intro screen
  var introView = el("div", "sc-intro");
  var introTop = el("div", "sc-intro-top");
  var introHeroRow = el("div", "sc-intro-hero-row");
  introHeroRow.appendChild(makeAvatarImg("sc-intro-sam-av", "sc-intro-sam-fb"));
  var introTitle = el("h2", "", "Speak English face-to-face with Sam");
  introHeroRow.appendChild(introTitle);
  var introLead = el("p", "sc-intro-lead", "Practice all 9 Unit 11A simple-past questions with real voice conversation. Answer Sam with full sentences, then ask him back. Every reply stays at Starter A1 level.");
  introTop.appendChild(introHeroRow);
  introTop.appendChild(introLead);

  var stepsGrid = el("div", "sc-steps");
  [
    ["01", "Listen", "Hear Sam ask a real simple-past question."],
    ["02", "Answer", "Tap Speak and reply with a full sentence."],
    ["03", "Ask back", "Ask Sam the question and hear his reply."],
  ].forEach(function (s) {
    var card = el("div", "sc-step");
    card.appendChild(el("span", "sc-step-num", s[0]));
    card.appendChild(el("p", "sc-step-title", s[1]));
    card.appendChild(el("p", "sc-step-desc", s[2]));
    stepsGrid.appendChild(card);
  });

  var preview = el("div", "sc-preview");
  var p1 = el("div", "sc-preview-line is-sam");
  p1.appendChild(makeAvatarImg("sc-msg-av", "sc-msg-av-fallback"));
  p1.appendChild(el("div", "sc-preview-bubble", "Did you walk to school this morning?"));
  var p2 = el("div", "sc-preview-line is-me");
  p2.appendChild(el("div", "sc-preview-bubble", "No, I didn’t walk to school. Did you?"));
  preview.appendChild(p1);
  preview.appendChild(p2);

  var introActions = el("div", "sc-intro-actions");
  var startBtn = el("button", "sc-btn-primary", "Start Speaking");
  startBtn.type = "button";
  startBtn.insertBefore(svgIcon("M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8", 17), startBtn.firstChild);
  var testVoiceBtn = el("button", "sc-btn-soft", "Hear Sam’s voice");
  testVoiceBtn.type = "button";
  testVoiceBtn.insertBefore(svgIcon("M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07", 16), testVoiceBtn.firstChild);
  introActions.appendChild(startBtn);
  introActions.appendChild(testVoiceBtn);
  var introNote = el("p", "sc-note", "");

  introView.appendChild(introTop);
  introView.appendChild(stepsGrid);
  introView.appendChild(preview);
  introView.appendChild(introActions);
  introView.appendChild(introNote);
  stagePanel.appendChild(introView);

  // Stage header (active session)
  var stageHead = el("div", "sc-stage-head");
  stageHead.hidden = true;
  var stageTopic = el("div", "sc-stage-topic");
  var stageWhen = el("span", "sc-stage-when");
  var stageVerb = el("span", "sc-stage-verb");
  stageTopic.appendChild(stageWhen);
  stageTopic.appendChild(stageVerb);

  var stepper = el("div", "sc-turn-stepper");
  var stepAnswer = el("span", "sc-turn-step");
  var stepAnswerDot = el("span", "sc-turn-dot", "1");
  stepAnswer.appendChild(stepAnswerDot);
  stepAnswer.appendChild(el("span", "sc-turn-step-label", "Answer Sam"));
  var stepSep = el("span", "sc-turn-sep", "→");
  var stepAsk = el("span", "sc-turn-step");
  var stepAskDot = el("span", "sc-turn-dot", "2");
  stepAsk.appendChild(stepAskDot);
  stepAsk.appendChild(el("span", "sc-turn-step-label", "Ask Sam"));
  stepper.appendChild(stepAnswer);
  stepper.appendChild(stepSep);
  stepper.appendChild(stepAsk);

  stageHead.appendChild(stageTopic);
  stageHead.appendChild(stepper);
  stagePanel.appendChild(stageHead);

  // Chat log
  var chatLog = el("div", "sc-chat-log");
  chatLog.setAttribute("aria-live", "polite");
  chatLog.hidden = true;
  stagePanel.appendChild(chatLog);

  // Composer dock
  var composer = el("div", "sc-composer");
  composer.hidden = true;

  var taskBar = el("div", "sc-task-bar");
  var taskText = el("p", "sc-task-text");
  var taskPhase = el("span", "sc-task-phase");
  var taskBody = el("span");
  taskText.appendChild(taskPhase);
  taskText.appendChild(taskBody);
  var hintBtn = el("button", "sc-btn-soft", "Show hint");
  hintBtn.type = "button";
  hintBtn.style.height = "34px";
  hintBtn.style.fontSize = "12.5px";
  taskBar.appendChild(taskText);
  taskBar.appendChild(hintBtn);

  var startersWrap = el("div", "sc-starters");
  startersWrap.hidden = true;
  FREE_STARTERS.forEach(function (q) {
    var b = el("button", "sc-starter-btn", q);
    b.type = "button";
    b.addEventListener("click", function () {
      textarea.value = q;
      textarea.focus();
      setNote("Tap Send, or tap Speak to say it yourself.", false);
    });
    startersWrap.appendChild(b);
  });

  var hintBox = el("div", "sc-hint-box");
  hintBox.hidden = true;
  var hintText = el("span");
  var hintListenBtn = el("button", "sc-play-mini", "Hear example");
  hintListenBtn.type = "button";
  hintListenBtn.insertBefore(svgIcon("M11 5L6 9H2v6h4l5 4V5z", 13), hintListenBtn.firstChild);
  hintBox.appendChild(hintText);
  hintBox.appendChild(hintListenBtn);

  var textarea = el("textarea", "sc-textarea");
  textarea.rows = 1;
  textarea.maxLength = 240;
  textarea.setAttribute("aria-label", "Your spoken or typed sentence");
  textarea.placeholder = "Tap Speak to talk, or type here…";

  var actionRow = el("div", "sc-action-row");
  var micBtn = el("button", "sc-mic-btn");
  micBtn.type = "button";
  var micIcon = svgIcon("M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8", 18);
  var micLabel = el("span", "", "Speak");
  micBtn.appendChild(micIcon);
  micBtn.appendChild(micLabel);

  var skipBtn = el("button", "sc-btn-soft", "Skip");
  skipBtn.type = "button";
  skipBtn.style.height = "48px";

  var sendBtn = el("button", "sc-send-btn", "Send");
  sendBtn.type = "button";
  sendBtn.insertBefore(svgIcon("M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z", 16), sendBtn.firstChild);

  actionRow.appendChild(micBtn);
  actionRow.appendChild(skipBtn);
  actionRow.appendChild(sendBtn);

  var footMeta = el("div", "sc-foot-meta");
  var noteEl = el("p", "sc-note", "");
  var autoLabel = el("label", "sc-auto-toggle");
  var autoChk = el("input");
  autoChk.type = "checkbox";
  autoChk.checked = autoSend;
  autoLabel.appendChild(autoChk);
  autoLabel.appendChild(document.createTextNode("Auto-send after speaking"));
  footMeta.appendChild(noteEl);
  footMeta.appendChild(autoLabel);

  composer.appendChild(taskBar);
  composer.appendChild(startersWrap);
  composer.appendChild(hintBox);
  composer.appendChild(textarea);
  composer.appendChild(actionRow);
  composer.appendChild(footMeta);
  stagePanel.appendChild(composer);

  // Done celebration bar
  var doneBar = el("div", "sc-done-bar");
  doneBar.hidden = true;
  var doneSummary = el("div", "sc-done-summary");
  var starsRow = el("div", "sc-stars-row");
  var doneText = el("p", "sc-task-text", "");
  doneSummary.appendChild(starsRow);
  doneSummary.appendChild(doneText);
  var doneActions = el("div", "sc-intro-actions");
  var tryFreeBtn = el("button", "sc-btn-soft", "Continue in Free Q&A");
  tryFreeBtn.type = "button";
  var restartBtn = el("button", "sc-btn-primary", "Play Again");
  restartBtn.type = "button";
  doneActions.appendChild(tryFreeBtn);
  doneActions.appendChild(restartBtn);
  doneBar.appendChild(doneSummary);
  doneBar.appendChild(doneActions);
  stagePanel.appendChild(doneBar);

  grid.appendChild(samPanel);
  grid.appendChild(stagePanel);
  app.appendChild(grid);

  // ── Status & audio helpers ───────────────────────────────────────────────
  function setSamState(kind, label) {
    avatarStage.classList.remove("is-speaking", "is-listening", "is-thinking", "is-error");
    stateLine.classList.remove("is-speaking", "is-listening", "is-thinking", "is-error");
    mobileCallStatus.classList.remove("is-speaking", "is-listening", "is-thinking", "is-error");
    if (kind && kind !== "ready") {
      avatarStage.classList.add("is-" + kind);
      stateLine.classList.add("is-" + kind);
      mobileCallStatus.classList.add("is-" + kind);
    }
    var txt = label || "Ready";
    stateText.textContent = txt;
    mobileCallStatus.textContent = txt;
  }

  function setNote(text, isError) {
    noteEl.textContent = text || "";
    noteEl.classList.toggle("is-error", Boolean(isError));
  }

  function stopAudio() {
    runId++;
    try { player.pause(); } catch (e) {}
    if (!rec && !mediaRec && !busy) setSamState("ready", "Ready");
  }

  player.addEventListener("ended", function () {
    if (!rec && !mediaRec && !busy) setSamState("ready", "Ready");
  });
  player.addEventListener("pause", function () {
    if (!rec && !mediaRec && !busy && player.currentTime > 0 && !player.ended) {
      setSamState("ready", "Ready");
    }
  });

  function playDataUrl(url, mine) {
    if (mine !== runId) return;
    player.src = url;
    setSamState("speaking", "Speaking…");
    player.play().catch(function () {
      if (mine !== runId) return;
      setSamState("ready", "Tap Play to hear Sam");
      setNote("Tap Play on Sam’s message to hear his voice.", false);
    });
  }

  function speakText(text, targetNoteEl, forceSlow) {
    var clean = String(text || "").trim();
    if (!clean) return;
    var useSlow = typeof forceSlow === "boolean" ? forceSlow : slow;
    lastSamLine = clean;
    replayBtn.disabled = false;
    var mine = ++runId;
    try { player.pause(); } catch (e) {}
    var key = voice + ":" + (useSlow ? "slow" : "normal") + ":" + clean;
    if (audioCache.has(key)) {
      playDataUrl(audioCache.get(key), mine);
      return;
    }
    setSamState("speaking", "Loading voice…");
    fetch(API + "/api/unit11a/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean, speed: useSlow ? "slow" : "normal", voice: voice }),
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (mine !== runId) return;
        if (!res.ok || !res.d || !res.d.audioBase64) {
          throw new Error((res.d && res.d.error) || "Voice unavailable.");
        }
        var url = "data:" + (res.d.mimeType || "audio/wav") + ";base64," + res.d.audioBase64;
        if (audioCache.size > 60) {
          var firstKey = audioCache.keys().next().value;
          if (firstKey) audioCache.delete(firstKey);
        }
        audioCache.set(key, url);
        playDataUrl(url, mine);
        if (targetNoteEl) targetNoteEl.textContent = "";
      })
      .catch(function (err) {
        if (mine !== runId) return;
        setSamState("error", "Voice unavailable");
        var msg = (err && err.message) ? err.message : "Sam’s voice could not play. Please read the message.";
        if (targetNoteEl) {
          targetNoteEl.textContent = msg;
          targetNoteEl.classList.add("is-error");
        } else {
          setNote(msg, true);
        }
      });
  }

  function unlockAudio() {
    try {
      player.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
      var p = player.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  // ── Rendering chat messages safely ───────────────────────────────────────
  function scrollLog() {
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function showThinkingBubble() {
    hideThinkingBubble();
    var row = el("div", "sc-msg-row is-sam");
    row.appendChild(makeAvatarImg("sc-msg-av", "sc-msg-av-fallback"));
    var wrap = el("div", "sc-bubble-wrap");
    wrap.appendChild(el("span", "sc-speaker-label", "Sam"));
    var bubble = el("div", "sc-bubble");
    var dots = el("span", "sc-typing-dots");
    dots.setAttribute("aria-label", "Sam is thinking");
    for (var i = 0; i < 3; i++) dots.appendChild(el("i"));
    bubble.appendChild(dots);
    wrap.appendChild(bubble);
    row.appendChild(wrap);
    chatLog.appendChild(row);
    thinkingRow = row;
    scrollLog();
  }

  function hideThinkingBubble() {
    if (thinkingRow && thinkingRow.parentNode) thinkingRow.parentNode.removeChild(thinkingRow);
    thinkingRow = null;
  }

  function addSamMessage(text) {
    hideThinkingBubble();
    history.push({ role: "sam", text: text });
    var row = el("div", "sc-msg-row is-sam");
    row.appendChild(makeAvatarImg("sc-msg-av", "sc-msg-av-fallback"));
    var wrap = el("div", "sc-bubble-wrap");
    wrap.appendChild(el("span", "sc-speaker-label", "Sam"));
    var bubble = el("div", "sc-bubble");
    bubble.appendChild(el("p", "sc-bubble-text", text));
    var foot = el("div", "sc-bubble-foot");
    var listenBtn = el("button", "sc-play-mini", "Play");
    listenBtn.type = "button";
    listenBtn.setAttribute("aria-label", "Play Sam’s message");
    listenBtn.insertBefore(svgIcon("M11 5L6 9H2v6h4l5 4V5z", 13), listenBtn.firstChild);
    listenBtn.addEventListener("click", function () { unlockAudio(); speakText(text, null, false); });
    var slowPlayBtn = el("button", "sc-play-mini", "Slow");
    slowPlayBtn.type = "button";
    slowPlayBtn.setAttribute("aria-label", "Play Sam’s message slowly");
    slowPlayBtn.addEventListener("click", function () { unlockAudio(); speakText(text, null, true); });
    foot.appendChild(listenBtn);
    foot.appendChild(slowPlayBtn);
    bubble.appendChild(foot);
    wrap.appendChild(bubble);
    row.appendChild(wrap);
    chatLog.appendChild(row);
    scrollLog();
  }

  function addMeMessage(text) {
    history.push({ role: "student", text: text });
    var row = el("div", "sc-msg-row is-me");
    var wrap = el("div", "sc-bubble-wrap");
    wrap.appendChild(el("span", "sc-speaker-label", "You"));
    var bubble = el("div", "sc-bubble");
    bubble.appendChild(el("p", "sc-bubble-text", text));
    wrap.appendChild(bubble);
    row.appendChild(wrap);
    chatLog.appendChild(row);
    scrollLog();
  }

  function addFeedback(label, modelSentence, tipText) {
    var card = el("div", "sc-feedback-card");
    var head = el("div", "sc-feedback-head");
    var lbl = el("p", "sc-feedback-label");
    lbl.appendChild(svgIcon("M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z", 14));
    lbl.appendChild(document.createTextNode(label));
    head.appendChild(lbl);
    card.appendChild(head);
    if (modelSentence) card.appendChild(el("p", "sc-feedback-model", "“" + modelSentence + "”"));
    if (tipText) card.appendChild(el("p", "sc-feedback-tip", tipText));

    if (modelSentence) {
      var actions = el("div", "sc-feedback-actions");
      var hearBtn = el("button", "sc-play-mini", "Listen to model");
      hearBtn.type = "button";
      hearBtn.insertBefore(svgIcon("M11 5L6 9H2v6h4l5 4V5z", 13), hearBtn.firstChild);
      hearBtn.addEventListener("click", function () { unlockAudio(); speakText(modelSentence, null, true); });
      var tryBtn = el("button", "sc-play-mini", "Try again");
      tryBtn.type = "button";
      tryBtn.insertBefore(svgIcon("M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z", 13), tryBtn.firstChild);
      tryBtn.addEventListener("click", function () { if (!busy) toggleMic(); });
      actions.appendChild(hearBtn);
      actions.appendChild(tryBtn);
      card.appendChild(actions);
    }

    chatLog.appendChild(card);
    scrollLog();
  }

  function addSystemSummary(text) {
    var row = el("div", "sc-msg-row is-system");
    row.appendChild(el("p", "sc-summary-note", text));
    chatLog.appendChild(row);
    scrollLog();
  }

  // ── UI updates ───────────────────────────────────────────────────────────
  function updateChrome() {
    btnGuided.setAttribute("aria-pressed", String(gameMode === "guided"));
    btnFree.setAttribute("aria-pressed", String(gameMode === "free"));

    if (gameMode === "free") {
      metricsEl.textContent = "Free Q&A · A1";
      progressGroup.hidden = true;
      skipBtn.hidden = true;
      hintBtn.hidden = true;
      hintBox.hidden = true;
      startersWrap.hidden = false;
      stepper.hidden = true;
      stageWhen.textContent = "";
      stageWhen.appendChild(svgIcon("M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", 13));
      stageWhen.appendChild(document.createTextNode("Free Q&A · CEFR A1"));
      stageVerb.textContent = "Ask Sam anything in the simple past";
      taskPhase.textContent = "Your turn:";
      taskBody.textContent = "Tap a starter below or speak your own question.";
    } else {
      progressGroup.hidden = false;
      skipBtn.hidden = false;
      hintBtn.hidden = false;
      startersWrap.hidden = true;
      stepper.hidden = false;
      var doneCount = completedTopics.length;
      progressTitle.textContent = "Unit 11A Topics";
      progressCount.textContent = doneCount + " / " + TOPICS.length;
      progressFill.style.transform = "scaleX(" + (doneCount / TOPICS.length).toFixed(3) + ")";
      metricsEl.textContent = "";
      var sStrong = el("strong", "", score + " / " + (TOPICS.length * 2));
      metricsEl.appendChild(sStrong);
      metricsEl.appendChild(document.createTextNode(" pts · " + Math.min(topicIdx + 1, TOPICS.length) + "/" + TOPICS.length));

      topicRowEls.forEach(function (item, idx) {
        if (!item) return;
        var isDone = completedTopics.indexOf(idx) !== -1;
        var isCur = started && !finished && idx === topicIdx;
        item.li.classList.toggle("is-done", isDone);
        item.li.classList.toggle("is-current", isCur);
        item.mark.textContent = "";
        if (isDone) {
          item.mark.appendChild(svgIcon("M20 6L9 17l-5-5", 13));
        } else if (isCur) {
          item.mark.textContent = turnMode === "ask" ? "Ask" : "Answer";
        }
      });

      var t = TOPICS[Math.min(topicIdx, TOPICS.length - 1)];
      if (t) {
        stageWhen.textContent = "";
        stageWhen.appendChild(svgIcon(getGroupIcon(t.when), 13));
        stageWhen.appendChild(document.createTextNode(t.when + " · Topic " + (Math.min(topicIdx, TOPICS.length - 1) + 1) + " of " + TOPICS.length));
        stageVerb.textContent = t.verb;

        stepAnswer.classList.toggle("is-active", turnMode === "answer" && !finished);
        stepAnswer.classList.toggle("is-done", turnMode === "ask" || finished);
        stepAnswerDot.textContent = (turnMode === "ask" || finished) ? "✓" : "1";

        stepAsk.classList.toggle("is-active", turnMode === "ask" && !finished);
        stepAsk.classList.toggle("is-done", finished);
        stepAskDot.textContent = finished ? "✓" : "2";

        if (turnMode === "answer") {
          taskPhase.textContent = "Step 1:";
          taskBody.textContent = "Answer Sam with a full simple-past sentence.";
          hintText.textContent = "";
          hintText.appendChild(el("strong", "", "Example: "));
          hintText.appendChild(document.createTextNode(t.answerFrame));
        } else {
          taskPhase.textContent = "Step 2:";
          taskBody.textContent = "Ask Sam about " + t.verb + ".";
          hintText.textContent = "";
          hintText.appendChild(el("strong", "", "Example: "));
          hintText.appendChild(document.createTextNode(t.askFrame));
        }
        hintBox.hidden = !hintOpen;
        hintBtn.textContent = hintOpen ? "Hide hint" : "Show hint";
      }
    }
  }

  function setBusy(v) {
    busy = v;
    sendBtn.disabled = v;
    skipBtn.disabled = v;
    micBtn.disabled = v || (!SR && !hasMediaRec);
    textarea.disabled = v;
  }

  function stopMicIfActive() {
    if (recordTimer) { clearTimeout(recordTimer); recordTimer = null; }
    if (rec) {
      try { rec.abort(); } catch (e) {}
      rec = null;
    }
    if (mediaRec && mediaRec.state !== "inactive") {
      try { mediaRec.stop(); } catch (e) {}
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach(function (t) { t.stop(); });
      mediaStream = null;
    }
    micBtn.classList.remove("is-recording");
    textarea.classList.remove("is-listening");
    micLabel.textContent = "Speak";
  }

  // ── Session flow ─────────────────────────────────────────────────────────
  function startSession(mode) {
    stopAudio();
    stopMicIfActive();
    hideThinkingBubble();
    gameMode = mode;
    started = true;
    finished = false;
    tries = 0;
    score = 0;
    topicIdx = 0;
    completedTopics = [];
    history = [];
    hintOpen = false;
    chatLog.textContent = "";
    textarea.value = "";
    introView.hidden = true;
    doneBar.hidden = true;
    stageHead.hidden = false;
    chatLog.hidden = false;
    composer.hidden = false;
    app.classList.add("is-session-active");
    closeSheet();
    setNote("", false);
    setBusy(false);

    if (mode === "free") {
      turnMode = "free";
      updateChrome();
      var opener = FREE_OPENERS[Math.floor(Math.random() * FREE_OPENERS.length)];
      addSamMessage(opener);
      speakText(opener);
    } else {
      turnMode = "answer";
      updateChrome();
      try { if (window.LAFinish) LAFinish.startTimer(); } catch (e) {}
      var firstQ = "Hi, I’m Sam! " + TOPICS[0].question;
      addSamMessage(firstQ);
      speakText(firstQ);
    }
  }

  function switchMode(newMode) {
    if (gameMode === newMode && !finished) return;
    if (!started) {
      gameMode = newMode;
      updateChrome();
      if (newMode === "free") {
        introTitle.textContent = "Ask Sam anything in the simple past";
        introLead.textContent = "Have a friendly voice chat with Sam. Ask about his day or weekend, and answer his questions in full sentences. Every reply stays at Starter A1 level.";
      } else {
        introTitle.textContent = "Speak English face-to-face with Sam";
        introLead.textContent = "Practice all 9 Unit 11A simple-past questions with real voice conversation. Answer Sam with full sentences, then ask him back. Every reply stays at Starter A1 level.";
      }
      return;
    }
    startSession(newMode);
  }

  function advanceGuided(samReaction) {
    tries = 0;
    textarea.value = "";
    hintOpen = false;

    if (turnMode === "answer") {
      turnMode = "ask";
      updateChrome();
      var askPrompt = (samReaction ? samReaction + " " : "") + "Now you ask me!";
      addSamMessage(askPrompt);
      speakText(askPrompt);
      return;
    }

    if (completedTopics.indexOf(topicIdx) === -1) completedTopics.push(topicIdx);
    topicIdx++;
    turnMode = "answer";

    if (topicIdx >= TOPICS.length) {
      finishGuided(samReaction);
      return;
    }

    updateChrome();
    var nextQ = (samReaction ? samReaction + " " : "") + TOPICS[topicIdx].question;
    addSamMessage(nextQ);
    speakText(nextQ);
  }

  function finishGuided(samReaction) {
    finished = true;
    composer.hidden = true;
    doneBar.hidden = false;
    updateChrome();

    var total = TOPICS.length * 2;
    var pct = score / total;
    var stars = pct >= 0.8 ? 3 : pct >= 0.6 ? 2 : pct >= 0.35 ? 1 : 0;
    var goodbye = (samReaction ? samReaction + " " : "") + "Great talking with you today! You finished all 9 topics.";
    addSamMessage(goodbye);
    speakText(goodbye);
    addSystemSummary("Finished: " + score + " / " + total + " right on the first try (" + Math.round(pct * 100) + "%).");

    starsRow.textContent = "";
    for (var s = 0; s < 3; s++) {
      var st = svgIcon("M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z", 22, s < stars);
      if (s >= stars) st.classList.add("is-empty");
      starsRow.appendChild(st);
    }
    doneText.textContent = score + " / " + total + " first-try points · " + Math.round(pct * 100) + "% accuracy";

    try { if (window.LASfx) LASfx.win(); } catch (e) {}
    try { if (window.LAStars) { LAStars.recordPlay(GAME_ID); if (stars) LAStars.save(GAME_ID, stars); } } catch (e) {}
    try {
      if (window.LAFinish) {
        LAFinish.show({
          gameId: GAME_ID,
          score: score,
          total: total,
          stars: stars,
          accuracy: Math.round(pct * 100),
          mistakes: total - score,
          onAgain: function () { startSession("guided"); },
          onModes: function () { startSession("free"); },
          backHref: "../",
          save: false,
        });
      }
    } catch (e) {}
  }

  // ── Submit turn to Gemini server ─────────────────────────────────────────
  function submitTurn() {
    var text = textarea.value.replace(/\s+/g, " ").trim();
    if (!text || busy) return;
    stopMicIfActive();
    stopAudio();

    addMeMessage(text);
    textarea.value = "";
    setBusy(true);
    setSamState("thinking", "Thinking…");
    setNote("Sam is checking your sentence…", false);
    showThinkingBubble();

    var payload = {
      mode: gameMode === "free" ? "free" : turnMode,
      topic: gameMode === "free" ? undefined : topicIdx,
      text: text,
      history: history.slice(-6),
    };

    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 45000);

    fetch(API + "/api/unit11a/speaking-chat", {
      method: "POST",
      signal: ctl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        hideThinkingBubble();
        if (!res.ok || !res.d || !res.d.ok || !res.d.result) {
          throw new Error((res.d && res.d.error) || "Sam could not answer right now.");
        }
        var out = res.d.result;
        setBusy(false);
        setNote("", false);

        if (gameMode === "free") {
          if (out.ok) {
            try { if (window.LASfx) LASfx.correct(); } catch (e) {}
            var combined = out.reply + (out.followUp ? " " + out.followUp : "");
            addSamMessage(combined);
            speakText(combined);
          } else {
            try { if (window.LASfx) LASfx.wrong(); } catch (e) {}
            if (out.correction || out.tip) {
              addFeedback("Try a full sentence", out.correction || "", out.tip || "");
            }
            addSamMessage(out.reply);
            speakText(out.reply);
          }
          return;
        }

        if (out.ok) {
          try { if (window.LASfx) LASfx.correct(); } catch (e) {}
          if (tries === 0) score++;
          advanceGuided(out.reply);
          return;
        }

        tries++;
        try { if (window.LASfx) LASfx.wrong(); } catch (e) {}
        if (out.correction || out.tip) {
          addFeedback("Try saying this", out.correction || "", out.tip || "");
        }
        if (tries >= 3) {
          advanceGuided("Good try! Let’s keep going.");
          return;
        }
        addSamMessage(out.reply);
        speakText(out.reply);
      })
      .catch(function (err) {
        hideThinkingBubble();
        setBusy(false);
        setSamState("error", "Connection issue");
        textarea.value = text;
        var msg = (err && err.name === "AbortError")
          ? "Sam took too long to answer. Please press Send again."
          : (err && err.message ? err.message : "Could not reach Sam. Please press Send again.");
        setNote(msg, true);
      })
      .finally(function () { clearTimeout(timer); });
  }

  // ── Voice Input: Live SpeechRecognition + Gemini Transcribe fallback ─────
  function startLiveRecognition() {
    var instance = new SR();
    var finalText = "";
    rec = instance;
    instance.lang = "en-US";
    instance.interimResults = true;
    instance.continuous = false;
    instance.maxAlternatives = 1;

    micBtn.classList.add("is-recording");
    textarea.classList.add("is-listening");
    micLabel.textContent = "Stop";
    setSamState("listening", "Listening…");
    setNote("Speak clearly in English, then pause or tap Stop.", false);

    instance.onresult = function (event) {
      var interim = "";
      finalText = "";
      for (var k = 0; k < event.results.length; k++) {
        var chunk = event.results[k][0].transcript;
        if (event.results[k].isFinal) finalText += chunk + " ";
        else interim += chunk;
      }
      textarea.value = (finalText + interim).replace(/\s+/g, " ").trim();
    };

    instance.onerror = function (event) {
      if (event.error === "aborted") return;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setNote("Please allow microphone access in your browser settings.", true);
      } else if (event.error === "no-speech") {
        setNote("I didn’t hear anything. Tap Speak and try again.", true);
      } else {
        setNote("Voice input had a problem. Try again or type your sentence.", true);
      }
    };

    instance.onend = function () {
      rec = null;
      micBtn.classList.remove("is-recording");
      textarea.classList.remove("is-listening");
      micLabel.textContent = "Speak";
      if (!busy) setSamState("ready", "Ready");
      var captured = textarea.value.trim();
      if (captured) {
        if (autoSend && !busy) {
          submitTurn();
        } else {
          setNote("Check your words, then press Send.", false);
        }
      }
    };

    try {
      instance.start();
    } catch (e) {
      rec = null;
      micBtn.classList.remove("is-recording");
      textarea.classList.remove("is-listening");
      micLabel.textContent = "Speak";
      setSamState("ready", "Ready");
      setNote("Could not start microphone. Please try again.", true);
    }
  }

  function startMediaFallback() {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (stream) {
        mediaStream = stream;
        mediaChunks = [];
        var mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : (MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4");
        mediaRec = new MediaRecorder(stream, { mimeType: mimeType });

        micBtn.classList.add("is-recording");
        textarea.classList.add("is-listening");
        micLabel.textContent = "Stop";
        setSamState("listening", "Recording…");
        setNote("Speak your sentence, then tap Stop (max 15s).", false);

        mediaRec.ondataavailable = function (e) {
          if (e.data && e.data.size > 0) mediaChunks.push(e.data);
        };

        mediaRec.onstop = function () {
          var blob = new Blob(mediaChunks, { type: mimeType.split(";")[0] });
          if (mediaStream) {
            mediaStream.getTracks().forEach(function (t) { t.stop(); });
            mediaStream = null;
          }
          mediaRec = null;
          micBtn.classList.remove("is-recording");
          textarea.classList.remove("is-listening");
          micLabel.textContent = "Speak";
          if (recordTimer) { clearTimeout(recordTimer); recordTimer = null; }
          if (blob.size < 400) {
            setSamState("ready", "Ready");
            setNote("Recording was too short. Please try again.", true);
            return;
          }
          transcribeBlob(blob, mimeType.split(";")[0]);
        };

        mediaRec.start();
        recordTimer = setTimeout(function () {
          if (mediaRec && mediaRec.state === "recording") mediaRec.stop();
        }, 15000);
      })
      .catch(function () {
        setSamState("error", "Mic blocked");
        setNote("Please allow microphone access, or type your sentence.", true);
      });
  }

  function transcribeBlob(blob, mime) {
    setBusy(true);
    setSamState("thinking", "Transcribing…");
    setNote("Turning your voice into text…", false);
    var reader = new FileReader();
    reader.onloadend = function () {
      var dataUrl = String(reader.result || "");
      var base64 = dataUrl.split(",")[1] || "";
      fetch(API + "/api/unit11a/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audio: base64, mime: mime }),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          setBusy(false);
          if (!res.ok || !res.d || !res.d.ok) {
            throw new Error((res.d && res.d.error) || "Could not understand audio.");
          }
          var text = String(res.d.transcript || "").trim();
          if (!text) {
            setSamState("ready", "Ready");
            setNote("I didn’t hear words. Please speak again.", true);
            return;
          }
          textarea.value = text;
          setSamState("ready", "Ready");
          if (autoSend) submitTurn();
          else setNote("Check your words, then press Send.", false);
        })
        .catch(function (err) {
          setBusy(false);
          setSamState("error", "Try again");
          setNote((err && err.message) || "Could not transcribe. Please try again or type.", true);
        });
    };
    reader.readAsDataURL(blob);
  }

  function toggleMic() {
    if (busy) return;
    if (rec) { rec.stop(); return; }
    if (mediaRec && mediaRec.state === "recording") { mediaRec.stop(); return; }
    stopAudio();
    unlockAudio();
    if (SR) startLiveRecognition();
    else if (hasMediaRec) startMediaFallback();
    else setNote("Voice input is not supported in this browser. Please type your sentence.", true);
  }

  // ── Event bindings ───────────────────────────────────────────────────────
  btnGuided.addEventListener("click", function () { switchMode("guided"); });
  btnFree.addEventListener("click", function () { switchMode("free"); });

  startBtn.addEventListener("click", function () {
    unlockAudio();
    startSession(gameMode);
  });

  testVoiceBtn.addEventListener("click", function () {
    unlockAudio();
    introNote.textContent = "";
    introNote.classList.remove("is-error");
    speakText("Hi! I’m Sam. Let’s practice speaking English together!", introNote);
  });

  voiceSelect.addEventListener("change", function () {
    voice = voiceSelect.value;
    try { localStorage.setItem("sam-voice-id", voice); } catch (e) {}
    if (lastSamLine && !rec && !mediaRec && !busy) {
      unlockAudio();
      speakText(lastSamLine);
    }
  });

  speedBtn.addEventListener("click", function () {
    slow = !slow;
    speedBtn.textContent = slow ? "Slow" : "1×";
    speedBtn.classList.toggle("is-active", slow);
    if (lastSamLine && !rec && !mediaRec && !busy) {
      unlockAudio();
      speakText(lastSamLine);
    }
  });

  replayBtn.addEventListener("click", function () {
    if (lastSamLine) {
      unlockAudio();
      speakText(lastSamLine);
    }
  });

  hintBtn.addEventListener("click", function () {
    hintOpen = !hintOpen;
    hintBox.hidden = !hintOpen;
    hintBtn.textContent = hintOpen ? "Hide hint" : "Show hint";
  });

  hintListenBtn.addEventListener("click", function () {
    var t = TOPICS[Math.min(topicIdx, TOPICS.length - 1)];
    if (!t) return;
    unlockAudio();
    speakText(turnMode === "ask" ? t.askFrame : t.answerSample, null, true);
  });

  micBtn.addEventListener("click", toggleMic);
  sendBtn.addEventListener("click", submitTurn);
  skipBtn.addEventListener("click", function () {
    if (!busy && gameMode === "guided" && !finished) {
      stopMicIfActive();
      advanceGuided("");
    }
  });

  function openSheet() {
    samPanel.classList.add("is-open");
    sheetBackdrop.classList.add("is-open");
    drawerBtn.setAttribute("aria-expanded", "true");
  }
  function closeSheet() {
    samPanel.classList.remove("is-open");
    sheetBackdrop.classList.remove("is-open");
    drawerBtn.setAttribute("aria-expanded", "false");
  }
  drawerBtn.addEventListener("click", function () {
    if (samPanel.classList.contains("is-open")) closeSheet();
    else openSheet();
  });
  sheetCloseBtn.addEventListener("click", closeSheet);
  sheetBackdrop.addEventListener("click", closeSheet);
  sheetGuidedBtn.addEventListener("click", function () { closeSheet(); switchMode("guided"); });
  sheetFreeBtn.addEventListener("click", function () { closeSheet(); switchMode("free"); });
  sheetThemeBtn.addEventListener("click", toggleTheme);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && samPanel.classList.contains("is-open")) closeSheet();
  });

  function syncSheetModeButtons() {
    sheetGuidedBtn.classList.toggle("is-active", gameMode === "guided");
    sheetFreeBtn.classList.toggle("is-active", gameMode === "free");
    actionRow.classList.toggle("is-free-mode", gameMode === "free");
  }
  var origUpdateChrome = updateChrome;
  updateChrome = function () {
    origUpdateChrome();
    syncSheetModeButtons();
  };

  autoChk.addEventListener("change", function () {
    autoSend = autoChk.checked;
    sheetAutoChk.checked = autoSend;
    try { localStorage.setItem("sam-auto-send", autoSend ? "1" : "0"); } catch (e) {}
  });
  sheetAutoChk.addEventListener("change", function () {
    autoSend = sheetAutoChk.checked;
    autoChk.checked = autoSend;
    try { localStorage.setItem("sam-auto-send", autoSend ? "1" : "0"); } catch (e) {}
  });

  // Track visual viewport height on mobile so soft keyboard never overlaps composer
  function updateViewportHeight() {
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--sc-vvh", Math.round(h) + "px");
    if (started && !chatLog.hidden) scrollLog();
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", updateViewportHeight);
  }
  window.addEventListener("resize", updateViewportHeight);
  updateViewportHeight();

  textarea.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitTurn();
    }
  });
  textarea.addEventListener("focus", function () {
    setTimeout(scrollLog, 180);
  });

  tryFreeBtn.addEventListener("click", function () { startSession("free"); });
  restartBtn.addEventListener("click", function () { startSession("guided"); });

  if (!SR && !hasMediaRec) {
    micBtn.disabled = true;
    setNote("Voice input is not supported in this browser. Type your sentence instead.", false);
  }

  updateChrome();
})();

// STUDYSPACE ADAPTIVE PERFORMANCE DETECTOR
function getDevicePerformanceLevel() {
  const cores = navigator.hardwareConcurrency || 0;
  const memory = navigator.deviceMemory || 0;

  const isMobileDevice =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  // Unknown mobile devices receive a cautious setting
  if (!cores && !memory) {
    return isMobileDevice ? "low" : "medium";
  }

  // Entry-level devices
  if (
    (cores > 0 && cores <= 4) ||
    (memory > 0 && memory <= 4)
  ) {
    return "low";
  }

  // Mid-range devices
  if (
    (cores > 0 && cores <= 6) ||
    (memory > 0 && memory <= 6)
  ) {
    return "medium";
  }

  // More capable devices
  return "high";
}

// STUDYSPACE ADAPTIVE VISUAL LIMITS
function getParticleLimit() {
  const level = getDevicePerformanceLevel();

  if (level === "low") return 2;
  if (level === "medium") return 3;

  return 6;
}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let syllabus={}, state={progress:{},tasks:[],notes:[],quizHistory:[]}, view="overview", quiz=null;
let pendingSyllabusSubject = null;
// STUDENT DATA STORAGE MANAGER

const STORAGE_PREFIX = "studyspace-jamb-2027";
const GUEST_STORAGE_KEY = `${STORAGE_PREFIX}:guest`;
const ACTIVE_USER_KEY = `${STORAGE_PREFIX}:active-user`;

const PENDING_ACCOUNT_CHOICE_KEY =
  `${STORAGE_PREFIX}:pending-account-choice`;

const PENDING_ACCOUNT_USER_KEY =
  `${STORAGE_PREFIX}:pending-account-user`;
const PENDING_ACCOUNT_DATA_KEY =
  `${STORAGE_PREFIX}:pending-account-data`;
const PENDING_ACCOUNT_TARGET_USER_KEY =
  `${STORAGE_PREFIX}:pending-account-target-user`;
function getStudentStorageKey(userId = null) {
  return userId
    ? `${STORAGE_PREFIX}:user:${userId}`
    : GUEST_STORAGE_KEY;
}

function saveStudentBackup(data, label = "safety") {
  const backupPrefix =
    `${STORAGE_PREFIX}:backup:${label}:`;

  const backupKey =
    `${backupPrefix}${Date.now()}`;

  try {
    // Find previous backups for this category
    const previousKeys = Object.keys(localStorage)
      .filter(key => key.startsWith(backupPrefix))
      .sort();

    // Keep the newest existing backup before saving
    previousKeys.slice(0, -1).forEach(key => {
      localStorage.removeItem(key);
    });

    // Save the newest backup
    localStorage.setItem(
      backupKey,
      JSON.stringify(data)
    );

    // Remove older backups after successful saving
    Object.keys(localStorage)
      .filter(key =>
        key.startsWith(backupPrefix) &&
        key !== backupKey
      )
      .forEach(key => {
        localStorage.removeItem(key);
      });

    return true;

  } catch (error) {
    // A backup failure must never block progress restoration
    console.warn(
      "Student backup skipped. Existing progress is preserved:",
      error
    );

    return false;
  }
}

function readStudentStorage(userId = null) {
  const key = getStudentStorageKey(userId);

  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch (error) {
    console.error("Student storage read failed:", error);
    return {};
  }
}

function writeStudentStorage(data, userId = null) {
  const key = getStudentStorageKey(userId);

  localStorage.setItem(key, JSON.stringify(data));
}

const colors={"Mathematics":["#eeeaff","#6558d3","∑"],"Physics":["#e5f4ff","#338bd0","ϕ"],"Chemistry":["#fff0e2","#d68a32","⚗"], "Use of English":["#ffeaf2","#d65d91","Aa"],
"Biology":["#e8f7ed","#24965b","B"],"Agriculture":["#edf7e8","#5c9b42","Ag"],
"Government":["#e9efff","#5474c9","G"],"Economics":["#fff4df","#c18a2b","₦"],
"Literature in English":["#fff0f4","#c45d82","L"],"Geography":["#e8f5fa","#368eaa","Geo"]
};

const SUBJECT_GROUPS={
 "Sciences & Agriculture":["Agriculture","Biology","Chemistry","Mathematics","Physics","Home Economics","Computer Studies","Physical and Health Education"],
 "Arts, Languages & Humanities":["Arabic","Art (Fine Art)","Christian Religious Studies","French","Hausa","History","Igbo","Islamic Studies","Literature in English","Music","Yoruba"],
 "Commercial & Social Sciences":["Commerce","Economics","Geography","Government","Principles of Accounts"]
};
const ALL_SUBJECTS=["Use of English",...Object.values(SUBJECT_GROUPS).flat()];
function selectedSubjects(){return (state.selectedSubjects||["Use of English","Mathematics","Physics","Chemistry"]).filter(n=>ALL_SUBJECTS.includes(n))}
function subjectSelectOptions(){return selectedSubjects().map(n=>`<option>${esc(n)}</option>`).join("")}
function subjectColour(n){return colors[n]||["#eeeaff","#6558d3","✦"]}
const questionBank=[
{
  subject: "Mathematics",
  topic: "Number bases / Modular arithmetic",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "If 3x + 5 = 20, what is x?",
  opts: ["3", "5", "7", "8"],
  a: 1,
  why: "Subtract 5 from both sides, then divide by 3."
},
{
  subject: "Mathematics",
  topic: "Coordinate Geometry",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "What is the gradient of the line joining (1, 2) and (3, 6)?",
  opts: ["1", "2", "3", "4"],
  a: 1,
  why: "Gradient = (6 − 2) / (3 − 1) = 2."
},
{
  subject: "Mathematics",
  topic: "Probability",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "What is the probability of getting a head when a fair coin is tossed once?",
  opts: ["1/4", "1/3", "1/2", "1"],
  a: 2,
  why: "There is one favourable outcome among two equally likely outcomes."
},
{
  subject: "Physics",
  topic: "Physical Quantities and Units",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "The SI unit of force is the…",
  opts: ["Joule", "Watt", "Newton", "Pascal"],
  a: 2,
  why: "Force is measured in newtons (N)."
},
{
  subject: "Physics",
  topic: "Electric Current",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "Which instrument is used to measure electric current?",
  opts: ["Voltmeter", "Ammeter", "Barometer", "Thermometer"],
  a: 1,
  why: "An ammeter measures electric current."
},
{
  subject: "Physics",
  topic: "Energy and Work",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "The energy possessed by a moving body is…",
  opts: ["Potential", "Chemical", "Kinetic", "Nuclear"],
  a: 2,
  why: "Kinetic energy is the energy of motion."
},
{
  subject: "Physics",
  topic: "Energy and Work",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "The energy possessed by a moving body is…",
  opts: ["Potential", "Chemical", "Kinetic", "Nuclear"],
  a: 2,
  why: "Kinetic energy is the energy of motion."
},
{
  subject: "Chemistry",
  topic: "Atomic Structure",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "The atomic number of an element is the number of…",
  opts: ["Neutrons", "Protons", "Shells", "Isotopes"],
  a: 1,
  why: "Atomic number equals the number of protons in the nucleus."
},
{
  subject: "Chemistry",
  topic: "Acids, Bases and Salts",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "A solution with pH 3 is…",
  opts: ["Acidic", "Neutral", "Alkaline", "Saturated"],
  a: 0,
  why: "A pH below 7 is acidic."
},
{
  subject: "Chemistry",
  topic: "Separation of Mixtures",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "Which method is best for separating the colours in ink?",
  opts: ["Filtration", "Chromatography", "Decantation", "Sublimation"],
  a: 1,
  why: "Paper chromatography separates components based on their movement through a medium."
},
{
  subject: "Use of English",
  topic: "Synonyms and Antonyms",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "Choose the word nearest in meaning to 'abundant'.",
  opts: ["Scarce", "Plentiful", "Tiny", "Empty"],
  a: 1,
  why: "Abundant means existing in large quantities; plentiful is a close synonym."
},
{
  subject: "Use of English",
  topic: "Concord (Subject–Verb Agreement)",
  difficulty: "Medium",
  source: "StudySpace Original",
  q: "Choose the correct option: Neither the teacher nor the students ___ late.",
  opts: ["was", "is", "were", "has"],
  a: 2,
  why: "With neither…nor, the verb agrees with the nearer subject: students."
},
{
  subject: "Use of English",
  topic: "Oral English – Consonant Sounds",
  difficulty: "Easy",
  source: "StudySpace Original",
  q: "Which word contains the /ʃ/ sound?",
  opts: ["Ship", "Sip", "Chip", "Zip"],
  a: 0,
  why: "The initial sound in 'ship' is /ʃ/."
},
];
async function loadData(){try{const r=await fetch("syllabus.json");syllabus=await r.json()}catch(e){syllabus={}}}

let cloudUser = null;
let cloudSaveTimer = null;


function save() {
  const userId = cloudUser?.id || null;
  const savedData = JSON.parse(JSON.stringify(state));

  // Save to this student's separate local storage
  writeStudentStorage(savedData, userId);

  $("#saveState").textContent = "● Saved locally";

  if (!userId || !supabaseClient) return;

  clearTimeout(cloudSaveTimer);

  cloudSaveTimer = setTimeout(async () => {
    async function uploadProgress(attempt = 1) {
      // Prevent saving to the wrong account
      if (!cloudUser || cloudUser.id !== userId) return;

      if (!navigator.onLine) {
        $("#saveState").textContent =
          "● Saved locally — waiting for internet";
        return;
      }

      const { error } = await supabaseClient
        .from("student_progress")
        .upsert({
          user_id: userId,
          data: savedData,
          updated_at: new Date().toISOString()
        });

      if (error) {
        console.error("Cloud save failed:", error.message);

        $("#saveState").textContent =
          "● Saved locally — cloud pending";

        if (attempt < 3 && navigator.onLine) {
          setTimeout(() => uploadProgress(attempt + 1), 3000);
        }
      } else {
        $("#saveState").textContent = "● Saved to cloud";
      }
    }

    await uploadProgress();
  }, 1000);
}

// AUTOMATIC CLOUD SYNC WHEN INTERNET RETURNS

window.addEventListener("online", async () => {
  if (!cloudUser || !supabaseClient) return;

  console.log("Internet restored. Checking cloud progress...");

  await loadStudentCloudProgress(cloudUser);
});


function loadState() {
  try {
    const legacyKey = "studyspace-jamb-2027";

    // Preserve existing progress in Guest storage
    // only if Guest storage does not already exist.
    if (localStorage.getItem(GUEST_STORAGE_KEY) === null) {
      const oldData = localStorage.getItem(legacyKey);

      if (oldData !== null) {
        JSON.parse(oldData); // Validate before copying
        localStorage.setItem(GUEST_STORAGE_KEY, oldData);
      }
    }

    // Load Guest progress
    state = {
      ...state,
      ...readStudentStorage()
    };

  } catch (error) {
    console.error("Local progress migration failed:", error);
  }

  state.progress ||= {};
  state.tasks ||= [];
  state.notes ||= [];
  state.quizHistory ||= [];

  if (!Array.isArray(state.selectedSubjects)) {
    state.selectedSubjects = [
      "Use of English",
      "Mathematics",
      "Physics",
      "Chemistry"
    ];
  }

  state.studyActivity ||= {};
  state.dailyGoal ||= 3;
  state.streakIdentitySetupComplete ??= false;
}
 
function allTopics() {
  const subjects = state.selectedSubjects || [];

  return subjects.reduce((total, name) => {
    return total + (syllabus[name] || []).length;
  }, 0);
}

function completed() {
  const subjects = state.selectedSubjects || [];
  let total = 0;

  for (const name of subjects) {
    const topics = syllabus[name] || [];

    for (const topic of topics) {
      if (
        state.progress[name + "|" + topic.topic] === "Completed"
      ) {
        total++;
      }
    }
  }

  return total;
}
function recordStudyActivity(topicKey) {
  const today = new Date().toLocaleDateString("en-CA");

  state.studyActivity ||= {};

  state.studyActivity[today] ||= [];

  if (!state.studyActivity[today].includes(topicKey)) {
    state.studyActivity[today].push(topicKey);
  }
 checkFireSprintGoal();
}


function getStudyStreak() {
  const activity = state.studyActivity || {};

  const dateKey = date =>
    date.toLocaleDateString("en-CA");

  const hasActivity = key =>
    activity[key]?.length > 0;

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let checkDate;

  if (hasActivity(dateKey(today))) {
    checkDate = today;
  } else if (hasActivity(dateKey(yesterday))) {
    checkDate = yesterday;
  } else {
    return 0;
  }

  let streak = 0;

  while (hasActivity(dateKey(checkDate))) {
    streak++;

    checkDate = new Date(checkDate);
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return streak;
}

function getTodayCompletedTopics() {
  const today = new Date().toLocaleDateString("en-CA");

  return (state.studyActivity?.[today] || []).length;
}

function showFireSprint() {
  const streak = getStudyStreak();

  const overlay = document.createElement("div");
  overlay.className = "fire-sprint-overlay";


const emberCount = Math.min(getParticleLimit(), 4);
const emberClasses = [
  "ember-one",
  "ember-two",
  "ember-three",
  "ember-four"
];

const embers = Array.from(
  { length: emberCount },
  (_, index) =>
    `<span class="fire-sprint-ember ${emberClasses[index]}"></span>`
).join("");

overlay.innerHTML = `
  <div class="fire-sprint-burst">
    <span class="fire-sprint-core"></span>
    ${embers}
  </div>

  <div class="fire-sprint-message">
    <p>DAILY GOAL COMPLETE</p>
    <strong>${streak}</strong>
    <span>DAY STREAK 🔥</span>
    <p>You're building something amazing!</p>
  </div>

  <small>Tap anywhere to skip</small>
`;

  document.body.appendChild(overlay);

  if (navigator.vibrate) {
    navigator.vibrate(80);
  }

  let timer;

  function finish() {
    if (overlay.classList.contains("is-leaving")) return;

    overlay.classList.add("is-leaving");
    clearTimeout(timer);

    setTimeout(() => overlay.remove(), 500);
  }

  overlay.addEventListener("click", finish);

  timer = setTimeout(finish, 4000);
}

function checkFireSprintGoal() {
  const today = new Date().toLocaleDateString("en-CA");
  const goal = Math.max(1, Number(state.dailyGoal) || 3);
  const count = getTodayCompletedTopics();

  state.fireSprintShown ||= {};

  if (count >= goal && !state.fireSprintShown[today]) {
    state.fireSprintShown[today] = true;
    showFireSprint();
  }
}

function subjectStats(name) {
  const topics = syllabus[name] || [];
  let done = 0;

  for (const topic of topics) {
    if (
      state.progress[name + "|" + topic.topic] === "Completed"
    ) {
      done++;
    }
  }

  const total = topics.length;

  return {
    done,
    total,
    pct: total ? Math.round(done / total * 100) : 0
  };
}function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(s){let t=$("#toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}

function setView(v) {
  view = v;

  document.querySelector(".sidebar").classList.remove("open");

  $$(".nav-item").forEach(b => {
    b.classList.toggle("active", b.dataset.view === v);
  });

  const academicGroup = document.querySelector(".academic-nav-group");

  if (academicGroup) {
    academicGroup.dataset.activeView = v;
  }

  render();

  document.dispatchEvent(new CustomEvent("studyspace-view-changed", {
    detail: { view: v }
  }));
}


const viewRenderers = {
  overview,
  subjects: subjectsView,
  syllabus: syllabusView,
  planner: plannerView,
  notes: notesView,
  cbt: cbtView,
  analytics: analyticsView
};

function render() {
  const names = {
    overview: "Good study day!",
    subjects: "Choose your UTME subjects",
    syllabus: "Your syllabus tracker",
    planner: "Your study planner",
    notes: "Your study notes",
    cbt: "CBT practice",
    analytics: "Academic Analytics"
  };

  $("#pageTitle").textContent =
    names[view] || "StudySpace";

  const renderPage = viewRenderers[view];

if (renderPage) {
  renderPage();

  const viewContainer = $("#view");

  viewContainer.classList.remove("page-enter");

  // Restart the animation on every navigation
  void viewContainer.offsetWidth;

  viewContainer.classList.add("page-enter");
}
}

/* =================================
   STUDYSPACE — JAMB 2027 TIMER
================================= */

const JAMB_UTME_START_TIME =
  new Date("2027-03-15T00:00:00+01:00").getTime();

const JAMB_COUNTDOWN_ORIGIN =
  new Date("2026-12-14T00:00:00+01:00").getTime();

let jambCountdownInterval = null;


function stopJambCountdown() {
  if (jambCountdownInterval !== null) {
    clearInterval(jambCountdownInterval);
    jambCountdownInterval = null;
  }
}




function updateJambCountdown() {
  const daysEl = document.getElementById("jambGaugeDays");
  const hoursEl = document.getElementById("jambHours");
  const minutesEl = document.getElementById("jambMinutes");
  const secondsEl = document.getElementById("jambSeconds");
  const needle = document.getElementById("jambGaugeNeedle");

  const statusEl = document.getElementById("jambEngineStatus");
  const stageLabel = document.getElementById("jambStageLabel");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    stopJambCountdown();
    return;
  }

  function setStage(stage, label) {
    const stageClasses = [
      "jamb-stage-green",
      "jamb-stage-gold",
      "jamb-stage-red"
    ];

    const card = document.querySelector(".jamb-speedometer-card");
    const progressFill = document.getElementById("jambProgressFill");

if (progressFill) {
  progressFill.classList.remove(
    "jamb-stage-green",
    "jamb-stage-gold",
    "jamb-stage-red"
  );

  progressFill.classList.add(stage);
}

    if (statusEl && !statusEl.classList.contains(stage)) {
      statusEl.classList.remove(...stageClasses);
      statusEl.classList.add(stage);
    }

    if (card && !card.classList.contains(stage)) {
      card.classList.remove(...stageClasses);
      card.classList.add(stage);
    }

    if (stageLabel && stageLabel.textContent !== label) {
      stageLabel.textContent = label;
    }
  }

  const now = Date.now();
  const remaining = JAMB_UTME_START_TIME - now;

  if (remaining <= 0) {
    daysEl.textContent = "000";
    hoursEl.textContent = "00";
    minutesEl.textContent = "00";
    secondsEl.textContent = "00";

    setStage("jamb-stage-red", "EXAM WINDOW OPEN");

    if (needle) {
      needle.style.transform = "rotate(90deg)";
    }

    stopJambCountdown();
    return;
  }

  const totalSeconds = Math.floor(remaining / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = String(days).padStart(3, "0");
  hoursEl.textContent = String(hours).padStart(2, "0");
  minutesEl.textContent = String(minutes).padStart(2, "0");
  secondsEl.textContent = String(seconds).padStart(2, "0");

  const totalDuration =
    JAMB_UTME_START_TIME - JAMB_COUNTDOWN_ORIGIN;

  const progress = totalDuration > 0
    ? Math.min(1, Math.max(0, 1 - remaining / totalDuration))
    : 1;
  const progressFill = document.getElementById("jambProgressFill");

if (progressFill) {
  progressFill.style.width = `${progress * 100}%`;
}


  const angle = -90 + progress * 180;

  if (needle) {
    needle.style.transform = `rotate(${angle}deg)`;
  }

  if (progress < 1 / 3) {
    setStage("jamb-stage-green", "PLENTY OF TIME");
  } else if (progress < 2 / 3) {
    setStage("jamb-stage-gold", "STAY FOCUSED");
  } else {
    setStage("jamb-stage-red", "FINAL REVISION");
  }
}

function updateJambCountdown() {
  const daysEl = document.getElementById("jambGaugeDays");
  const hoursEl = document.getElementById("jambHours");
  const minutesEl = document.getElementById("jambMinutes");
  const secondsEl = document.getElementById("jambSeconds");
  const needle = document.getElementById("jambGaugeNeedle");

  const statusEl = document.getElementById("jambEngineStatus");
  const stageLabel = document.getElementById("jambStageLabel");

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    stopJambCountdown();
    return;
  }

  function setStage(stage, label) {
    const stageClasses = [
      "jamb-stage-green",
      "jamb-stage-gold",
      "jamb-stage-red"
    ];

    const card = document.querySelector(".jamb-speedometer-card");

    if (statusEl && !statusEl.classList.contains(stage)) {
      statusEl.classList.remove(...stageClasses);
      statusEl.classList.add(stage);
    }

    if (card && !card.classList.contains(stage)) {
      card.classList.remove(...stageClasses);
      card.classList.add(stage);
    }

    if (stageLabel && stageLabel.textContent !== label) {
      stageLabel.textContent = label;
    }
  }

  const now = Date.now();
  const remaining = JAMB_UTME_START_TIME - now;

  if (remaining <= 0) {
    daysEl.textContent = "000";
    hoursEl.textContent = "00";
    minutesEl.textContent = "00";
    secondsEl.textContent = "00";

    setStage("jamb-stage-red", "EXAM WINDOW OPEN");

    if (needle) {
      needle.style.transform = "rotate(90deg)";
    }

    stopJambCountdown();
    return;
  }

  const totalSeconds = Math.floor(remaining / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = String(days).padStart(3, "0");
  hoursEl.textContent = String(hours).padStart(2, "0");
  minutesEl.textContent = String(minutes).padStart(2, "0");
  secondsEl.textContent = String(seconds).padStart(2, "0");

  const totalDuration =
    JAMB_UTME_START_TIME - JAMB_COUNTDOWN_ORIGIN;

  const progress = totalDuration > 0
    ? Math.min(1, Math.max(0, 1 - remaining / totalDuration))
    : 1;

  const angle = -90 + progress * 180;

  if (needle) {
    needle.style.transform = `rotate(${angle}deg)`;
  }

  if (progress < 1 / 3) {
    setStage("jamb-stage-green", "PLENTY OF TIME");
  } else if (progress < 2 / 3) {
    setStage("jamb-stage-gold", "STAY FOCUSED");
  } else {
    setStage("jamb-stage-red", "FINAL REVISION");
  }
}

function startJambCountdown() {
  stopJambCountdown();

  if (document.hidden) return;

  updateJambCountdown();

  if (document.getElementById("jambGaugeDays")) {
    jambCountdownInterval = setInterval(updateJambCountdown, 1000);
  }
}
function overview(){

const subjects = selectedSubjects();

let total = 0;
let done = 0;
let inProgress = 0;
let notStarted = 0;

const subjectSummaries = subjects.map(name => {
  const topics = syllabus[name] || [];
  let subjectDone = 0;


  for (const topic of topics) {
    const status =
      state.progress[name + "|" + topic.topic] || "Not started";

    if (status === "Completed") {
      subjectDone++;
    } else if (status === "In progress") {
      inProgress++;
    } else {
      notStarted++;
    }
  }
  total += topics.length;
  done += subjectDone;

  return {
    name,
    stats: {
      total: topics.length,
      done: subjectDone,
      pct: topics.length
        ? Math.round(subjectDone / topics.length * 100)
        : 0
    },
    colour: subjectColour(name)
  };
});

const pct = total
  ? Math.round(done / total * 100)
  : 0;

let streak = getStudyStreak();
let todayCount = getTodayCompletedTopics();
let goal = state.dailyGoal || 3;
  let identity = getStreakIdentity(goal); 
let goalPct = Math.min(100, Math.round(todayCount / goal * 100));
const awakeningLevel = streak === 0 ? 0
  : streak < 3 ? 1
  : streak < 7 ? 2
  : streak < 14 ? 3
  : streak < 30 ? 4
  : streak < 60 ? 5
  : 6;
const streakRanks = [
  "Dormant",
  "First Spark",
  "Growing Flame",
  "Thunder Flame",
  "Volcanic Flame",
  "Legendary Flame",
  "Eternal Flame"
];

const streakRank = streakRanks[awakeningLevel];
let streakMessage = [
  "Your journey starts today. 🌱",
  "Your first spark has awakened. Keep going!",
  "Your flame is growing stronger every day! 🔥",
  "Thunder answers your consistency. ⚡",
  "Your determination burns like a volcano! 🌋",
  "Your legendary flame is becoming unstoppable! ✨",
  "Your eternal flame shines with extraordinary consistency! 👑"
][awakeningLevel];
 let awakeningStage =
  todayCount >= goal ? 3 :
  todayCount >= Math.ceil(goal * 0.66) ? 2 :
  todayCount > 0 ? 1 : 0;
$("#view").innerHTML=`


<div class="jamb-display-controls">
  <span>COUNTDOWN DISPLAY</span>
  <button type="button" id="jambDisplayToggle">
    Switch to Speedometer ↗
  </button>
</div>

<div id="jambDisplayArea">

<section class="jamb-speedometer-card jamb-journey-card">

  <div class="journey-top">
    <div>
      <span class="journey-eyebrow">STUDYSPACE • 2027 UTME</span>
      <h2>Your JAMB journey.</h2>
      <p>Every study session brings you closer.</p>
    </div>

    <span class="jamb-engine-status jamb-stage-green"
      id="jambEngineStatus">
      <i></i>
      <span id="jambStageLabel">PLENTY OF TIME</span>
    </span>
  </div>

  <div class="journey-countdown">

    <div class="journey-days">
      <strong id="jambGaugeDays">---</strong>
      <span>DAYS TO EXAM WINDOW</span>
    </div>

    <div class="journey-time">
      <div>
        <strong id="jambHours">--</strong>
        <span>HOURS</span>
      </div>
      <div>
        <strong id="jambMinutes">--</strong>
        <span>MINUTES</span>
      </div>
      <div>
        <strong id="jambSeconds">--</strong>
        <span>SECONDS</span>
      </div>
    </div>

  </div>

  <div class="journey-progress-track">
    <div class="journey-progress-fill" id="jambProgressFill"></div>
  </div>

  <div class="journey-footer">
    <span>OFFICIAL EXAMINATION WINDOW</span>
    <strong>15–25 MARCH 2027</strong>
  </div>

</section>
<template id="jambSpeedometerTemplate">
  <section class="jamb-speedometer-original jamb-speedometer-card">

    <div class="jamb-speedometer-topline">
      <div>
        <span class="jamb-speedometer-label">STUDYSPACE • 2027 UTME</span>
        <h2>THE ROAD TO JAMB</h2>
      </div>

      <span class="jamb-engine-status jamb-stage-green" id="jambEngineStatus">
        <i></i>
        <span id="jambStageLabel">PLENTY OF TIME</span>
      </span>
    </div>

    <div class="jamb-speedometer-main">

      <div class="jamb-countdown-readout">
        <span class="jamb-countdown-eyebrow">EXAM BEGINS IN</span>

        <div class="jamb-days-readout">
          <strong id="jambGaugeDays">---</strong>
          <span>DAYS</span>
        </div>

        <div class="jamb-stopwatch">
          <div><strong id="jambHours">--</strong><span>HRS</span></div>
          <div><strong id="jambMinutes">--</strong><span>MIN</span></div>
          <div><strong id="jambSeconds">--</strong><span>SEC</span></div>
        </div>
      </div>

      <div class="jamb-gauge">
        <svg viewBox="0 0 320 185" class="jamb-gauge-svg">
          <path d="M45 155 A115 115 0 0 1 275 155"
            fill="none" stroke="rgba(255,255,255,.13)"
            stroke-width="12" stroke-linecap="round"/>

<defs>
  <linearGradient id="jambGaugeGradient"
    x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%" stop-color="#35d399"/>
    <stop offset="50%" stop-color="#f5c451"/>
    <stop offset="100%" stop-color="#f06b75"/>
  </linearGradient>
</defs>

<path d="M45 155 A115 115 0 0 1 275 155"
  fill="none"
  stroke="url(#jambGaugeGradient)"
  stroke-width="4"
  stroke-linecap="round"/>
          <g id="jambGaugeNeedle">
            <path d="M160 155 L160 49" class="jamb-gauge-needle"/>
          </g>

          <circle cx="160" cy="155" r="9" class="jamb-gauge-hub"/>
        </svg>

        <span class="jamb-gauge-caption">PREPARATION METER</span>
      </div>

    </div>

    <div class="jamb-speedometer-footer">
      <span>OFFICIAL EXAMINATION WINDOW</span>
      <strong>15–25 MARCH 2027</strong>
    </div>

  </section>
</template>

</div>

<div class="grid stats">

  <div class="stat stat-overall">
    <div class="stat-top">
      <span class="label">Overall completion</span>
      <span class="stat-icon">✦</span>
    </div>
    <strong>${pct}%</strong>
    <small>${done} of ${total} topics completed</small>
    <div class="stat-mini-track">
      <div class="stat-mini-fill" style="width:${pct}%"></div>
    </div>
  </div>

  <div class="stat stat-completed">
    <div class="stat-top">
      <span class="label">Completed</span>
      <span class="stat-icon">✓</span>
    </div>
    <strong>${done}</strong>
    <small>Topics mastered</small>
  </div>

  <div class="stat stat-progress">
    <div class="stat-top">
      <span class="label">In progress</span>
      <span class="stat-icon">◷</span>
    </div>
    <strong>${inProgress}</strong>
    <small>Topics you're studying</small>
  </div>

  <div class="stat stat-pending">
    <div class="stat-top">
      <span class="label">Not started</span>
      <span class="stat-icon">◎</span>
    </div>
    <strong>${notStarted}</strong>
    <small>Topics awaiting attention</small>
  </div>

</div>

<div class="grid streak-dashboard-grid">
<section class="panel streak-panel awakening-${awakeningLevel}">
    <div class="streak-header">
      <div>
        <span class="eyebrow">YOUR STUDY STREAK</span>
        <small>${identity.symbol} ${identity.name} · ${streakRank}</small>
      <h2 class="streak-count">
  <span>${streak}</span>
  <small>DAY${streak === 1 ? "" : "S"}</small>
</h2>
      </div>
      <span class="streak-flame" aria-hidden="true"></span>
    </div>

    <p>${streakMessage}</p>

    <button class="change-streak-identity-btn"
      onclick="changeStreakIdentity()">
      ✨ Change My Streak Identity
    </button>
  </section>

  <section class="panel daily-goal-panel">
    <div class="section-head">
      <h2>Today's goal</h2>
      <strong>${todayCount}/${goal}</strong>
    </div>

    <div class="bar">
      <i style="width:${goalPct}%"></i>
    </div>

    <p>
      ${todayCount >= goal
        ? "Daily goal completed! 🔥"
        : `${goal - todayCount} more topic(s) to reach today's goal.`}
    </p>
  </section>

</div>

${!state.streakIdentitySetupComplete ? `
  <section class="panel streak-identity-setup">
    <h2>Choose Your Streak Identity ✨</h2>
    <p>How many topics would you like to complete daily to build your streak?</p>

    <div class="streak-choice-buttons">
      ${[1, 2, 3, 4, 5].map(n => `
        <button onclick="setStreakGoal(${n})">
          ${n} topic${n === 1 ? "" : "s"}
        </button>
      `).join("")}
    </div>
  </section>
` : ""}

<div class="section-head subjects-section-head">
  <div>
    <span class="eyebrow">YOUR 2027 UTME PREPARATION</span>
    <h2>Your subjects</h2>
    <p>${subjects.length} subjects selected for your journey.</p>
  </div>

  <button class="btn secondary" data-go="subjects">
    Change subjects
  </button>
</div>

<div class="grid subject-grid">
${subjectSummaries.map(({ name, stats: s, colour: c }) => {
  return `<article class="subject-card" data-subject="${esc(name)}">
    <div class="subject-icon" style="background:${c[0]};color:${c[1]}">${c[2]}</div>
    <h3>${esc(name)}</h3>
    <p>${s.total ? s.done + " of " + s.total + " topics completed" : "Syllabus not added yet"}</p>
    <div class="bar"><i style="width:${s.pct}%;background:${c[1]}"></i></div>
    <div class="subject-foot">
      <span>${s.total ? s.pct + "% complete" : "Not added yet"}</span>
      <span>Open →</span>
    </div>
  </article>`;
}).join("")}
</div>

<div class="grid two-col">
  <div>
    <div class="section-head">
      <h2>Coming up in your planner</h2>
      <button class="btn ghost" data-go="planner">View planner</button>
    </div>
<div class="panel">
${state.tasks
  .map((t, i) => ({ task: t, index: i }))
  .filter(item => !item.task.done)
  .slice(0, 4)
  .map(({ task: t, index: i }) => `
   <div class="task-card">
  <input type="checkbox" data-overview-task="${i}">
  <div class="task-text">
    <b>${esc(t.title)}</b>
    <small>
      ${esc(t.subject || "General revision")} ·
      ${esc(t.date || "No date")}
      ${t.time ? " · " + esc(t.time) : ""}
      ${t.detail ? " · " + esc(t.detail) : ""}
    </small>
  </div>
  <button class="btn ghost" data-overview-delete="${i}">
    Remove
  </button>
</div>
  `).join("")
  || '<div class="empty">No upcoming tasks yet. Add your first study goal.</div>'}
</div>
  </div>
  <div>
    <div class="section-head"><h2>Quick actions</h2></div>
    <div class="panel quick-list">
      <button class="btn" data-go="syllabus">Continue syllabus checklist</button>
      <button class="btn secondary" data-go="planner">Plan a study session</button>
      <button class="btn secondary" data-go="cbt">Start CBT practice</button>
    </div>
  </div>
</div>`;

$$("[data-subject]").forEach(el => {
  el.onclick = () => {
    pendingSyllabusSubject = el.dataset.subject;
    setView("syllabus");
  };
});
  $$("[data-go]").forEach(el => {
  el.onclick = () => {
    const destination = el.dataset.go;
    setView(destination);
  };
});
$$("[data-overview-delete]").forEach(el => {
  el.onclick = () => {
    const index = Number(el.dataset.overviewDelete);

    if (!state.tasks[index]) return;

    state.tasks.splice(index, 1);
    save();
    overview();
  };
});
$$("[data-overview-task]").forEach(el => {
  el.onchange = () => {
    const index = Number(el.dataset.overviewTask);
    const task = state.tasks[index];

    if (!task || !el.checked) return;

    const card = el.closest(".task-card");

    task.done = true;
    el.disabled = true;

    save();

    if (card) {
      card.classList.add("task-completing");
    }

    setTimeout(() => {
      overview();
    }, 850);
  };
});
startJambCountdown();

/* ROAD TO JAMB — DISPLAY SWITCH */
const jambToggle = document.getElementById("jambDisplayToggle");
const jambArea = document.getElementById("jambDisplayArea");
const jambTemplate = document.getElementById("jambSpeedometerTemplate");


if (jambToggle && jambArea && jambTemplate) {
  const journeyMarkup =
    jambArea.querySelector(".jamb-journey-card").outerHTML;

  const speedometerMarkup = jambTemplate.innerHTML;

  let showingSpeedometer = false;

  jambToggle.onclick = () => {
    showingSpeedometer = !showingSpeedometer;

    jambArea.innerHTML = showingSpeedometer
      ? speedometerMarkup
      : journeyMarkup;

    jambToggle.textContent = showingSpeedometer
      ? "Switch to Journey View ↗"
      : "Switch to Speedometer ↗";

    startJambCountdown();
  };
}
}
function analyticsView() {
  const subjects = selectedSubjects();

  let total = 0;
  let done = 0;
  let inProgress = 0;
  let notStarted = 0;

  subjects.forEach(name => {
    const topics = syllabus[name] || [];

    topics.forEach(topic => {
      total++;

      const status =
        state.progress[name + "|" + topic.topic] || "Not started";

      if (status === "Completed") {
        done++;
      } else if (status === "In progress") {
        inProgress++;
      } else {
        notStarted++;
      }
    });
  });

  const subjectPerformance = subjects.map(name => {
  const stats = subjectStats(name);
  const colour = subjectColour(name);

  return {
    name,
    done: stats.done,
    total: stats.total,
    pct: stats.pct,
    colour
  };
});
  const attentionSubjects = subjectPerformance
  .filter(subject => subject.total > 0)
  .sort((a, b) => a.pct - b.pct);

const prioritySubject = attentionSubjects[0];
  const attentionTopics = attentionSubjects
    .flatMap(subject =>
      (syllabus[subject.name] || [])
        .filter(topic => {
          const status =
            state.progress[subject.name + "|" + topic.topic] || "Not started";

          return status !== "Completed";
        })
        .map(topic => {
          const status =
            state.progress[subject.name + "|" + topic.topic] || "Not started";

          const priorityScore =
            (status === "Not started" ? 60 : 35) +
            Math.round((100 - subject.pct) * 0.4);

          return {
            name: topic.topic,
            subject: subject.name,
            status,
            subjectPct: subject.pct,
            priorityScore
          };
        })
    )
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 5);

  const recommendedTopic = attentionTopics[0] || null;

const recommendationReason = recommendedTopic
  ? recommendedTopic.status === "Not started"
    ? "This topic has not been started yet. Starting it will help improve your syllabus coverage."
    : "You've already started this topic. Completing it will move your subject closer to 100%."
  : "Excellent work! There are no unfinished topics in your available syllabus.";
  const chartData = [
  { name: "Completed", value: done },
  { name: "In progress", value: inProgress },
  { name: "Not started", value: notStarted }
];
  const percentage = total
    ? Math.round(done / total * 100)
    : 0;
  const rankedSubjects = subjectPerformance
  .filter(subject => subject.total > 0)
  .sort((a, b) => b.pct - a.pct);

const strongestSubject = rankedSubjects[0] || null;

const needsAttentionSubject =
  rankedSubjects.length
    ? rankedSubjects[rankedSubjects.length - 1]
    : null;

const remainingTopics = inProgress + notStarted;
  const weeklyActivity = [];

for (let i = 6; i >= 0; i--) {
  const date = new Date();
  date.setDate(date.getDate() - i);

  const key = date.toLocaleDateString("en-CA");
  const topics = state.studyActivity?.[key] || [];

  weeklyActivity.push({
    date: key,
    day: date.toLocaleDateString("en-US", { weekday: "short" }),
    count: topics.length
  });
}
const subjectStudyBalance = selectedSubjects().map(subject => {
  const topicCount = weeklyActivity.reduce((total, day) => {
    const topics = state.studyActivity?.[day.date] || [];

    return total + topics.filter(topicKey =>
      typeof topicKey === "string" &&
      topicKey.startsWith(subject + "|")
    ).length;
  }, 0);

  return {
    subject,
    topics: topicCount
  };
});

const totalSubjectActivity = subjectStudyBalance.reduce(
  (total, item) => total + item.topics,
  0
);

const averageSubjectActivity =
  subjectStudyBalance.length > 0
    ? totalSubjectActivity / subjectStudyBalance.length
    : 0;

const leastStudiedSubject = [...subjectStudyBalance]
  .sort((a, b) => a.topics - b.topics)[0] || null;

const subjectBalanceMessage =
  totalSubjectActivity === 0
    ? "Record some study activity to discover how you balance your subjects."
    : leastStudiedSubject
      ? `${leastStudiedSubject.subject} has received the least study attention recently. Consider giving it some extra attention.`
      : "Your subject activity is being analysed.";
const activeDays = weeklyActivity.filter(day => day.count > 0).length;

const weeklyTopics = weeklyActivity.reduce(
  (sum, day) => sum + day.count,
  0
);
  const averageDailyPace = weeklyTopics / 7;

const estimatedDaysRemaining = remainingTopics === 0
  ? 0
  : averageDailyPace > 0
    ? Math.ceil(remainingTopics / averageDailyPace)
    : null;
  const projectedCompletionDate = estimatedDaysRemaining !== null
  ? (() => {
      const date = new Date();
      date.setDate(date.getDate() + estimatedDaysRemaining);

      return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    })()
  : null;

  const forecastMessage =
  remainingTopics === 0
    ? "Congratulations! You've completed all available syllabus topics."
    : estimatedDaysRemaining === null
      ? "Complete some topics to build enough study history for your forecast."
      : `At your current study pace, you could finish your remaining topics in approximately ${estimatedDaysRemaining} days.`;

const forecastConfidence =
  remainingTopics === 0
    ? "Syllabus completed"
    : activeDays >= 5
      ? "Strong recent data"
      : activeDays >= 3
        ? "Moderate recent data"
        : activeDays > 0
          ? "Early estimate"
          : "Not enough study data";
const mostActiveDay = [...weeklyActivity]
  .sort((a, b) => b.count - a.count)[0];

const consistencyRating = Math.round(activeDays / 7 * 100);
const averageTopicsPerDay = activeDays
  ? (weeklyTopics / activeDays).toFixed(1)
  : "0";

const previousWeekTopics = (() => {
  let count = 0;

  for (let i = 13; i >= 7; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const key = date.toLocaleDateString("en-CA");

    count += (state.studyActivity?.[key] || []).length;
  }

  return count;
})();

const weeklyTrend = weeklyTopics - previousWeekTopics;

const weeklyTrendMessage =
  weeklyTrend > 0
    ? `You recorded ${weeklyTrend} more topics than the previous week.`
    : weeklyTrend < 0
      ? `You recorded ${Math.abs(weeklyTrend)} fewer topics than the previous week.`
      : "Your recorded weekly activity matches the previous week.";
 const adaptivePaceStatus =
  weeklyTopics === 0 && previousWeekTopics === 0
    ? "Not enough activity"
    : weeklyTopics > previousWeekTopics
      ? "Improving"
      : weeklyTopics < previousWeekTopics
        ? "Slowing down"
        : "Steady";

const adaptivePaceMessage =
  adaptivePaceStatus === "Improving"
    ? "Your study activity is increasing. Keep building on this momentum!"
    : adaptivePaceStatus === "Slowing down"
      ? "Your study activity has decreased. Consider reviewing your study schedule."
      : adaptivePaceStatus === "Steady"
        ? "Your study pace is holding steady. Keep up your routine!"
        : "Record more study activity to discover your study pace.";
  const recoveryNeeded =
  previousWeekTopics >= 5 &&
  weeklyTopics <= previousWeekTopics * 0.7;

const recoveryStatus =
  previousWeekTopics === 0 && weeklyTopics === 0
    ? "Not enough study history"
    : recoveryNeeded
      ? "Recovery recommended"
      : "Study routine on track";

const recoveryMessage =
  recoveryNeeded
    ? "Your study activity has dropped significantly compared with the previous week. Let's rebuild your momentum with manageable study sessions."
    : recoveryStatus === "Not enough study history"
      ? "Keep recording your study activity so StudySpace can recognise changes in your routine."
      : "Your recent study activity does not show a significant drop. Keep building your routine.";


  const weekdayActivity = {};

Object.entries(state.studyActivity || {}).forEach(([date, topics]) => {
  if (!Array.isArray(topics) || !topics.length) return;

  const dayName = new Date(date + "T12:00:00")
    .toLocaleDateString("en-US", { weekday: "long" });

  weekdayActivity[dayName] =
    (weekdayActivity[dayName] || 0) + topics.length;
});

const bestStudyDay = Object.entries(weekdayActivity)
  .sort((a, b) => b[1] - a[1])[0] || null;
  const studyHabitInsight =
  activeDays === 0
    ? "Your study history is just getting started. Record some study sessions to discover your habits."
    : activeDays >= 5
      ? "You're building a consistent study routine. Keep protecting your study time."
      : activeDays >= 3
        ? "You're developing a study routine. A few more active days could strengthen it."
        : "Try spreading your study sessions across more days to build consistency.";

const bestStudyDayMessage = bestStudyDay
  ? `${bestStudyDay[0]} is your most active study day, with ${bestStudyDay[1]} topics recorded.`
  : "Not enough study activity to identify your best day yet.";
  
  const consistencyMessage =
  consistencyRating >= 85
    ? "Outstanding consistency! You're building a strong study habit."
    : consistencyRating >= 60
      ? "Great effort! Keep showing up regularly."
      : consistencyRating >= 35
        ? "You're building momentum. Try to make studying a regular habit."
        : "Your consistency journey is just beginning. Small study sessions count!";

const performanceInsight =
  percentage >= 80
    ? "Excellent progress! You're making strong progress through your syllabus."
    : percentage >= 50
      ? "Good progress! Keep building consistency to complete more topics."
      : percentage >= 25
        ? "You're making progress. Focus on completing unfinished topics one step at a time."
        : "Your learning journey is underway. Start with your recommended topics and build momentum.";

  $("#view").innerHTML = `
    <div class="welcome">
      <div>
        <h2>Your Academic Performance 📊</h2>
        <p>Understand your progress and discover where to focus next.</p>
      </div>
      <div class="target">✦</div>
    </div>

    <div class="grid stats">
      <div class="stat">
        <span class="label">Overall completion</span>
        <strong>${percentage}%</strong>
        <small>${done} of ${total} topics completed</small>
      </div>

      <div class="stat">
        <span class="label">Completed</span>
        <strong>${done}</strong>
        <small>Topics mastered</small>
      </div>

      <div class="stat">
        <span class="label">In progress</span>
        <strong>${inProgress}</strong>
        <small>Topics you're studying</small>
      </div>

      <div class="stat">
        <span class="label">Not started</span>
        <strong>${notStarted}</strong>
        <small>Topics awaiting attention</small>
      </div>
    </div>
        <div class="section-head">
      <h2>Subject Performance 📚</h2>
      <span class="muted">Your selected subjects</span>
    </div>

    <div class="grid subject-grid">
      ${subjectPerformance.map(subject => `
        <article class="subject-card">
          <div class="subject-icon"
            style="background:${subject.colour[0]};color:${subject.colour[1]}">
            ${subject.colour[2]}
          </div>

          <h3>${esc(subject.name)}</h3>

          <p>${subject.total
            ? `${subject.done} of ${subject.total} topics completed`
            : "Syllabus not added yet"}</p>

          <div class="bar">
            <i style="width:${subject.pct}%;background:${subject.colour[1]}"></i>
          </div>

          <div class="subject-foot">
            <span>${subject.total ? subject.pct + "% complete" : "Not added yet"}</span>
            <span>${subject.done}/${subject.total}</span>
          </div>
        </article>
      `).join("")}
    </div>
  <section class="panel analytics-distribution-panel">
      <div class="section-head">
        <h2>Progress Distribution 📊</h2>
        <strong>${total} Topics</strong>
      </div>

      <p class="muted">
        Here's how your overall syllabus progress is distributed.
      </p>

      <div style="
        display:flex;
        height:18px;
        overflow:hidden;
        border-radius:20px;
        background:var(--border);
        margin:20px 0;
      ">
${chartData.map(item => `
  <div style="
    width:${total ? item.value / total * 100 : 0}%;
    height:100%;
    flex-shrink:0;
    background:${
      item.name === "Completed" ? "#22c55e" :
      item.name === "In progress" ? "#f59e0b" :
      "#94a3b8"
    };
  "></div>
`).join("")}
      </div>
            ${chartData.map(item => `
        <div class="quick-row">
          <span style="
            width:11px;
            height:11px;
            border-radius:50%;
            flex-shrink:0;
            background:${
              item.name === "Completed" ? "#22c55e" :
              item.name === "In progress" ? "#f59e0b" :
              "#94a3b8"
            };
          "></span>

          <span>${item.name}</span>

          <strong style="margin-left:auto">
            ${item.value}
            <small class="muted">
              (${total ? Math.round(item.value / total * 100) : 0}%)
            </small>
          </strong>
        </div>
      `).join("")}
     </section>

  <section class="panel analytics-comparison-panel" style="margin-top:16px">
      <div class="section-head">
        <h2>Subject Comparison 📈</h2>
        <span class="muted">Completion by subject</span>
      </div>

      <p class="muted">
        Compare your progress across all your selected subjects.
      </p>

      ${subjectPerformance.map(subject => `
        <div style="margin-top:22px">
          <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:12px;
            margin-bottom:9px;
          ">
            <strong>${esc(subject.name)}</strong>
            <strong>${subject.pct}%</strong>
          </div>

        <div style="
          height:7px;
          border-radius:20px;
          background:var(--border);
          overflow:hidden;
          margin-top:10px;
        ">
          <div style="
      width:${subject.pct}%;
            border-radius:20px;
            background:var(--accent);
          "></div>
        </div>
      </div>
    `).join("")}
  </div>
</section>

    <section class="panel analytics-priority-panel" style="margin-top:16px">
      <div class="section-head">
        <h2>🎯 Personalised Study Forecast</h2>
        <span class="muted">Your projected finish</span>
      </div>


      <p class="muted">
        These topics need your attention based on your current syllabus progress.
      </p>

      ${prioritySubject ? `
        <div style="
          padding:14px;
          border-radius:14px;
          background:var(--surface);
          margin-top:14px;
        ">
          <small class="muted">Subject needing the most attention</small>
          <h3 style="margin:6px 0">
            ${esc(prioritySubject.name)}
          </h3>
          <strong>${prioritySubject.pct}% completed</strong>
        </div>

        <div style="margin-top:18px">
          <h3>Recommended topics</h3>

          ${attentionTopics.length ? attentionTopics.map(topic => `
          <div class="priority-topic-card" style="
  padding:13px;
  border:1px solid var(--border);
  border-radius:12px;
  margin-top:10px;
">
              <strong>${esc(topic.name)}</strong>
              <div class="muted" style="margin-top:5px">
                ${esc(topic.subject)} · ${esc(topic.status)}
              </div>
            </div>
          `).join("") : `
            <p class="muted">Excellent! All your syllabus topics are completed.</p>
          `}
        </div>
      ` : `
        <p class="muted">Your subject syllabus data is not available yet.</p>
      `}
    </section>
       <section class="panel analytics-recommendation-panel" style="margin-top:16px">
      <div class="section-head">
        <h2>🧠 Smart Study Recommendation</h2>
        <span class="muted">Your next move</span>
      </div>

      ${recommendedTopic ? `
        <div style="
          margin-top:14px;
          padding:18px;
          border-radius:16px;
          background:var(--surface);
          border:1px solid var(--border);
        ">
          <small class="muted">WE RECOMMEND YOU STUDY</small>

          <h3 style="margin:10px 0 5px">
            ${esc(recommendedTopic.name)}
          </h3>

          <p class="muted">
            ${esc(recommendedTopic.subject)}
          </p>

         <div style="
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin-top:10px;
">
  <span style="
    padding:6px 10px;
    border-radius:20px;
    background:var(--border);
    font-size:12px;
  ">
    ${esc(recommendedTopic.status)}
  </span>

  <span style="
    padding:6px 10px;
    border-radius:20px;
    background:var(--border);
    font-size:12px;
  ">
    Priority: ${recommendedTopic.priorityScore}/100
  </span>
</div>

          <p style="margin-top:15px;line-height:1.6">
            ${esc(recommendationReason)}
          </p>
        </div>
      ` : `
        <p class="muted" style="margin-top:14px">
          ${esc(recommendationReason)}
        </p>
      `}
    </section>
      <section class="panel analytics-insights-panel" style="margin-top:16px">
      <div class="section-head">
        <h2>📊 Academic Performance Insights</h2>
        <span class="muted">Your progress report</span>
      </div>

      <p style="line-height:1.6;margin-top:12px">
        ${esc(performanceInsight)}
      </p>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
        gap:12px;
        margin-top:18px;
      ">
        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Strongest subject</small>
          <h3 style="margin:8px 0">
            ${strongestSubject ? esc(strongestSubject.name) : "Not available"}
          </h3>
          <strong>${strongestSubject ? strongestSubject.pct + "%" : "—"}</strong>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Needs most attention</small>
          <h3 style="margin:8px 0">
            ${needsAttentionSubject ? esc(needsAttentionSubject.name) : "Not available"}
          </h3>
          <strong>${needsAttentionSubject ? needsAttentionSubject.pct + "%" : "—"}</strong>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Remaining topics</small>
          <h3 style="margin:8px 0">${remainingTopics}</h3>
          <small class="muted">Not started or in progress</small>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Overall completion</small>
          <h3 style="margin:8px 0">${percentage}%</h3>
          <small class="muted">${done} of ${total} topics completed</small>
        </div>
      </div>
    </section><section class="panel analytics-consistency-panel" style="margin-top:16px">
      <div class="section-head">
        <h2>📅 Study Consistency</h2>
        <span class="muted">Your last 7 days</span>
      </div>

      <p class="muted" style="margin-top:10px">
        ${esc(consistencyMessage)}
      </p>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(130px,1fr));
        gap:12px;
        margin-top:18px;
      ">
        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Consistency rating</small>
          <h2 style="margin:8px 0">${consistencyRating}%</h2>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Active days</small>
          <h2 style="margin:8px 0">${activeDays}/7</h2>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Topics recorded</small>
          <h2 style="margin:8px 0">${weeklyTopics}</h2>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Current streak</small>
          <h2 style="margin:8px 0">🔥 ${getStudyStreak()}</h2>
        </div>
      </div>

      <div style="margin-top:22px">
        <h3>7-Day Activity</h3>

        <div style="
          display:grid;
          grid-template-columns:repeat(7,minmax(0,1fr));
          gap:8px;
          margin-top:14px;
        ">
          ${weeklyActivity.map(day => `
            <div style="text-align:center">
              <div style="
                height:65px;
                border-radius:10px;
                background:${day.count > 0 ? "var(--accent)" : "var(--surface)"};
                border:1px solid var(--border);
                display:flex;
                align-items:center;
                justify-content:center;
                font-weight:700;
              ">
                ${day.count}
              </div>
              <small class="muted">${day.day}</small>
            </div>
          `).join("")}
        </div>

        <p class="muted" style="margin-top:14px">
          Most active day: <strong>${mostActiveDay.count > 0 ? mostActiveDay.day : "No activity yet"}</strong>
        </p>
      </div>
    </section>
<section class="panel analytics-habits-panel" style="margin-top:16px">
      <div class="section-head">
        <h2>🧠 Study Habit Insights</h2>
        <span class="muted">Understanding your routine</span>
      </div>

      <p class="muted" style="margin-top:12px;line-height:1.6">
        ${esc(studyHabitInsight)}
      </p>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(160px,1fr));
        gap:12px;
        margin-top:18px;
      ">
        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Best study day</small>
          <h3 style="margin:8px 0">
            ${bestStudyDay ? esc(bestStudyDay[0]) : "Not available"}
          </h3>
          <small class="muted">${bestStudyDay ? bestStudyDay[1] + " topics recorded" : "Keep studying to discover it"}</small>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Average topics per active day</small>
          <h3 style="margin:8px 0">${averageTopicsPerDay}</h3>
          <small class="muted">Based on the last 7 days</small>
        </div>

        <div style="padding:15px;border-radius:14px;background:var(--surface)">
          <small class="muted">Weekly activity change</small>
          <h3 style="margin:8px 0">
            ${weeklyTrend > 0 ? "+" : ""}${weeklyTrend}
          </h3>
          <small class="muted">Topics compared with previous week</small>
        </div>
      </div>

      <div style="
        margin-top:16px;
        padding:15px;
        border-radius:14px;
        background:var(--surface);
      ">
        <strong>📈 Weekly trend</strong>
        <p class="muted" style="margin-top:7px;line-height:1.6">
          ${esc(weeklyTrendMessage)}
        </p>
        <p class="muted" style="margin-top:8px;line-height:1.6">
          ${esc(bestStudyDayMessage)}
        </p>
      </div>
    </section>
<section class="panel analytics-pace-panel" style="margin-top:16px">
  <div class="section-head">
    <h2>⚡ Adaptive Study Pace</h2>
    <span class="muted">Your learning momentum</span>
  </div>

  <div style="
    margin-top:16px;
    padding:18px;
    border-radius:16px;
    background:var(--surface);
  ">
    <small class="muted">CURRENT STUDY DIRECTION</small>

    <h2 style="margin:9px 0">
      ${esc(adaptivePaceStatus)}
    </h2>

    <p class="muted" style="line-height:1.6">
      ${esc(adaptivePaceMessage)}
    </p>
  </div>

  <div style="
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(130px,1fr));
    gap:12px;
    margin-top:12px;
  ">
    <div style="padding:14px;border-radius:14px;background:var(--surface)">
      <small class="muted">Previous week</small>
      <h2 style="margin-top:8px">${previousWeekTopics}</h2>
      <small class="muted">Topics completed</small>
    </div>

    <div style="padding:14px;border-radius:14px;background:var(--surface)">
      <small class="muted">Latest week</small>
      <h2 style="margin-top:8px">${weeklyTopics}</h2>
      <small class="muted">Topics completed</small>
    </div>
  </div>
</section>
<section class="panel analytics-recovery-panel" style="margin-top:16px">
  <div class="section-head">
    <h2>🛟 Smart Study Recovery</h2>
    <span class="muted">Your personal study support</span>
  </div>

  <div style="
    margin-top:16px;
    padding:18px;
    border-radius:16px;
    background:var(--surface);
  ">
    <small class="muted">RECOVERY STATUS</small>

    <h2 style="margin:9px 0">
      ${esc(recoveryStatus)}
    </h2>

    <p class="muted" style="line-height:1.7">
      ${esc(recoveryMessage)}
    </p>
  </div>
</section>
       <section class="panel analytics-balance-panel" style="margin-top:16px">
  <div class="section-head">
    <h2>⚖️ Smart Subject Balancer</h2>
    <span class="muted">Your study distribution</span>
  </div>

  <p class="muted" style="margin-top:12px;line-height:1.6">
    ${esc(subjectBalanceMessage)}
  </p>

  <div style="
    display:grid;
    gap:12px;
    margin-top:18px;
  ">
    ${subjectStudyBalance.map(item => `
      <div style="
        padding:14px;
        border-radius:14px;
        background:var(--surface);
      ">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
          <strong>${esc(item.subject)}</strong>
          <small class="muted">${item.topics} topics</small>
        </div>

        <div style="
          height:7px;
          border-radius:20px;
          background:var(--border);
          overflow:hidden;
          margin-top:10px;
        ">
          <div style="
            width:${totalSubjectActivity > 0 ? item.topics / totalSubjectActivity * 100 : 0}%;
            height:100%;
            border-radius:20px;
            background:var(--accent);
          "></div>
        </div>
      </div>
    `).join("")}
  </div>
</section>
<section class="panel analytics-consistency-panel" style="margin-top:16px">
      <div class="section-head">
        <h2>🎯 Personalised Study Forecast</h2>
        <span class="muted">Your projected finish</span>
      </div>

      <p class="muted" style="margin-top:12px;line-height:1.6">
        ${esc(forecastMessage)}
      </p>
      <div class="muted" style="
  margin-top:10px;
  font-size:13px;
">
  Forecast confidence:
  <strong>${esc(forecastConfidence)}</strong>
</div>

      <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
        gap:12px;
        margin-top:18px;
      ">
        <div style="padding:16px;border-radius:14px;background:var(--surface)">
          <small class="muted">Remaining topics</small>
          <h2 style="margin:8px 0">${remainingTopics}</h2>
        </div>

        <div style="padding:16px;border-radius:14px;background:var(--surface)">
          <small class="muted">Daily study pace</small>
          <h2 style="margin:8px 0">${averageDailyPace.toFixed(1)}</h2>
          <small class="muted">Topics per day</small>
        </div>

        <div style="padding:16px;border-radius:14px;background:var(--surface)">
          <small class="muted">Estimated days left</small>
          <h2 style="margin:8px 0">
            ${estimatedDaysRemaining !== null ? estimatedDaysRemaining : "—"}
          </h2>
        </div>
      </div>

      <div style="
        margin-top:16px;
        padding:16px;
        border-radius:14px;
        background:var(--surface);
      ">
        <small class="muted">PROJECTED COMPLETION DATE</small>
        <h2 style="margin:9px 0">
          ${projectedCompletionDate || "Not available yet"}
        </h2>
        <small class="muted">
          Based on your recorded activity over the last 7 days.
        </small>
      </div>
    </section>
  `;
}
function subjectsView(){
 let chosen=selectedSubjects(),electives=chosen.filter(n=>n!=="Use of English");
 $("#view").innerHTML=`<div class="panel subject-setup">
 <div class="section-head" style="margin-top:0"><div><h2>Select your four UTME subjects</h2><p class="muted">Use of English is compulsory. Choose exactly three more subjects.</p></div><span class="pill">${chosen.length}/4 selected</span></div>
 <div class="selected-summary"><b>Selected:</b> ${chosen.map(esc).join(" · ")}</div>
 <p class="muted">Choose subjects that match the course and institution you intend to apply for. These broad groups are for browsing only; they are not fixed JAMB streams.</p>
 <div class="subject-groups">${Object.entries(SUBJECT_GROUPS).map(([group,names])=>`<section><h3>${esc(group)}</h3><div class="choice-grid">${names.map(n=>`<label class="choice-card"><input type="checkbox" data-pick-subject="${esc(n)}" ${chosen.includes(n)?"checked":""} ${electives.length>=3&&!chosen.includes(n)?"disabled":""}><span><b>${esc(n)}</b><small>${(syllabus[n]||[]).length?((syllabus[n]||[]).length+" checklist topics included"):"In-app syllabus not added yet"}</small></span></label>`).join("")}</div></section>`).join("")}</div>
 <div class="subject-actions"><button class="btn" id="saveSubjects" ${chosen.length!==4?"disabled":""}>Save my four subjects</button><span class="muted">${chosen.length===4?"Ready to save.":"Select "+(4-chosen.length)+" more subject(s)."}</span></div>
 </div>
 <div class="panel" style="margin-top:14px"><b>Important</b><p class="muted">Subject requirements differ by course and institution. Confirm your exact combination with JAMB's official IBASS eligibility checker before registration.</p><a href="https://eligibility.jamb.gov.ng/" target="_blank" rel="noopener">Open JAMB IBASS eligibility checker ↗</a></div>`;
 $$("[data-pick-subject]").forEach(el=>el.onchange=()=>{
   let next=selectedSubjects(),name=el.dataset.pickSubject;
   if(el.checked){if(next.filter(x=>x!=="Use of English").length>=3){el.checked=false;toast("Choose only three subjects besides Use of English");return;}next.push(name)}
   else next=next.filter(x=>x!==name);
   state.selectedSubjects=["Use of English",...next.filter(x=>x!=="Use of English")];
   subjectsView();
 });
 $("#saveSubjects").onclick=()=>{if(selectedSubjects().length!==4){toast("Please select exactly four subjects");return;}state.selectedSubjects=selectedSubjects();save();render();toast("Your four subjects have been saved")};
}
const recommendedStudyAreas = {
  "Use of English": {
    "A. Comprehension / Summary": [
      "Main ideas and topic sentences",
      "Supporting details",
      "Inference and implied meaning",
      "Writer's tone, mood and attitude",
      "Figures of speech and idiomatic expressions",
      "Summary and synthesis"
    ],

    "B. Lexis and Structure": [
      "Synonyms and antonyms",
      "Homonyms and word meanings",
      "Concord and grammatical agreement",
      "Tenses and sentence patterns",
      "Idioms and figurative expressions",
      "Punctuation and spelling"
    ],

    "C. Oral Forms": [
      "Vowel sounds",
      "Consonant sounds",
      "Monophthongs and diphthongs",
      "Rhymes and homophones",
      "Word stress",
      "Intonation and emphatic stress"
    ]
  },

  "Arabic": {
    "Comprehension": [
      "Identifying main ideas and central themes",
      "Finding supporting details in passages",
      "Understanding the lessons and messages of passages",
      "Choosing suitable titles for passages",
      "Understanding Arabic vocabulary in context",
      "Drawing conclusions from written passages"
    ],

    "Translation": [
      "Arabic-to-English word translation",
      "English-to-Arabic word translation",
      "Translating simple Arabic sentences",
      "Translating phrases accurately",
      "Understanding and translating idiomatic expressions",
      "Preserving meaning when translating between languages"
    ],

    "Grammar": [
      "Demonstrative and relative pronouns",
      "Gender and noun classification",
      "Singular, dual and plural forms",
      "Construct phrases and sentence structures",
      "Adjectives, conjunctions and prepositions",
      "Verb types and tenses",
      "Modifiers and word derivatives",
      "Conditional sentences and numerals",
      "Active and passive voice",
      "Subject, predicate and accusative nouns"
    ],

    "Composition": [
      "Writing short compositions in Arabic",
      "Writing about education and culture",
      "Writing about health and current affairs",
      "Writing about politics and the economy",
      "Writing about sports and familiar subjects",
      "Using appropriate Arabic vocabulary",
      "Using idioms and organising ideas clearly"
    ],

    "Arabic Literature": [
      "Understanding prescribed Arabic literary texts",
      "Identifying themes and central messages",
      "Studying literary authors and their backgrounds",
      "Understanding the historical and cultural contexts of texts",
      "Appreciating Arabic prose",
      "Appreciating Arabic poetry",
      "Understanding language and literary expression"
    ]
  },
  
  "Hausa": {
    "Harshe (Language)": [
      "Reading and understanding Hausa passages",
      "Writing clear Hausa sentences",
      "Hausa sounds and pronunciation",
      "Hausa vocabulary and word meanings",
      "Word formation and derivation",
      "Nouns, verbs and other word classes",
      "Hausa grammar and sentence structure",
      "Morphology and syntax",
      "Translation from English to Hausa",
      "Translation from Hausa to English"
    ],

    "Al’adu (Culture)": [
      "Hausa peoples and communities",
      "Customs and traditional practices",
      "Hausa beliefs and values",
      "Family and social institutions",
      "Traditional occupations and economic activities",
      "Festivals and cultural celebrations",
      "Community life and social relationships",
      "The importance of preserving Hausa culture"
    ],

    "Adabi (Literature)": [
      "Forms of oral Hausa literature",
      "Forms of written Hausa literature",
      "Hausa prose and its features",
      "Hausa poetry and its features",
      "Hausa drama and its features",
      "Themes and messages in literary works",
      "Literary styles and techniques",
      "Appreciation of prescribed Hausa texts"
    ]
  },

  "Yoruba": {
    "Èdè (Language)": [
      "Reading and understanding Yoruba passages",
      "Yoruba vocabulary and word meanings",
      "Parts of speech and their functions",
      "Nouns, verbs, adjectives and pronouns",
      "Sentence construction and grammatical structure",
      "Word formation and derivation",
      "Yoruba proverbs and idiomatic expressions",
      "Translation between Yoruba and English",
      "Correct spelling and written expression"
    ],

    "Lítíréṣọ̀ (Literature)": [
      "Forms of oral Yoruba literature",
      "Forms of written Yoruba literature",
      "Yoruba folktales and traditional stories",
      "Yoruba poetry and its features",
      "Yoruba drama and its features",
      "Themes and messages in literary works",
      "Literary devices and techniques",
      "Appreciation of prescribed Yoruba texts"
    ],

    "Àṣà (Culture)": [
      "Yoruba origins and historical background",
      "Family structure and social organisation",
      "Yoruba traditional beliefs and values",
      "Marriage and naming ceremonies",
      "Festivals and cultural celebrations",
      "Traditional occupations and crafts",
      "Food, clothing and traditional lifestyles",
      "Greetings, respect and social conduct",
      "Yoruba customs and traditional institutions"
     ]
  },

  "French": {
    "Written Comprehension in French": [
      "Identifying main ideas in French passages",
      "Finding supporting details",
      "Understanding vocabulary in context",
      "Identifying the writer's message and intention",
      "Drawing conclusions from written texts",
      "Understanding short dialogues and notices"
    ],

    "Principles Governing the Structure and Use of Written French": [
      "French nouns and gender",
      "Articles and determiners",
      "Subject and object pronouns",
      "Adjectives and agreement",
      "Verb conjugation and tenses",
      "Negation and question formation",
      "Prepositions and conjunctions",
      "Sentence construction and word order"
    ],

    "Workings of French Sounds": [
      "French vowels and consonants",
      "Nasal vowels",
      "French accent marks",
      "Silent letters",
      "Liaison and enchaînement",
      "Syllables and word stress",
      "Pronunciation of common French words"
    ],

    "Culture and Civilization": [
      "French-speaking countries and communities",
      "French customs and traditions",
      "Family and social life",
      "Education in French-speaking societies",
      "Food and everyday lifestyles",
      "Festivals and cultural celebrations",
      "French history and notable cultural landmarks",
      "Francophone contributions to arts and society"
     ]
  },

  "Literature in English": {
    "Drama": [
      "Elements and features of drama",
      "Plot structure and dramatic conflict",
      "Characterisation and character relationships",
      "Dialogue, monologue and soliloquy",
      "Setting, atmosphere and stage directions",
      "Themes and messages in plays",
      "Tragedy, comedy and tragicomedy",
      "Dramatic irony and other dramatic techniques"
    ],

    "Prose": [
      "Types and features of prose",
      "Plot development and narrative structure",
      "Characterisation and character development",
      "Setting and atmosphere",
      "Narrative point of view",
      "Themes and central messages",
      "Language, style and imagery",
      "Conflict and relationships in novels"
    ],

    "Poetry": [
      "Types and forms of poetry",
      "Poetic structure and stanza arrangement",
      "Rhyme scheme and rhythm",
      "Figures of speech and imagery",
      "Tone, mood and voice",
      "Themes and central ideas",
      "Sound devices and their effects",
      "Understanding and interpreting poems"
    ],

    "General Literary Principles and Terms": [
      "Plot and subplot",
      "Character and characterisation",
      "Setting and atmosphere",
      "Theme and subject matter",
      "Style and diction",
      "Irony, symbolism and satire",
      "Imagery and figures of speech",
      "Literary genres and their features"
    ],

    "Literary Appreciation": [
      "Identifying themes in literary texts",
      "Analysing characters and their actions",
      "Explaining the significance of setting",
      "Interpreting figurative language",
      "Understanding tone and mood",
      "Explaining the writer's purpose",
      "Supporting interpretations with textual evidence",
      "Comparing literary texts and their techniques"
    ]

  },

  "Biology": {
    "Living Organisms": [
      "Characteristics of living and non-living things",
      "Differences between plant and animal cells",
      "Cell structures and their functions",
      "Levels of organization in living organisms",
      "Differences between cells, tissues, organs and systems"
    ],

    "Evolution Among Organisms": [
      "Characteristics of Monera and bacteria",
      "Characteristics of Protista",
      "Features of fungi",
      "Classification of plant groups",
      "Characteristics of invertebrates",
      "Classification of vertebrates",
      "Structural complexity and evolutionary relationships",
      "Economic and environmental importance of organisms"
    ],

    "Structural, Functional and Behavioural Adaptations of Organisms": [
      "Adaptive colouration and camouflage",
      "Warning colouration and countershading",
      "Behavioural adaptations in social animals",
      "Hibernation and aestivation",
      "Basking and territorial behaviour",
      "Adaptations for feeding and obtaining food",
      "Adaptations for protection and defence",
      "Adaptations for temperature regulation and water conservation"
    ],

    "Internal Structure of a Flowering Plant and a Mammal": [
      "Internal structure of plant roots",
      "Internal structure of plant stems",
      "Internal structure of leaves",
      "Supporting tissues in flowering plants",
      "Distribution and functions of xylem and phloem",
      "Position of mammalian internal organs",
      "Structure and arrangement of digestive, reproductive and excretory organs"
    ],

    "Nutrition": [
      "Autotrophic and heterotrophic nutrition",
      "Photosynthesis and its stages",
      "Factors necessary for photosynthesis",
      "Chemosynthesis",
      "Holozoic, parasitic and saprophytic nutrition",
      "Carnivorous plants and their feeding methods",
      "Mineral requirements and deficiency symptoms in plants",
      "Classes of food and their functions",
      "Food tests for starch, reducing sugar, protein and fats",
      "Balanced diet and nutritional deficiencies",
      "Structure and functions of mammalian teeth",
      "Mammalian alimentary canal and accessory organs",
      "Digestion, absorption and assimilation",
      "Digestive enzymes and their functions"
    ],

    "Transport": [
      "Need for transportation in living organisms",
      "Materials transported in plants and animals",
      "Structure and functions of the mammalian heart",
      "Arteries, veins and capillaries",
      "Composition and functions of blood and lymph",
      "Functions of major blood vessels",
      "Plant vascular tissues: xylem and phloem",
      "Diffusion and osmosis",
      "Plasmolysis and turgidity",
      "Transpiration pull and root pressure"
    ],

    "Respiration": [
      "Meaning and importance of respiration",
      "Aerobic and anaerobic respiration",
      "Glycolysis and the Krebs cycle",
      "ATP and energy release",
      "Respiratory organs in plants and animals",
      "Gaseous exchange in plants",
      "Gaseous exchange in animals",
      "Opening and closing of stomata",
      "Fermentation in yeast",
      "Economic importance of yeast"
    ],

    "Excretion": [
      "Meaning and importance of excretion",
      "Excretory structures in simple organisms",
      "Flame cells and nephridia",
      "Malpighian tubules and contractile vacuoles",
      "Structure and functions of the mammalian kidney",
      "Excretion through the lungs and skin",
      "Excretory products of plants",
      "Functions of stomata and lenticels in plant excretion"
    ],

    "Support and Movement": [
      "Tropic movements in plants",
      "Tactic and nastic movements",
      "Sleep movements in plants",
      "Plant responses to light, water, gravity and touch",
      "Supporting tissues in plants",
      "Exoskeleton and endoskeleton",
      "Structure and functions of the mammalian skeleton",
      "Types of joints and their functions",
      "Support, protection and locomotion in animals"
    ],

    "Reproduction": [
      "Asexual and sexual reproduction",
      "Binary fission and budding",
      "Natural vegetative propagation",
      "Artificial vegetative propagation",
      "Parts of a flower and their functions",
      "Pollination and its types",
      "Fertilization in flowering plants",
      "Formation of fruits and seeds",
      "Male and female mammalian reproductive organs",
      "Fertilization and embryo development in mammals"
    ],

    "Growth": [
      "Meaning and characteristics of growth",
      "Conditions necessary for seed germination",
      "Stages of seed germination",
      "Epigeal germination",
      "Hypogeal germination",
      "Differences between epigeal and hypogeal germination"
    ],

    "Co-ordination and Control": [
      "Central nervous system and its functions",
      "Peripheral nervous system",
      "Transmission of nerve impulses",
      "Reflex actions and reflex arc",
      "Voluntary and involuntary actions",
      "Structure and functions of the sense organs",
      "Animal endocrine glands and their hormones",
      "Plant hormones and their functions",
      "Homeostasis and body temperature regulation",
      "Water and salt balance in organisms"
    ],

    "Factors Affecting the Distribution of Organisms": [
      "Abiotic factors affecting distribution",
      "Effects of temperature and rainfall",
      "Effects of humidity and wind",
      "Effects of soil and water conditions",
      "Biotic factors affecting distribution",
      "Effects of human activities on organisms",
      "Ecological equipment used to measure environmental factors"
    ],

    "Symbiotic Interactions of Plants and Animals": [
      "Meaning and examples of symbiosis",
      "Parasitism and saprophytism",
      "Mutualism and commensalism",
      "Amensalism and cooperation",
      "Competition and predation",
      "Food chains and food webs",
      "Trophic levels and energy flow",
      "Carbon cycle",
      "Water cycle",
      "Nitrogen cycle and the role of bacteria"
    ],

    "Natural Habitats": [
      "Meaning and types of natural habitats",
      "Aquatic habitats and their characteristics",
      "Terrestrial habitats",
      "Arboreal habitats",
      "Organisms found in different habitats",
      "Structural adaptations to habitats",
      "Relationships between organisms and their habitats"
    ],

    "Local (Nigerian) Biomes": [
      "Characteristics of the tropical rainforest",
      "Southern and northern Guinea savanna",
      "Characteristics of the Sudan savanna",
      "Desert biome",
      "Montane forests and grasslands",
      "Obudu, Jos and Mambilla Plateau environments",
      "Distribution of Nigerian biomes"
    ],

    "The Ecology of Populations": [
      "Meaning of population and population density",
      "Population growth and overcrowding",
      "Adaptations for survival",
      "Intra-specific and inter-specific competition",
      "Factors affecting population size",
      "Biotic and abiotic population factors",
      "Primary ecological succession",
      "Secondary ecological succession",
      "Stages of ecological succession"
    ],

    "Soil": [
      "Characteristics of sandy, loamy and clayey soils",
      "Soil structure and particle size",
      "Soil porosity and capillarity",
      "Humus and soil organisms",
      "Organic and inorganic soil components",
      "Soil air and water",
      "Causes of loss of soil fertility",
      "Methods of maintaining and improving soil fertility",
      "Soil conservation practices"
    ],

    "Humans and Environment": [
      "Common and endemic diseases",
      "Disease-causing organisms and their vectors",
      "Transmission and prevention of diseases",
      "Vaccination and immunization",
      "Drug abuse, addiction and prevention",
      "Types and sources of environmental pollution",
      "Effects and control of pollution",
      "Sanitation and sewage disposal",
      "Conservation of natural resources",
      "Game reserves and national parks in Nigeria",
      "Roles of national and international conservation agencies"
    ],

    "Variation in Population": [
      "Meaning and types of variation",
      "Continuous and discontinuous variation",
      "Morphological variation",
      "Physiological variation",
      "Blood groups and their importance",
      "Fingerprints and identity detection",
      "Tongue rolling and PTC tasting",
      "Applications of variation in medicine and crime detection"
    ],

    "Heredity": [
      "Meaning of heredity and inheritance",
      "Heritable and non-heritable characteristics",
      "Structure and functions of chromosomes",
      "DNA and transmission of hereditary information",
      "Genes and inheritance",
      "Genetic probability and simple genetic crosses",
      "Sex determination",
      "Applications of heredity in agriculture and medicine",
      "Sex-linked characteristics",
      "Inbreeding and outbreeding"
    ],

    "Biotechnology": [
      "Meaning and principles of biotechnology",
      "Applications in agriculture",
      "Applications in medicine",
      "Biotechnology in pharmaceutical production",
      "Applications in the food industry",
      "Genetic modification and its applications",
      "Basic understanding of gene-related technologies"
    ],

    "Theories of Evolution": [
      "Meaning of organic evolution",
      "Lamarck's theory of evolution",
      "Darwin's theory of evolution",
      "Comparison of evolutionary theories",
      "Contributions of Lamarck and Darwin",
      "Adaptive changes and diversity of organisms"
    ],

    "Evidence of Evolution": [
      "Fossil records as evidence of evolution",
      "Comparative anatomy",
      "Comparative physiology",
      "Comparative embryology",
      "Evolutionary trends in plants",
      "Evolutionary trends in animals",
      "Genetic studies and mutation as evidence of evolution"
    ]
  }
};

function syllabusView(){
$("#view").innerHTML=`<div class="section-head"><div><h2>Track every syllabus topic</h2><p class="muted">Choose a status as you study. Your changes save automatically.</p></div><span class="pill">${completed()}/${allTopics()} completed</span></div><div class="toolbar"><select class="field" id="subjectFilter"><option value="all">All subjects</option>${selectedSubjects().map(n=>`<option>${esc(n)}</option>`).join("")}</select><select class="field" id="statusFilter"><option value="all">All statuses</option><option>Not started</option><option>In progress</option><option>Completed</option></select><input class="field search" id="topicSearch" placeholder="Search topics or subtopics…"></div><div id="topicResults"></div>`;

// LIGHTWEIGHT SYLLABUS PAGE ENTRANCE
const syllabusContainer = $("#view");

syllabusContainer.classList.remove("syllabus-enter");
void syllabusContainer.offsetWidth;
syllabusContainer.classList.add("syllabus-enter");

const subjectFilter = $("#subjectFilter");

if (
  pendingSyllabusSubject &&
  selectedSubjects().includes(pendingSyllabusSubject)
) {
  subjectFilter.value = pendingSyllabusSubject;
}

pendingSyllabusSubject = null;

subjectFilter.addEventListener("change", renderTopics);
$("#statusFilter").addEventListener("change", renderTopics);

let topicSearchTimer;

$("#topicSearch").addEventListener("input", () => {
  clearTimeout(topicSearchTimer);
  topicSearchTimer = setTimeout(renderTopics, 200);
});

renderTopics();


}

function renderTopics() {
  if (!$("#topicResults")) return;

  let subj = $("#subjectFilter").value;
  let st = $("#statusFilter").value;
  let q = $("#topicSearch").value.toLowerCase();
  let html = "";

  Object.entries(syllabus)
    .filter(([n]) =>
      selectedSubjects().includes(n) &&
      (subj === "all" || subj === n)
    )
    .forEach(([n, arr]) => {
      let rows = arr.filter(x =>
        (x.topic + " " + x.detail).toLowerCase().includes(q) &&
        (st === "all" ||
          (state.progress[n + "|" + x.topic] || "Not started") === st)
      );

      if (!rows.length) return;

      html += `
        <div class="section-head">
          <h2>${esc(n)}</h2>
          <span class="muted">${subjectStats(n).pct}% complete</span>
        </div>
        <div class="topic-list">
          ${rows.map(x => {
            let key = n + "|" + x.topic;
            let status = state.progress[key] || "Not started";
            let areas = (recommendedStudyAreas[n] || {})[x.topic] || [];
            let completedAreas = areas.filter(area =>
  state.progress[`recommended|${n}|${x.topic}|${area}`] === "Completed"
).length;

let areaPercent = areas.length
  ? Math.round((completedAreas / areas.length) * 100)
  : 0;

            return `
              <div class="topic-card">
                <div>
                  <h4>${esc(x.topic)}</h4>
                  <p>${esc(x.detail)}</p>

                  ${areas.length ? `
                    <div class="recommended-areas">
                      <div class="recommended-heading">
                        ✦ RECOMMENDED STUDY AREAS
                      </div>
                      <div class="recommended-progress">
  <div class="recommended-progress-info">
    <span>${completedAreas} of ${areas.length} completed</span>
    <strong>${areaPercent}%</strong>
  </div>

  <div class="recommended-progress-track">
    <div
      class="recommended-progress-fill"
      style="width:${areaPercent}%"
    ></div>
  </div>
</div>

                      ${areas.map(area => {
                        const areaKey = `recommended|${n}|${x.topic}|${area}`;
                        const areaStatus = state.progress[areaKey] || "Not started";

                        return `
                          <div class="recommended-area">
                            <span>${esc(area)}</span>
                            <select
                              class="status-select field"
                              data-recommended-status="${esc(areaKey)}"
                              style="min-width:115px;padding:6px;font-size:12px"
                            >
                              <option ${areaStatus === "Not started" ? "selected" : ""}>Not started</option>
                              <option ${areaStatus === "In progress" ? "selected" : ""}>In progress</option>
                              <option ${areaStatus === "Completed" ? "selected" : ""}>Completed</option>
                            </select>
                          </div>
                        `;
                      }).join("")}
                    </div>
                  ` : ""}
                </div>

                <select
                  class="status-select field"
                  data-status="${esc(key)}"
                  style="min-width:125px;padding:7px"
                >
                  <option ${status === "Not started" ? "selected" : ""}>Not started</option>
                  <option ${status === "In progress" ? "selected" : ""}>In progress</option>
                  <option ${status === "Completed" ? "selected" : ""}>Completed</option>
                </select>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });

  let remote = selectedSubjects().filter(n =>
    (syllabus[n] || []).length === 0 &&
    (subj === "all" || subj === n)
  );

  if (remote.length) {
    html += remote.map(n => `
      <div class="panel official-syllabus">
        <h3>${esc(n)}</h3>
        <p class="muted">
          The in-app topic checklist for ${esc(n)} has not been added yet.
          This subject will appear here when its syllabus content is included in a future update.
        </p>
      </div>
    `).join("");
  }

  $("#topicResults").innerHTML = html ||
    '<div class="empty">No matching topics. Try another search or filter.</div>';

  $$("[data-status]").forEach(el => {
    el.onchange = () => {
      const key = el.dataset.status;
      state.progress[key] = el.value;

      if (el.value === "Completed") {
        recordStudyActivity(key);
      }

      save();
      renderTopics();
    };
  });

  $$("[data-recommended-status]").forEach(el => {
    el.onchange = () => {
      const key = el.dataset.recommendedStatus;
      state.progress[key] = el.value;

      if (el.value === "Completed") {
        recordStudyActivity(key);
      }

      save();
      renderTopics();
    };
  });
}                      

function plannerView(){$("#view").innerHTML=`<div class="section-head"><div><h2>Build a realistic study routine</h2><p class="muted">Add study goals and tick them off when finished.</p></div></div><form id="taskForm" class="panel planner-form"><input class="field" name="title" placeholder="What will you study?" required><select class="field" name="subject">${subjectSelectOptions()}<option>General revision</option></select><input class="field" type="date" name="date"><input class="field" type="time" name="time"><textarea class="field" name="detail" placeholder="Optional: chapter, target or reminder"></textarea><button class="btn">＋ Add study task</button></form><div class="section-head"><h2>Your study tasks</h2><span class="pill">${state.tasks.filter(t=>!t.done).length} remaining</span></div><div>${state.tasks.length?state.tasks.map((t,i)=>`<div class="task-card ${t.done?"done":""}"><input type="checkbox" data-task="${i}" ${t.done?"checked":""}><div class="task-text"><b>${esc(t.title)}</b><small>${esc(t.subject)} · ${esc(t.date||"No date")} ${esc(t.time||"")} ${t.detail?" · "+esc(t.detail):""}</small></div><button class="btn ghost" data-delete-task="${i}">Remove</button></div>`).join(""):'<div class="empty panel">Your planner is empty. Add your first study task above.</div>'}</div>`;
$("#taskForm").onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.tasks.push({title:d.get("title"),subject:d.get("subject"),date:d.get("date"),time:d.get("time"),detail:d.get("detail"),done:false});save();plannerView();toast("Study task added")};$$("[data-task]").forEach(el=>el.onchange=()=>{state.tasks[+el.dataset.task].done=el.checked;save();plannerView()});$$("[data-delete-task]").forEach(el=>el.onclick=()=>{state.tasks.splice(+el.dataset.deleteTask,1);save();plannerView()})}
function notesView(){$("#view").innerHTML=`<div class="section-head"><div><h2>Your personal notes</h2><p class="muted">Keep formulas, definitions, tricky concepts and revision reminders.</p></div></div><form id="noteForm" class="panel note-form"><input class="field" name="title" placeholder="Note title" required><select class="field" name="subject">${subjectSelectOptions()}<option>General</option></select><textarea class="field" name="body" placeholder="Write your notes here…" required></textarea><button class="btn">＋ Save note</button></form><div class="grid note-grid">${state.notes.map((n,i)=>`<article class="note-card"><h4>${esc(n.title)}</h4><span class="pill">${esc(n.subject)}</span><p>${esc(n.body)}</p><small>${esc(n.date)}</small><div style="text-align:right"><button class="btn ghost" data-delete-note="${i}">Delete</button></div></article>`).join("")||'<div class="empty panel">No notes yet. Your saved notes will be available offline on this device.</div>'}</div>`;
$("#noteForm").onsubmit=e=>{e.preventDefault();let d=new FormData(e.target);state.notes.unshift({title:d.get("title"),subject:d.get("subject"),body:d.get("body"),date:new Date().toLocaleDateString()});save();notesView();toast("Note saved")};$$("[data-delete-note]").forEach(el=>el.onclick=()=>{state.notes.splice(+el.dataset.deleteNote,1);save();notesView()})}

function cbtView() {
  if (quiz) {
    showQuestion();
    return;
  }

  const subjects = selectedSubjects();
  const totalQuestions = questionBank.length;
  const totalTests = state.quizHistory.length;

  const totalScore = state.quizHistory.reduce(
    (sum, h) => sum + h.score,
    0
  );

  const totalAnswered = state.quizHistory.reduce(
    (sum, h) => sum + h.total,
    0
  );

  const averageScore = totalAnswered
    ? Math.round((totalScore / totalAnswered) * 100)
    : 0;

  $("#view").innerHTML = `
    <div class="section-head">
      <div>
        <span class="pill">STUDYSPACE CBT CENTRE</span>
        <h2 style="margin-top:12px">Your exam preparation starts here.</h2>
        <p class="muted">
          Practise consistently. Understand your mistakes.
          Build confidence for your 2027 UTME.
        </p>
      </div>
    </div>

    <div class="grid stats">
      <div class="panel">
        <span class="muted">Available questions</span>
        <h2>${totalQuestions}</h2>
      </div>

      <div class="panel">
        <span class="muted">Subjects</span>
        <h2>${subjects.length}</h2>
      </div>

      <div class="panel">
        <span class="muted">Tests completed</span>
        <h2>${totalTests}</h2>
      </div>

      <div class="panel">
        <span class="muted">Average score</span>
        <h2>${totalAnswered ? averageScore + "%" : "—"}</h2>
      </div>
    </div>

    <div class="section-head" style="margin-top:25px">
      <div>
        <h2>Practice by subject</h2>
        <p class="muted">Choose a subject to begin practising.</p>
      </div>
    </div>

    <div class="grid subject-grid">
      ${subjects.map(name => {
        const count = questionBank.filter(
          q => q.subject === name
        ).length;

        return `
          <button
            class="subject-card"
            data-quiz="${esc(name)}"
            style="text-align:left"
            ${count === 0 ? "disabled" : ""}
          >
            <span class="pill">
              ${count} ${count === 1 ? "question" : "questions"}
            </span>

            <h3 style="margin-top:13px">
              ${esc(name)}
            </h3>

            <p>
              ${count
                ? "Start practising →"
                : "Questions coming soon"}
            </p>
          </button>
        `;
      }).join("")}
    </div>

    <div class="panel" style="margin-top:22px">
      <h3>Recent practice activity</h3>

      <div style="margin-top:12px">
        ${
          totalTests
            ? state.quizHistory.slice(0, 5).map(h => `
                <div class="quick-row">
                  <span>📘</span>
                  <span>
                    ${esc(h.subject)}
                    <small style="display:block;color:#888">
                      ${h.score}/${h.total} correct · ${esc(h.date)}
                    </small>
                  </span>
                </div>
              `).join("")
            : `<p class="muted">Your completed practice sessions will appear here.</p>`
        }
      </div>
    </div>

    <p class="muted" style="margin-top:16px">
      Question bank currently contains starter practice questions.
      More questions will be added as StudySpace CBT grows.
    </p>
  `;

$$("[data-quiz]").forEach(el => {
  el.onclick = () => showTopicPractice(el.dataset.quiz);
});
}


function startQuiz(subject) {
  const qs = questionBank.filter(
    q => q.subject === subject
  );

  if (!qs.length) {
    toast("Questions for this subject are coming soon.");
    return;
  }

  quiz = {
    subject,
    qs,
    i: 0,
    answers: {},
    submitted: false
  };

  showQuestion();
}
function showTopicPractice(subject) {
  const syllabusTopics = syllabus[subject] || [];

  const topics = syllabusTopics.map(item =>
    typeof item === "string" ? item : item.topic
  ).filter(Boolean);

  $("#view").innerHTML = `
    <div class="section-head">
      <div>
        <span class="pill">TOPIC PRACTICE</span>
        <h2 style="margin-top:12px">${esc(subject)}</h2>
        <p class="muted">
          Choose a syllabus topic to begin practising.
        </p>
      </div>
    </div>

    <div class="grid subject-grid">
      ${topics.map(topic => {
        const count = questionBank.filter(
          q => q.subject === subject && q.topic === topic
        ).length;

        return `
          <button
            class="subject-card"
            data-topic="${esc(topic)}"
            style="text-align:left"
            ${count === 0 ? "disabled" : ""}
          >
            <span class="pill">
              ${count} ${count === 1 ? "question" : "questions"}
            </span>

            <h3 style="margin-top:13px">
              ${esc(topic)}
            </h3>

            <p>
              ${count ? "Start practising →" : "Questions coming soon"}
            </p>
          </button>
        `;
      }).join("")}
    </div>
  `;

  $$("[data-topic]").forEach(el => {
    el.onclick = () =>
      startTopicQuiz(subject, el.dataset.topic);
  });
}
function startTopicQuiz(subject, topic) {
  const qs = questionBank.filter(
    q => q.subject === subject && q.topic === topic
  );

  if (!qs.length) {
    toast("Questions for this topic are coming soon.");
    return;
  }

  quiz = {
    subject: subject + " · " + topic,
    qs,
    i: 0,
    answers: {},
    submitted: false
  };

  showQuestion();
}
function showQuestion(){let q=quiz.qs[quiz.i];if(!q){quiz=null;cbtView();return}let selected=quiz.answers[quiz.i];$("#view").innerHTML=`<div class="quiz-card"><div class="quiz-top"><span>${esc(quiz.subject)} · Practice</span><span>Question ${quiz.i+1} of ${quiz.qs.length}</span></div><div class="bar"><i style="width:${(quiz.i+1)/quiz.qs.length*100}%"></i></div><div style="margin:14px 0 10px;color:var(--purple);font-weight:700;font-size:13px">
  TOPIC: ${esc(q.topic || "Topic not assigned")}
</div>
<h2>${esc(q.q)}</h2>${q.opts.map((o,i)=>`<button class="option ${selected===i?"selected":""}" data-option="${i}">${String.fromCharCode(65+i)}. ${esc(o)}</button>`).join("")}<div id="feedback"></div><div style="display:flex;justify-content:space-between;margin-top:19px"><button class="btn ghost" id="quitQuiz">Exit</button><button class="btn" id="nextQuestion" ${selected===undefined?"disabled":""}>${quiz.i===quiz.qs.length-1?"Finish quiz":"Next question →"}</button></div></div>`;
$$("[data-option]").forEach(el=>el.onclick=()=>{quiz.answers[quiz.i]=+el.dataset.option;showQuestion()});$("#quitQuiz").onclick=()=>{quiz=null;cbtView()};$("#nextQuestion").onclick=()=>{if(quiz.i<quiz.qs.length-1){quiz.i++;showQuestion()}else finishQuiz()}}
function finishQuiz(){let score=quiz.qs.filter((q,i)=>quiz.answers[i]===q.a).length;state.quizHistory.unshift({subject:quiz.subject,score,total:quiz.qs.length,date:new Date().toLocaleDateString()});save();$("#view").innerHTML=`<div class="quiz-card" style="text-align:center"><div style="font-size:42px">🎉</div><h2>Practice complete!</h2><div style="font:800 42px 'Plus Jakarta Sans';color:var(--purple)">${score}/${quiz.qs.length}</div><p class="muted">You answered ${Math.round(score/quiz.qs.length*100)}% correctly.</p>${quiz.qs.map((q,i)=>`<div class="quick-row" style="text-align:left"><span>${quiz.answers[i]===q.a?"✓":"✕"}</span><span>${esc(q.q)}
<small style="display:block;color:var(--purple);margin-top:5px">
  TOPIC: ${esc(q.topic || "Topic not assigned")}
</small>
<small style="display:block;color:#888;margin-top:5px">
  ${esc(q.why)}
</small></span></div>`).join("")}<button class="btn" id="again">Back to CBT practice</button></div>`;quiz=null;$("#again").onclick=cbtView}
function exportBackup(){let blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),state},null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="studyspace-jamb-backup.json";a.click();URL.revokeObjectURL(a.href);toast("Backup exported")}

function importBackup(file) {
  let r = new FileReader();

  r.onload = () => {
    try {
      let data = JSON.parse(r.result);

      if (!data.state) throw Error("Invalid backup");

      const imported = data.state;

      const mergedProgress = {
        ...(state.progress || {}),
        ...(imported.progress || {})
      };

      for (const key of Object.keys(mergedProgress)) {
        if (
          state.progress?.[key] === "Completed" ||
          imported.progress?.[key] === "Completed"
        ) {
          mergedProgress[key] = "Completed";
        }
      }

      function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map(key =>
      JSON.stringify(key) + ":" + stableStringify(value[key])
    ).join(",")}}`;
  }

  return JSON.stringify(value);
}

function mergeArrays(a, b) {
  const combined = [...(a || []), ...(b || [])];
  const seen = new Set();

  return combined.filter(item => {
    const key = stableStringify(item);

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

      state = {
        ...state,
        ...imported,
        progress: mergedProgress,
        tasks: mergeArrays(state.tasks, imported.tasks),
        notes: mergeArrays(state.notes, imported.notes),
        quizHistory: mergeArrays(
          state.quizHistory,
          imported.quizHistory
        )
      };

      save();
      render();
      toast("Backup safely merged!");
    } catch (e) {
      console.error("Backup import failed:", e);
      toast("That backup file could not be read");
    }
  };

  r.readAsText(file);
}

$("#nav")?.addEventListener("click", e => {
  let b = e.target.closest("[data-view]");
  if (b) setView(b.dataset.view);
});

if ($("#menuBtn")) {
  $("#menuBtn").onclick = () => document.querySelector(".sidebar")?.classList.toggle("open");
}


// CLOSE SIDEBAR WHEN CLICKING OUTSIDE IT
document.addEventListener("click", event => {
  const sidebar = document.querySelector(".sidebar");
  const menuBtn = $("#menuBtn");

  if (!sidebar?.classList.contains("open")) return;

  // Keep menu open when clicking inside it or its button
  if (
    sidebar.contains(event.target) ||
    menuBtn?.contains(event.target)
  ) {
    return;
  }

  sidebar.classList.remove("open");
});

if ($("#exportBtn")) {
  $("#exportBtn").onclick = () => {
    let choice = confirm("Export a backup of your progress now? Choose Cancel to import a backup instead.");
    if (choice) exportBackup();
    else $("#importFile")?.click();
  };
}

if ($("#importFile")) {
  $("#importFile").onchange = e => {
    if (e.target.files[0]) importBackup(e.target.files[0]);
  };
}

function connection() {
  let online = navigator.onLine;
  const connText = $("#connectionText");
  if (!connText) return;
  connText.textContent = online ? "Online · saved on device" : "Offline mode · available";
  if (connText.previousElementSibling) {
    connText.previousElementSibling.style.background = online ? "#19a77a" : "#f0a343";
  }
}
window.addEventListener("online", connection);
window.addEventListener("offline", connection);
function connection(){let online=navigator.onLine;$("#connectionText").textContent=online?"Online · saved on device":"Offline mode · available";$("#connectionText").previousElementSibling.style.background=online?"#19a77a":"#f0a343"}
window.addEventListener("online",connection);window.addEventListener("offline",connection);

// STUDYSPACE STUDENT AUTHENTICATION


async function signUpStudent() {
  const email = $("#accountEmail").value.trim();
  const password = $("#accountPassword").value;
  const button = $("#emailSignupBtn");
  const message = $("#accountMessage");

  if (!email || !password) {
    message.textContent = "Enter your email and password.";
    return;
  }

  button.disabled = true;
  button.textContent = "Creating account...";
  message.textContent = "Please wait while we create your account.";

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password
    });
if (error) {
  console.error("Supabase signup error:", error);

  message.textContent =
    "Signup failed: " + error.message;

  return;
}

    if (data.session && data.user) {
      await handleStudentLogin(data.user);

      message.textContent =
        "Your StudySpace account has been created successfully!";
    } else {
      message.textContent =
        "Account created. Please follow the email verification instructions.";
    }

  } catch (error) {
    console.error("Signup error:", error);
    message.textContent =
      "Something went wrong. Please try again.";

  } finally {
    button.disabled = false;
    button.textContent = "Create account";
  }
}

async function loginStudent() {
  const email = $("#accountEmail").value.trim();
  const password = $("#accountPassword").value;
  const button = $("#emailLoginBtn");
  const message = $("#accountMessage");

  if (!email || !password) {
    message.textContent = "Enter your email and password.";
    return;
  }

  button.disabled = true;
  button.textContent = "Signing in...";
  message.textContent = "Checking your account...";

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      message.textContent = error.message;
      return;
    }

    message.textContent = "Signed in successfully!";

  } catch (error) {
    console.error("Login error:", error);
    message.textContent = "Something went wrong. Please try again.";

  } finally {
    button.disabled = false;
    button.textContent = "Sign in";
  }
}
async function loginWithGoogle() {
  const { error } = await supabaseClient.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: "https://ebokawie-hub.github.io/StudySpace-JAMB/"
    }
  });

  if (error) {
    $("#accountMessage").textContent = error.message;
  }
}

$("#accountBtn").addEventListener("click", () => {
  if (cloudUser) {
    openStudentProfile();
  } else {
    $("#accountPanel").classList.add("active");
  }
});
$("#headerAvatarBtn").addEventListener("click", () => {
  if (cloudUser) {
    openStudentProfile();
  }
});

$("#accountCloseBtn").addEventListener("click", () => {
  $("#accountPanel").classList.remove("active");
});

$("#emailSignupBtn").addEventListener("click", signUpStudent);
$("#emailLoginBtn").addEventListener("click", loginStudent);
$("#googleLoginBtn").addEventListener("click", loginWithGoogle);

// RESTORE STUDENT LOGIN SESSION

// CHECK FOR A PENDING ACCOUNT SWITCH
function getPendingAccountChoice() {
  const choice = localStorage.getItem(
    PENDING_ACCOUNT_CHOICE_KEY
  );

  const previousUser = localStorage.getItem(
    PENDING_ACCOUNT_USER_KEY
  );

  const pendingData = localStorage.getItem(
    PENDING_ACCOUNT_DATA_KEY
  );

  if (!choice || !previousUser || !pendingData) {
    return null;
  }

  try {
    return {
      choice,
      previousUser,
      pendingData: JSON.parse(pendingData)
    };
  } catch (error) {
    console.error(
      "Pending account data could not be read:",
      error
    );
    return null;
  }
}
// CLEAR ACCOUNT SWITCH INFORMATION AFTER SUCCESS
function clearPendingAccountChoice() {
  localStorage.removeItem(PENDING_ACCOUNT_CHOICE_KEY);
  localStorage.removeItem(PENDING_ACCOUNT_USER_KEY);
  localStorage.removeItem(PENDING_ACCOUNT_DATA_KEY);
  localStorage.removeItem(PENDING_ACCOUNT_TARGET_USER_KEY);
}
// CHECK WHETHER THIS IS A DIFFERENT ACCOUNT
function isAccountSwitch(user) {
  const pending = getPendingAccountChoice();

  if (!pending || !user) return false;

  if (pending.previousUser === user.id) {
    return false;
  }

  const handledUser = localStorage.getItem(
    PENDING_ACCOUNT_TARGET_USER_KEY
  );

if (
  pending.choice === "later" &&
  handledUser
) {
  return false;
}
  return true;
}

// FIND CONFLICTING SYLLABUS PROGRESS
function findProgressConflicts(currentData, nextData) {
  const currentProgress = currentData.progress || {};
  const nextProgress = nextData.progress || {};

  const conflicts = [];

  Object.keys(currentProgress).forEach(key => {
    if (
      Object.prototype.hasOwnProperty.call(nextProgress, key) &&
      currentProgress[key] !== nextProgress[key]
    ) {
      conflicts.push({
        key,
        currentValue: currentProgress[key],
        nextValue: nextProgress[key]
      });
    }
  });

  return conflicts;
}
// SHOW MERGE CONFLICT REVIEW

function showProgressConflictReview(conflicts) {
  const panel = document.createElement("div");

  panel.id = "progressConflictPanel";
  panel.className = "account-panel active";

  panel.innerHTML = `
    <div class="account-card">
      <button
        type="button"
        id="closeProgressConflict"
        class="progress-conflict-close"
        aria-label="Close"
      >×</button>

      <h2>Review Progress Differences</h2>

      <p>
        Some syllabus topics have different statuses
        in the two accounts. Choose which status to keep.
      </p>

      <div id="progressConflictList"></div>

      <button id="confirmProgressMerge">
        Confirm my choices
      </button>
    </div>
  `;

  document.body.appendChild(panel);
  // Close when the dimmed background is clicked
panel.addEventListener("click", event => {
  if (event.target === panel) {
    panel.remove();
  }
});

  const list = panel.querySelector("#progressConflictList");

  conflicts.forEach((conflict, index) => {
    const item = document.createElement("div");
    item.className = "progress-conflict-item";

    const heading = document.createElement("p");
    heading.textContent = conflict.key;

    const select = document.createElement("select");
    select.dataset.conflict = index;

    select.innerHTML = `
      <option value="current">Keep current account status</option>
      <option value="next">Keep new account status</option>
    `;

    item.appendChild(heading);
    item.appendChild(select);
    list.appendChild(item);
  });

  return new Promise(resolve => {
    function closePanel() {
      panel.remove();
      resolve(null);
    }

    panel.addEventListener("click", event => {
      if (event.target === panel) {
        closePanel();
      }
    });

    panel.querySelector("#closeProgressConflict")
      .addEventListener("click", closePanel);

    panel.querySelector("#confirmProgressMerge")
      .addEventListener("click", () => {
        const choices = {};

        panel.querySelectorAll("[data-conflict]")
          .forEach(select => {
            const conflict = conflicts[
              Number(select.dataset.conflict)
            ];

            choices[conflict.key] =
              select.value === "current"
                ? conflict.currentValue
                : conflict.nextValue;
          });

        panel.remove();
        resolve(choices);
      });
  });
}

// MERGE TWO STUDENT PROGRESS RECORDS
async function mergeStudentProgressData(currentData, nextData) {
 currentData ||= {};
nextData ||= {};

const conflicts = findProgressConflicts(
  currentData,
  nextData
);

  let choices = {};

  if (conflicts.length > 0) {
    choices = await showProgressConflictReview(conflicts);
  }
  
  if (choices === null) {
  return null;
}

  // Merge syllabus progress
  const progress = {
    ...(nextData.progress || {}),
    ...(currentData.progress || {})
  };

  Object.entries(choices).forEach(([key, value]) => {
    progress[key] = value;
  });

  // Combine arrays without exact duplicates
function combineUnique(first, second) {
  first = Array.isArray(first) ? first : [];
  second = Array.isArray(second) ? second : [];

  const combined = [...first, ...second];
    const seen = new Set();

    return combined.filter(item => {
      const signature = JSON.stringify(item, (key, value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.keys(value).sort().reduce((sorted, key) => {
      sorted[key] = value[key];
      return sorted;
    }, {});
  }

  return value;
});

      if (seen.has(signature)) return false;

      seen.add(signature);
      return true;
    });
  }

  // Merge study activity by date
  const studyActivity = {
    ...(nextData.studyActivity || {})
  };

 Object.entries(
  currentData.studyActivity &&
  typeof currentData.studyActivity === "object" &&
  !Array.isArray(currentData.studyActivity)
    ? currentData.studyActivity
    : {}
)
    .forEach(([date, topics]) => {
      studyActivity[date] = [
        ...new Set([
...(Array.isArray(studyActivity[date])
  ? studyActivity[date]
  : []),
...(Array.isArray(topics) ? topics : [])
        ])
      ];
    });

 return {
  ...nextData,
  selectedSubjects:
    Array.isArray(currentData.selectedSubjects)
      ? currentData.selectedSubjects
      : (nextData.selectedSubjects || []),
  dailyGoal:
    currentData.dailyGoal ?? nextData.dailyGoal ?? 3,
  progress,
    tasks: combineUnique(
      nextData.tasks || [],
      currentData.tasks || []
    ),
    notes: combineUnique(
      nextData.notes || [],
      currentData.notes || []
    ),
    quizHistory: combineUnique(
      nextData.quizHistory || [],
      currentData.quizHistory || []
    ),
    studyActivity
  };
}
function updateHeaderAccount(user) {
  const accountBtn = $("#accountBtn");
  const avatarBtn = $("#headerAvatarBtn");
  const avatar = $("#headerAvatar");

  if (user) {
    const details = user.user_metadata || {};

    avatar.src =
      details.avatar_url ||
      details.picture ||
      "https://www.gravatar.com/avatar/?d=mp";

    avatarBtn.style.display = "flex";
    accountBtn.style.display = "none";
  } else {
    avatarBtn.style.display = "none";
    avatar.removeAttribute("src");
    accountBtn.style.display = "";
    accountBtn.textContent = "Sign in";
  }
}
async function handleStudentLogin(user) {
  if (!user || !supabaseClient) return;

  cloudUser = user;

  localStorage.setItem(
    ACTIVE_USER_KEY,
    user.id
  );

updateHeaderAccount(user);

  try {
    const pending = getPendingAccountChoice();

    // A deferred choice already assigned to this account
    if (
      pending?.choice === "later" &&
      localStorage.getItem(
        PENDING_ACCOUNT_TARGET_USER_KEY
      ) === user.id
    ) {
      await loadStudentCloudProgress(user);
      showDeferredAccountReview(user);
      return;
    }

    if (isAccountSwitch(user)) {
      switch (pending.choice) {
        case "replace":
          await applyReplaceChoice(user);
          clearPendingAccountChoice();
          break;

        case "keep":
          await applyKeepChoice(user);
          clearPendingAccountChoice();
          break;

        case "merge": {
          const confirmed = window.confirm(
            "Merge the previous progress into this account and upload the merged result?"
          );

          if (!confirmed) {
            await loadStudentCloudProgress(user);
            return;
          }

         const mergedData = await applyMergeChoice(user);
          if (!mergedData) {
  message.textContent = "Merge cancelled. Your progress has not been combined.";
  return;
}

if (!mergedData) {
  await loadStudentCloudProgress(user);
  return;
}

          if (cloudUser?.id !== user.id) {
            throw new Error("Account changed during merging.");
          }

          const { error } = await supabaseClient
            .from("student_progress")
            .upsert({
              user_id: user.id,
              data: state,
              updated_at: new Date().toISOString()
            });

          if (error) throw error;

          clearPendingAccountChoice();
          break;
        }

        case "later":
          await applyLaterChoice(user);
          showDeferredAccountReview(user);
          break;

        default:
          await loadStudentCloudProgress(user);
      }
    } else {
      await loadStudentCloudProgress(user);
    }
  } catch (error) {
    console.error("Account restoration failed:", error);

    $("#accountMessage").textContent =
      "Account data could not be restored: " + error.message;
  }
}
async function restoreStudentSession() {
  if (typeof supabaseClient === "undefined" || !supabaseClient) {
   updateHeaderAccount(null);
    return;
  }

  try {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
      console.error("Session restore failed:", error.message);
      return;
    }

    const user = data.session?.user || null;

    if (user) {
      await handleStudentLogin(user);
    } else {
     cloudUser = null;
localStorage.removeItem(ACTIVE_USER_KEY);
updateHeaderAccount(null);
    }
  } catch (err) {
    console.error("Unexpected auth error on refresh:", err);
  }
}


async function loadStudentCloudProgress(user) {
  if (!user || !supabaseClient) return;

  const userId = user.id;

  try {
    const localData = readStudentStorage(userId);

    const cloudData = await readStudentCloudProgress(userId);

    if (cloudUser?.id !== userId) {
      throw new Error("Account changed during data loading.");
    }

    const hasLocalData =
      Object.keys(localData).length > 0;

    const hasCloudData =
      cloudData && Object.keys(cloudData).length > 0;

    if (hasLocalData) {
      saveStudentBackup(localData, "login-local");
    }

    if (hasCloudData) {
      saveStudentBackup(cloudData, "login-cloud");
    }

    let nextData;

    if (hasLocalData && hasCloudData) {
      nextData = await mergeStudentProgressData(
        normalizeStudentData(localData),
        normalizeStudentData(cloudData)
      );
    } else if (hasLocalData) {
      nextData = normalizeStudentData(localData);
    } else if (hasCloudData) {
      nextData = normalizeStudentData(cloudData);
    } else {
      nextData = createDefaultStudentData();
    }

    if (cloudUser?.id !== userId) {
      throw new Error("Account changed during data restoration.");
    }

    state = normalizeStudentData(nextData);

    writeStudentStorage(state, userId);

    render();

    console.log("Account-specific progress loaded.");

  } catch (error) {
    console.error("Cloud restore failed:", error);

    $("#accountMessage").textContent =
      "Progress loading failed: " + error.message;

    throw error;
  }
}
// READ AN ACCOUNT'S CLOUD DATA WITHOUT LOADING IT
async function readStudentCloudProgress(userId) {
  if (!userId || !supabaseClient) {
    throw new Error("Missing account information.");
  }

  const { data, error } = await supabaseClient
    .from("student_progress")
    .select("data")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data?.data || null;
}
// CREATE A FRESH STUDENT PROGRESS RECORD
function createDefaultStudentData() {
  return {
    progress: {},
    tasks: [],
    notes: [],
    quizHistory: [],
    selectedSubjects: [
      "Use of English",
      "Mathematics",
      "Physics",
      "Chemistry"
    ],
    studyActivity: {},
    dailyGoal: 3,
    streakIdentitySetupComplete: false
  };
}
function getStreakIdentity(goal) {
  const identities = {
    1: { name: "The Free Spirit", symbol: "🌱" },
    2: { name: "The Momentum Builder", symbol: "⚡" },
    3: { name: "The Focus Champion", symbol: "🔥" },
    4: { name: "The Knowledge Elite", symbol: "💎" },
    5: { name: "The Reading Guru", symbol: "🏆" }
  };

  return identities[Math.min(5, Math.max(1, Number(goal) || 3))];
}
function setStreakGoal(goal) {
  const selectedGoal = Math.min(5, Math.max(1, Number(goal) || 3));

  state.dailyGoal = selectedGoal;
  state.streakIdentitySetupComplete = true;

  save();

  const identity = getStreakIdentity(selectedGoal);
  const overlay = document.createElement("div");

  overlay.className = "streak-wormhole";

  overlay.innerHTML = `
    <div class="streak-wormhole-content">
    <div class="streak-wormhole-symbol">
  ${identity.symbol}

  <div class="streak-orbit-stars">
    <span>✦</span>
    <span>✧</span>
    <span>✦</span>
  </div>
</div>
      <h2>${identity.name}</h2>
      <p>Your streak identity has awakened!</p>
    </div>
  `;

  const confetti = document.createElement("div");
  confetti.className = "streak-confetti";

  const colours = [
    "#FFD700", "#FF4D9D", "#A855F7",
    "#00E5FF", "#7CFF6B", "#FF6B00"
  ];

  for (let i = 0; i < 100; i++) {
    const piece = document.createElement("div");
    piece.className = "streak-confetti-piece";

    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty(
      "--colour",
      colours[Math.floor(Math.random() * colours.length)]
    );
    piece.style.setProperty("--duration", `${2 + Math.random() * 2}s`);
    piece.style.setProperty("--delay", `${Math.random() * 0.8}s`);

    confetti.appendChild(piece);
  }

const ringCount =
  document.body.classList.contains("performance-mode") ? 0 : 3;
for (let i = 0; i < ringCount; i++) {
    const ring = document.createElement("div");
    ring.className = "streak-energy-ring";
    ring.style.top = "50%";
    ring.style.left = "50%";
    ring.style.margin = "-15px";
    ring.style.animationDelay = `${i * 0.3}s`;

    overlay.appendChild(ring);
  }

  document.body.appendChild(overlay);
  document.body.appendChild(confetti);

  setTimeout(() => {
    confetti.remove();
    overlay.remove();
    overview();
 }, 6500);
}
function changeStreakIdentity() {
  state.streakIdentitySetupComplete = false;

  save();
  overview();
}
// VALIDATE STUDENT DATA BEFORE USING IT
function normalizeStudentData(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return createDefaultStudentData();
  }

  return {
    ...createDefaultStudentData(),
    ...data,
    progress:
      data.progress &&
      typeof data.progress === "object" &&
      !Array.isArray(data.progress)
        ? data.progress
        : {},
    tasks: Array.isArray(data.tasks) ? data.tasks : [],
    notes: Array.isArray(data.notes) ? data.notes : [],
    quizHistory: Array.isArray(data.quizHistory)
      ? data.quizHistory
      : [],
       studyActivity:
      data.studyActivity &&
      typeof data.studyActivity === "object" &&
      !Array.isArray(data.studyActivity)
        ? data.studyActivity
        : {},
    streakIdentitySetupComplete:
  data.streakIdentitySetupComplete === true
  };
}
// READ AND BACK UP BOTH VERSIONS OF AN ACCOUNT'S DATA
async function getStudentAccountData(userId) {
  if (!userId) {
    throw new Error("Missing student account ID.");
  }

  const localData = readStudentStorage(userId);
  const cloudData = await readStudentCloudProgress(userId);

  const hasLocalData =
    Object.keys(localData).length > 0;

  const hasCloudData =
    cloudData && Object.keys(cloudData).length > 0;

  if (hasLocalData) {
    saveStudentBackup(localData, "target-account-local");
  }

  if (hasCloudData) {
    saveStudentBackup(cloudData, "target-account-cloud");
  }

  return {
    localData: hasLocalData ? localData : null,
    cloudData: hasCloudData ? cloudData : null,
    hasLocalData,
    hasCloudData
  };
}
// APPLY KEEP ACCOUNT CHOICE
async function applyKeepChoice(user) {
  const accountData = await getStudentAccountData(user.id);

  const nextData = normalizeStudentData(
    accountData.localData ||
    accountData.cloudData ||
    createDefaultStudentData()
  );

  if (cloudUser?.id !== user.id) {
    throw new Error("Account changed during data restoration.");
  }

  state = nextData;

  writeStudentStorage(state, user.id);

  render();

  return state;
}

// APPLY MERGE ACCOUNT CHOICE
async function applyMergeChoice(user) {
  const accountData = await getStudentAccountData(user.id);

  const pending = getPendingAccountChoice();

  if (!pending || pending.previousUser === user.id) {
    throw new Error("No valid account-switch data is available.");
  }

  const currentData = normalizeStudentData(
    pending.pendingData
  );

  let nextData;

  if (accountData.hasLocalData && accountData.hasCloudData) {
    nextData = await mergeStudentProgressData(
      normalizeStudentData(accountData.localData),
      normalizeStudentData(accountData.cloudData)
    );

    if (!nextData) return null;
  } else {
    nextData = normalizeStudentData(
      accountData.cloudData ||
      accountData.localData ||
      createDefaultStudentData()
    );
  }

  if (cloudUser?.id !== user.id) {
    throw new Error("Account changed during data restoration.");
  }

  const mergedData = await mergeStudentProgressData(
    currentData,
    nextData
  );

  if (!mergedData) return null;

  if (cloudUser?.id !== user.id) {
    throw new Error("Account changed during progress review.");
  }

  state = normalizeStudentData(mergedData);

  writeStudentStorage(state, user.id);

  render();

  return state;
}
// APPLY DECIDE LATER ACCOUNT CHOICE
async function applyLaterChoice(user) {
  const accountData = await getStudentAccountData(user.id);

  const nextData = normalizeStudentData(
    accountData.cloudData ||
    accountData.localData ||
    createDefaultStudentData()
  );

  if (cloudUser?.id !== user.id) {
    throw new Error("Account changed during data restoration.");
  }

  state = nextData;

  writeStudentStorage(state, user.id);
  localStorage.setItem(
  PENDING_ACCOUNT_TARGET_USER_KEY,
  user.id
);

  render();

  return state;
}

// SHOW DEFERRED ACCOUNT DECISION
function showDeferredAccountReview(user) {
  const pending = getPendingAccountChoice();

  if (!pending || pending.choice !== "later") return;

  if (
    localStorage.getItem(PENDING_ACCOUNT_TARGET_USER_KEY) !== user.id
  ) return;

  const panel = document.createElement("div");

  panel.id = "deferredAccountReview";
  panel.className = "account-panel active";

  panel.innerHTML = `
    <div class="account-card">
      <h2>Review your previous study progress</h2>

      <p>
        Your previous progress is safely kept separately.
        What would you like to do with it?
      </p>

      <button id="deferredMergeBtn">
        Merge progress now
      </button>

      <button id="deferredKeepBtn">
        Keep progress separately
      </button>

      <button id="deferredLaterBtn">
        Decide later
      </button>

      <p id="deferredReviewMessage"></p>
    </div>
  `;

  document.body.appendChild(panel);

  const message = panel.querySelector(
    "#deferredReviewMessage"
  );

  // MERGE PREVIOUS PROGRESS
  panel.querySelector("#deferredMergeBtn")
    .addEventListener("click", async () => {
      const confirmed = window.confirm(
        "Merge your previous progress into this account and upload the merged result?"
      );

      if (!confirmed) return;

      try {
        message.textContent = "Merging your progress...";

        const mergedData = await applyMergeChoice(user);

        if (cloudUser?.id !== user.id) {
          throw new Error("Account changed during merging.");
        }

        const { error } = await supabaseClient
          .from("student_progress")
          .upsert({
            user_id: user.id,
            data: mergedData,
            updated_at: new Date().toISOString()
          });

        if (error) throw error;

        clearPendingAccountChoice();
        panel.remove();

        $("#accountMessage").textContent =
          "Your progress has been merged successfully!";
      } catch (error) {
        console.error("Deferred merge failed:", error);

        message.textContent =
          "Merge failed: " + error.message;
      }
    });

  // KEEP PREVIOUS PROGRESS SEPARATELY
  panel.querySelector("#deferredKeepBtn")
    .addEventListener("click", () => {
      clearPendingAccountChoice();
      panel.remove();

      $("#accountMessage").textContent =
        "Your previous progress remains separate.";
    });

  // DECIDE LATER
  panel.querySelector("#deferredLaterBtn")
    .addEventListener("click", () => {
      panel.remove();
    });
}

// APPLY REPLACE ACCOUNT CHOICE
async function applyReplaceChoice(user) {
  const accountData = await getStudentAccountData(user.id);

  const nextData = normalizeStudentData(
    accountData.cloudData ||
    accountData.localData ||
    createDefaultStudentData()
  );

  if (cloudUser?.id !== user.id) {
    throw new Error("Account changed during data restoration.");
  }

  state = nextData;

  writeStudentStorage(state, user.id);

  render();

  return state;
}
// DISPLAY STUDENT PROFILE

function openStudentProfile() {
  if (!cloudUser) return;

  const details = cloudUser.user_metadata || {};

  $("#profileName").textContent =
    details.full_name ||
    details.name ||
    "StudySpace Student";

  $("#profileEmail").textContent = cloudUser.email || "";

  $("#profileAvatar").src =
    details.avatar_url ||
    details.picture ||
    "https://www.gravatar.com/avatar/?d=mp";
const headerAvatar = $("#headerAvatar");
const headerAvatarBtn = $("#headerAvatarBtn");

if (headerAvatar && headerAvatarBtn) {
  headerAvatar.src = $("#profileAvatar").src;
  headerAvatarBtn.style.display = "flex";
}  

  const subjects = state.selectedSubjects || [];

  $("#profileSubjects").textContent =
    subjects.join(", ") || "No subjects selected yet";

  const total = allTopics();
  const done = completed();
  const percentage = total
    ? Math.round((done / total) * 100)
    : 0;

  $("#profileProgress").textContent =
    `${done} of ${total} topics completed (${percentage}%)`;

  $("#profileSync").textContent = navigator.onLine
    ? "Signed in · Cloud connection available"
    : "Offline · Changes saved on this device";

  $("#profilePanel").classList.add("active");
}

// EDIT STUDENT PROFILE

$("#editProfileBtn")?.addEventListener("click", async () => {
  const currentName = $("#profileName")?.textContent || "";

  const newName = prompt("Enter your preferred display name:", currentName);

  if (newName === null || !newName.trim()) return;

  const { data, error } = await supabaseClient.auth.updateUser({
    data: {
      full_name: newName.trim()
    }
  });

  if (error) {
    if ($("#profileSync")) $("#profileSync").textContent = error.message;
    return;
  }

  cloudUser = data.user;

  localStorage.setItem(
    ACTIVE_USER_KEY,
    cloudUser.id
  );
  openStudentProfile();
});
$("#profileCloseBtn")?.addEventListener("click", () => {
  $("#profilePanel")?.classList.remove("active");
});


// PREPARE SAFE ACCOUNT SWITCH
function prepareAccountSwitch(choice) {
  const currentUserId = cloudUser?.id || null;
  const currentData = JSON.parse(JSON.stringify(state));

  // Back up the current student's progress
  saveStudentBackup(currentData, "account-switch");

  // Keep a separate copy until the next login is handled
  localStorage.setItem(
    PENDING_ACCOUNT_DATA_KEY,
    JSON.stringify(currentData)
  );
  localStorage.removeItem(
  PENDING_ACCOUNT_TARGET_USER_KEY
);

  localStorage.setItem(
    PENDING_ACCOUNT_CHOICE_KEY,
    choice
  );

  localStorage.setItem(
    PENDING_ACCOUNT_USER_KEY,
    currentUserId || "guest"
  );
}
// SIGN OUT AFTER SAVING ACCOUNT SWITCH CHOICE
async function signOutForAccountSwitch() {
  if (!supabaseClient) return;

  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    $("#accountMessage").textContent =
      "Sign-out failed: " + error.message;
    return;
  }

  cloudUser = null;

  localStorage.removeItem(ACTIVE_USER_KEY);
  $("#headerAvatarBtn").style.display = "none";
$("#headerAvatar").removeAttribute("src");

  $("#dataProtectionPanel").classList.remove("active");
  $("#profilePanel").classList.remove("active");
  $("#accountPanel").classList.add("active");

  $("#accountBtn").textContent = "Sign in";
}

// ACCOUNT SWITCH CHOICES
async function chooseAccountSwitch(choice) {
  prepareAccountSwitch(choice);
  await signOutForAccountSwitch();
}

$("#replaceLocalBtn")?.addEventListener("click", () => {
  chooseAccountSwitch("replace");
});

$("#keepLocalBtn")?.addEventListener("click", () => {
  chooseAccountSwitch("keep");
});

$("#mergeProgressBtn")?.addEventListener("click", () => {
  chooseAccountSwitch("merge");
});

$("#decideLaterBtn")?.addEventListener("click", () => {
  chooseAccountSwitch("later");
});
// OPEN ACCOUNT DATA PROTECTION
$("#signOutBtn")?.addEventListener("click", () => {
  $("#profilePanel")?.classList.remove("active");
  $("#dataProtectionPanel")?.classList.add("active");
});

// CANCEL ACCOUNT SWITCH
$("#cancelProtectionBtn")?.addEventListener("click", () => {
  $("#dataProtectionPanel")?.classList.remove("active");
  $("#profilePanel")?.classList.add("active");
});

// STUDYSPACE THEME SETTINGS
const themeSelects = [
  document.querySelector("#themeSelect"),
  document.querySelector("#profileThemeSelect")
].filter(Boolean);


function applyTheme(theme) {
  document.body.classList.toggle(
    "dark-theme",
    theme === "dark"
  );

  localStorage.setItem("studyspace-theme", theme);

  themeSelects.forEach(select => {
    select.value = theme;
  });
}

// LOAD THE STUDENT'S LAST SELECTED THEME
const savedDefaultTheme =
  localStorage.getItem("studyspace-theme") || "light";

applyTheme(savedDefaultTheme);
/* AUTOMATIC THEME SWITCHING */

themeSelects.forEach(select => {
  select.addEventListener("change", () => {
    applyTheme(select.value);
  });
});

// STUDYSPACE PERFORMANCE MODE
function getPerformanceMode() {
  const savedMode = localStorage.getItem(
    "studyspace-performance-mode"
  );

  const userHasChosenMode =
    localStorage.getItem(
      "studyspace-performance-mode-chosen"
    ) === "true";

  // Preserve a mode deliberately selected in this version
  if (
    userHasChosenMode &&
    ["auto", "performance", "full"].includes(savedMode)
  ) {
    return savedMode;
  }

  // Preserve previously selected Performance or Full modes
  if (savedMode === "performance" || savedMode === "full") {
    return savedMode;
  }

  // Universal default for new and legacy Auto installations
  return "performance";
}

function applyPerformanceMode(mode) {
  const deviceLevel = getDevicePerformanceLevel();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const usePerformanceMode =
    mode === "performance" ||
    (mode === "auto" && (
      deviceLevel === "low" || reducedMotion
    ));

  const useBalancedMode =
    mode === "auto" &&
    deviceLevel === "medium" &&
    !reducedMotion;

  document.body.classList.toggle(
    "performance-mode",
    usePerformanceMode
  );

  document.body.classList.toggle(
    "balanced-mode",
    useBalancedMode
  );

  document.body.classList.toggle(
    "full-experience-mode",
    mode === "full" ||
    (mode === "auto" &&
      deviceLevel === "high" &&
      !reducedMotion)
  );

  localStorage.setItem(
    "studyspace-performance-mode",
    mode
  );
  document.dispatchEvent(
  new Event("studyspace-performance-mode-changed")
);
}


applyPerformanceMode(getPerformanceMode());
const performanceModeSelect =
  document.querySelector("#performanceModeSelect");

if (performanceModeSelect) {
  performanceModeSelect.value = getPerformanceMode();

 performanceModeSelect.addEventListener("change", () => {
  localStorage.setItem(
    "studyspace-performance-mode-chosen",
    "true"
  );

   applyPerformanceMode(performanceModeSelect.value);
 });
}

// STUDYSPACE APP STARTUP
(async () => {
  loadState();
  await loadData();

  // 1. Render the dashboard immediately so it never stays blank on refresh
  connection();
  setView("overview");

  // 2. Restore cloud session safely without blocking the UI
  try {
    await restoreStudentSession();
  } catch (error) {
    console.error("Startup session check failed:", error);
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(error => {
      console.error("Service worker registration failed:", error);
    });
  }
})();

// STUDYSPACE STREAK BORDER ANIMATION CONTROLLER
let streakAnimationFrame = null;
let streakRotation = 0;
let streakLastTime = null;

// Stop the animation completely
function stopStreakBorderAnimation() {
  if (streakAnimationFrame !== null) {
    cancelAnimationFrame(streakAnimationFrame);
  }

  streakAnimationFrame = null;
  streakLastTime = null;
}

// Animate only when the selected experience allows it
function animateStreakBorder(timestamp) {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    document.hidden ||
    document.body.classList.contains("performance-mode") ||
    reducedMotion
  ) {
    stopStreakBorderAnimation();
    return;
  }

  const borders = document.querySelectorAll(
    ".streak-edge-light"
  );

  if (!borders.length) {
    stopStreakBorderAnimation();
    return;
  }

  if (streakLastTime !== null) {
    const elapsed = Math.min(
      timestamp - streakLastTime,
      50
    );

    streakRotation =
      (streakRotation + elapsed * 0.072) % 360;
  }

  streakLastTime = timestamp;

  borders.forEach(border => {
    border.style.setProperty(
      "--streak-angle",
      `${streakRotation}deg`
    );
  });

  streakAnimationFrame =
    requestAnimationFrame(animateStreakBorder);
}

// Start the animation when allowed
function startStreakBorderAnimation() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    document.hidden ||
    document.body.classList.contains("performance-mode") ||
    reducedMotion
  ) {
    stopStreakBorderAnimation();
    return;
  }

  if (streakAnimationFrame !== null) return;

  if (!document.querySelector(".streak-edge-light")) {
    return;
  }

  streakLastTime = null;

  streakAnimationFrame =
    requestAnimationFrame(animateStreakBorder);
}

// Start when the app loads
startStreakBorderAnimation();

// Manage animation when switching pages
document.addEventListener(
  "studyspace-view-changed",
  event => {
    if (event.detail?.view === "overview") {
      startStreakBorderAnimation();
    } else {
      stopStreakBorderAnimation();
    }
  }
);

// Resume when the app becomes visible
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopStreakBorderAnimation();
  } else {
    startStreakBorderAnimation();
  }
});

// Respond when the user changes performance mode
document.addEventListener(
  "studyspace-performance-mode-changed",
  () => {
    if (
      document.body.classList.contains("performance-mode")
    ) {
      stopStreakBorderAnimation();
    } else {
      startStreakBorderAnimation();
    }
  }
);

// ACADEMIC SESSION MENU TOGGLE

const academicNavToggle = document.querySelector("#academicNavToggle");
const academicNavGroup = document.querySelector(".academic-nav-group");

if (academicNavToggle && academicNavGroup) {
  academicNavToggle.addEventListener("click", () => {
    const isCollapsed = academicNavGroup.classList.toggle("collapsed");

    academicNavToggle.setAttribute(
      "aria-expanded",
      String(!isCollapsed)
    );
  });
}
// CBT PRACTICE MENU TOGGLE

const cbtNavToggle = document.querySelector("#cbtNavToggle");
const cbtNavGroup = document.querySelector(".cbt-nav-group");

if (cbtNavToggle && cbtNavGroup) {
  cbtNavToggle.addEventListener("click", () => {
    const isCollapsed = cbtNavGroup.classList.toggle("collapsed");

    cbtNavToggle.setAttribute(
      "aria-expanded",
      String(!isCollapsed)
    );
  });
}

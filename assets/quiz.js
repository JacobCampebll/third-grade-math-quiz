import { QUESTIONS as ROUND2 } from "./questions.js?v=study5";
import { QUESTIONS as ROUND1 } from "./questions-r1.js?v=study5";
import { QUESTIONS as ROUND3 } from "./questions-r3.js?v=study5";
import { QUESTIONS as ROUND4 } from "./questions-r4.js?v=study5";
import { PASSAGE, PASSAGE_TITLE, QUESTIONS as READING } from "./reading.js?v=study5";
import { QUESTIONS as VOCAB } from "./vocabulary.js?v=study5";
import { checkWrittenIdea } from "./written-check.js?v=study5";
import {
  loadHistory,
  observeSavedSets,
  pinMatches,
  progressReport,
  rememberSnapshot,
  reportToCsv,
  savePinHash,
  snapshotFromState,
  validatePinChange,
  nextPinFailure,
} from "./parent-progress.js?v=study5";
import {
  answerLabel,
  applyDigit,
  backspaceDigit,
  blankState,
  canonical,
  checkPractice,
  digitLimit,
  isComplete,
  loadQuizState,
  missedQuestions,
  nextIndex,
  recordFirstAnswer,
  saveQuizState,
  scoreState,
  setDraft,
} from "./grade.js?v=study13";
import {
  completionDates,
  describeStreak,
  loadPracticeDays,
  localDateString,
  recordPracticeDay,
  seedPracticeDays,
} from "./streak.js?v=study5";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase-config.js?v=study7";
import {
  accountView,
  clearActiveProfile,
  createProfile,
  createStudyClient,
  fetchBackup,
  saveBackup,
  deleteProfile,
  fetchProfiles,
  firstNameError,
  isSupabaseConfigured,
  magicLinkRedirect,
  readActiveProfile,
  safeAuthMessage,
  sendMagicLink,
  signOutLocal,
  stripAuthParams,
  verifyEmailCode,
  verifyPastedLink,
  writeActiveProfile,
} from "./account.js?v=study7";
import { playCue, soundsEnabled, writeSoundPref } from "./fun.js?v=study13";

import { MAX_LEVEL, TRACKS, makeQuestion } from "./gym-math.js?v=study13";
import {
  DAILY_BONUS,
  finishSession,
  gymReport,
  loadGym,
  nextWord,
  planDaily,
  planTrack,
  planWords,
  rankFor,
  recordAnswer,
  recordSprint,
  sanitizeGym,
  bossState,
  ghostCount,
  knightOptions,
  nextPassage,
  planBoss,
  readCounts,
  recordBoss,
  recordLesson,
  recordRead,
  recordSpell,
  rewardProgress,
  setKnight,
  setReward,
  spellWords,
  BOSS_BONUS,
  BOSS_NEED,
  KNIGHT_PARTS,
  focusSkills,
  weekSummary,
  recordWord,
  saveGym,
  trackState,
  wordCounts,
} from "./gym.js?v=study22";
import { WORDS, blanked, wordQuestion } from "./words.js?v=study13";
import { READ_PASSAGES } from "./reading-gym.js?v=study13";
import { KINGDOM_COLS, KINGDOM_ROWS, kingdomFor, newPieces } from "./kingdom.js?v=study13";
import { badgesFor, earnedIds, newBadges } from "./badges.js?v=study17";
import { PICTURES, isPictureComplete, loadDino, withDinoDone } from "./dino-color.js?v=study16";
import { dinoTapButton, readDinoTapFill, renderDinoStage, writeDinoTapFill } from "./dino-play.js?v=study17";
import {
  PACKS,
  colorComplete,
  colorMisses,
  loadColor,
  pictureById,
  reconcileColor,
  recordColorFill,
  recordColorMiss,
  saveColor,
  withColorDone,
} from "./color-packs.js?v=study17";
import {
  isParentDevice,
  performBackup,
  readDeviceRole,
  remoteGymReport,
  writeDeviceRole,
} from "./device-role.js?v=study17";
import {
  FLASH_DECKS,
  deckById,
  cardById,
  gradeCard,
  loadFlash,
  masteredCount,
  rememberCard,
  saveFlash,
  savePick,
  startRun,
  requeue,
} from "./flashcards.js?v=study18";
import { cueFor, renderFlashCard, renderFlashDecks } from "./flash-play.js?v=study19";
import {
  bibleCardById,
  dealBibleRun,
  gradeBibleCard,
  gradeBibleOrder,
  loadStudy,
  rememberStudy,
  requeueBible,
  saveStudy,
  saveStudyPick,
  startBibleRun,
  studyMasteredCount,
} from "./bible.js?v=study22";
import { cueBible, renderBibleCard, renderBibleMenu } from "./bible-play.js?v=study22";
import { activityById, arrangeHome, buildChoice, deckArea, deckById as studyDeckById, upcomingBanner } from "./study-home.js?v=study22";
import { SPRINT_SECONDS, sprintQuestion, sprintStars, sprintType } from "./sprint.js?v=study13";
import { PASSAGE_SETS } from "./passages.js?v=study13";
import {
  LESSONS_SEEN_KEY,
  answerCousin,
  lessonFor,
  loadSeen,
  planMissFollowUp,
  rememberSeen,
  skillTitle,
  skillsInQuestions,
  unseenSkills,
} from "./lessons.js?v=study13";

const SETS = {
  r1: { id: "r1", subject: "Math", title: "Math quiz", eyebrow: "Round 1", storageKey: "g3-math-quiz-v1", questions: ROUND1, intro: "24 questions about multiplication. No timer. One question at a time.", passage: "" },
  r2: { id: "r2", subject: "Math", title: "Math quiz", eyebrow: "Round 2", storageKey: "g3-math-quiz-r2", questions: ROUND2, intro: "24 questions. 21 are scored, and 3 ask for a sentence. No timer.", passage: "" },
  r3: { id: "r3", subject: "Math", title: "Math quiz", eyebrow: "Round 3", storageKey: "g3-math-quiz-r3", questions: ROUND3, intro: "Mixed practice with missing numbers, true or false, and two stories. 20 are scored, and 3 ask for a sentence.", passage: "" },
  r4: { id: "r4", subject: "Math", title: "Math quiz", eyebrow: "Round 4", storageKey: "g3-math-quiz-r4", questions: ROUND4, intro: "A short tenths lesson, then 21 scored questions and 3 sentences for review. More than half of the scored questions are about tenths.", passage: "" },
  reading: { id: "reading", subject: "Reading", title: "Reading", eyebrow: "Reading", storageKey: "g3-reading-hw9", questions: READING, intro: "Read the passage, then answer. 16 are scored, and 3 ask for a sentence.", passage: PASSAGE, passageTitle: PASSAGE_TITLE },
  vocab: { id: "vocab", subject: "Vocabulary", title: "Vocabulary", eyebrow: "Vocabulary", storageKey: "g3-vocab-hw9", questions: VOCAB, intro: "Context clues, word parts, and strong words. 16 are scored, and 3 ask for a sentence.", passage: "" },
};

PASSAGE_SETS.forEach((set, index) => {
  SETS[set.id] = {
    id: set.id,
    subject: "Reading",
    title: set.title,
    eyebrow: `Reading ${index + 2}`,
    kindLabel: set.label,
    storageKey: set.storageKey,
    questions: set.questions,
    intro: set.intro,
    passage: set.passage,
    passageTitle: set.title,
  };
});

const READING_SETS = [SETS.reading, ...PASSAGE_SETS.map((set) => SETS[set.id])];

const THEME_COLOR = "#2f9e52";
const app = document.querySelector("#app");
let QUESTIONS = ROUND2;
let storageKey = SETS.r2.storageKey;
let roundLabel = SETS.r2.eyebrow;
let setTitle = SETS.r2.title;
let setIntro = SETS.r2.intro;
let passageText = "";
let passageTitle = "";
let setId = "";
let state = blankState();
let screen = "home";
let index = 0;
let practice = null;
let learn = null;
let reteach = null;
let confirmErase = false;
let returnScreen = "home";
let parentUnlocked = false;
let pinBuffer = "";
let pinMessage = "";
let pinFails = 0;
let pinWaitUntil = 0;
let pinMode = "unlock";
let pinDraft = { currentOk: false, next: "" };
let celebration = null;
let party = false;
let streakSeeded = false;
let gymData = loadGym(localStorage);
let gym = null;
let sprint = null;
let dinoId = "";
let dinoBadgeBefore = [];
let colorPackId = "";
let colorId = "";
let colorBadgeBefore = [];
let flashRun = null;
let studyRun = null;
let studyDeckId = "";
let fxTimer = 0;
let fxStamp = 0;
const account = {
  configured: false,
  libraryReady: false,
  client: null,
  session: null,
  profiles: [],
  linkSent: false,
  email: "",
  link: "",
  code: "",
  name: "",
  message: "",
  listError: "",
  busy: false,
  confirmRemoveId: "",
  backupFound: null,
  backupNote: "",
  backupConfirm: null,
  remoteFor: "",
  remoteGym: null,
  remoteError: "",
  remoteLoading: false,
};

function ensureStreakSeed() {
  if (streakSeeded) return;
  streakSeeded = true;
  const dates = completionDates(Object.values(SETS), loadHistory(localStorage), (set) => {
    const saved = loadQuizState(localStorage, set.questions, set.storageKey);
    return { complete: isComplete(saved, set.questions) };
  }, (iso) => localDateString(new Date(iso)));
  seedPracticeDays(localStorage, dates);
}

function streakInfo() {
  ensureStreakSeed();
  return describeStreak(loadPracticeDays(localStorage), localDateString(new Date()));
}

function streakBadge() {
  const info = streakInfo();
  return el("div", { class: "streak-badge", "data-streak": String(info.current), "data-streak-nudge": info.nudge }, [
    el("p", { class: "streak-flame", "aria-hidden": "true" }, "🔥"),
    el("p", { class: "streak-number" }, String(info.current)),
    el("p", { class: "streak-label" }, "day streak!"),
    el("p", { class: "streak-best" }, `Best ${info.best}`),
    info.milestone ? el("p", { class: "streak-nudge" }, info.milestone) : "",
    info.nudge ? el("p", { class: "streak-nudge" }, info.nudge) : "",
  ]);
}

function parentStreakLine() {
  const info = streakInfo();
  return el("p", { class: "hint", "data-parent-streak": "true" }, `Streak ${info.current} · Best ${info.best}`);
}

function renderParty() {
  const info = celebration;
  const inGym = screen === "gymdone" && gym;
  const score = scoreState(state, QUESTIONS);
  const colors = ["#e3342f", "#ffc928", "#2478e6", "#24a148", "#ffffff", "#ff8a1f", "#8a4fe0"];
  const bits = Array.from({ length: 20 }, (_, index) => el("span", {
    class: "confetti",
    style: `--i:${index};--c:${colors[index % colors.length]}`,
  }));
  const streakLine = info
    ? (info.milestone ? `${info.current} day streak! ${info.milestone}` : `${info.current} day streak!`)
    : "";
  return el("button", {
    type: "button",
    class: "celebrate",
    "data-celebration": "true",
    onClick: () => { celebration = null; party = false; render(); },
  }, [
    mascot("hop"),
    el("div", { class: "celebrate-copy" }, [
      el("span", { class: "celebrate-label" }, inGym ? `${gymTitle()} done!` : "You built the whole set!"),
      el("span", { class: "celebrate-number" }, inGym ? `+${gym.earned + gym.bonus} ⭐` : `${score.correct} of ${score.total}`),
      streakLine ? el("span", { class: "celebrate-streak" }, `🔥 ${streakLine}`) : "",
      el("span", { class: "celebrate-hint" }, "Tap to keep going"),
    ]),
    ...bits,
  ]);
}

function todayString() {
  return localDateString(new Date());
}

function rankCard() {
  const rank = rankFor(gymData.stars);
  return el("div", { class: "rank-card", "data-stars": String(gymData.stars), "data-rank": rank.name }, [
    el("p", { class: "rank-icon", "aria-hidden": "true" }, rank.icon),
    el("p", { class: "rank-name" }, rank.name),
    el("p", { class: "rank-stars" }, `⭐ ${gymData.stars}`),
    el("div", { class: "track rank-track", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(rank.fraction * 100)), "aria-label": "Stars toward the next rank" }, [
      el("span", { style: `width:${Math.round(rank.fraction * 100)}%` }),
    ]),
    el("p", { class: "rank-next" }, rank.next == null ? "Top rank!" : `${rank.toGo} more to ${rank.nextName}`),
  ]);
}

function renderHome() {
  gymData = loadGym(localStorage);
  const childName = readActiveProfile(localStorage)?.first_name || "";
  const dailyDone = gymData.dailyDone === todayString();
  const words = wordCounts(gymData, WORDS);
  const reads = readCounts(gymData, READ_PASSAGES);
  const boss = bossState(gymData, todayString());
  const readingDone = READING_SETS.filter((set) => isComplete(loadQuizState(localStorage, set.questions, set.storageKey), set.questions)).length;
  return el("section", { class: "card", "data-screen": "home" }, [
    ...renderUpcomingBanner(),
    el("div", { class: "home-banner" }, [
      el("button", { type: "button", class: "knight-button", "data-knight": "true", "aria-label": "Change your knight", onClick: () => { screen = "knight"; render(); } }, [mascot("hop")]),
      el("div", { class: "home-hello" }, [
        el("p", { class: "eyebrow" }, "Grade 3"),
        childName
          ? el("h1", { "data-active-child": "true" }, `Hi, ${childName}!`)
          : el("h1", {}, "Build time!"),
      ]),
      soundButton(),
    ]),
    el("div", { class: "home-stats" }, [streakBadge(), rankCard()]),
    rewardBar(),
    kingdomPanel(gymData.stars),
    badgeStrip(),
    ...renderStudyAreas(),
    tile({
      attrs: { "data-daily": dailyDone ? "done" : "ready" },
      tone: dailyDone ? "green" : "yellow",
      extraClass: "daily",
      art: brickBuild("rocket"),
      kicker: dailyDone ? "Done today!" : "Today's mission",
      name: "Daily Challenge",
      note: dailyDone ? "Play again to earn more stars." : `10 questions. Finish for ${DAILY_BONUS} bonus stars.`,
      onClick: () => startGym("daily"),
    }),
    el("h2", {}, "Brain Gym"),
    el("p", { class: "section-note" }, "Never runs out. It gets harder as you get better."),
    el("div", { class: "cards two" }, [
      tile({
        attrs: { "data-gym": "math" },
        tone: "orange",
        art: brickBuild("dumbbell"),
        kicker: "Level up",
        name: "Math Gym",
        note: `${TRACKS.length} skills`,
        onClick: () => { screen = "gymhome"; render(); },
      }),
      tile({
        attrs: { "data-gym": "words" },
        tone: "purple",
        art: letterBlocks(),
        kicker: "Big words",
        name: "Word Gym",
        note: `${words.mastered} of ${words.total} mastered`,
        onClick: () => startGym("words"),
      }),
      tile({
        attrs: { "data-sprint": "true" },
        tone: "red",
        art: symbolBrick("60", "red"),
        kicker: "Beat the clock",
        name: "Fact Sprint",
        note: gymData.sprintBest ? `Best: ${gymData.sprintBest} in 60 seconds` : "60 seconds of × and ÷",
        onClick: startSprint,
      }),
      tile({
        attrs: { "data-gym": "read" },
        tone: "blue",
        art: brickBuild("book"),
        kicker: "Short reads",
        name: "Reading Gym",
        note: `${reads.done} of ${reads.total} read`,
        onClick: () => startGym("read"),
      }),
      tile({
        attrs: { "data-gym": "spell" },
        tone: "green",
        art: symbolBrick("abc", "green"),
        kicker: "Hear it, type it",
        name: "Spelling",
        note: "6 words",
        onClick: () => startGym("spell"),
      }),
      tile({
        attrs: { "data-gym": "boss", "data-boss": boss.won ? "won" : "ready" },
        tone: boss.won ? "green" : "teal",
        art: brickBuild("dragon"),
        kicker: boss.won ? "Beaten this week!" : "This week's battle",
        name: "Dragon Boss",
        note: boss.won ? "A new dragon comes on Monday." : "5 hard questions. Win a trophy.",
        onClick: () => startGym("boss"),
      }),
    ]),
    el("h2", {}, "Quizzes"),
    el("p", { class: "section-note" }, "Like a test. Your first answer counts."),
    el("div", { class: "cards" }, [
      tile({
        attrs: { "data-subject": "math" },
        tone: "red",
        art: brickBuild("castle"),
        kicker: "Castle towers",
        name: "Math",
        note: "Rounds 1 to 4",
        onClick: () => { screen = "math"; render(); },
      }),
      tile({
        attrs: { "data-dino": "menu" },
        tone: "orange",
        art: brickBuild("dino"),
        kicker: "Color by number",
        name: "Dino Color-by-Number",
        note: dinoMenuNote(),
        onClick: () => { screen = "dino"; render(); },
      }),
      tile({
        attrs: { "data-color": "menu" },
        tone: "red",
        art: brickBuild("ornament"),
        kicker: "Color by number",
        name: "Color by Number",
        note: colorMenuNote(),
        onClick: () => { screen = "colors"; render(); },
      }),
      tile({
        attrs: { "data-subject": "reading" },
        tone: "blue",
        art: brickBuild("book"),
        kicker: "Story quests",
        name: "Reading",
        note: `${readingDone} of ${READING_SETS.length} finished`,
        onClick: () => { screen = "reading"; render(); },
      }),
      tile({
        attrs: { "data-subject": "vocab" },
        tone: "teal",
        art: symbolBrick("★", "yellow"),
        kicker: "Star words",
        name: "Vocabulary",
        note: peek(SETS.vocab),
        onClick: () => openSet(SETS.vocab),
      }),
    ]),
    el("h2", {}, "Flash Cards"),
    el("p", { class: "section-note" }, "One card at a time. Flip it to check."),
    el("div", { class: "cards" }, [
      tile({
        attrs: { "data-flash": "menu" },
        tone: "yellow",
        art: brickBuild("cards"),
        kicker: "5 decks",
        name: "Flash Cards",
        note: flashMenuNote(),
        onClick: () => { screen = "flash"; render(); },
      }),
    ]),
  ]);
}

function renderReadingList() {
  const tones = ["blue", "red", "teal", "orange"];
  return el("section", { class: "card", "data-screen": "reading" }, [
    el("p", { class: "eyebrow" }, "Reading"),
    el("h1", {}, "Choose a story"),
    el("p", {}, "Each one saves on its own. The later ones are harder."),
    el("div", { class: "cards two" }, READING_SETS.map((set, index) => tile({
      attrs: { "data-passage-id": set.id },
      tone: tones[index % tones.length],
      art: symbolBrick(String(index + 1), tones[index % tones.length]),
      kicker: set.kindLabel || "Article",
      name: set.passageTitle,
      note: peek(set),
      onClick: () => openSet(set),
    }))),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

function levelPips(level) {
  return el("span", { class: "pips", "aria-hidden": "true" }, Array.from({ length: MAX_LEVEL }, (_, index) => el("span", { class: index < level ? "pip on" : "pip" })));
}

const TRACK_LOOK = {
  multiply: { tone: "red", mark: "×" },
  divide: { tone: "blue", mark: "÷" },
  addsub: { tone: "green", mark: "+" },
  fractions: { tone: "orange", mark: "½" },
  stories: { tone: "purple", mark: "?" },
  patterns: { tone: "teal", mark: "1 2 3" },
  measure: { tone: "yellow", mark: "cm" },
  place: { tone: "blue", mark: "1,000" },
  logic: { tone: "purple", mark: "!?" },
};

function renderGymHome() {
  gymData = loadGym(localStorage);
  return el("section", { class: "card", "data-screen": "gymhome" }, [
    el("p", { class: "eyebrow" }, "Brain Gym"),
    el("h1", {}, "Math Gym"),
    el("p", {}, "Pick a skill. Get 3 right in a row on the first try to level up."),
    el("div", { class: "cards two" }, TRACKS.map((track) => {
      const row = trackState(gymData, track.id);
      const look = TRACK_LOOK[track.id];
      return tile({
        attrs: { "data-track": track.id, "data-level": String(row.level) },
        tone: look.tone,
        art: symbolBrick(look.mark, look.tone),
        kicker: `Level ${row.level}`,
        name: track.name,
        note: track.levels[row.level - 1],
        extra: levelPips(row.level),
        onClick: () => startGym("track", track.id),
      });
    })),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "primary", onClick: () => startGym("daily") }, "Mix them all: Daily Challenge"),
      el("button", { type: "button", class: "secondary", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

function gymTitle() {
  if (gym.lessonTitle) return gym.lessonTitle;
  if (gym.mode === "daily") return "Daily Challenge";
  if (gym.mode === "words") return "Word Gym";
  if (gym.mode === "boss") return "Dragon Boss";
  if (gym.mode === "read") return "Reading Gym";
  if (gym.mode === "spell") return "Spelling";
  return TRACKS.find((track) => track.id === gym.trackId)?.name || "Math Gym";
}

function startLesson(lessonId, activityId) {
  const activity = activityById(lessonId, activityId);
  if (!activity) return;
  const replay = { lessonId, activityId };
  if (activity.kind === "read") {
    startGym("read", "", { passage: activity.passage, title: activity.name, replay });
    return;
  }
  if (activity.kind === "spell") {
    startGym("spell", "", {
      title: activity.name,
      replay,
      plan: activity.words.map((entry) => ({ type: "spell", entry })),
    });
    return;
  }
  startGym("lesson", "", {
    title: activity.name,
    replay,
    plan: activity.items.map((item) => ({ type: "ready", question: buildChoice(item) })),
  });
}

function startGym(mode, trackId = "", options = null) {
  gymData = loadGym(localStorage);
  const trackIds = TRACKS.map((track) => track.id);
  const passage = options?.passage || (mode === "read" ? nextPassage(gymData, READ_PASSAGES) : null);
  let plan;
  if (options?.plan) plan = options.plan;
  else if (mode === "daily") plan = planDaily(gymData, trackIds, Math.random, todayString());
  else if (mode === "words") plan = planWords(8);
  else if (mode === "boss") plan = planBoss(gymData, trackIds);
  else if (mode === "read") plan = passage.questions.map((_, at) => ({ type: "read", index: at }));
  else if (mode === "spell") plan = spellWords(gymData, WORDS, 6).map((entry) => ({ type: "spell", entry }));
  else plan = planTrack(trackId, 8, gymData, todayString());
  const startLevels = {};
  for (const track of TRACKS) startLevels[track.id] = trackState(gymData, track.id).level;
  gym = { mode, trackId, plan, pos: 0, question: null, picked: "", wrong: [], tries: 0, feedback: null, earned: 0, firstTry: 0, bonus: 0, startLevels, startStars: gymData.stars, startBadges: earnedIds(badgeContext()), startWins: gymData.boss.wins, passage, solved: 0, bossResult: null, usedWords: [], seen: [], mastered: [], lessonTitle: options?.title || "", replay: options?.replay || null };
  loadGymQuestion();
  screen = "gym";
  render();
}

function loadGymQuestion() {
  const slot = gym.plan[gym.pos];
  let question = null;
  if (slot.type === "word") {
    const entry = nextWord(gymData, WORDS, gym.usedWords);
    gym.usedWords.push(entry.word);
    question = wordQuestion(entry, WORDS, gymData.words[entry.word]?.box || 0);
    question.isNew = !gymData.words[entry.word];
  } else if (slot.type === "read") {
    const source = gym.passage.questions[slot.index];
    const order = source.choices.map((label, at) => ({ id: `c${at}`, label }));
    for (let at = order.length - 1; at > 0; at -= 1) {
      const other = Math.floor(Math.random() * (at + 1));
      [order[at], order[other]] = [order[other], order[at]];
    }
    question = { kind: "choice", prompt: source.prompt, choices: order, answer: `c${source.answer}`, hint: source.hint, explanation: source.explain };
  } else if (slot.type === "spell") {
    const entry = slot.entry;
    const lessonWord = entry.lesson === true;
    question = {
      kind: "spell",
      word: entry.word,
      bonus: entry.bonus === true,
      spoken: lessonWord ? entry.sentence : "",
      prompt: lessonWord
        ? (entry.bonus ? "Bonus word. Listen, then type it." : "Listen, then type the word.")
        : `Spell the word that means: ${entry.def}`,
      quote: blanked(entry),
      answer: entry.word.toLowerCase(),
      hint: `It starts with ${entry.word[0].toUpperCase()} and has ${entry.word.length} letters. Tap "Hear it" and say it slowly, one beat at a time.`,
      explanation: `It is spelled ${entry.word.split("").join(" - ")}. ${entry.sentence}`,
    };
  } else if (slot.type === "ready") {
    question = slot.question;
  } else {
    const level = slot.level || trackState(gymData, slot.track).level;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      question = makeQuestion(slot.track, level);
      if (!gym.seen.includes(`${question.prompt}|${question.figureAlt || ""}`)) break;
    }
    gym.seen.push(`${question.prompt}|${question.figureAlt || ""}`);
  }
  gym.question = question;
  gym.picked = "";
  gym.wrong = [];
  gym.tries = 0;
  gym.feedback = null;
}

// The answer as typed or picked, cleaned up, or null when there is nothing to check yet.
function gymValue(question, picked) {
  if (question.kind === "spell") return String(picked || "").trim().toLowerCase() || null;
  return canonical(question, picked);
}

function gymAnswerText(question) {
  return question.kind === "spell" ? question.word : answerLabel(question, question.answer);
}

function speakWord(word) {
  if (!("speechSynthesis" in window) || !word) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(word);
  voice.rate = 0.8;
  window.speechSynthesis.speak(voice);
}

function speakSpelling(question) {
  speakWord(question.word);
  if (!question.spoken || !("speechSynthesis" in window)) return;
  const line = new SpeechSynthesisUtterance(question.spoken);
  line.rate = 0.9;
  window.speechSynthesis.speak(line);
}

function gymCheck() {
  if (!gym || gym.feedback?.done) return;
  const question = gym.question;
  const value = gymValue(question, gym.picked);
  if (value == null) return;
  gym.tries += 1;
  if (value === question.answer) {
    gymResolve(true);
    return;
  }
  if (gym.tries >= 2) {
    gym.wrong.push(value);
    if (question.kind !== "numeric") gym.picked = "";
    gymResolve(false);
    return;
  }
  gym.wrong.push(value);
  gym.picked = "";
  gym.feedback = { done: false };
  gym.fx = "miss";
  playCue("miss", localStorage);
  render();
}

function gymResolve(solved) {
  const slot = gym.plan[gym.pos];
  const outcome = { tries: gym.tries, solved };
  let result;
  if (slot.type === "word") result = recordWord(gymData, gym.question.word, outcome, todayString());
  else if (slot.type === "read") result = recordRead(gymData, gym.passage.id, outcome, todayString());
  else if (slot.type === "spell") result = recordSpell(gymData, gym.question.word, outcome, todayString());
  else if (slot.type === "ready") result = recordLesson(gymData, gym.question.word || gym.question.prompt, outcome, todayString());
  else result = recordAnswer(gymData, slot.track, outcome, todayString(), { level: slot.level, review: slot.review });
  if (solved) gym.solved += 1;
  gymData = result.gym;
  saveGym(localStorage, gymData);
  gym.earned += result.stars;
  if (solved && gym.tries === 1) gym.firstTry += 1;
  if (result.mastered) gym.mastered.push(gym.question.word);
  gym.feedback = { done: true, solved, stars: result.stars, change: result.change || "", level: result.level || 0, mastered: Boolean(result.mastered) };
  gym.fx = solved ? "right" : "miss";
  playCue(solved ? "right" : "miss", localStorage);
  render();
}

function gymNext() {
  if (!gym || !gym.feedback?.done) return;
  if (gym.pos >= gym.plan.length - 1) {
    const result = finishSession(gymData, { daily: gym.mode === "daily" }, todayString());
    gymData = result.gym;
    saveGym(localStorage, gymData);
    gym.bonus = result.bonus;
    if (gym.mode === "boss") {
      const boss = recordBoss(gymData, gym.solved, todayString());
      gymData = boss.gym;
      saveGym(localStorage, gymData);
      gym.bossResult = boss;
      gym.bonus += boss.bonus;
    }
    window.setTimeout(() => backupNow(true), 0);
    const update = recordPracticeDay(loadPracticeDays(localStorage), todayString());
    if (update.added) {
      seedPracticeDays(localStorage, update.days);
      celebration = update;
      party = true;
    }
    playCue("party", localStorage);
    screen = "gymdone";
    render();
    return;
  }
  gym.pos += 1;
  loadGymQuestion();
  render();
}

function gymControls(question, locked) {
  if (question.kind === "spell") {
    const canSpeak = "speechSynthesis" in window;
    return el("div", { class: "spell" }, [
      canSpeak ? el("button", { type: "button", class: "secondary spell-hear", "data-hear": "true", onClick: () => speakSpelling(question) }, "🔊 Hear it") : "",
      el("input", {
        class: "account-field spell-input",
        type: "text",
        "data-spell-input": "true",
        "aria-label": "Type the word",
        autocomplete: "off",
        autocapitalize: "none",
        autocorrect: "off",
        spellcheck: "false",
        maxlength: "20",
        value: gym.picked,
        disabled: locked ? "true" : null,
        onInput: (event) => {
          gym.picked = event.target.value;
          const submit = document.querySelector("[data-submit]");
          if (submit) submit.disabled = !gymValue(question, gym.picked);
        },
      }),
    ]);
  }
  if (question.kind === "numeric") {
    return el("div", {}, [
      el("div", { class: "digits", "aria-live": "polite" }, gym.picked || " "),
      locked ? "" : el("div", { class: "keypad" }, numberKeys((key) => el("button", {
        type: "button",
        class: key === "delete" ? "key ghost" : "key",
        "aria-label": key === "delete" ? "Delete" : null,
        onClick: () => gymType(key),
      }, key === "delete" ? "Delete" : key))),
    ]);
  }
  const choices = question.kind === "true_false"
    ? [{ id: "true", label: "True" }, { id: "false", label: "False" }]
    : question.choices;
  return el("div", { class: "choices", role: "group", "aria-label": "Answers" }, choices.map((choice) => {
    const crossed = gym.wrong.includes(choice.id);
    const right = locked && choice.id === question.answer;
    const pressed = gym.picked === choice.id;
    return el("button", {
      type: "button",
      class: `choice${pressed ? " selected" : ""}${crossed ? " crossed" : ""}${right ? " correct" : ""}`,
      "aria-pressed": pressed ? "true" : "false",
      "data-choice": choice.id,
      disabled: locked || crossed ? "true" : null,
      onClick: () => { gym.picked = choice.id; render(); },
    }, choice.label);
  }));
}

function gymType(key) {
  if (!gym || gym.feedback?.done || gym.question.kind !== "numeric") return;
  gym.picked = key === "delete" ? backspaceDigit(gym.picked) : applyDigit(gym.picked, key, digitLimit(gym.question));
  render();
}

function gymFeedback(question) {
  const feedback = gym.feedback;
  if (!feedback) return "";
  if (!feedback.done) {
    return el("div", { class: "coach coach-hint", "data-gym-feedback": "hint", role: "status" }, [
      el("p", { class: "coach-title" }, "Not yet. Here is a hint."),
      el("p", {}, question.hint),
      hintDrawing(question.hintPicture),
    ]);
  }
  const track = TRACKS.find((item) => item.id === question.track);
  const title = feedback.solved
    ? (gym.tries === 1 ? "⭐⭐⭐ Nice build! First try!" : "⭐ You got it!")
    : `The answer is ${gymAnswerText(question)}.`;
  return el("div", { class: `coach ${feedback.solved ? "coach-right" : "coach-miss"}`, "data-gym-feedback": feedback.solved ? "right" : "miss", role: "status" }, [
    el("p", { class: "coach-title" }, title),
    el("p", {}, question.explanation),
    feedback.change === "up" ? el("p", { class: "coach-level", "data-level-up": String(feedback.level) }, `🎉 Level up! ${track?.name || ""} is now Level ${feedback.level}.`) : "",
    feedback.change === "down" ? el("p", { class: "coach-level" }, `${track?.name || "This skill"} moves to Level ${feedback.level} for a little more practice.`) : "",
    feedback.mastered ? el("p", { class: "coach-level" }, `🎉 You have mastered the word ${question.word}!`) : "",
  ]);
}

function renderGym() {
  const question = gym.question;
  const done = Boolean(gym.feedback?.done);
  const track = TRACKS.find((item) => item.id === question.track);
  const slot = gym.plan[gym.pos];
  let tag = question.isNew ? "New word!" : "Word";
  let tone = "purple";
  if (track) {
    tag = `${slot.boss ? "Boss · " : slot.review ? "Fix-it · " : ""}${track.name} · Level ${question.level}`;
    tone = TRACK_LOOK[track.id].tone;
  } else if (slot.type === "read") {
    tag = `${gym.passage.kind} · Level ${gym.passage.level}`;
    tone = "blue";
  } else if (slot.type === "spell") {
    tag = question.bonus ? "Bonus" : "Spelling";
    tone = question.bonus ? "yellow" : "green";
  } else if (slot.type === "ready") {
    tag = question.tag || "Practice";
    tone = question.tone || "purple";
  }
  const last = gym.pos >= gym.plan.length - 1;
  const fx = gym.fx && motionOk() ? ` answer-${gym.fx}` : "";
  gym.fx = "";
  return el("section", { class: `card${fx}`, "data-screen": "gym", "data-gym-mode": gym.mode, "data-kind": question.kind, "data-answer": gymAnswerText(question), "data-fixit": slot.review ? "true" : null }, [
    el("div", { class: "top" }, [
      el("p", { class: "eyebrow" }, gymTitle()),
      el("button", { type: "button", class: "text-button", onClick: goHome }, "Quit"),
      el("p", { class: "count" }, `${gym.pos + 1} of ${gym.plan.length} · ⭐ ${gym.earned}`),
    ]),
    el("div", { class: "track", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(gym.plan.length), "aria-valuenow": String(gym.pos + (done ? 1 : 0)), "aria-label": "Questions done" }, [
      el("span", { style: `width:${((gym.pos + (done ? 1 : 0)) / gym.plan.length) * 100}%` }),
    ]),
    gym.passage ? el("details", { class: "passage", open: "true", "data-read-passage": gym.passage.id }, [
      el("summary", {}, gym.passage.title),
      ...gym.passage.paragraphs.map((text) => el("p", {}, text)),
    ]) : "",
    el("p", { class: `gym-tag tone-${tone}` }, tag),
    slot.review && !gym.tries ? el("p", { class: "hint" }, "You missed one like this before. Show it who is boss!") : "",
    el("p", { class: "prompt" }, promptParts(question)),
    question.quote ? el("blockquote", { class: "quote" }, question.quote) : "",
    figureFor(question),
    done ? "" : gymFeedback(question),
    gymControls(question, done),
    done ? gymFeedback(question) : "",
    el("div", { class: "stack" }, [
      done
        ? el("button", { class: "primary", type: "button", "data-gym-next": "true", onClick: gymNext }, last ? "Finish" : "Next")
        : el("button", { class: "primary", type: "button", "data-submit": "true", disabled: gymValue(question, gym.picked) ? null : "true", onClick: gymCheck }, gym.tries ? "Check again" : "Check"),
    ]),
  ]);
}

function renderGymDone() {
  const total = gym.earned + gym.bonus;
  const changes = TRACKS.map((track) => ({ track, from: gym.startLevels[track.id], to: trackState(gymData, track.id).level })).filter((row) => row.from !== row.to);
  return el("section", { class: "card", "data-screen": "gymdone", "data-earned": String(total) }, [
    el("div", { class: "results-hero" }, [
      mascot("cheer"),
      el("div", {}, [
        el("p", { class: "eyebrow" }, `${gymTitle()} finished`),
        el("h1", {}, `+${total} ⭐`),
      ]),
    ]),
    el("p", { class: "lede" }, `${gym.firstTry} of ${gym.plan.length} right on the first try.`),
    gym.bossResult
      ? el("p", { class: "status", "data-boss-won": String(gym.bossResult.won) }, gym.bossResult.won
        ? (gym.bossResult.firstWin ? `🐉 You beat the dragon! +${BOSS_BONUS} bonus stars and a trophy for your kingdom.` : "🐉 You beat the dragon again!")
        : `The dragon wins this round. Get ${BOSS_NEED} of ${gym.plan.length} to beat it. Try again!`)
      : gym.bonus ? el("p", { class: "status" }, `Daily bonus: +${gym.bonus} stars`) : "",
    changes.length ? el("ul", { class: "level-list" }, changes.map((row) => el("li", {}, row.to > row.from
      ? `🎉 ${row.track.name}: Level ${row.from} → Level ${row.to}`
      : `${row.track.name}: Level ${row.to} for a little more practice`))) : "",
    gym.mastered.length ? el("p", { class: "hint" }, `Words mastered: ${gym.mastered.join(", ")}`) : "",
    newBadgeNote(gym.startBadges),
    kingdomPanel(gymData.stars, gym.startStars, gym.startWins),
    rankCard(),
    el("div", { class: "stack" }, [
      el("button", { class: "primary", type: "button", "data-gym-again": "true", onClick: () => (gym.replay ? startLesson(gym.replay.lessonId, gym.replay.activityId) : startGym(gym.mode, gym.trackId)) }, gym.mode === "read" && !gym.replay ? "Read another" : "Play again"),
      gym.mode === "track" ? el("button", { class: "secondary", type: "button", onClick: () => { screen = "gymhome"; render(); } }, "Pick another skill") : "",
      el("button", { class: "secondary", type: "button", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

// The kingdom picture. Pieces unlocked since `before` are named above it.
function kingdomPanel(stars, before = null, winsBefore = null) {
  const wins = gymData.boss.wins;
  const info = kingdomFor(stars, wins);
  const fresh = before == null ? [] : newPieces(before, stars, winsBefore == null ? wins : winsBefore, wins);
  const unit = 6;
  const tall = 5;
  const ground = 10;
  const width = KINGDOM_COLS * unit;
  const height = KINGDOM_ROWS * tall + ground;
  const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, class: "kingdom-scene", role: "img", "aria-label": `Your kingdom has ${info.built.length} of ${info.total} pieces.` });
  svg.append(svgEl("rect", { x: 0, y: 0, width, height, fill: "#cfe9ff" }));
  svg.append(svgEl("rect", { x: 0, y: height - ground, width, height: ground, fill: "#2f9e52" }));
  for (let col = 0; col < KINGDOM_COLS; col += 2) {
    svg.append(svgEl("rect", { x: col * unit + 1.5, y: height - ground - 1.5, width: 3, height: 2, rx: 0.6, fill: "#2f9e52" }));
  }
  const freshIds = new Set(fresh.map((piece) => piece.id));
  for (const piece of info.built.slice().sort((left, right) => left.layer - right.layer)) {
    const group = svgEl("g", { class: freshIds.has(piece.id) ? "kingdom-piece fresh" : "kingdom-piece", "data-piece": piece.id });
    const top = height - ground - (piece.lift + piece.rows.length) * tall;
    piece.rows.forEach((row, rowIndex) => {
      [...row].forEach((cell, col) => {
        const color = BRICK[cell];
        if (!color) return;
        const x = (piece.x + col) * unit;
        const y = top + rowIndex * tall;
        group.append(svgEl("rect", { x, y, width: unit, height: tall, fill: color[0], stroke: color[1], "stroke-width": 0.4 }));
      });
    });
    svg.append(group);
  }
  const caption = info.next
    ? `Next: ${info.next.name}. ${info.toGo} more ${info.toGo === 1 ? "star" : "stars"}.`
    : "Your kingdom is complete!";
  return el("div", { class: "kingdom", "data-kingdom": String(info.built.length) }, [
    el("div", { class: "kingdom-top" }, [
      el("p", { class: "kingdom-title" }, "My Kingdom"),
      el("p", { class: "kingdom-count" }, `${info.built.length} of ${info.total} built`),
    ]),
    fresh.length ? el("p", { class: "kingdom-new", "data-kingdom-new": fresh.map((piece) => piece.id).join(" ") }, `New: ${fresh.map((piece) => piece.name).join(", ")}!`) : "",
    svg,
    el("p", { class: "kingdom-next" }, caption),
  ]);
}

function badgeContext() {
  const levels = TRACKS.map((track) => trackState(gymData, track.id).level);
  const words = wordCounts(gymData, WORDS);
  return {
    stars: gymData.stars,
    sessions: gymData.sessions,
    sprintPlays: gymData.sprintPlays,
    dailyDone: Boolean(gymData.dailyDone),
    bestStreak: streakInfo().best,
    topLevel: Math.max(...levels),
    lowLevel: Math.min(...levels),
    wordsMastered: words.mastered,
    wordsTotal: words.total,
    sprintBest: gymData.sprintBest,
    kingdomDone: kingdomFor(gymData.stars).next === null,
    bossWins: gymData.boss.wins,
    passagesRead: readCounts(gymData, READ_PASSAGES).done,
    passagesTotal: READ_PASSAGES.length,
    dinoIds: gymData.dinos?.done || [],
    colorIds: gymData.colors?.done || [],
  };
}

// Pictures for the badges. Each letter is one small brick.
const BADGE_ART = {
  shoe: ["......bb..", ".....bbb..", "bb..bbbb..", "bbbbbbbbbb", "bbbbbbbbbb", "wwwwwwwwww"],
  rocket: ["...r...", "..rrr..", "..www..", "..wbw..", "..www..", ".rwwwr.", ".r.y.r."],
  flame: ["...o...", "..oo...", "..ooo..", ".oooo.o", ".oyyooo", "ooyyyoo", "ooyyyoo", ".oyyyo."],
  star: ["....y....", "...yyy...", "yyyyyyyyy", ".yyyyyyy.", "..yyyyy..", "..yyyyy..", ".yyy.yyy.", ".y.....y."],
  stairs: ["......kr", "......k.", "....ssss", "....ssss", "..ssssss", "..ssssss", "ssssssss"],
  mountain: ["....kr...", "....k....", "....w....", "...www...", "..sssss..", ".sssssss.", "sssssssss"],
  shield: ["bbbybbb", "bbbybbb", "yyyyyyy", "bbbybbb", "bbbybbb", ".bbybb.", "..bbb..", "...b..."],
  book: ["gggg.gggg", "gwwwgwwwg", "gwwwgwwwg", "gwwwgwwwg", "ggggggggg"],
  bolt: ["...yyy", "..yyy.", ".yyy..", "yyyyyy", "..yyy.", ".yyy..", "yyy...", "yy...."],
  crown: ["y...y...y", "yy.yyy.yy", "yyyyyyyyy", "yryybyyry", "yyyyyyyyy"],
  egg: ["..yyyy..", ".yyyyyy.", "yywwwwyy", "yywwwwyy", ".yyyyyy.", "..yyyy.."],
  plate: ["...rr...", "..rrrr..", ".rrrrrr.", "rrrrrrrr", ".rrrrrr.", "..rrrr.."],
  wave: ["g.....g.", "gg.gg.gg", ".gggggg.", "..gggg..", ".gg..gg.", "gg....gg"],
  horn: ["r..r..r", "rr.rr.rr", ".rrrrrr.", "..rrrr..", "..gggg..", "..gggg.."],
  armor: [".p.p.p.", "ppppppp", ".rrrrrr.", "rrrrrrrr", ".rrrrrr.", "rrrrrrrr"],
  holly: ["..ggg..", ".ggrgg.", "ggggggg", ".grrrg.", "..ggg.."],
  hat: ["...r...", "..rrr..", ".wwwww.", "rrrrrrr", ".rrrrr."],
  paw: ["o.o.o..", "ooooo..", ".ooooo.", "..ooo..", "...o..."],
};

// A badge is a brick with a picture window. A locked badge is a grey brick
// with the picture as a shadow, so the shape hints at what it is.
function badgeArt(badge, earned) {
  const color = earned ? BRICK[badge.tone] || BRICK.b : ["#ddd7c9", "#bbb3a2", "#8d8676"];
  const svg = svgEl("svg", { viewBox: "0 0 80 86", class: earned ? "badge-art" : "badge-art locked", "aria-hidden": "true", focusable: "false" });
  for (const x of [16, 48]) {
    svg.append(svgEl("rect", { x, y: 1, width: 16, height: 8, rx: 2.5, fill: color[0], stroke: color[1], "stroke-width": 1.2 }));
  }
  svg.append(svgEl("rect", { x: 2, y: 7, width: 76, height: 77, rx: 8, fill: color[0], stroke: color[1], "stroke-width": 1.4 }));
  svg.append(svgEl("rect", { x: 4, y: 76, width: 72, height: 6, rx: 3, fill: color[1], opacity: 0.55 }));
  const windowHeight = badge.label ? 46 : 60;
  svg.append(svgEl("rect", { x: 9, y: 14, width: 62, height: windowHeight, rx: 6, fill: earned ? "#fff" : "#efeadf" }));
  const rows = BADGE_ART[badge.art] || BADGE_ART.star;
  const cols = Math.max(...rows.map((row) => row.length));
  const cell = Math.min(54 / cols, (windowHeight - 8) / rows.length);
  const left = 40 - (cols * cell) / 2;
  const top = 14 + (windowHeight - rows.length * cell) / 2;
  rows.forEach((row, rowIndex) => {
    [...row].forEach((letter, col) => {
      const brick = BRICK[letter];
      if (!brick) return;
      svg.append(svgEl("rect", {
        x: left + col * cell,
        y: top + rowIndex * cell,
        width: cell,
        height: cell,
        fill: earned ? brick[0] : "#cfc8b8",
        stroke: earned ? brick[1] : "#bbb3a2",
        "stroke-width": 0.5,
      }));
    });
  });
  if (badge.label) {
    const text = svgEl("text", { x: 40, y: 69, "text-anchor": "middle", "dominant-baseline": "central", "font-size": badge.label.length > 3 ? 12 : 14, "font-weight": 900, fill: color[2] });
    text.textContent = badge.label;
    svg.append(text);
  }
  return svg;
}

function badgeStrip() {
  const all = badgesFor(badgeContext());
  const earned = all.filter((badge) => badge.earned);
  return el("button", { type: "button", class: "badge-strip", "data-badges": String(earned.length), onClick: () => { screen = "badges"; render(); } }, [
    el("span", { class: "badge-strip-title" }, `Badges: ${earned.length} of ${all.length}`),
    el("span", { class: "badge-strip-icons", "aria-hidden": "true" }, earned.length ? earned.slice(-6).map((badge) => badgeArt(badge, true)) : "Tap to see what you can earn"),
  ]);
}

function newBadgeNote(beforeIds) {
  const fresh = newBadges(beforeIds || [], badgeContext());
  if (!fresh.length) return "";
  return el("div", { class: "badge-new", "data-badge-new": fresh.map((badge) => badge.id).join(" ") }, [
    el("span", { class: "badge-new-art", "aria-hidden": "true" }, fresh.map((badge) => badgeArt(badge, true))),
    el("span", {}, `New badge: ${fresh.map((badge) => badge.name).join(", ")}!`),
  ]);
}

function renderBadges() {
  gymData = loadGym(localStorage);
  const all = badgesFor(badgeContext());
  return el("section", { class: "card", "data-screen": "badges" }, [
    el("p", { class: "eyebrow" }, "Badges"),
    el("h1", {}, `${all.filter((badge) => badge.earned).length} of ${all.length} earned`),
    el("ul", { class: "badge-grid" }, all.map((badge) => el("li", { class: badge.earned ? "badge earned" : "badge", "data-badge": badge.id }, [
      el("span", { class: "badge-icon", "aria-hidden": "true" }, [badgeArt(badge, badge.earned)]),
      el("span", { class: "badge-name" }, badge.name),
      el("span", { class: "badge-how" }, badge.earned ? "Earned!" : badge.how),
    ]))),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

function weekSection(data = gymData) {
  const summary = weekSummary(data, todayString());
  if (!summary) return "";
  const { week, before } = summary;
  const focus = focusSkills(gymReport(data, TRACKS));
  const lines = [];
  if (!week.daysPracticed) {
    lines.push("No Brain Gym practice in the last 7 days.");
  } else {
    lines.push(`Practiced on ${week.daysPracticed} of the last 7 days: ${week.q} ${week.q === 1 ? "question" : "questions"}, ${week.percent == null ? "none scored" : `${week.percent}% right on the first try`}, ${week.stars} stars${week.sprints ? `, ${week.sprints} Fact ${week.sprints === 1 ? "Sprint" : "Sprints"}` : ""}.`);
  }
  if (before.daysPracticed) lines.push(`The 7 days before that: ${before.daysPracticed} ${before.daysPracticed === 1 ? "day" : "days"}, ${before.q} questions${before.percent == null ? "" : `, ${before.percent}% right on the first try`}.`);
  if (focus.length) {
    const weak = focus[0];
    const strong = focus[focus.length - 1];
    if (weak.percent < 70) lines.push(`Could use help: ${weak.name} (${weak.percent}% right on the first try, level ${weak.level}).`);
    if (strong.id !== weak.id && strong.percent >= 80) lines.push(`Strongest: ${strong.name} (${strong.percent}%, level ${strong.level}).`);
  }
  if (data.sprintBest) lines.push(`Fact Sprint best: ${data.sprintBest} right in 60 seconds.`);
  return el("div", { "data-parent-week": String(week.daysPracticed) }, [
    el("h2", {}, "This week"),
    ...lines.map((line) => el("p", {}, line)),
    el("div", { class: "table-wrap" }, [
      el("table", { class: "cars progress-table week-table" }, [
        el("thead", {}, [el("tr", {}, ["Day", "Questions", "Right first try", "Stars"].map((label) => el("th", {}, label)))]),
        el("tbody", {}, week.rows.map((row) => el("tr", {}, [
          el("td", {}, `${row.label} ${row.day.slice(5)}`),
          el("td", {}, row.q ? String(row.q) : "–"),
          el("td", {}, row.q ? `${row.right} (${Math.round((row.right / row.q) * 100)}%)` : "–"),
          el("td", {}, row.stars ? String(row.stars) : "–"),
        ]))),
      ]),
    ]),
  ]);
}

function hintDrawing(picture) {
  if (!picture) return "";
  const wrap = el("figure", { class: "figure hint-figure", "data-hint-picture": picture.type });
  if (picture.type === "array") {
    const gap = 16;
    const svg = svgEl("svg", { viewBox: `0 0 ${picture.cols * gap + 8} ${picture.rows * gap + 8}`, class: "drawing hint-array", role: "img", "aria-label": picture.alt, style: `max-width:${picture.cols * 26 + 8}px` });
    for (let row = 0; row < picture.rows; row += 1) {
      for (let col = 0; col < picture.cols; col += 1) {
        svg.append(svgEl("rect", { x: 5 + col * gap, y: 5 + row * gap, width: 12, height: 12, rx: 3, fill: row % 2 ? "#2478e6" : "#e3342f" }));
      }
    }
    wrap.append(svg);
    wrap.append(el("figcaption", {}, `${picture.rows} rows of ${picture.cols}. Count by ${picture.cols}s, one row at a time.`));
    return wrap;
  }
  const svg = svgEl("svg", { viewBox: "0 0 320 70", class: "drawing", role: "img", "aria-label": picture.alt });
  const at = (value) => 20 + ((value - picture.low) / (picture.high - picture.low)) * 280;
  svg.append(svgEl("line", { x1: 20, y1: 34, x2: 300, y2: 34, stroke: "#1d2433", "stroke-width": 3 }));
  for (let step = 0; step <= 10; step += 1) {
    const x = 20 + step * 28;
    const big = step === 0 || step === 5 || step === 10;
    svg.append(svgEl("line", { x1: x, y1: big ? 22 : 28, x2: x, y2: big ? 46 : 40, stroke: "#1d2433", "stroke-width": big ? 3 : 1.5 }));
  }
  const label = (x, text, y = 62) => {
    const node = svgEl("text", { x, y, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#1d2433" });
    node.textContent = text;
    svg.append(node);
  };
  label(20, picture.low.toLocaleString("en-US"));
  label(160, "halfway");
  label(300, picture.high.toLocaleString("en-US"));
  svg.append(svgEl("circle", { cx: at(picture.value), cy: 34, r: 7, fill: "#e3342f", stroke: "#a61d1a", "stroke-width": 1.5 }));
  label(at(picture.value), picture.value.toLocaleString("en-US"), 14);
  wrap.append(svg);
  return wrap;
}

function rewardBar() {
  const reward = rewardProgress(gymData);
  if (!reward) return "";
  return el("div", { class: reward.done ? "reward done" : "reward", "data-reward": reward.done ? "done" : "going" }, [
    el("p", { class: "reward-title" }, reward.done ? `🎁 You earned it: ${reward.text}!` : `🎁 ${reward.text}`),
    el("div", { class: "track reward-track", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(reward.need), "aria-valuenow": String(reward.have), "aria-label": "Stars toward your reward" }, [
      el("span", { style: `width:${Math.round(reward.fraction * 100)}%` }),
    ]),
    el("p", { class: "reward-count" }, reward.done ? "Show a grown-up!" : `${reward.have} of ${reward.need} stars`),
  ]);
}

function renderKnight() {
  gymData = loadGym(localStorage);
  const options = knightOptions(gymData.stars);
  const names = { plume: "Plume", shield: "Shield", crest: "Crest" };
  return el("section", { class: "card", "data-screen": "knight" }, [
    el("p", { class: "eyebrow" }, "Your knight"),
    el("h1", {}, "Pick your colors"),
    el("div", { class: "knight-stage" }, [mascot("cheer")]),
    el("p", {}, "Earn stars to unlock more colors."),
    ...KNIGHT_PARTS.map((part) => el("div", { class: "swatch-row", "data-part": part }, [
      el("p", { class: "swatch-name" }, names[part]),
      el("div", { class: "swatches" }, options.map((color) => el("button", {
        type: "button",
        class: `swatch${gymData.knight[part] === color.key ? " picked" : ""}${color.open ? "" : " locked"}`,
        style: `--swatch:${BRICK[color.key][0]}`,
        "aria-label": color.open ? `${color.name} ${names[part].toLowerCase()}` : `${color.name}, unlocks at ${color.stars} stars`,
        "aria-pressed": gymData.knight[part] === color.key ? "true" : "false",
        "data-color": color.key,
        disabled: color.open ? null : "true",
        onClick: () => {
          gymData = setKnight(loadGym(localStorage), part, color.key);
          saveGym(localStorage, gymData);
          playCue("tap", localStorage);
          render();
        },
      }, color.open ? "" : `⭐${color.stars}`))),
    ])),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "primary", onClick: goHome }, "Done"),
    ]),
  ]);
}

function rewardForm() {
  const reward = rewardProgress(gymData);
  const save = () => {
    const text = document.querySelector("[data-reward-text]")?.value || "";
    const amount = document.querySelector("[data-reward-stars]")?.value || "";
    gymData = setReward(loadGym(localStorage), text, amount);
    saveGym(localStorage, gymData);
    render();
  };
  return el("div", { "data-parent-reward": reward ? "set" : "none" }, [
    el("h2", {}, "Reward"),
    reward
      ? el("p", {}, reward.done ? `Earned: ${reward.text} (${reward.need} stars).` : `Working toward: ${reward.text}. ${reward.have} of ${reward.need} stars so far.`)
      : el("p", {}, "Set a reward and a number of stars. A progress bar shows on the home screen. A Daily Challenge with every answer right on the first try earns 35 stars."),
    el("label", { class: "account-label" }, ["Reward", el("input", { class: "account-field", type: "text", maxlength: "40", placeholder: "Movie night", "data-reward-text": "true" })]),
    el("label", { class: "account-label" }, ["Stars to earn from now", el("input", { class: "account-field", type: "number", inputmode: "numeric", min: "1", max: "5000", placeholder: "200", "data-reward-stars": "true" })]),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "primary", "data-reward-save": "true", onClick: save }, reward ? "Replace reward" : "Set reward"),
      reward ? el("button", { type: "button", class: "secondary", "data-reward-clear": "true", onClick: () => { gymData = setReward(loadGym(localStorage), "", 0); saveGym(localStorage, gymData); render(); } }, "Clear reward") : "",
    ]),
  ]);
}

function stopSprint() {
  if (sprint?.timer) window.clearInterval(sprint.timer);
  if (sprint) sprint.timer = 0;
}

function startSprint() {
  stopSprint();
  gymData = loadGym(localStorage);
  sprint = { score: 0, misses: 0, typed: "", last: "", fx: "", question: sprintQuestion(), ends: Date.now() + SPRINT_SECONDS * 1000, timer: 0, result: null, times: [], startStars: gymData.stars, startBadges: earnedIds(badgeContext()) };
  sprint.timer = window.setInterval(sprintTick, 200);
  screen = "sprint";
  render();
}

function sprintLeft() {
  return Math.max(0, Math.ceil((sprint.ends - Date.now()) / 1000));
}

function sprintTick() {
  if (!sprint || screen !== "sprint") { stopSprint(); return; }
  const left = sprintLeft();
  const clock = document.querySelector("[data-sprint-clock]");
  if (clock) clock.textContent = String(left);
  const bar = document.querySelector("[data-sprint-bar]");
  if (bar) bar.style.width = `${(left / SPRINT_SECONDS) * 100}%`;
  const ghost = document.querySelector("[data-sprint-ghost]");
  if (ghost) ghost.textContent = String(ghostCount(gymData.sprintGhost, SPRINT_SECONDS - left));
  if (left <= 0) finishSprint();
}

function finishSprint() {
  stopSprint();
  const stars = sprintStars(sprint.score);
  gymData = loadGym(localStorage);
  const saved = recordSprint(gymData, sprint.score, stars, todayString(), sprint.times);
  window.setTimeout(() => backupNow(true), 0);
  gymData = saved.gym;
  saveGym(localStorage, gymData);
  sprint.result = { stars, newBest: saved.newBest, best: saved.best };
  if (sprint.score > 0) {
    const update = recordPracticeDay(loadPracticeDays(localStorage), localDateString(new Date()));
    if (update.added) seedPracticeDays(localStorage, update.days);
  }
  playCue(saved.newBest ? "party" : "right", localStorage);
  screen = "sprintdone";
  render();
}

function sprintPress(key) {
  if (!sprint || screen !== "sprint" || sprintLeft() <= 0) return;
  const step = sprintType(sprint.typed, key, sprint.question.answer);
  sprint.typed = step.typed;
  if (step.result) {
    if (step.result === "right") {
      sprint.score += 1;
      sprint.times.push(SPRINT_SECONDS - sprintLeft());
    }
    else sprint.misses += 1;
    sprint.fx = step.result;
    sprint.last = step.result === "miss" ? sprint.question.fact : "";
    playCue(step.result, localStorage);
    sprint.question = sprintQuestion(Math.random, sprint.question.prompt);
  }
  render();
}

function renderSprint() {
  const left = sprintLeft();
  const fx = sprint.fx && motionOk() ? ` answer-${sprint.fx}` : "";
  sprint.fx = "";
  return el("section", { class: `card${fx}`, "data-screen": "sprint", "data-answer": sprint.question.answer, "data-score": String(sprint.score) }, [
    el("div", { class: "top" }, [
      el("p", { class: "eyebrow" }, "Fact Sprint"),
      el("button", { type: "button", class: "text-button", onClick: goHome }, "Quit"),
      el("p", { class: "count" }, `⭐ ${sprint.score} right`),
    ]),
    el("div", { class: "track sprint-track" }, [el("span", { "data-sprint-bar": "true", style: `width:${(left / SPRINT_SECONDS) * 100}%` })]),
    el("p", { class: "sprint-clock" }, [el("span", { "data-sprint-clock": "true" }, String(left)), " seconds"]),
    gymData.sprintGhost.length ? el("p", { class: "sprint-ghost" }, ["👻 Your best run had ", el("span", { "data-sprint-ghost": "true" }, String(ghostCount(gymData.sprintGhost, SPRINT_SECONDS - left))), " by now"]) : "",
    el("p", { class: "prompt sprint-prompt" }, `${sprint.question.prompt} = ?`),
    el("div", { class: "digits", "aria-live": "polite" }, sprint.typed || " "),
    el("p", { class: "sprint-last", "aria-live": "polite" }, sprint.last ? `Remember: ${sprint.last}` : " "),
    el("div", { class: "keypad" }, numberKeys((key) => el("button", {
      type: "button",
      class: key === "delete" ? "key ghost" : "key",
      onClick: () => sprintPress(key),
    }, key === "delete" ? "Delete" : key))),
  ]);
}

function renderSprintDone() {
  const result = sprint.result;
  return el("section", { class: "card", "data-screen": "sprintdone", "data-score": String(sprint.score) }, [
    el("div", { class: "results-hero" }, [
      mascot("cheer"),
      el("div", {}, [
        el("p", { class: "eyebrow" }, "Fact Sprint finished"),
        el("h1", {}, `${sprint.score} right`),
      ]),
    ]),
    result.newBest
      ? el("p", { class: "status", "data-new-best": "true" }, "🏆 New best score!")
      : el("p", { class: "lede" }, `Your best is ${result.best}. Can you beat it?`),
    el("p", { class: "lede" }, result.stars ? `You earned ${result.stars} ${result.stars === 1 ? "star" : "stars"}.` : "Get 2 right to earn a star."),
    newBadgeNote(sprint.startBadges),
    kingdomPanel(gymData.stars, sprint.startStars),
    el("div", { class: "stack" }, [
      el("button", { class: "primary", type: "button", "data-sprint-again": "true", onClick: startSprint }, "Sprint again"),
      el("button", { class: "secondary", type: "button", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

const ROUND_LOOK = {
  r1: { fun: "Castle gate", tone: "red" },
  r2: { fun: "Drawbridge", tone: "yellow" },
  r3: { fun: "Watchtower", tone: "blue" },
  r4: { fun: "Star tenths", tone: "green" },
};

function tile({ attrs = {}, tone, extraClass = "", art, kicker, name, note, extra, onClick }) {
  return el("button", { type: "button", class: `subject brick tone-${tone}${extraClass ? ` ${extraClass}` : ""}`, ...attrs, onClick }, [
    el("span", { class: "tile-art", "aria-hidden": "true" }, [art]),
    el("span", { class: "tile-text" }, [
      kicker ? el("span", { class: "subject-fun" }, kicker) : "",
      el("span", { class: "subject-name" }, name),
      extra || "",
      note ? el("span", { class: "subject-note" }, note) : "",
    ]),
  ]);
}

// Face color, shade color, and text color for each brick.
const BRICK = {
  r: ["#e3342f", "#a61d1a", "#fff"],
  y: ["#ffc928", "#c79100", "#2a2100"],
  b: ["#2478e6", "#14509f", "#fff"],
  g: ["#24a148", "#14702f", "#fff"],
  o: ["#ff8a1f", "#c25e00", "#2a1500"],
  p: ["#8a4fe0", "#5a2ca8", "#fff"],
  t: ["#0f9494", "#0a6565", "#fff"],
  w: ["#ffffff", "#c4cad6", "#1d2433"],
  s: ["#aab3c2", "#7b8597", "#1d2433"],
  k: ["#3b4354", "#1f2531", "#fff"],
  n: ["#9a6a3a", "#6e4722", "#fff"],
};

const TONE_KEY = { red: "r", yellow: "y", blue: "b", green: "g", orange: "o", purple: "p", teal: "t", white: "w" };

// Each letter is one small brick. A dot is an empty space.
const BUILDS = {
  castle: [".r.....r.", "rrr...rrr", "sss.s.sss", "sssssssss", "sbsskssbs", "ssskkksss"],
  rocket: ["...r...", "..rrr..", "..www..", "..wbw..", "..www..", ".rwwwr.", ".r.y.r."],
  dumbbell: ["bb.....bb", "bb.....bb", "bbsssssbb", "bb.....bb", "bb.....bb"],
  book: ["bbbb.bbbb", "bwwwbwwwb", "bwwwbwwwb", "bwwwbwwwb", "bbbbbbbbb"],
  star: ["...y...", "..yyy..", "yyyyyyy", ".yyyyy.", ".yy.yy."],
  dragon: [".....gg.", "....gggo", "g..ggg..", "gggggg..", ".g..g..."],
  dino: ["..ggg..", ".ggggg.", "ggggggg", ".g.r.g.", "g.....g"],
  ornament: ["..r.r..", ".rrrrr.", "rrrrrrr", ".rrrrr.", "..rrr.."],
  cards: ["yyyyyyy", "ywwwwwy", "ywwwwwy", "ywwwwwy", "yyyyyyy"],
  bush: ["..oyyo..", ".oyyyyo.", "..gggg..", ".gggggg.", "gggggggg", "..nnnn.."],
  plant: ["..y.y..", ".gyyyg.", "..ggg..", "...g...", "...n...", "..nnn.."],
};

function brickBuild(kind) {
  const rows = BUILDS[kind] || BUILDS.star;
  const unit = 12;
  const tall = 10;
  const width = rows[0].length * unit;
  const height = rows.length * tall + 4;
  const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, class: "build", "aria-hidden": "true", focusable: "false" });
  rows.forEach((row, rowIndex) => {
    [...row].forEach((cell, col) => {
      const color = BRICK[cell];
      if (!color) return;
      const x = col * unit;
      const y = rowIndex * tall + 4;
      const open = rowIndex === 0 || !BRICK[rows[rowIndex - 1][col]];
      if (open) svg.append(svgEl("rect", { x: x + 3, y: y - 3.5, width: 6, height: 5, rx: 1.2, fill: color[0], stroke: color[1], "stroke-width": 0.6 }));
      svg.append(svgEl("rect", { x, y, width: unit, height: tall, fill: color[0], stroke: color[1], "stroke-width": 0.6 }));
      svg.append(svgEl("rect", { x: x + 0.3, y: y + tall - 2.4, width: unit - 0.6, height: 2.1, fill: color[1], opacity: 0.55 }));
    });
  });
  return svg;
}

function oneBrick(svg, x, y, size, key, label) {
  const color = BRICK[key];
  for (const offset of [0.2, 0.6]) {
    svg.append(svgEl("rect", { x: x + size * offset, y: y - 5, width: size * 0.2, height: 7, rx: 2, fill: color[0], stroke: color[1], "stroke-width": 1 }));
  }
  svg.append(svgEl("rect", { x, y, width: size, height: size * 0.82, rx: 5, fill: color[0], stroke: color[1], "stroke-width": 1.2 }));
  svg.append(svgEl("rect", { x: x + 1, y: y + size * 0.82 - 5, width: size - 2, height: 4, rx: 2, fill: color[1], opacity: 0.55 }));
  const text = svgEl("text", {
    x: x + size / 2,
    y: y + size * 0.82 / 2 + 1,
    "text-anchor": "middle",
    "dominant-baseline": "central",
    "font-size": label.length > 2 ? size * 0.3 : size * 0.52,
    "font-weight": 900,
    fill: color[2],
  });
  text.textContent = label;
  svg.append(text);
}

function symbolBrick(label, tone) {
  const svg = svgEl("svg", { viewBox: "0 0 76 64", class: "build", "aria-hidden": "true", focusable: "false" });
  oneBrick(svg, 6, 8, 64, TONE_KEY[tone] || "b", label);
  return svg;
}

function letterBlocks() {
  const svg = svgEl("svg", { viewBox: "0 0 92 72", class: "build", "aria-hidden": "true", focusable: "false" });
  oneBrick(svg, 4, 40, 38, "r", "B");
  oneBrick(svg, 48, 40, 38, "b", "C");
  oneBrick(svg, 26, 8, 38, "y", "A");
  return svg;
}

function soundButton() {
  const on = soundsEnabled(localStorage);
  return el("button", {
    type: "button",
    class: "sound-toggle",
    "aria-pressed": on ? "true" : "false",
    "aria-label": on ? "Sounds on" : "Sounds off",
    title: on ? "Sounds on" : "Sounds off",
    onClick: () => {
      writeSoundPref(localStorage, !on);
      if (!on) playCue("tap", localStorage);
      render();
    },
  }, on ? "🔊" : "🔇");
}

function dinoMenuNote() {
  const done = gymData.dinos?.done?.length || 0;
  if (done >= PICTURES.length) return "All 5 colored";
  if (!done) return "5 pictures. Brush the bricks.";
  return `${done} of 5 colored`;
}

function syncDinoCompletions() {
  const progress = loadDino(localStorage);
  let next = gymData;
  let changed = false;
  for (const picture of PICTURES) {
    if (next.dinos.done.includes(picture.id)) continue;
    if (!isPictureComplete(progress, picture)) continue;
    next = withDinoDone(next, picture.id);
    changed = true;
  }
  if (!changed) return;
  gymData = next;
  saveGym(localStorage, gymData);
  window.setTimeout(() => backupNow(true), 0);
}

function renderDinoMenu() {
  syncDinoCompletions();
  const done = new Set(gymData.dinos.done);
  const tones = ["yellow", "green", "orange", "blue", "purple"];
  return el("section", { class: "card", "data-screen": "dino" }, [
    el("p", { class: "eyebrow" }, "Math"),
    el("h1", {}, "Dino Color-by-Number"),
    el("p", {}, "Tap a brick, pick the crayon for that product, then brush the brick in."),
    dinoTapButton(readDinoTapFill(), () => {
      writeDinoTapFill(!readDinoTapFill());
      render();
    }),
    el("div", { class: "cards two" }, PICTURES.map((picture, index) => tile({
      attrs: { "data-dino-id": picture.id },
      tone: tones[index],
      art: symbolBrick(String(index + 1), tones[index]),
      kicker: done.has(picture.id) ? "Colored" : picture.level,
      name: picture.name,
      note: done.has(picture.id) ? "Sticker earned" : picture.tease,
      onClick: () => { dinoId = picture.id; screen = "dinoplay"; render(); },
    }))),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: () => { screen = "math"; render(); } }, "Math towers"),
      el("button", { type: "button", class: "secondary", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

function colorMenuNote() {
  const total = PACKS.reduce((sum, pack) => sum + pack.pictures.length, 0);
  const done = gymData.colors?.done?.length || 0;
  if (done >= total) return `All ${total} colored`;
  if (!done) return `${total} pictures. Christmas first.`;
  return `${done} of ${total} colored`;
}

function colorBook() {
  return {
    load: () => loadColor(localStorage),
    save: (progress) => saveColor(localStorage, progress),
    fill: recordColorFill,
    miss: recordColorMiss,
    complete: colorComplete,
    misses: colorMisses,
    reconcile: reconcileColor,
  };
}

function syncColorCompletions() {
  const progress = loadColor(localStorage);
  let next = gymData;
  let changed = false;
  for (const pack of PACKS) {
    for (const picture of pack.pictures) {
      if (next.colors.done.includes(picture.id)) continue;
      if (!colorComplete(progress, picture)) continue;
      next = withColorDone(next, picture.id);
      changed = true;
    }
  }
  if (!changed) return;
  gymData = next;
  saveGym(localStorage, gymData);
  window.setTimeout(() => backupNow(true), 0);
}

function renderColorPacks() {
  syncColorCompletions();
  const done = new Set(gymData.colors.done);
  const tones = ["red", "yellow", "green", "purple"];
  return el("section", { class: "card", "data-screen": "colors" }, [
    el("p", { class: "eyebrow" }, "Math"),
    el("h1", {}, "Color by Number"),
    el("p", {}, "Pick a pack. Multiply, then match the product to a crayon."),
    dinoTapButton(readDinoTapFill(), () => {
      writeDinoTapFill(!readDinoTapFill());
      render();
    }),
    el("div", { class: "cards two" }, [
      ...PACKS.map((pack, index) => {
        const finished = pack.pictures.filter((picture) => done.has(picture.id)).length;
        return tile({
          attrs: { "data-color-pack": pack.id },
          tone: tones[index] || "red",
          art: symbolBrick(String(index + 1), tones[index] || "red"),
          kicker: finished === pack.pictures.length ? "Colored" : "5 pictures",
          name: pack.name,
          note: finished ? `${finished} of ${pack.pictures.length} colored` : pack.tease,
          onClick: () => { colorPackId = pack.id; screen = "colorpack"; render(); },
        });
      }),
      tile({
        attrs: { "data-dino": "pack" },
        tone: "orange",
        art: brickBuild("dino"),
        kicker: "5 pictures",
        name: "Dinosaurs",
        note: dinoMenuNote(),
        onClick: () => { screen = "dino"; render(); },
      }),
    ]),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: () => { screen = "math"; render(); } }, "Math towers"),
      el("button", { type: "button", class: "secondary", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

function renderColorPack() {
  syncColorCompletions();
  const pack = PACKS.find((item) => item.id === colorPackId);
  if (!pack) return renderColorPacks();
  const done = new Set(gymData.colors.done);
  const tones = ["red", "yellow", "green", "blue", "purple"];
  return el("section", { class: "card", "data-screen": "colorpack", "data-pack": pack.id }, [
    el("p", { class: "eyebrow" }, "Color by Number"),
    el("h1", {}, pack.name),
    el("p", {}, "Tap a shape, pick the crayon for that product, then brush it in."),
    dinoTapButton(readDinoTapFill(), () => {
      writeDinoTapFill(!readDinoTapFill());
      render();
    }),
    el("div", { class: "cards two" }, pack.pictures.map((picture, index) => tile({
      attrs: { "data-color-id": picture.id },
      tone: tones[index],
      art: symbolBrick(String(index + 1), tones[index]),
      kicker: done.has(picture.id) ? "Colored" : picture.level,
      name: picture.name,
      note: done.has(picture.id) ? "Sticker earned" : picture.tease,
      onClick: () => { colorId = picture.id; screen = "colorplay"; render(); },
    }))),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: () => { screen = "colors"; render(); } }, "All packs"),
      el("button", { type: "button", class: "secondary", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

function renderColorPlay() {
  syncColorCompletions();
  const picture = pictureById(colorId);
  return renderDinoStage({
    picture,
    pictureId: colorId,
    doneIds: gymData.colors.done.slice(),
    tapToFill: readDinoTapFill(),
    book: colorBook(),
    onToggleTap: () => {
      writeDinoTapFill(!readDinoTapFill());
      render();
    },
    onBack: () => { screen = "colorpack"; render(); },
    onHome: goHome,
    onDone: (pictureId) => {
      colorBadgeBefore = earnedIds(badgeContext());
      gymData = withColorDone(gymData, pictureId);
      saveGym(localStorage, gymData);
      window.setTimeout(() => backupNow(true), 0);
    },
    refresh: () => render(),
    badgeNote: () => newBadgeNote(colorBadgeBefore),
  });
}

function flashMenuNote() {
  const mastered = masteredCount(loadFlash(localStorage));
  if (!mastered) return "120 cards";
  return `${mastered} of 120 mastered`;
}

function renderFlashScreen() {
  const saved = loadFlash(localStorage);
  return renderFlashDecks({
    decks: FLASH_DECKS,
    saved,
    pick: saved.pick,
    onOpen: (deckId) => {
      const deck = deckById(deckId);
      if (!deck) return;
      flashRun = startRun(deck);
      screen = "flashplay";
      render();
    },
    onTogglePick: () => {
      saveFlash(localStorage, savePick(loadFlash(localStorage), !loadFlash(localStorage).pick));
      render();
    },
    onHome: goHome,
  });
}

function awardFlashStar() {
  const gym = loadGym(localStorage);
  gymData = { ...gym, stars: gym.stars + 1 };
  saveGym(localStorage, gymData);
  window.setTimeout(() => backupNow(true), 0);
}

function finishFlashAnswer(raw) {
  if (!flashRun) return;
  const deck = deckById(flashRun.deckId);
  const card = cardById(deck, flashRun.current);
  if (!deck || !card) return;
  const result = gradeCard(deck, card, raw);
  if (result.kind === "empty") return;
  const wasNew = !(loadFlash(localStorage).decks[deck.id]?.mastered || []).includes(card.id);
  if (result.ok) {
    if (!flashRun.missed.includes(card.id)) flashRun.firstTry += 1;
    if (!flashRun.cleared.includes(card.id)) flashRun.cleared.push(card.id);
    flashRun.queue = flashRun.queue.filter((id) => id !== card.id);
    const remembered = rememberCard(loadFlash(localStorage), deck.id, card.id, flashRun.queue.length ? 0 : flashRun.firstTry);
    saveFlash(localStorage, remembered.progress);
    if (wasNew && remembered.star) awardFlashStar();
    flashRun.done = flashRun.queue.length === 0;
    if (flashRun.done) {
      const saved = rememberCard(loadFlash(localStorage), deck.id, card.id, flashRun.firstTry);
      saveFlash(localStorage, saved.progress);
    }
  } else {
    if (!flashRun.missed.includes(card.id)) flashRun.missed.push(card.id);
    flashRun.queue = requeue(flashRun.queue, card.id);
  }
  flashRun.picked = raw;
  flashRun.flipSeen = false;
  flashRun.fresh = false;
  flashRun.result = result;
  flashRun.phase = "answer";
  flashRun.fixing = false;
  cueFor(result, flashRun.done);
  render();
}

function renderFlashPlayScreen() {
  if (!flashRun) return renderFlashScreen();
  const deck = deckById(flashRun.deckId);
  const card = cardById(deck, flashRun.current);
  const saved = loadFlash(localStorage);
  return renderFlashCard({
    deck,
    card,
    run: flashRun,
    pick: saved.pick,
    pickToggle: true,
    onTogglePick: () => {
      saveFlash(localStorage, savePick(loadFlash(localStorage), !saved.pick));
      render();
    },
    onKey: (key) => {
      flashRun.fresh = false;
      if (key === "Delete" || key === "⌫") flashRun.draft = flashRun.draft.slice(0, -1);
      else if (flashRun.draft.length < 24) flashRun.draft += key === "x" ? "x" : key;
      render();
    },
    onSubmit: () => finishFlashAnswer(flashRun.draft),
    onChoice: (choice) => finishFlashAnswer(choice),
    onBool: (value) => {
      const falseOk = card?.a === "False" && value === "False";
      if (falseOk) {
        flashRun.fixing = true;
        flashRun.draft = "";
        render();
        return;
      }
      finishFlashAnswer(value);
    },
    onFixCheck: () => {
      flashRun.correction = flashRun.draft;
      finishFlashAnswer("False");
    },
    onSkipFix: () => finishFlashAnswer("False"),
    onNext: () => {
      if (!flashRun || flashRun.done) {
        flashRun = null;
        screen = "flash";
        render();
        return;
      }
      flashRun.current = flashRun.queue[0];
      flashRun.phase = "ask";
      flashRun.draft = "";
      flashRun.picked = "";
      flashRun.result = null;
      flashRun.flipSeen = false;
      flashRun.fresh = true;
      flashRun.fixing = false;
      flashRun.correction = "";
      render();
    },
    onBack: () => { flashRun = null; screen = "flash"; render(); },
    onHome: goHome,
  });
}

function promptParts(question) {
  const text = question?.prompt || "";
  const mark = question?.mark || "";
  if (!mark || !text.includes(mark)) return [text];
  const at = text.indexOf(mark);
  return [
    text.slice(0, at),
    el("strong", { class: "pronoun-mark", "data-pronoun-mark": "true" }, mark),
    text.slice(at + mark.length),
  ];
}

function studyProgressNote(deck) {
  const saved = loadStudy(localStorage, deck.storageKey, deck);
  const mastered = studyMasteredCount(saved, deck.id);
  if (!mastered) return `${deck.cards.length} cards`;
  return `${mastered} of ${deck.cards.length} mastered`;
}

function upcomingTone(item) {
  if (item.urgency === "today") return "red";
  if (item.urgency === "tomorrow") return "orange";
  return item.tone;
}

function renderUpcomingTile(item) {
  const tone = upcomingTone(item);
  return tile({
    attrs: {
      "data-upcoming": item.urgency,
      "data-upcoming-id": item.id,
      ...(item.deckId ? { "data-study": item.deckId } : {}),
      ...(item.lessonId ? { "data-lesson": item.lessonId, "data-activity": item.activityId } : {}),
    },
    tone,
    extraClass: `urgent-${item.urgency}`,
    art: item.symbol ? symbolBrick(item.symbol, tone) : brickBuild(item.art || "star"),
    kicker: item.kicker,
    name: item.headline,
    note: item.note,
    onClick: () => {
      if (item.deckId) openStudy(item.deckId);
      else startLesson(item.lessonId, item.activityId);
    },
  });
}

function renderUpcomingBanner() {
  const banner = upcomingBanner(todayString());
  if (!banner) return [];
  const loud = banner.tiles.filter((item) => item.urgency !== "soon");
  const soon = banner.tiles.filter((item) => item.urgency === "soon");
  const kids = [el("h2", {}, banner.title)];
  if (banner.note) kids.push(el("p", { class: "section-note" }, banner.note));
  if (loud.length) kids.push(el("div", { class: "urgent-loud" }, loud.map(renderUpcomingTile)));
  if (soon.length) kids.push(el("div", { class: "cards two upcoming-soon" }, soon.map(renderUpcomingTile)));
  return [el("div", { class: "upcoming-tests", "data-upcoming-tests": "true" }, kids)];
}

function renderStudyAreas() {
  const today = todayString();
  const nodes = [];
  for (const area of arrangeHome(today)) {
    nodes.push(el("h2", { "data-study-area": area.id }, area.title));
    if (area.note) nodes.push(el("p", { class: "section-note" }, area.note));
    nodes.push(el("div", { class: "cards two" }, area.tiles.map((item) => {
      const deck = item.deckId ? studyDeckById(item.deckId) : null;
      let note = item.note;
      if (deck) {
        const progress = studyProgressNote(deck);
        note = deckArea(deck, today) === "past" ? `${progress} · ${deck.when}` : progress;
      }
      return tile({
        attrs: item.deckId
          ? { "data-study": item.deckId, "data-study-area": area.id }
          : { "data-lesson": item.lessonId, "data-activity": item.activityId, "data-study-area": area.id },
        tone: item.tone,
        art: item.symbol ? symbolBrick(item.symbol, item.tone) : brickBuild(item.art || "star"),
        kicker: item.kicker,
        name: item.name,
        note,
        onClick: () => {
          if (item.deckId) openStudy(item.deckId);
          else startLesson(item.lessonId, item.activityId);
        },
      });
    })));
  }
  return nodes;
}

function openStudy(id) {
  studyDeckId = id;
  studyRun = null;
  screen = "study";
  render();
}

function studyHooks(deck, extra = {}) {
  return {
    subject: deck.subject,
    mark: deck.mark,
    cardNoun: deck.cardNoun,
    doneLabel: deck.subject,
    prefix: deck.prefix || "study",
    screen: "study",
    playScreen: "studyplay",
    tone: deck.tone,
    datePlaceholder: true,
    pad: deck.input === "number" ? "number" : "text",
    deck,
    ...extra,
  };
}

function renderStudyScreen() {
  const deck = studyDeckById(studyDeckId);
  if (!deck) return renderHome();
  const saved = loadStudy(localStorage, deck.storageKey, deck);
  return renderBibleMenu({
    ...studyHooks(deck),
    saved,
    pick: saved.pick,
    onOpen: () => {
      studyRun = startBibleRun(deck, loadStudy(localStorage, deck.storageKey, deck).pick);
      screen = "studyplay";
      render();
    },
    onTogglePick: () => {
      const current = loadStudy(localStorage, deck.storageKey, deck);
      saveStudy(localStorage, deck.storageKey, deck, saveStudyPick(current, !current.pick));
      render();
    },
    onHome: goHome,
  });
}

function finishStudyAnswer(raw) {
  if (!studyRun || studyRun.phase === "answer") return;
  const deck = studyDeckById(studyDeckId);
  const card = bibleCardById(deck, studyRun.current);
  if (!deck || !card) return;
  const result = studyRun.mode === "order" ? gradeBibleOrder(card, studyRun.built) : gradeBibleCard(card, raw);
  if (result.kind === "empty") return;
  const savedNow = loadStudy(localStorage, deck.storageKey, deck);
  const wasNew = !(savedNow.decks[deck.id]?.mastered || []).includes(card.id);
  if (result.ok) {
    if (!studyRun.missed.includes(card.id)) studyRun.firstTry += 1;
    if (!studyRun.cleared.includes(card.id)) studyRun.cleared.push(card.id);
    studyRun.queue = studyRun.queue.filter((id) => id !== card.id);
    const remembered = rememberStudy(savedNow, deck, card.id, studyRun.queue.length ? 0 : studyRun.firstTry);
    saveStudy(localStorage, deck.storageKey, deck, remembered.progress);
    if (wasNew && remembered.star) awardFlashStar();
    studyRun.done = studyRun.queue.length === 0;
    if (studyRun.done) {
      const saved = rememberStudy(loadStudy(localStorage, deck.storageKey, deck), deck, card.id, studyRun.firstTry);
      saveStudy(localStorage, deck.storageKey, deck, saved.progress);
    }
  } else {
    if (!studyRun.missed.includes(card.id)) studyRun.missed.push(card.id);
    studyRun.queue = requeueBible(studyRun.queue, card.id);
  }
  studyRun.picked = studyRun.mode === "order" ? studyRun.built.join(" ") : raw;
  studyRun.flipSeen = false;
  studyRun.fresh = false;
  studyRun.result = result;
  studyRun.phase = "answer";
  cueBible(result, studyRun.done);
  render();
}

function renderStudyPlayScreen() {
  const deck = studyDeckById(studyDeckId);
  if (!deck) return renderHome();
  if (!studyRun) return renderStudyScreen();
  const card = bibleCardById(deck, studyRun.current);
  const saved = loadStudy(localStorage, deck.storageKey, deck);
  return renderBibleCard({
    ...studyHooks(deck),
    card,
    run: studyRun,
    pick: saved.pick,
    onTogglePick: () => {
      const next = saveStudyPick(saved, !saved.pick);
      saveStudy(localStorage, deck.storageKey, deck, next);
      if (studyRun?.phase === "ask" && card) dealBibleRun(studyRun, card, next.pick);
      render();
    },
    onSubmit: () => finishStudyAnswer(studyRun.draft),
    onChoice: (choice) => finishStudyAnswer(choice),
    onBool: (value) => finishStudyAnswer(value),
    onKey: (key) => {
      if (!studyRun || studyRun.phase !== "ask") return;
      studyRun.fresh = false;
      studyRun.draft = key === "delete" ? studyRun.draft.slice(0, -1) : (studyRun.draft.length >= 6 ? studyRun.draft : `${studyRun.draft}${key}`);
      render();
    },
    onOrderChange: () => render(),
    onOrderSubmit: () => finishStudyAnswer(""),
    onNext: () => {
      if (!studyRun || studyRun.done) {
        studyRun = null;
        screen = "study";
        render();
        return;
      }
      studyRun.current = studyRun.queue[0];
      studyRun.phase = "ask";
      studyRun.result = null;
      studyRun.flipSeen = false;
      studyRun.fresh = true;
      dealBibleRun(studyRun, bibleCardById(deck, studyRun.current), loadStudy(localStorage, deck.storageKey, deck).pick);
      render();
    },
    onBack: () => { studyRun = null; screen = "study"; render(); },
    onHome: goHome,
  });
}

function renderDinoPlayScreen() {
  syncDinoCompletions();
  return renderDinoStage({
    pictureId: dinoId,
    doneIds: gymData.dinos.done.slice(),
    tapToFill: readDinoTapFill(),
    onToggleTap: () => {
      writeDinoTapFill(!readDinoTapFill());
      render();
    },
    onBack: () => { screen = "dino"; render(); },
    onHome: goHome,
    onDone: (pictureId) => {
      dinoBadgeBefore = earnedIds(badgeContext());
      gymData = withDinoDone(gymData, pictureId);
      saveGym(localStorage, gymData);
      window.setTimeout(() => backupNow(true), 0);
    },
    refresh: () => render(),
    badgeNote: () => newBadgeNote(dinoBadgeBefore),
  });
}

function renderMath() {
  return el("section", { class: "card", "data-screen": "math" }, [
    el("p", { class: "eyebrow" }, "Math"),
    el("h1", {}, "Choose a tower"),
    el("p", {}, "Older rounds stay saved. Starting a new one does not erase them."),
    el("div", { class: "cards two" }, [
      tile({
        attrs: { "data-color": "menu" },
        tone: "red",
        art: brickBuild("ornament"),
        kicker: "Color by number",
        name: "Color by Number",
        note: colorMenuNote(),
        onClick: () => { screen = "colors"; render(); },
      }),
      tile({
        attrs: { "data-dino": "menu" },
        tone: "orange",
        art: brickBuild("dino"),
        kicker: "Color by number",
        name: "Dino Color-by-Number",
        note: dinoMenuNote(),
        onClick: () => { screen = "dino"; render(); },
      }),
      ...[SETS.r1, SETS.r2, SETS.r3, SETS.r4].map((set, index) => el("div", { class: "set-area", "data-set-area": set.id }, [
      tile({
        attrs: { "data-round-id": set.id },
        tone: ROUND_LOOK[set.id].tone,
        art: symbolBrick(String(index + 1), ROUND_LOOK[set.id].tone),
        kicker: ROUND_LOOK[set.id].fun,
        name: set.eyebrow,
        note: peek(set),
        onClick: () => openSet(set),
      }),
      learnItButton(set, "math"),
    ]))]),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: goHome }, "All subjects"),
    ]),
  ]);
}

function peek(set) {
  const saved = loadQuizState(localStorage, set.questions, set.storageKey);
  const score = scoreState(saved, set.questions);
  if (!score.quizAnswered) return "Not started";
  if (isComplete(saved, set.questions)) return `Saved · ${score.correct} of ${score.total} scored`;
  return `${score.quizAnswered} of ${score.quizTotal} answered`;
}

function passageBox() {
  if (!passageText) return "";
  const box = el("details", { class: "passage", open: "true" });
  box.append(el("summary", {}, passageTitle || "Passage"));
  for (const paragraph of passageText.split(/\n\s*\n/)) box.append(el("p", {}, paragraph));
  return box;
}

function wordPicker(question, selected, locked, practiceMode) {
  const chosen = String(selected || "").split("|").filter(Boolean);
  const line = el("div", { class: "sentence-words", role: "group", "aria-label": "Words" });
  for (const token of question.tokens) {
    const bare = token.replace(/[^A-Za-z]/g, "");
    const tappable = bare && question.picks.some((pick) => pick.toLowerCase() === bare.toLowerCase());
    if (!tappable) {
      line.append(el("span", { class: "glue" }, token));
      continue;
    }
    const id = bare.toLowerCase();
    const on = chosen.includes(id);
    line.append(el("button", {
      type: "button",
      class: `word${on ? " selected" : ""}`,
      "aria-pressed": on ? "true" : "false",
      disabled: locked ? "true" : null,
      onClick: () => {
        if (locked) return;
        let next = chosen.filter((item) => item !== id);
        if (!on) {
          if (next.length >= 2) next = next.slice(1);
          next.push(id);
        }
        const value = next.join("|");
        if (practiceMode) practice.picked = value;
        else {
          state = setDraft(state, question, value);
          saveState();
        }
        render();
      },
    }, bare));
  }
  return el("div", {}, [
    el("p", { class: "hint" }, "Tap two words."),
    line,
  ]);
}

function stateHasProgress(value) {
  return Object.keys(value.answers).length > 0 || Object.keys(value.drafts).length > 0;
}

function saveState() {
  if (!setId) return;
  saveQuizState(localStorage, state, storageKey);
  const set = SETS[setId];
  if (set) rememberSnapshot(localStorage, snapshotFromState(set, state, new Date().toISOString()));
}

function useSet(set) {
  QUESTIONS = set.questions;
  storageKey = set.storageKey;
  roundLabel = set.eyebrow;
  setTitle = set.title;
  setIntro = set.intro;
  passageText = set.passage || "";
  passageTitle = set.passageTitle || "";
  setId = set.id;
  state = loadQuizState(localStorage, QUESTIONS, storageKey);
}

function openSet(set) {
  useSet(set);
  party = false;
  index = Math.min(nextIndex(state, QUESTIONS), Math.max(QUESTIONS.length - 1, 0));
  screen = isComplete(state, QUESTIONS) ? "results" : stateHasProgress(state) ? "question" : "start";
  practice = null;
  confirmErase = false;
  learn = null;
  reteach = null;
  render();
}

function learnItButton(set, back) {
  return el("button", {
    type: "button",
    class: "secondary learn-it",
    "data-learn": set.id,
    onClick: () => openLearnMenu(set, back),
  }, "Learn it");
}

function openLearnMenu(set, back) {
  cancelFx();
  useSet(set);
  party = false;
  practice = null;
  confirmErase = false;
  reteach = null;
  learn = { back, origin: "menu", hint: 0, picked: "", feedback: null };
  screen = "learn";
  render();
}

function openLessonsHere() {
  learn = { back: screen, origin: "header", hint: 0, picked: "", feedback: null };
  screen = "learn";
  render();
}

function cancelFx() {
  fxStamp += 1;
  if (fxTimer) {
    window.clearTimeout(fxTimer);
    fxTimer = 0;
  }
}

function goHome() {
  cancelFx();
  screen = "home";
  gym = null;
  stopSprint();
  sprint = null;
  practice = null;
  confirmErase = false;
  parentUnlocked = false;
  party = false;
  celebration = null;
  learn = null;
  reteach = null;
  render();
}

function lockButton() {
  return el("button", {
    type: "button",
    class: "parent-lock",
    "aria-label": "Parent view",
    "data-parent-lock": "true",
    onClick: onLock,
  }, "🔒");
}

function onLock() {
  cancelFx();
  pinBuffer = "";
  pinMessage = "";
  pinMode = "unlock";
  parentUnlocked = false;
  if (screen === "pin" || screen === "parent") {
    screen = returnScreen || "home";
    render();
    return;
  }
  returnScreen = screen;
  screen = "pin";
  render();
}

function renderPin() {
  const waiting = Date.now() < pinWaitUntil;
  const titles = {
    unlock: "Parent PIN",
    current: "Current PIN",
    next: "New PIN",
    confirm: "New PIN again",
  };
  return el("section", { class: "card", "data-screen": "pin" }, [
    el("p", { class: "eyebrow" }, "Parents"),
    el("h1", {}, titles[pinMode] || "Parent PIN"),
    el("p", { class: "digits", "aria-live": "polite" }, pinBuffer.replace(/./g, "•") || " "),
    pinMessage ? el("p", { class: "hint", "data-pin-message": "true" }, pinMessage) : "",
    el("div", { class: "keypad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "spacer", "0", "delete"].map((key) => {
      if (key === "spacer") return el("span", { "aria-hidden": "true" });
      if (key === "delete") {
        return el("button", { type: "button", class: "key ghost", disabled: waiting ? "true" : null, onClick: () => { pinBuffer = pinBuffer.slice(0, -1); render(); } }, "Delete");
      }
      return el("button", {
        type: "button",
        class: "key",
        disabled: waiting ? "true" : null,
        onClick: () => { if (!waiting && pinBuffer.length < 8) { pinBuffer += key; render(); } },
      }, key);
    })),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "primary", "data-pin-submit": "true", disabled: waiting || pinBuffer.length < 4 ? "true" : null, onClick: submitPin }, waiting ? "Please wait" : "Continue"),
      el("button", { type: "button", class: "secondary", onClick: onLock }, "Close"),
    ]),
  ]);
}

async function submitPin() {
  if (Date.now() < pinWaitUntil) return;
  if (pinMode === "unlock" || pinMode === "current") {
    const ok = await pinMatches(pinBuffer, localStorage);
    if (!ok) {
      const next = nextPinFailure(pinFails, Date.now());
      pinFails = next.fails;
      pinWaitUntil = next.waitUntil;
      pinBuffer = "";
      pinMessage = pinWaitUntil ? "Too many tries. Wait 15 seconds." : "That PIN is not right.";
      render();
      if (pinWaitUntil) setTimeout(() => { if (Date.now() >= pinWaitUntil) { pinMessage = ""; render(); } }, pinWaitUntil - Date.now() + 30);
      return;
    }
    pinFails = 0;
    if (pinMode === "current") {
      pinDraft.currentOk = true;
      pinMode = "next";
      pinBuffer = "";
      pinMessage = "";
      render();
      return;
    }
    parentUnlocked = true;
    screen = "parent";
    pinBuffer = "";
    pinMessage = "";
    observeSavedSets(localStorage, Object.values(SETS), new Date().toISOString());
    render();
    return;
  }
  if (pinMode === "next") {
    pinDraft.next = pinBuffer;
    pinMode = "confirm";
    pinBuffer = "";
    pinMessage = "";
    render();
    return;
  }
  const result = validatePinChange({ currentOk: pinDraft.currentOk, next: pinDraft.next, confirm: pinBuffer });
  if (!result.ok) {
    pinMessage = result.reason === "mismatch" ? "Those new PINs do not match." : "Use 4 to 8 digits.";
    pinMode = "next";
    pinBuffer = "";
    render();
    return;
  }
  await savePinHash(pinDraft.next, localStorage);
  pinDraft = { currentOk: false, next: "" };
  pinMode = "unlock";
  pinBuffer = "";
  pinMessage = "PIN saved.";
  parentUnlocked = true;
  screen = "parent";
  render();
}

function parentGymBlock() {
  const parent = isParentDevice(localStorage);
  if (!parent) return gymSection();
  const profile = readActiveProfile(localStorage);
  const note = el("p", { "data-parent-device-note": "true" }, "Quiz scores and the streak live on the iPad only.");
  if (!profile?.id || !account.session) {
    return el("div", { "data-parent-gym": "true", "data-gym-source": "backup" }, [
      note,
      el("p", {}, "Sign in and choose a child to view the iPad backup. This phone does not change it."),
    ]);
  }
  ensureRemoteGym(profile);
  if (account.remoteLoading && !account.remoteGym) {
    return el("div", { "data-parent-gym": "true", "data-gym-source": "backup" }, [note, el("p", {}, "Reading the iPad backup…")]);
  }
  if (account.remoteError && !account.remoteGym) {
    return el("div", { "data-parent-gym": "true", "data-gym-source": "backup" }, [note, el("p", { "data-backup-note": "true" }, account.remoteError)]);
  }
  if (!account.remoteGym) {
    return el("div", { "data-parent-gym": "true", "data-gym-source": "backup" }, [note, el("p", {}, "Reading the iPad backup…")]);
  }
  const banner = el("div", { "data-remote-gym": "true" }, [
    note,
    el("h2", {}, account.remoteGym.heading),
  ]);
  return gymSection(account.remoteGym.gym, banner);
}

function ensureRemoteGym(profile) {
  if (!account.client || !account.session || account.remoteFor === profile.id) return;
  account.remoteFor = profile.id;
  account.remoteGym = null;
  account.remoteError = "";
  account.remoteLoading = true;
  const name = profile.first_name;
  fetchBackup(account.client, profile.id).then(({ data, error }) => {
    if (account.remoteFor !== profile.id) return;
    account.remoteLoading = false;
    if (error) account.remoteError = "The iPad backup could not be read. Try again when online.";
    else if (!data?.data) account.remoteError = `There is no backup for ${name} yet.`;
    else account.remoteGym = remoteGymReport(data, name, backupWhen);
    if (screen === "parent") render();
  }).catch(() => {
    if (account.remoteFor !== profile.id) return;
    account.remoteLoading = false;
    account.remoteError = "The iPad backup could not be read. Try again when online.";
    if (screen === "parent") render();
  });
}

function renderParent() {
  if (!parentUnlocked) {
    screen = "pin";
    return renderPin();
  }
  const report = progressReport(observeSavedSets(localStorage, Object.values(SETS), new Date().toISOString()));
  return el("section", { class: "card", "data-screen": "parent" }, [
    el("p", { class: "eyebrow" }, "Parents"),
    el("h1", {}, "Progress"),
    el("p", {}, "Read only. Scores cannot be changed here."),
    roleControl(),
    parentStreakLine(),
    report.weeks.length ? trendChart(report) : el("p", {}, "No saved scores yet."),
    el("div", { class: "table-wrap" }, [progressTable(report.rows)]),
    parentGymBlock(),
    renderAccount(),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: () => downloadCsv(report.rows) }, "Export CSV"),
      el("button", { type: "button", class: "secondary", "data-change-pin": "true", onClick: () => { pinMode = "current"; pinBuffer = ""; pinMessage = ""; screen = "pin"; render(); } }, "Change PIN"),
      el("button", { type: "button", class: "primary", onClick: onLock }, "Close"),
    ]),
  ]);
}

function renderAccount() {
  const view = accountView({
    configured: account.configured,
    libraryReady: account.libraryReady,
    session: account.session,
    linkSent: account.linkSent,
    active: readActiveProfile(localStorage),
  });
  const open = view.status === "signed-in" && !view.childName;
  const body = [el("summary", {}, "Parent account")];
  if (view.status === "unconfigured") {
    body.push(el("p", { "data-account-note": "unconfigured" }, "Online sign-in needs the publishable key in assets/supabase-config.js. Until then, nothing is uploaded, and scores stay on this iPad."));
  } else if (view.status === "library-missing") {
    body.push(el("p", {}, "The sign-in library did not load. Quizzes on this iPad still work."));
  } else if (!account.session) {
    body.push(el("p", {}, "Sign in with an email link. The child does not sign in. Scores stay on this iPad either way."));
    body.push(el("form", { onSubmit: (event) => { event.preventDefault(); requestMagicLink(); } }, [
      el("label", { class: "account-label", for: "account-email" }, "Parent email"),
      el("input", {
        id: "account-email",
        class: "account-field",
        type: "email",
        inputmode: "email",
        autocomplete: "email",
        value: account.email,
        onInput: (event) => { account.email = event.target.value; },
      }),
      el("div", { class: "stack" }, [
        el("button", { type: "submit", class: "primary", "data-send-link": "true", disabled: account.busy ? "true" : null }, account.busy ? "Sending" : "Email me a sign-in link"),
      ]),
    ]));
    body.push(el("p", { class: "account-note", "data-account-note": "link" }, "Open the link from the email. On the iPad Home Screen app, open it from Mail. If Mail opens Safari instead of the app, sign in from Safari, or paste the link below. Use a code only if the email shows one."));
    body.push(el("details", { class: "account-extra" }, [
      el("summary", {}, "Paste a link or a code"),
      el("form", { onSubmit: (event) => { event.preventDefault(); submitPastedLink(); } }, [
        el("label", { class: "account-label", for: "account-link" }, "Link from the email"),
        el("input", {
          id: "account-link",
          class: "account-field",
          type: "url",
          inputmode: "url",
          autocomplete: "off",
          value: account.link,
          onInput: (event) => { account.link = event.target.value; },
        }),
        el("div", { class: "stack" }, [
          el("button", { type: "submit", class: "secondary", "data-paste-link": "true", disabled: account.busy ? "true" : null }, "Use this link"),
        ]),
      ]),
      el("form", { onSubmit: (event) => { event.preventDefault(); submitEmailCode(); } }, [
        el("label", { class: "account-label", for: "account-code" }, "Code, if the email shows one"),
        el("input", {
          id: "account-code",
          class: "account-field",
          type: "text",
          inputmode: "numeric",
          autocomplete: "one-time-code",
          value: account.code,
          onInput: (event) => { account.code = event.target.value; },
        }),
        el("div", { class: "stack" }, [
          el("button", { type: "submit", class: "secondary", "data-verify-code": "true", disabled: account.busy ? "true" : null }, "Use this code"),
        ]),
      ]),
    ]));
  } else {
    body.push(el("p", {}, view.email ? `Signed in as ${view.email}.` : "Signed in."));
    if (!readDeviceRole(localStorage) && screen !== "parent") body.push(roleControl());
    const parentDevice = isParentDevice(localStorage);
    if (view.childName) body.push(el("p", { "data-using-child": "true" }, parentDevice ? `Viewing ${view.childName}. This phone does not change the iPad.` : `This iPad is for ${view.childName}.`));
    else body.push(el("p", {}, parentDevice ? "Choose a child to view. This phone does not change the iPad." : "Add a first name. That is the child who practices on this iPad."));
    if (account.listError) body.push(el("p", { class: "account-note", "data-account-error": "true" }, account.listError));
    body.push(el("div", { class: "stack" }, account.profiles.map((profile) => {
      const using = view.childName && readActiveProfile(localStorage)?.id === profile.id;
      const parentDevice = isParentDevice(localStorage);
      if (!parentDevice && account.confirmRemoveId === profile.id) {
        return el("div", { class: "confirm" }, [
          el("p", {}, `Remove ${profile.first_name}? Scores on this iPad stay.`),
          el("div", { class: "stack" }, [
            el("button", { type: "button", class: "secondary", onClick: () => removeProfile(profile.id) }, "Remove"),
            el("button", { type: "button", class: "secondary", onClick: () => { account.confirmRemoveId = ""; paintAccount(); } }, "Keep"),
          ]),
        ]);
      }
      return el("div", { class: "stack" }, [
        el("button", {
          type: "button",
          class: using ? "primary" : "secondary",
          "data-profile-id": profile.id,
          onClick: () => chooseProfile(profile),
        }, using ? `${profile.first_name} · ${parentDevice ? "view only" : "this iPad"}` : `${parentDevice ? "View" : "Use"} ${profile.first_name}`),
        parentDevice ? "" : el("button", { type: "button", class: "text-button", onClick: () => { account.confirmRemoveId = profile.id; paintAccount(); } }, "Remove"),
      ]);
    })));
    if (view.childName) body.push(backupBlock(view.childName));
    body.push(el("form", { onSubmit: (event) => { event.preventDefault(); addProfile(); } }, [
      el("label", { class: "account-label", for: "account-name" }, "First name"),
      el("input", {
        id: "account-name",
        class: "account-field",
        type: "text",
        autocomplete: "given-name",
        maxlength: "40",
        value: account.name,
        onInput: (event) => { account.name = event.target.value; },
      }),
      el("div", { class: "stack" }, [
        el("button", { type: "submit", class: "primary", "data-add-profile": "true", disabled: account.busy ? "true" : null }, "Save this name"),
      ]),
    ]));
    body.push(el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", "data-sign-out": "true", onClick: signOutHere }, "Sign out on this device"),
    ]));
  }
  if (account.message) body.push(el("p", { class: "account-note", "data-account-message": "true" }, account.message));
  return el("details", {
    class: "account-block",
    "data-account": view.status,
    open: open ? "true" : null,
  }, body);
}

function backupWhen(stamp) {
  return new Date(stamp).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function chooseRole(role) {
  writeDeviceRole(localStorage, role);
  account.backupFound = null;
  account.backupConfirm = null;
  account.backupNote = "";
  account.remoteFor = "";
  account.remoteGym = null;
  account.remoteError = "";
  account.remoteLoading = false;
  render();
}

function roleControl() {
  const role = readDeviceRole(localStorage);
  const kid = "This is Jackson's iPad (kid device)";
  const phone = "This is a parent phone (view only)";
  const current = role === "parent"
    ? "This device is a parent phone (view only)."
    : role === "kid"
      ? "This device is Jackson's iPad (kid device)."
      : "Where is this device?";
  return el("div", { class: "confirm role-pick", "data-device-role": role || "ask" }, [
    el("p", {}, current),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: role === "kid" ? "primary" : "secondary", "data-role": "kid", onClick: () => chooseRole("kid") }, kid),
      el("button", { type: "button", class: role === "parent" ? "primary" : "secondary", "data-role": "parent", onClick: () => chooseRole("parent") }, phone),
    ]),
  ]);
}

function backupBlock(childName) {
  const parent = isParentDevice(localStorage);
  const found = account.backupFound;
  const children = [
    el("h3", {}, "Brain Gym backup"),
    el("p", { class: "account-note" }, parent
      ? `View only. This phone can look at ${childName}'s backup. It does not replace it or save over it.`
      : `Saves ${childName}'s stars, levels, words, and kingdom to this parent account, so they can be put on another device. While you are signed in, a copy is also saved after each finished session.`),
  ];
  if (account.backupConfirm && !parent) {
    children.push(el("div", { class: "confirm", "data-backup-confirm": "true" }, [
      el("p", {}, `This device has less progress than the saved backup (${account.backupConfirm.savedStars} stars saved, ${account.backupConfirm.deviceStars} stars here). Replace the saved backup anyway?`),
      el("div", { class: "stack" }, [
        el("button", { type: "button", class: "secondary", "data-backup-replace": "true", onClick: () => backupNow(false, { confirmed: true }) }, "Replace the saved backup"),
        el("button", { type: "button", class: "secondary", onClick: () => { account.backupConfirm = null; account.backupNote = "Kept the saved backup."; paintAccount(); } }, "Keep the saved backup"),
      ]),
    ]));
  } else if (found) {
    children.push(el("div", { class: "confirm", "data-backup-found": "true" }, parent ? [
      el("p", {}, `Backup from ${backupWhen(found.updated_at)} has ${found.stars} stars. Nothing on this phone was changed.`),
      el("div", { class: "stack" }, [
        el("button", { type: "button", class: "secondary", onClick: () => { account.backupFound = null; paintAccount(); } }, "Close"),
      ]),
    ] : [
      el("p", {}, `Backup from ${backupWhen(found.updated_at)} has ${found.stars} stars. This device has ${gymData.stars}. Restoring replaces what is on this device.`),
      el("div", { class: "stack" }, [
        el("button", { type: "button", class: "secondary", "data-backup-apply": "true", onClick: applyBackup }, "Replace with the backup"),
        el("button", { type: "button", class: "secondary", onClick: () => { account.backupFound = null; paintAccount(); } }, "Keep this device"),
      ]),
    ]));
  } else if (parent) {
    children.push(el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", "data-backup-find": "true", disabled: account.busy ? "true" : null, onClick: findBackup }, "View backup"),
    ]));
  } else {
    children.push(el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", "data-backup-save": "true", disabled: account.busy ? "true" : null, onClick: () => backupNow(false) }, "Back up now"),
      el("button", { type: "button", class: "secondary", "data-backup-find": "true", disabled: account.busy ? "true" : null, onClick: findBackup }, "Restore from backup"),
    ]));
  }
  if (account.backupNote) children.push(el("p", { class: "account-note", "data-backup-note": "true" }, account.backupNote));
  return el("div", { class: "backup", "data-backup": parent ? "view" : "true" }, children);
}

// Quiet mode runs after a finished session and never shows an error to the child.
async function backupNow(quiet, options = {}) {
  if (isParentDevice(localStorage)) return;
  const profile = readActiveProfile(localStorage);
  if (!account.client || !account.session || !profile?.id) return;
  if (!quiet) { account.busy = true; account.backupNote = ""; account.backupConfirm = null; paintAccount(); }
  const next = loadGym(localStorage);
  let plan;
  try {
    plan = await performBackup({
      role: readDeviceRole(localStorage),
      quiet: quiet === true,
      confirmed: options.confirmed === true,
      next,
      fetchRow: async () => {
        const { data, error } = await fetchBackup(account.client, profile.id);
        if (error) return { error };
        return { data: data?.data ?? null };
      },
      upsert: async (gym) => {
        const { error } = await saveBackup(account.client, profile.id, gym);
        if (error) throw new Error("save");
      },
    });
  } catch {
    plan = { save: false, reason: "error", wrote: false };
  }
  if (quiet) return;
  account.busy = false;
  if (plan.reason === "confirm") {
    account.backupConfirm = { savedStars: sanitizeGym(plan.existing || {}).stars, deviceStars: next.stars };
    account.backupNote = "";
  } else if (plan.wrote) {
    account.backupConfirm = null;
    account.backupNote = "Backed up just now.";
  } else {
    account.backupNote = "The backup could not be saved. Progress on this device is safe. Try again when online.";
  }
  paintAccount();
}

async function findBackup() {
  const profile = readActiveProfile(localStorage);
  if (!account.client || !account.session || !profile?.id) return;
  account.busy = true;
  account.backupNote = "";
  paintAccount();
  let row = null;
  let failed = false;
  try {
    const { data, error } = await fetchBackup(account.client, profile.id);
    failed = Boolean(error);
    row = data;
  } catch {
    failed = true;
  }
  account.busy = false;
  if (failed) account.backupNote = "The backup could not be read. Try again when online.";
  else if (!row?.data) account.backupNote = "There is no backup for this name yet.";
  else if (isParentDevice(localStorage)) account.backupFound = { updated_at: row.updated_at, stars: sanitizeGym(row.data).stars };
  else account.backupFound = { updated_at: row.updated_at, stars: sanitizeGym(row.data).stars, data: row.data };
  paintAccount();
}

function applyBackup() {
  if (isParentDevice(localStorage) || !account.backupFound?.data) return;
  gymData = sanitizeGym(account.backupFound.data);
  saveGym(localStorage, gymData);
  account.backupFound = null;
  account.backupNote = "Restored from the backup.";
  paintAccount();
}

function paintAccount() {
  if (screen === "home" || screen === "parent") render();
}

function initAccount() {
  account.configured = isSupabaseConfigured({ url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY });
  const created = createStudyClient(globalThis.supabase?.createClient, { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY });
  account.libraryReady = created.reason === "ready" || created.reason === "unconfigured";
  account.client = created.client;
  if (!account.client) return;
  account.client.auth.onAuthStateChange((event, session) => {
    account.session = session;
    if (event === "SIGNED_OUT") account.profiles = [];
    if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
      setTimeout(() => { refreshProfiles(); }, 0);
    }
    paintAccount();
  });
  account.client.auth.getSession().then(({ data }) => {
    account.session = data?.session || null;
    stripAuthFromAddress();
    if (account.session) return refreshProfiles();
    paintAccount();
  }).catch(() => {
    account.listError = "Saved sign-in could not be read. Quizzes on this iPad still work.";
    paintAccount();
  });
}

function stripAuthFromAddress() {
  const href = window.location.href;
  if (!href.includes("access_token") && !href.includes("code=") && !href.includes("error=")) return;
  window.history.replaceState(window.history.state, "", stripAuthParams(href));
}

async function refreshProfiles() {
  if (!account.client || !account.session) return;
  try {
    const { data, error } = await fetchProfiles(account.client);
    if (error) {
      account.listError = "Names could not be loaded. Practice on this iPad still saves here.";
      paintAccount();
      return;
    }
    account.profiles = Array.isArray(data) ? data : [];
    account.listError = "";
  } catch {
    account.listError = "Names could not be loaded. Practice on this iPad still saves here.";
  }
  paintAccount();
}

async function requestMagicLink() {
  if (!account.client || account.busy) return;
  account.busy = true;
  account.message = "";
  paintAccount();
  try {
    const { error } = await sendMagicLink(account.client, {
      email: account.email,
      redirectTo: magicLinkRedirect(window.location.href),
    });
    account.linkSent = !error;
    account.message = error
      ? safeAuthMessage(error, "The email could not be sent. Try again in a minute.")
      : "Check that inbox and open the link.";
  } catch {
    account.message = "The email could not be sent. Quizzes on this iPad still work.";
  }
  account.busy = false;
  paintAccount();
}

async function submitPastedLink() {
  if (!account.client || account.busy) return;
  account.busy = true;
  account.message = "";
  paintAccount();
  try {
    const { error } = await verifyPastedLink(account.client, account.link);
    account.message = error ? safeAuthMessage(error, "That link did not work. Open it in this browser, or request a new one.") : "";
    if (!error) account.link = "";
  } catch {
    account.message = "That link could not be checked. Try again when this iPad is online.";
  }
  account.busy = false;
  paintAccount();
}

async function submitEmailCode() {
  if (!account.client || account.busy) return;
  account.busy = true;
  account.message = "";
  paintAccount();
  try {
    const { error } = await verifyEmailCode(account.client, { email: account.email, token: account.code });
    account.message = error ? safeAuthMessage(error, "That code did not work. Open the link instead, or request a new one.") : "";
    if (!error) account.code = "";
  } catch {
    account.message = "That code could not be checked. Try again when this iPad is online.";
  }
  account.busy = false;
  paintAccount();
}

function chooseProfile(profile) {
  const saved = writeActiveProfile(localStorage, profile);
  account.message = saved.ok ? "" : firstNameError(saved.reason);
  account.confirmRemoveId = "";
  account.remoteFor = "";
  account.remoteGym = null;
  account.remoteError = "";
  account.remoteLoading = false;
  paintAccount();
}

async function addProfile() {
  if (!account.client || account.busy) return;
  account.busy = true;
  account.message = "";
  paintAccount();
  try {
    const { data, error } = await createProfile(account.client, account.name);
    if (error || !data) {
      account.message = safeAuthMessage(error, "That name could not be saved.");
    } else {
      writeActiveProfile(localStorage, data);
      account.name = "";
      account.message = "";
      await refreshProfiles();
    }
  } catch {
    account.message = "That name could not be saved. Try again when this iPad is online.";
  }
  account.busy = false;
  paintAccount();
}

async function removeProfile(id) {
  if (isParentDevice(localStorage) || !account.client || account.busy) return;
  account.busy = true;
  try {
    const { error } = await deleteProfile(account.client, id);
    if (error) account.message = safeAuthMessage(error, "That name could not be removed.");
    else if (readActiveProfile(localStorage)?.id === id) clearActiveProfile(localStorage);
    account.confirmRemoveId = "";
    await refreshProfiles();
  } catch {
    account.message = "That name could not be removed. Try again when this iPad is online.";
  }
  account.busy = false;
  paintAccount();
}

async function signOutHere() {
  if (!account.client || account.busy) return;
  account.busy = true;
  try {
    const { error } = await signOutLocal(account.client);
    if (error) {
      account.message = safeAuthMessage(error, "Sign-out did not finish. Try again when this iPad is online.");
    } else {
      clearActiveProfile(localStorage);
      account.session = null;
      account.profiles = [];
      account.linkSent = false;
      account.confirmRemoveId = "";
      account.remoteFor = "";
      account.remoteGym = null;
      account.message = "";
    }
  } catch {
    account.message = "Sign-out did not finish. Try again when this iPad is online.";
  }
  account.busy = false;
  paintAccount();
}

function trendChart(report) {
  const colors = { Math: "#1c8f72", Reading: "#3c7fd6", Vocabulary: "#e08a22" };
  const subjects = ["Math", "Reading", "Vocabulary"];
  const width = 640;
  const height = 230;
  const pad = 28;
  const group = (width - pad * 2) / Math.max(report.weeks.length, 1);
  const bar = Math.min(26, Math.max(10, (group - 16) / 3));
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", "trend");
  svg.setAttribute("role", "img");
  svg.setAttribute("data-trend", "true");
  svg.setAttribute("aria-label", "Percent correct by week");
  report.weeks.forEach((week, weekIndex) => {
    subjects.forEach((subject, subjectIndex) => {
      const point = report.series[subject][weekIndex];
      if (!point || point.percent == null) return;
      const barHeight = Math.max(4, (point.percent / 100) * (height - 58));
      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", String(pad + weekIndex * group + subjectIndex * (bar + 4)));
      rect.setAttribute("y", String(height - 32 - barHeight));
      rect.setAttribute("width", String(bar));
      rect.setAttribute("height", String(barHeight));
      rect.setAttribute("rx", "6");
      rect.setAttribute("fill", colors[subject]);
      svg.append(rect);
    });
    const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
    label.setAttribute("x", String(pad + weekIndex * group));
    label.setAttribute("y", String(height - 10));
    label.setAttribute("fill", "#243044");
    label.setAttribute("font-size", "14");
    label.textContent = week.slice(5);
    svg.append(label);
  });
  return el("div", {}, [
    svg,
    el("p", { class: "hint" }, "Green is Math, blue is Reading, orange is Vocabulary. Bar height is percent correct."),
  ]);
}

function rewardReadOnly(data) {
  const reward = rewardProgress(data);
  if (!reward) return "";
  return el("p", {}, reward.done ? `Reward from the iPad: ${reward.text}.` : `Reward on the iPad: ${reward.text}. ${reward.have} of ${reward.need} stars.`);
}

function gymSection(gym, banner) {
  const data = gym || loadGym(localStorage);
  if (!gym) gymData = data;
  const rows = gymReport(data, TRACKS);
  const words = wordCounts(data, WORDS);
  const rank = rankFor(data.stars);
  return el("div", { "data-parent-gym": "true", "data-gym-source": gym ? "backup" : "device", "data-gym-stars": String(data.stars) }, [
    banner || "",
    weekSection(data),
    gym ? rewardReadOnly(data) : rewardForm(),
    el("h2", {}, "Brain Gym"),
    el("p", {}, `${data.stars} stars (${rank.name}) over ${data.sessions} finished ${data.sessions === 1 ? "session" : "sessions"}. Levels run from 1 to ${MAX_LEVEL}. Level 2 is about the middle of grade 3, and levels 4 to ${MAX_LEVEL} are grade 4 and 5 work. A skill moves up after 3 first-try answers in a row.`),
    el("div", { class: "table-wrap" }, [
      el("table", { class: "cars progress-table" }, [
        el("thead", {}, [el("tr", {}, ["Skill", "Level", "Working on", "Right on first try", "Last practiced"].map((label) => el("th", {}, label)))]),
        el("tbody", {}, rows.map((row) => el("tr", {}, [
          el("td", {}, row.name),
          el("td", {}, String(row.level)),
          el("td", {}, row.working),
          el("td", {}, row.total ? `${row.right} of ${row.total} (${row.percent}%)` : "Not started"),
          el("td", {}, row.last || ""),
        ]))),
      ]),
    ]),
    el("p", {}, `Word Gym: ${words.mastered} of ${words.total} words mastered, ${words.seen} seen so far. A word is mastered after 3 first-try answers in a row.`),
  ]);
}

function progressTable(rows) {
  const table = el("table", { class: "cars progress-table" }, [
    el("thead", {}, [el("tr", {}, ["Week", "Date", "Subject", "Set", "Auto score", "Written to review"].map((label) => el("th", {}, label)))]),
    el("tbody", {}, rows.map((row) => el("tr", {}, [
      el("td", {}, row.week),
      el("td", {}, row.at.slice(0, 10)),
      el("td", {}, row.subject),
      el("td", {}, row.label),
      el("td", {}, `${row.correct} of ${row.total}`),
      el("td", {}, String(row.writtenAwaiting)),
    ]))),
  ]);
  return table;
}

function downloadCsv(rows) {
  const blob = new Blob([reportToCsv(rows)], { type: "text/csv" });
  const link = el("a", { href: URL.createObjectURL(blob), download: "study-progress.csv" });
  link.click();
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value != null) node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}

function render() {
  const plain = ["home", "math", "reading", "gymhome", "gym", "gymdone", "pin", "parent", "dino", "dinoplay", "colors", "colorpack", "colorplay", "flash", "flashplay", "study", "studyplay"].includes(screen);
  if ((screen === "gym" || screen === "gymdone") && !gym) screen = "home";
  if ((screen === "sprint" || screen === "sprintdone") && !sprint) screen = "home";
  document.title = plain ? "Grade 3 study" : `${setTitle} · ${roundLabel}`;
  document.body.dataset.round = plain ? "home" : setId || "home";
  document.body.dataset.screen = screen;
  const theme = document.querySelector('meta[name="theme-color"]');
  if (theme) theme.setAttribute("content", screen === "pin" || screen === "parent" ? "#efeae2" : THEME_COLOR);
  app.replaceChildren();
  if (screen === "gym" && gym?.question?.kind === "spell" && !gym.feedback?.done) {
    window.setTimeout(() => document.querySelector("[data-spell-input]")?.focus(), 0);
  }
  if (screen === "studyplay" && studyRun?.phase === "ask" && studyRun.mode === "type" && studyDeckById(studyDeckId)?.input !== "number") {
    window.setTimeout(() => document.querySelector("[data-study-input]")?.focus(), 0);
  }
  const shell = el("main", { class: "shell" });
  if (screen === "home") shell.append(renderHome());
  else if (screen === "math") shell.append(renderMath());
  else if (screen === "dino") shell.append(renderDinoMenu());
  else if (screen === "dinoplay") shell.append(renderDinoPlayScreen());
  else if (screen === "colors") shell.append(renderColorPacks());
  else if (screen === "colorpack") shell.append(renderColorPack());
  else if (screen === "colorplay") shell.append(renderColorPlay());
  else if (screen === "flash") shell.append(renderFlashScreen());
  else if (screen === "flashplay") shell.append(renderFlashPlayScreen());
  else if (screen === "study") shell.append(renderStudyScreen());
  else if (screen === "studyplay") shell.append(renderStudyPlayScreen());
  else if (screen === "reading") shell.append(renderReadingList());
  else if (screen === "gymhome") shell.append(renderGymHome());
  else if (screen === "gym") shell.append(renderGym());
  else if (screen === "gymdone") shell.append(renderGymDone());
  else if (screen === "sprint") shell.append(renderSprint());
  else if (screen === "sprintdone") shell.append(renderSprintDone());
  else if (screen === "badges") shell.append(renderBadges());
  else if (screen === "knight") shell.append(renderKnight());
  else if (screen === "pin") shell.append(renderPin());
  else if (screen === "parent") shell.append(renderParent());
  else if (screen === "start") shell.append(renderStart());
  else if (screen === "results") shell.append(renderResults());
  else if (screen === "practice") shell.append(renderPractice());
  else if (screen === "learn") shell.append(renderLearnMenu());
  else if (screen === "learn-example") shell.append(renderLearnExample());
  else if (screen === "learn-turn") shell.append(renderLearnTurn());
  else if (screen === "learn-offer") shell.append(renderLearnOffer());
  else if (screen === "reteach") shell.append(renderReteach());
  else shell.append(renderQuestion());
  shell.append(el("p", { class: "visually-hidden", "data-fx-live": "true", "aria-live": "polite" }));
  if (party && (screen === "results" || screen === "gymdone")) shell.append(renderParty());
  app.append(shell);
  app.append(lockButton());
}

function renderStart() {
  const progress = scoreState(state, QUESTIONS);
  const answered = progress.quizAnswered;
  const finished = isComplete(state, QUESTIONS);
  const actions = [];
  if (answered > 0 && !finished) {
    actions.push(el("button", { class: "primary", type: "button", onClick: continueQuiz }, "Continue quiz"));
  }
  if (finished) {
    actions.push(el("button", { class: "primary", type: "button", onClick: () => { screen = "results"; render(); } }, "See the saved score"));
  }
  actions.push(el("button", { class: "secondary learn-it", type: "button", "data-learn": setId, onClick: openLessonsHere }, "Learn it"));
  if (!finished) {
    actions.push(el("button", { class: answered ? "secondary" : "primary", type: "button", onClick: startFresh }, answered ? `Start ${roundLabel} over` : `Start ${roundLabel}`));
  }
  actions.push(el("button", { class: "secondary", type: "button", onClick: goHome }, "All subjects"));
  return el("section", { class: "card", "data-screen": "start", "data-set": setId }, [
    el("p", { class: "eyebrow" }, roundLabel),
    el("h1", {}, setTitle),
    el("p", { class: "lede" }, setIntro),
    el("p", {}, "Your first answer to each question is the one that counts. This set is saved on its own on this iPad."),
    answered && !finished ? el("p", { class: "status", "data-connection": "saved" }, `${answered} of ${progress.quizTotal} answered`) : "",
    el("div", { class: "stack" }, actions),
  ]);
}

function startFresh() {
  if (Object.keys(state.answers).length > 0) {
    const ok = window.confirm(`Start ${roundLabel} over? This erases only this set on this iPad.`);
    if (!ok) return;
  }
  state = blankState();
  saveState();
  index = 0;
  practice = null;
  reteach = null;
  const unseen = unseenSkills(QUESTIONS, loadSeen(localStorage));
  if (unseen.length) {
    learn = { back: "learn-offer", origin: "offer", hint: 0, picked: "", feedback: null };
    screen = "learn-offer";
  } else {
    learn = null;
    screen = "question";
  }
  render();
}

function continueQuiz() {
  index = Math.min(nextIndex(state, QUESTIONS), QUESTIONS.length - 1);
  screen = "question";
  render();
}

function renderLesson(question) {
  const saved = state.answers[question.id];
  return el("section", { class: "card", "data-screen": "question", "data-set": setId, "data-question-id": question.id, "data-kind": "lesson" }, [
    header(),
    el("p", { class: "prompt" }, question.prompt),
    figureFor(question),
    saved ? el("p", { class: "status", "data-connection": "saved" }, "Saved") : "",
    el("div", { class: "row" }, [
      el("button", { class: "secondary", type: "button", disabled: index === 0 ? "true" : null, onClick: () => { index -= 1; render(); } }, "Back"),
      saved
        ? el("button", { class: "primary", type: "button", onClick: goForward }, index === QUESTIONS.length - 1 ? "See score" : "Next")
        : el("button", { class: "primary", type: "button", "data-submit": "true", onClick: () => submitGraded(question, "seen") }, "Got it"),
    ]),
  ]);
}

function renderQuestion() {
  const question = QUESTIONS[index];
  if (question.kind === "lesson") return renderLesson(question);
  const saved = state.answers[question.id];
  const draft = state.drafts[question.id] || "";
  const selected = saved?.value || draft;
  return el("section", { class: "card", "data-screen": "question", "data-set": setId, "data-question-id": question.id, "data-kind": question.kind }, [
    header(),
    passageBox(),
    el("p", { class: "prompt" }, question.prompt),
    figureFor(question),
    saved ? el("p", { class: "status", "data-connection": "saved" }, "Saved") : "",
    answerControls(question, selected, Boolean(saved)),
    el("div", { class: "row" }, [
      el("button", { class: "secondary", type: "button", disabled: index === 0 ? "true" : null, onClick: () => { index -= 1; render(); } }, "Back"),
      saved
        ? el("button", { class: "primary", type: "button", onClick: goForward }, index === QUESTIONS.length - 1 ? "See score" : "Next")
        : el("button", {
          class: "primary",
          type: "button",
          "data-submit": "true",
          disabled: canonical(question, selected) ? null : "true",
          onClick: () => submitGraded(question, liveAnswer(question, selected)),
        }, "Submit answer"),
    ]),
  ]);
}

function header() {
  const progress = scoreState(state, QUESTIONS);
  return el("div", {}, [
    el("div", { class: "top" }, [
      el("p", { class: "eyebrow" }, roundLabel),
      el("button", { type: "button", class: "text-button", "data-learn": setId, onClick: openLessonsHere }, "Learn it"),
      el("button", { type: "button", class: "text-button", onClick: goHome }, "All subjects"),
      el("p", { class: "count" }, `Question ${index + 1} of ${QUESTIONS.length}`),
    ]),
    el("div", {
      class: "track",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": String(progress.quizTotal),
      "aria-valuenow": String(progress.quizAnswered),
      "aria-label": "Questions answered",
    }, [el("span", { style: `width:${(progress.quizAnswered / progress.quizTotal) * 100}%` })]),
  ]);
}

function answerControls(question, selected, locked) {
  if (question.kind === "written") return writtenBox(question, selected, locked, false);
  if (question.kind === "words") return wordPicker(question, selected, locked, false);
  if (question.kind === "numeric") {
    return el("div", {}, [
      el("div", { class: "digits", "aria-live": "polite" }, selected || " "),
      locked ? "" : keypad(selected),
    ]);
  }
  const choices = question.kind === "true_false"
    ? [{ id: "true", label: "True" }, { id: "false", label: "False" }]
    : question.choices;
  return el("div", { class: "choices", role: "group", "aria-label": "Answers" }, choices.map((choice) => {
    const pressed = selected === choice.id;
    return el("button", {
      type: "button",
      class: `choice${pressed ? " selected" : ""}`,
      "aria-pressed": pressed ? "true" : "false",
      disabled: locked ? "true" : null,
      onClick: () => {
        if (locked) return;
        state = setDraft(state, question, choice.id);
        saveState();
        render();
      },
    }, choice.label);
  }));
}

function liveAnswer(question, selected) {
  if (question.kind !== "written") return selected;
  return document.querySelector("textarea.sentence")?.value ?? selected;
}

function writtenBox(question, selected, locked, practiceMode) {
  const box = el("textarea", {
    class: "sentence",
    rows: "4",
    maxlength: "400",
    "aria-label": "Your sentence",
    placeholder: "Write one or two sentences.",
  });
  box.value = selected || "";
  if (locked) box.readOnly = true;
  else {
    box.addEventListener("input", () => {
      if (practiceMode) {
        practice.picked = box.value;
        const submit = document.querySelector("[data-submit]");
        if (submit) submit.disabled = canonical(question, box.value) == null;
        return;
      }
      state = setDraft(state, question, box.value);
      saveState();
      const submit = document.querySelector("[data-submit]");
      if (submit) submit.disabled = canonical(question, box.value) == null;
    });
  }
  return el("div", {}, [
    el("p", { class: "hint" }, locked ? "Saved sentence" : "Write a sentence. It is saved for review and is not scored."),
    box,
  ]);
}

function keypad(selected) {
  return el("div", { class: "keypad" }, numberKeys((key) => {
    if (key === "delete") return el("button", { type: "button", class: "key ghost", onClick: () => typeDigit("delete"), "aria-label": "Delete" }, "Delete");
    return el("button", { type: "button", class: "key", onClick: () => typeDigit(key) }, key);
  }));
}

function numberKeys(draw) {
  return ["1", "2", "3", "4", "5", "6", "7", "8", "9", "spacer", "0", "delete"].map((key) => (
    key === "spacer" ? el("span", { "aria-hidden": "true" }) : draw(key)
  ));
}

function typeDigit(key) {
  const question = QUESTIONS[index];
  if (state.answers[question.id] || question.kind !== "numeric") return;
  const current = state.drafts[question.id] || "";
  const next = key === "delete" ? backspaceDigit(current) : applyDigit(current, key, digitLimit(question));
  state = setDraft(state, question, next);
  saveState();
  render();
  const keypadButton = document.querySelector(`[data-question-id="${question.id}"]`);
  keypadButton?.querySelector(".digits")?.focus?.();
}

function motionOk() {
  try {
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return true;
  }
}

function starBurst() {
  return el("div", { class: "star-burst", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map((n) => (
    el("span", { style: `--n:${n}` }, "★")
  )));
}

function showAnswerFx(kind) {
  const card = document.querySelector(".card");
  if (!card) return;
  card.classList.add(kind === "right" ? "answer-right" : "answer-miss");
  const banner = el("p", { class: "fx-banner" }, kind === "right" ? "Nice build!" : "Answer saved.");
  const prompt = card.querySelector(".prompt");
  if (prompt) prompt.after(banner);
  else card.append(banner);
  if (kind === "right") banner.append(starBurst());
  const live = document.querySelector("[data-fx-live]");
  if (live) live.textContent = banner.textContent;
}

function submitGraded(question, raw) {
  if (fxTimer) return;
  const wasComplete = isComplete(state, QUESTIONS);
  const result = recordFirstAnswer(state, question, raw);
  if (!result.ok) return;
  state = result.state;
  saveState();
  const scored = question.kind !== "written" && question.kind !== "lesson";
  const right = scored && !result.duplicate && result.value === question.answer;
  const miss = scored && !result.duplicate && !right;
  const finishNow = !result.duplicate && !wasComplete && isComplete(state, QUESTIONS);
  if (finishNow) {
    const update = recordPracticeDay(loadPracticeDays(localStorage), localDateString(new Date()));
    if (update.added) {
      seedPracticeDays(localStorage, update.days);
      celebration = update;
    } else {
      celebration = null;
    }
  }
  const advance = () => {
    if (finishNow) {
      playCue("party", localStorage);
      party = true;
      screen = "results";
      render();
      return;
    }
    if (!result.duplicate) {
      index = Math.min(index + 1, QUESTIONS.length - 1);
      if (isComplete(state, QUESTIONS)) screen = "results";
    }
    render();
  };
  if (right) {
    playCue("right", localStorage);
    showAnswerFx("right");
  } else if (miss) {
    playCue("miss", localStorage);
    showAnswerFx("miss");
  } else if (finishNow) {
    playCue("tap", localStorage);
  }
  if (miss) {
    const plan = planMissFollowUp(question);
    if (plan) {
      reteach = {
        plan,
        picked: "",
        feedback: null,
        phase: "card",
        nextIndex: Math.min(index + 1, QUESTIONS.length - 1),
        goResults: Boolean(finishNow),
        party: Boolean(finishNow),
      };
      const show = () => {
        screen = "reteach";
        render();
      };
      const waitForCard = motionOk() ? 320 : 0;
      if (waitForCard === 0) {
        show();
        return;
      }
      document.querySelectorAll("#app button").forEach((button) => { button.disabled = true; });
      const stamp = ++fxStamp;
      fxTimer = window.setTimeout(() => {
        if (stamp !== fxStamp) return;
        fxTimer = 0;
        show();
      }, waitForCard);
      return;
    }
  }
  const wait = !motionOk() || (!right && !miss) ? 0 : right ? 720 : 320;
  if (wait === 0) {
    advance();
    return;
  }
  document.querySelectorAll("#app button").forEach((button) => { button.disabled = true; });
  const stamp = ++fxStamp;
  fxTimer = window.setTimeout(() => {
    if (stamp !== fxStamp) return;
    fxTimer = 0;
    advance();
  }, wait);
}

function goForward() {
  if (index >= QUESTIONS.length - 1) {
    if (isComplete(state, QUESTIONS)) screen = "results";
    render();
    return;
  }
  index += 1;
  render();
}

function renderResults() {
  const score = scoreState(state, QUESTIONS);
  const missed = missedQuestions(state, QUESTIONS);
  const list = missed.length
    ? el("ol", { class: "missed" }, missed.map((question) => {
      const yours = answerLabel(question, state.answers[question.id].value);
      return el("li", {}, [
        el("p", { class: "miss-prompt" }, question.prompt),
        el("p", {}, `Your answer: ${yours}`),
        el("p", {}, `Correct answer: ${answerLabel(question, question.answer)}`),
        el("p", { class: "explain" }, question.explanation),
      ]);
    }))
    : el("p", {}, "There are no missed scored answers.");
  const written = QUESTIONS.filter((question) => question.kind === "written");
  return el("section", { class: "card", "data-screen": "results", "data-round": setId }, [
    el("div", { class: "results-hero" }, [
      mascot("cheer"),
      el("div", {}, [
        el("p", { class: "eyebrow" }, `${roundLabel} finished`),
        el("h1", {}, `${score.correct} of ${score.total}`),
      ]),
    ]),
    el("p", { class: "lede", "data-score": `${score.correct}/${score.total}` }, score.writtenTotal ? `Scored answers, out of ${score.total}. Written sentences do not change this number.` : `Scored answers, out of ${score.total}.`),
    el("div", { class: "stack" }, [
      el("button", { class: "primary", type: "button", onClick: startPractice }, "Practice these questions"),
      el("button", { class: "secondary learn-it", type: "button", "data-learn": setId, onClick: openLessonsHere }, "Learn it"),
      el("button", { class: "secondary", type: "button", onClick: () => { confirmErase = !confirmErase; render(); } }, "Erase saved score and start over"),
      el("button", { class: "secondary", type: "button", onClick: goHome }, "All subjects"),
    ]),
    confirmErase ? el("div", { class: "confirm" }, [
      el("p", {}, `Erase the saved ${roundLabel} answers on this iPad?`),
      el("div", { class: "row" }, [
        el("button", { class: "secondary", type: "button", onClick: () => { confirmErase = false; render(); } }, "Keep score"),
        el("button", { class: "primary", type: "button", onClick: () => { confirmErase = false; state = blankState(); saveState(); index = 0; screen = "start"; render(); } }, "Erase score"),
      ]),
    ]) : "",
    el("h2", {}, missed.length ? "Missed scored questions" : "Every scored answer was correct"),
    list,
    written.length ? el("h2", {}, "Written responses") : "",
    written.length ? writtenSummary(written) : "",
    written.length ? el("p", {}, "The automatic check looks for a math idea only on the sentences it knows. It does not understand every sentence. If it is not sure, it does not mark the sentence wrong. Other sentences are left for review.") : "",
    written.length ? el("ol", { class: "missed", "data-written-review": "true" }, written.map((question) => {
      const sentence = state.answers[question.id]?.value || "";
      const checked = checkWrittenIdea(question, sentence);
      return el("li", { "data-written-id": question.id }, [
        el("p", { class: "miss-prompt" }, question.prompt),
        el("p", {}, `Your sentence: ${sentence}`),
        el("p", { class: `check check-${checked.status}`, "data-check-status": checked.status }, checked.note),
        el("p", { class: "explain" }, `Example: ${question.example}`),
      ]);
    })) : "",
  ]);
}

function writtenSummary(written) {
  const counts = { match: 0, review: 0, mismatch: 0 };
  for (const question of written) counts[checkWrittenIdea(question, state.answers[question.id]?.value || "").status] += 1;
  return el("p", { "data-written-summary": `${counts.match}/${counts.review}/${counts.mismatch}` }, `Automatic check: ${counts.match} matched, ${counts.review} to read, ${counts.mismatch} not matching.`);
}

function startPractice() {
  practice = { index: 0, picked: "", feedback: null };
  screen = "practice";
  confirmErase = false;
  render();
}

function renderPractice() {
  const question = QUESTIONS[practice.index];
  const score = scoreState(state, QUESTIONS);
  const picked = practice.picked;
  const feedback = practice.feedback;
  if (question.kind === "lesson") {
    return el("section", { class: "card", "data-screen": "practice", "data-round": setId, "data-question-id": question.id, "data-kind": "lesson" }, [
      el("p", { class: "status", "data-connection": "saved" }, `Practice only. Scored result stays ${score.correct} of ${score.total}.`),
      el("p", { class: "count" }, `Practice ${practice.index + 1} of ${QUESTIONS.length}`),
      el("p", { class: "prompt" }, question.prompt),
      figureFor(question),
      el("div", { class: "row" }, [
        el("button", { class: "secondary", type: "button", onClick: () => { screen = "results"; render(); } }, "Back to score"),
        el("button", { class: "primary", type: "button", onClick: nextPractice }, practice.index === QUESTIONS.length - 1 ? "Done" : "Got it"),
      ]),
    ]);
  }
  return el("section", { class: "card", "data-screen": "practice", "data-round": setId, "data-question-id": question.id, "data-kind": question.kind }, [
    el("p", { class: "status", "data-connection": "saved" }, `Practice only. Scored result stays ${score.correct} of ${score.total}.`),
    el("p", { class: "count" }, `Practice ${practice.index + 1} of ${QUESTIONS.length}`),
    el("p", { class: "prompt" }, question.prompt),
    figureFor(question),
    practiceControls(question, picked, Boolean(feedback)),
    feedback ? practiceResult(question, feedback) : "",
    el("div", { class: "row" }, [
      el("button", { class: "secondary", type: "button", onClick: () => { screen = "results"; render(); } }, "Back to score"),
      feedback
        ? el("button", { class: "primary", type: "button", onClick: nextPractice }, practice.index === QUESTIONS.length - 1 ? "Done" : "Next")
        : el("button", { class: "primary", type: "button", "data-submit": "true", disabled: canonical(question, picked) ? null : "true", onClick: () => gradePractice(question) }, "Check practice"),
    ]),
  ]);
}

function practiceResult(question, feedback) {
  const bits = practiceFeedback(question, feedback);
  if (!feedback.written && feedback.correct) bits.push(starBurst());
  const tone = feedback.written ? "" : feedback.correct ? " answer-right" : " answer-miss";
  return el("div", {
    class: `explain${tone}`,
    "data-practice-result": feedback.written ? "example" : feedback.correct ? "right" : "wrong",
  }, bits);
}

function practiceFeedback(question, feedback) {
  if (!feedback.written) {
    return [
      el("p", {}, feedback.correct ? "That's right." : `The answer is ${answerLabel(question, question.answer)}.`),
      el("p", {}, feedback.explanation),
    ];
  }
  const checked = checkWrittenIdea(question, feedback.value);
  return [
    el("p", { class: `check check-${checked.status}`, "data-check-status": checked.status }, checked.note),
    el("p", {}, "Example sentence. Practice does not change the saved sentence."),
    el("p", {}, feedback.explanation),
  ];
}

function practiceControls(question, picked, locked) {
  if (question.kind === "written") return writtenBox(question, picked, locked, true);
  if (question.kind === "words") return wordPicker(question, picked, locked, true);
  if (question.kind === "numeric") {
    return el("div", {}, [
      el("div", { class: "digits", "aria-live": "polite" }, picked || " "),
      locked ? "" : practiceKeypad(),
    ]);
  }
  const choices = question.kind === "true_false"
    ? [{ id: "true", label: "True" }, { id: "false", label: "False" }]
    : question.choices;
  return el("div", { class: "choices" }, choices.map((choice) => el("button", {
    type: "button",
    class: `choice${picked === choice.id ? " selected" : ""}`,
    disabled: locked ? "true" : null,
    onClick: () => { practice.picked = choice.id; render(); },
  }, choice.label)));
}

function practiceKeypad() {
  return el("div", { class: "keypad" }, numberKeys((key) => el("button", {
    type: "button",
    class: key === "delete" ? "key ghost" : "key",
    "aria-label": key === "delete" ? "Delete" : null,
    onClick: () => {
      practice.picked = key === "delete" ? backspaceDigit(practice.picked) : applyDigit(practice.picked, key, digitLimit(QUESTIONS[practice.index]));
      render();
    },
  }, key === "delete" ? "Delete" : key)));
}

function gradePractice(question) {
  const raw = question.kind === "written" ? document.querySelector("textarea.sentence")?.value : practice.picked;
  const result = checkPractice(question, raw);
  if (!result.ok) return;
  practice.feedback = result;
  if (!result.written && result.correct) playCue("right", localStorage);
  else if (!result.written) playCue("miss", localStorage);
  render();
}

function nextPractice() {
  if (practice.index >= QUESTIONS.length - 1) {
    screen = "results";
    render();
    return;
  }
  practice = { index: practice.index + 1, picked: "", feedback: null };
  render();
}

function figureFor(question) {
  if (!question.figure) return "";
  const wrap = el("figure", { class: question.figure === "tenthsLesson" ? "figure tenths-figure" : "figure" });
  wrap.append(drawFigure(question));
  if (question.figureAlt) wrap.append(el("figcaption", { class: "visually-hidden" }, question.figureAlt));
  return wrap;
}

const svgNs = "http://www.w3.org/2000/svg";

function svgEl(name, attrs = {}) {
  const node = document.createElementNS(svgNs, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

// A toy-brick knight: helmet with a plume, armor, shield, and sword.
function mascot(mood) {
  const svg = svgEl("svg", { viewBox: "0 0 120 156", class: "mascot", "aria-hidden": "true", focusable: "false" });
  const line = "#1d2433";
  const steel = "#c3cad8";
  const steelDark = "#8a94a6";
  const skin = "#ffcf33";
  const add = (name, attrs) => svg.append(svgEl(name, { stroke: line, "stroke-width": 2, "stroke-linejoin": "round", ...attrs }));
  const armUp = mood === "hop" || mood === "cheer";
  const look = gymData.knight;

  // Legs and feet
  add("rect", { x: 37, y: 112, width: 21, height: 34, rx: 3, fill: steelDark });
  add("rect", { x: 62, y: 112, width: 21, height: 34, rx: 3, fill: steelDark });
  add("rect", { x: 35, y: 138, width: 24, height: 10, rx: 3, fill: "#3b4354" });
  add("rect", { x: 61, y: 138, width: 24, height: 10, rx: 3, fill: "#3b4354" });
  add("rect", { x: 36, y: 104, width: 48, height: 10, rx: 3, fill: "#3b4354" });

  // Body armor with a crest
  add("path", { d: "M41 64 H79 L86 106 H34 Z", fill: steel });
  add("path", { d: "M50 74 H70 V86 Q70 96 60 100 Q50 96 50 86 Z", fill: BRICK[look.crest][0] });
  add("path", { d: "M60 76 V97 M52 85 H68", fill: "none", stroke: "#ffc928", "stroke-width": 3.5 });

  // Shield arm
  add("path", { d: "M40 70 L27 96", fill: "none", stroke: line, "stroke-width": 15, "stroke-linecap": "round" });
  add("path", { d: "M40 70 L27 96", fill: "none", stroke: steel, "stroke-width": 11, "stroke-linecap": "round" });
  add("path", { d: "M4 80 H36 V100 Q36 118 20 126 Q4 118 4 100 Z", fill: BRICK[look.shield][0] });
  add("path", { d: "M20 82 V123 M6 98 H34", fill: "none", stroke: "#ffc928", "stroke-width": 4 });

  // Neck and head
  add("rect", { x: 51, y: 58, width: 18, height: 8, rx: 2, fill: skin });
  add("rect", { x: 43, y: 28, width: 34, height: 32, rx: 8, fill: skin });
  add("circle", { cx: 53, cy: 45, r: 2.6, fill: line, stroke: "none" });
  add("circle", { cx: 67, cy: 45, r: 2.6, fill: line, stroke: "none" });
  add("path", { d: "M53 52 Q60 58 67 52", fill: "none", "stroke-width": 2.2, "stroke-linecap": "round" });

  // Helmet with nose guard and plume
  add("path", { d: "M56 14 Q50 0 70 2 Q84 4 84 16 Q76 10 66 14 Z", fill: BRICK[look.plume][0] });
  add("path", { d: "M39 52 V30 Q39 11 60 11 Q81 11 81 30 V52 H74 V37 H63 V46 H57 V37 H46 V52 Z", fill: steel });
  add("path", { d: "M39 31 H81", fill: "none", stroke: steelDark, "stroke-width": 3 });

  // Sword arm
  const hand = armUp ? [101, 50] : [95, 98];
  const arm = `M80 70 L${hand[0]} ${hand[1]}`;
  add("path", { d: arm, fill: "none", stroke: line, "stroke-width": 15, "stroke-linecap": "round" });
  add("path", { d: arm, fill: "none", stroke: steel, "stroke-width": 11, "stroke-linecap": "round" });
  const [hx, hy] = hand;
  add("path", { d: `M${hx - 3} ${hy - 6} L${hx} ${hy - 45} L${hx + 3} ${hy - 6} Z`, fill: "#eef1f6" });
  add("rect", { x: hx - 10, y: hy - 9, width: 20, height: 5, rx: 2, fill: "#ffc928" });
  add("rect", { x: hx - 2.5, y: hy - 4, width: 5, height: 14, rx: 2, fill: "#8a5a2b" });
  add("circle", { cx: hx, cy: hy + 1, r: 6.5, fill: skin });
  add("circle", { cx: 27, cy: 98, r: 6.5, fill: skin });
  return el("div", { class: `mascot-wrap${mood === "hop" ? " mascot-cheer" : ""}` }, [svg]);
}

function drawFigure(question) {
  const kind = question.figure;
  if (kind === "tenthsLesson") return tenthsLesson();
  if (kind === "tenthsStrip") return tenthsStrip(question.stripShaded ?? 0, question.stripLabel || "");
  if (kind === "tenthsLine") return tenthsNumberLine(question.lineTenths, Boolean(question.hideLineLabel));
  if (kind === "fractionBar") return fractionBar(question.barParts ?? 2, question.stripShaded ?? 0);
  if (kind === "rect") return labeledRect(question.rectW, question.rectH);
  if (kind === "eighths") return eighthsRect(question.stripShaded ?? 0);
  if (kind === "coordGrid") return coordGrid(question.pointX, question.pointY, question.pointLabel || "A");
  if (kind === "stamps") return stamps();
  if (kind === "tiles5") return tiles5();
  if (kind === "fish") return fish();
  return baskets();
}

function tenthsStrip(shaded, label) {
  const svg = svgEl("svg", { viewBox: "0 0 420 78", role: "img", class: "drawing tenths-strip", "aria-hidden": "true" });
  svg.append(svgEl("rect", { x: 6, y: 14, width: 408, height: 50, rx: 12, fill: "#e8d7b8", stroke: "#5a4630", "stroke-width": 3 }));
  for (let index = 0; index < 10; index += 1) {
    const x = 12 + index * 40;
    svg.append(svgEl("rect", {
      x,
      y: 18,
      width: 36,
      height: 42,
      rx: 7,
      fill: index < shaded ? "#1c8f72" : "#fff7ea",
      stroke: "#5a4630",
      "stroke-width": 2,
    }));
    svg.append(svgEl("circle", {
      cx: x + 18,
      cy: 30,
      r: 5,
      fill: index < shaded ? "#b7e3d4" : "#f3e6cc",
      stroke: "#5a4630",
      "stroke-width": 1.5,
    }));
  }
  const wrap = el("div", { class: "tenths-strip-wrap" }, [svg]);
  if (label) wrap.append(el("p", { class: "tenths-strip-label" }, label));
  return wrap;
}

function tenthsNumberLine(tenths, hideLabel = false) {
  const svg = svgEl("svg", { viewBox: "0 0 440 100", role: "img", class: "drawing tenths-line", "aria-hidden": "true" });
  svg.append(svgEl("line", { x1: 30, y1: 44, x2: 410, y2: 44, stroke: "#243044", "stroke-width": 3, "stroke-linecap": "round" }));
  for (let index = 0; index <= 10; index += 1) {
    const x = 30 + index * 38;
    const tall = index === 0 || index === 5 || index === 10 || (index === tenths && !hideLabel);
    svg.append(svgEl("line", { x1: x, y1: tall ? 28 : 36, x2: x, y2: tall ? 60 : 52, stroke: "#243044", "stroke-width": 2, "stroke-linecap": "round" }));
    const label = index === 0 ? "0" : index === 10 ? "1" : index === 5 ? "0.5" : index === tenths && !hideLabel ? `0.${index}` : "";
    if (label) {
      const node = svgEl("text", { x, y: 84, "text-anchor": "middle", "font-size": "16", fill: "#243044", "font-weight": "700" });
      node.textContent = label;
      svg.append(node);
    }
  }
  if (tenths != null) {
    const x = 30 + tenths * 38;
    svg.append(svgEl("circle", { cx: x, cy: 44, r: 8, fill: "#1c8f72", stroke: "#146b56", "stroke-width": 2 }));
  }
  return svg;
}

function tenthsLesson() {
  return el("div", { class: "tenths-lesson" }, [
    el("div", { class: "tenths-lesson-row" }, [
      tenthsStrip(4, "4/10"),
      el("div", { class: "tenths-also" }, [
        el("p", { class: "tenths-decimal" }, "0.4"),
        el("p", { class: "tenths-also-text" }, "This is also four tenths. Same amount."),
      ]),
    ]),
    tenthsNumberLine(4),
  ]);
}

function fractionBar(parts, shaded) {
  const width = 320 / parts;
  const svg = svgEl("svg", { viewBox: "0 0 340 90", role: "img", class: "drawing", "aria-hidden": "true" });
  for (let index = 0; index < parts; index += 1) {
    svg.append(svgEl("rect", {
      x: 10 + index * width,
      y: 12,
      width,
      height: 66,
      fill: index < shaded ? "#1c8f72" : "#fff7ea",
      stroke: "#243044",
      "stroke-width": 3,
    }));
  }
  return svg;
}

function labeledRect(across, down) {
  const scale = Math.min(220 / across, 130 / down);
  const width = across * scale;
  const height = down * scale;
  const left = 84 + (220 - width) / 2;
  const svg = svgEl("svg", { viewBox: "0 0 320 190", role: "img", class: "drawing", "aria-hidden": "true" });
  svg.append(svgEl("rect", { x: left, y: 12, width, height, rx: 4, fill: "#e5f6f0", stroke: "#243044", "stroke-width": 3 }));
  const bottom = svgEl("text", { x: left + width / 2, y: height + 38, "text-anchor": "middle", "font-size": "20", "font-weight": "700", fill: "#243044" });
  bottom.textContent = `${across} cm`;
  const side = svgEl("text", { x: left - 10, y: 12 + height / 2 + 7, "text-anchor": "end", "font-size": "20", "font-weight": "700", fill: "#243044" });
  side.textContent = `${down} cm`;
  svg.append(bottom, side);
  return svg;
}

function eighthsRect(shaded) {
  const svg = svgEl("svg", { viewBox: "0 0 340 90", role: "img", class: "drawing", "aria-hidden": "true" });
  for (let index = 0; index < 8; index += 1) {
    svg.append(svgEl("rect", {
      x: 10 + index * 40,
      y: 12,
      width: 40,
      height: 66,
      fill: index < shaded ? "#1c8f72" : "#fff7ea",
      stroke: "#243044",
      "stroke-width": 3,
    }));
  }
  return svg;
}

function coordGrid(pointX, pointY, label) {
  const originX = 44;
  const originY = 220;
  const step = 22;
  const max = 8;
  const svg = svgEl("svg", { viewBox: "0 0 260 260", role: "img", class: "drawing", "aria-hidden": "true" });
  for (let index = 0; index <= max; index += 1) {
    const x = originX + index * step;
    const y = originY - index * step;
    svg.append(svgEl("line", { x1: originX, y1: y, x2: originX + max * step, y2: y, stroke: "#eadfce", "stroke-width": 1 }));
    svg.append(svgEl("line", { x1: x, y1: originY, x2: x, y2: originY - max * step, stroke: "#eadfce", "stroke-width": 1 }));
  }
  svg.append(svgEl("line", { x1: originX, y1: originY, x2: originX + max * step + 8, y2: originY, stroke: "#243044", "stroke-width": 2, "stroke-linecap": "round" }));
  svg.append(svgEl("line", { x1: originX, y1: originY, x2: originX, y2: originY - max * step - 8, stroke: "#243044", "stroke-width": 2, "stroke-linecap": "round" }));
  for (let index = 0; index <= max; index += 1) {
    const xLabel = svgEl("text", { x: originX + index * step, y: originY + 18, "text-anchor": "middle", "font-size": "11", fill: "#243044" });
    xLabel.textContent = String(index);
    svg.append(xLabel);
    if (index === 0) continue;
    const yLabel = svgEl("text", { x: originX - 12, y: originY - index * step + 4, "text-anchor": "end", "font-size": "11", fill: "#243044" });
    yLabel.textContent = String(index);
    svg.append(yLabel);
  }
  const cx = originX + pointX * step;
  const cy = originY - pointY * step;
  svg.append(svgEl("circle", { cx, cy, r: 6, fill: "#1c8f72", stroke: "#146b56", "stroke-width": 2 }));
  const pointLabel = svgEl("text", { x: cx + 10, y: cy - 10, "font-size": "16", "font-weight": "700", fill: "#243044" });
  pointLabel.textContent = label;
  svg.append(pointLabel);
  return svg;
}

function stamps() {
  const svg = svgEl("svg", { viewBox: "0 0 300 230", role: "img", class: "drawing" });
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      svg.append(svgEl("rect", {
        x: 24 + col * 70,
        y: 16 + row * 70,
        width: 52,
        height: 52,
        rx: 8,
        fill: "#fff7ea",
        stroke: "#0f6e56",
        "stroke-width": 3,
      }));
    }
  }
  return svg;
}

function tiles5() {
  const svg = svgEl("svg", { viewBox: "0 0 250 250", role: "img", class: "drawing" });
  const size = 34;
  const step = 42;
  const origin = 16;
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      if (col > 0 && col < 4 && row > 0 && row < 4) continue;
      svg.append(svgEl("rect", {
        x: origin + col * step,
        y: origin + row * step,
        width: size,
        height: size,
        rx: 6,
        fill: "#fff7ea",
        stroke: "#1e2430",
        "stroke-width": 2,
      }));
    }
  }
  svg.append(svgEl("rect", {
    x: origin + step - 6,
    y: origin + step - 6,
    width: step * 3 + 4,
    height: step * 3 + 4,
    rx: 12,
    fill: "#f4e2c4",
    stroke: "#c4a574",
    "stroke-width": 2,
  }));
  return svg;
}

function fish() {
  const svg = svgEl("svg", { viewBox: "0 0 320 150", role: "img", class: "drawing" });
  svg.append(svgEl("ellipse", { cx: 70, cy: 70, rx: 28, ry: 14, fill: "#d7ebf5", stroke: "#1e2430", "stroke-width": 3 }));
  svg.append(svgEl("ellipse", { cx: 210, cy: 68, rx: 70, ry: 28, fill: "#d7ebf5", stroke: "#1e2430", "stroke-width": 3 }));
  const small = svgEl("text", { x: 70, y: 130, "text-anchor": "middle", "font-size": 16, fill: "#1e2430" });
  small.textContent = "6 cm";
  const large = svgEl("text", { x: 210, y: 130, "text-anchor": "middle", "font-size": 16, fill: "#1e2430" });
  large.textContent = "4 times as long";
  svg.append(small, large);
  return svg;
}

function baskets() {
  return el("table", { class: "cars" }, [
    el("caption", { class: "visually-hidden" }, "Baskets and apples"),
    el("thead", {}, [el("tr", {}, [el("th", {}, "Baskets"), el("th", {}, "Apples")])]),
    el("tbody", {}, [
      el("tr", {}, [el("td", {}, "1"), el("td", {}, "8")]),
      el("tr", {}, [el("td", {}, "2"), el("td", {}, "16")]),
      el("tr", {}, [el("td", {}, "6"), el("td", {}, "?")]),
    ]),
  ]);
}

function renderLearnMenu() {
  const skills = skillsInQuestions(QUESTIONS);
  return el("section", { class: "card", "data-screen": "learn", "data-set": setId, "data-seen-key": LESSONS_SEEN_KEY }, [
    el("p", { class: "eyebrow" }, roundLabel),
    el("h1", {}, "Learn it"),
    el("p", { class: "lede" }, "Pick a skill. You get a picture example, then one try with hints."),
    el("div", { class: "stack" }, skills.map((skill) => el("button", {
      type: "button",
      class: "secondary learn-skill",
      "data-skill": skill,
      onClick: () => openLesson(skill),
    }, skillTitle(skill)))),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "primary", onClick: closeLearn }, "Back"),
    ]),
  ]);
}

function openLesson(skill) {
  learn = { ...(learn || { back: "learn" }), skill, hint: 0, picked: "", feedback: null };
  screen = "learn-example";
  render();
}

function closeLearn() {
  const back = learn?.back || "start";
  learn = null;
  screen = ["home", "math", "start", "question", "results", "learn-offer"].includes(back) ? back : "start";
  render();
}

function renderLearnExample() {
  const lesson = lessonFor(learn?.skill);
  if (!lesson) return renderLearnMenu();
  return el("section", { class: "card", "data-screen": "learn-example", "data-skill": lesson.skill }, [
    el("p", { class: "eyebrow" }, "Picture example"),
    el("h1", {}, lesson.title),
    el("p", { class: "prompt" }, lesson.example.headline),
    renderLessonVisual(lesson.example.visual),
    el("ol", { class: "lesson-steps" }, lesson.example.steps.map((step) => el("li", {}, step))),
    el("div", { class: "stack" }, [
      el("button", { class: "primary", type: "button", "data-your-turn": "true", onClick: beginYourTurn }, "Your turn"),
      el("button", { class: "secondary", type: "button", onClick: () => { screen = learn.back === "learn-offer" ? "learn-offer" : "learn"; render(); } }, learn.back === "learn-offer" ? "More lessons" : "All skills"),
    ]),
  ]);
}

function beginYourTurn() {
  rememberSeen(localStorage, learn.skill);
  learn.hint = 0;
  learn.picked = "";
  learn.feedback = null;
  screen = "learn-turn";
  render();
}

function renderLearnTurn() {
  const lesson = lessonFor(learn?.skill);
  if (!lesson) return renderLearnMenu();
  const question = lesson.guided.question;
  const hints = lesson.guided.hints.slice(0, learn.hint);
  const feedback = learn.feedback;
  const actions = [];
  if (feedback) {
    if (learn.back === "question") actions.push(el("button", { class: "primary", type: "button", onClick: closeLearn }, "Back to the quiz"));
    else if (learn.back === "results") actions.push(el("button", { class: "primary", type: "button", onClick: closeLearn }, "Back to the score"));
    else if (!isComplete(state, QUESTIONS)) actions.push(el("button", { class: "primary", type: "button", "data-start-questions": "true", onClick: startQuestions }, "Start the questions"));
    else actions.push(el("button", { class: "primary", type: "button", onClick: closeLearn }, "Back"));
    actions.push(el("button", {
      class: "secondary",
      type: "button",
      onClick: () => { screen = learn.back === "learn-offer" ? "learn-offer" : "learn"; render(); },
    }, learn.back === "learn-offer" ? "More lessons" : "All skills"));
  } else {
    actions.push(el("button", {
      class: "secondary",
      type: "button",
      "data-show-hint": "true",
      disabled: learn.hint >= lesson.guided.hints.length ? "true" : null,
      onClick: () => { learn.hint += 1; render(); },
    }, learn.hint >= lesson.guided.hints.length ? "All hints are showing" : "Show a hint"));
    actions.push(el("button", {
      class: "primary",
      type: "button",
      "data-submit": "true",
      disabled: canonical(question, learn.picked) ? null : "true",
      onClick: gradeLearn,
    }, "Check"));
    actions.push(el("button", { class: "secondary", type: "button", onClick: () => { screen = "learn-example"; render(); } }, "See the example"));
  }
  const media = lessonMedia(question);
  const storyFirst = question.visual?.type === "story" || (!question.visual && question.passage);
  return el("section", { class: "card", "data-screen": "learn-turn", "data-skill": lesson.skill, "data-hints": String(learn.hint) }, [
    el("p", { class: "eyebrow" }, "Your turn"),
    el("h1", {}, lesson.title),
    storyFirst ? media : "",
    el("p", { class: "prompt" }, question.prompt),
    storyFirst ? "" : media,
    hints.length ? el("ol", { class: "hint-list" }, hints.map((hint) => el("li", {}, hint))) : "",
    draftControls(question, learn.picked, Boolean(feedback), (value) => { learn.picked = value; render(); }),
    feedback ? practiceResult(question, feedback) : "",
    el("div", { class: "stack" }, actions),
  ]);
}

function gradeLearn() {
  const question = lessonFor(learn.skill).guided.question;
  const result = answerCousin(question, learn.picked);
  if (!result.ok) return;
  learn.feedback = result;
  if (result.correct) playCue("right", localStorage);
  else playCue("miss", localStorage);
  render();
}

function startQuestions() {
  learn = null;
  reteach = null;
  if (isComplete(state, QUESTIONS)) {
    screen = "results";
    render();
    return;
  }
  index = Math.min(nextIndex(state, QUESTIONS), Math.max(QUESTIONS.length - 1, 0));
  screen = "question";
  render();
}

function renderLearnOffer() {
  const unseen = unseenSkills(QUESTIONS, loadSeen(localStorage));
  if (!unseen.length) {
    screen = "question";
    document.body.dataset.screen = "question";
    return renderQuestion();
  }
  const start = el("button", { class: "primary", type: "button", "data-start-questions": "true", onClick: startQuestions }, "Start the questions");
  return el("section", { class: "card", "data-screen": "learn-offer", "data-set": setId }, [
    el("p", { class: "eyebrow" }, roundLabel),
    el("h1", {}, "Learn it first?"),
    el("p", { class: "lede" }, "These skills are new on this iPad. Learn one, or start the questions."),
    start,
    el("div", { class: "stack" }, unseen.map((skill) => el("button", {
      type: "button",
      class: "secondary learn-skill",
      "data-skill": skill,
      onClick: () => openLesson(skill),
    }, `Learn ${skillTitle(skill)}`))),
    el("button", { class: "primary", type: "button", onClick: startQuestions }, "Start the questions"),
  ]);
}

function renderReteach() {
  if (!reteach?.plan) {
    screen = "question";
    return renderQuestion();
  }
  if (reteach.phase === "cousin") return renderCousin();
  const recap = reteach.plan.recap;
  const score = scoreState(state, QUESTIONS);
  return el("section", { class: "card", "data-screen": "reteach", "data-skill": reteach.plan.skill }, [
    el("p", { class: "eyebrow" }, "Let's look again"),
    el("h1", {}, recap.title),
    el("p", { class: "status", "data-score-hold": `${score.correct}/${score.total}` }, "Your score stays the same. This is a quick look back."),
    el("p", { class: "prompt" }, recap.headline),
    renderLessonVisual(recap.visual),
    el("ol", { class: "lesson-steps" }, recap.steps.map((step) => el("li", {}, step))),
    el("div", { class: "stack" }, [
      el("button", { class: "primary", type: "button", "data-reteach-next": "true", onClick: () => { reteach.phase = "cousin"; render(); } }, "Try a similar one"),
    ]),
  ]);
}

function renderCousin() {
  const question = reteach.plan.cousin;
  const score = scoreState(state, QUESTIONS);
  const feedback = reteach.feedback;
  const media = lessonMedia(question);
  const storyFirst = question.visual?.type === "story" || (!question.visual && question.passage);
  return el("section", { class: "card", "data-screen": "cousin", "data-skill": question.skill, "data-kind": question.kind }, [
    el("p", { class: "eyebrow" }, "Similar question"),
    el("p", { class: "status", "data-score-hold": `${score.correct}/${score.total}` }, `Practice only. Scored result stays ${score.correct} of ${score.total}.`),
    storyFirst ? media : "",
    el("p", { class: "prompt" }, question.prompt),
    storyFirst ? "" : media,
    draftControls(question, reteach.picked, Boolean(feedback), (value) => { reteach.picked = value; render(); }),
    feedback ? practiceResult(question, feedback) : "",
    el("div", { class: "stack" }, [
      feedback
        ? el("button", { class: "primary", type: "button", "data-cousin-done": "true", onClick: finishReteach }, "Keep going")
        : el("button", { class: "primary", type: "button", "data-submit": "true", disabled: canonical(question, reteach.picked) ? null : "true", onClick: gradeCousin }, "Check"),
    ]),
  ]);
}

function gradeCousin() {
  const question = reteach.plan.cousin;
  const result = answerCousin(question, reteach.picked);
  if (!result.ok) return;
  reteach.feedback = result;
  if (!result.written && result.correct) playCue("right", localStorage);
  else if (!result.written) playCue("miss", localStorage);
  render();
}

function finishReteach() {
  const next = reteach;
  reteach = null;
  if (next?.goResults) {
    if (next.party) {
      playCue("party", localStorage);
      party = true;
    }
    screen = "results";
    render();
    return;
  }
  index = next?.nextIndex ?? index;
  screen = "question";
  render();
}

function draftControls(question, picked, locked, onPick) {
  if (question.kind === "numeric") {
    return el("div", {}, [
      el("div", { class: "digits", "aria-live": "polite" }, picked || " "),
      locked ? "" : draftKeypad((key) => {
        onPick(key === "delete" ? backspaceDigit(picked) : applyDigit(picked, key));
      }),
    ]);
  }
  const choices = question.kind === "true_false"
    ? [{ id: "true", label: "True" }, { id: "false", label: "False" }]
    : question.choices;
  return el("div", { class: "choices", role: "group", "aria-label": "Answers" }, choices.map((choice) => {
    const pressed = picked === choice.id;
    return el("button", {
      type: "button",
      class: `choice${pressed ? " selected" : ""}`,
      "aria-pressed": pressed ? "true" : "false",
      disabled: locked ? "true" : null,
      onClick: () => { if (!locked) onPick(choice.id); },
    }, choice.label);
  }));
}

function draftKeypad(onType) {
  return el("div", { class: "keypad" }, numberKeys((key) => el("button", {
    type: "button",
    class: key === "delete" ? "key ghost" : "key",
    "aria-label": key === "delete" ? "Delete" : null,
    onClick: () => onType(key),
  }, key === "delete" ? "Delete" : key)));
}

function lessonMedia(question) {
  if (question.visual) return renderLessonVisual(question.visual);
  if (question.passage) return renderLessonVisual({ type: "story", title: "Read", lines: [question.passage], alt: question.passage });
  return "";
}

function renderLessonVisual(visual) {
  if (!visual) return "";
  const wrap = el("figure", { class: "figure lesson-visual", "data-visual": visual.type });
  wrap.append(drawLessonVisual(visual));
  if (visual.alt) wrap.append(el("figcaption", { class: "visually-hidden" }, visual.alt));
  return wrap;
}

function drawLessonVisual(visual) {
  if (visual.type === "groups") return drawGroups(visual);
  if (visual.type === "array") return drawArray(visual);
  if (visual.type === "balance") return drawBalance(visual);
  if (visual.type === "bar") return drawBar(visual);
  if (visual.type === "line") return drawLine(visual);
  if (visual.type === "clock") return drawClock(visual.hour, visual.minute, visual.label);
  if (visual.type === "clocks") return drawClocks(visual);
  if (visual.type === "grid") return drawGrid(visual);
  if (visual.type === "rect") return drawRect(visual);
  if (visual.type === "equation") return drawEquation(visual);
  if (visual.type === "place") return drawPlace(visual);
  if (visual.type === "ladder") return drawLadder(visual);
  if (visual.type === "story") return drawStory(visual);
  return el("div", {});
}

function addStud(svg, x, y, width, height, fill) {
  svg.append(svgEl("rect", { x, y, width, height, rx: Math.max(3, height * 0.18), fill, stroke: "#1c2430", "stroke-width": 2 }));
  const radius = Math.max(2, Math.min(5, height * 0.16));
  svg.append(svgEl("circle", { cx: x + width * 0.32, cy: y + height * 0.32, r: radius, fill: "#fff", opacity: "0.85" }));
  svg.append(svgEl("circle", { cx: x + width * 0.68, cy: y + height * 0.32, r: radius, fill: "#fff", opacity: "0.85" }));
}

function drawGroups(visual) {
  const groups = Math.max(1, visual.groups);
  const each = Math.max(1, visual.each);
  const cols = each <= 8 ? each : 6;
  const studRows = Math.ceil(each / cols);
  const studW = 26;
  const studH = 20;
  const gap = 6;
  const groupW = cols * (studW + gap) + 16;
  const groupH = studRows * (studH + gap) + 16;
  const perRow = Math.min(groups, 4);
  const groupRows = Math.ceil(groups / perRow);
  const width = perRow * (groupW + 12) + 8;
  const height = groupRows * (groupH + 12) + 8;
  const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, class: "drawing", role: "img", "aria-hidden": "true" });
  const fills = ["#c62828", "#1565c0", "#1b7a32", "#f5c400"];
  for (let group = 0; group < groups; group += 1) {
    const gx = 6 + (group % perRow) * (groupW + 12);
    const gy = 6 + Math.floor(group / perRow) * (groupH + 12);
    svg.append(svgEl("rect", { x: gx, y: gy, width: groupW, height: groupH, rx: 12, fill: "#fff", stroke: "#b7b1a6", "stroke-width": 3 }));
    for (let item = 0; item < each; item += 1) {
      addStud(
        svg,
        gx + 8 + (item % cols) * (studW + gap),
        gy + 8 + Math.floor(item / cols) * (studH + gap),
        studW,
        studH,
        fills[group % fills.length],
      );
    }
  }
  return svg;
}

function drawArray(visual) {
  const rows = visual.rows;
  const cols = visual.cols;
  const size = Math.max(16, Math.min(36, Math.floor(380 / cols) - 4));
  const gap = 4;
  const width = cols * (size + gap) + 16;
  const height = rows * (size + gap) + 16;
  const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, class: "drawing", role: "img", "aria-hidden": "true" });
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      addStud(svg, 8 + col * (size + gap), 8 + row * (size + gap), size, size * 0.78, (row + col) % 2 ? "#1565c0" : "#c62828");
    }
  }
  return svg;
}

function drawBalance(visual) {
  const svg = svgEl("svg", { viewBox: "0 0 420 150", class: "drawing", role: "img", "aria-hidden": "true" });
  svg.append(svgEl("rect", { x: 196, y: 36, width: 28, height: 78, rx: 6, fill: "#3e4654" }));
  svg.append(svgEl("rect", { x: 30, y: 22, width: 360, height: 16, rx: 6, fill: "#f5c400", stroke: "#1c2430", "stroke-width": 2 }));
  for (const [x, label] of [[18, visual.left], [222, visual.right]]) {
    svg.append(svgEl("rect", { x, y: 48, width: 180, height: 58, rx: 12, fill: "#fff", stroke: "#1c2430", "stroke-width": 3 }));
    const text = svgEl("text", { x: x + 90, y: 86, "text-anchor": "middle", "font-size": 26, "font-weight": "700", fill: "#1c2430" });
    text.textContent = label;
    svg.append(text);
  }
  const mark = svgEl("text", { x: 210, y: 142, "text-anchor": "middle", "font-size": 28, "font-weight": "700", fill: visual.equal ? "#1b7a32" : "#c62828" });
  mark.textContent = visual.equal ? "=" : "≠";
  svg.append(mark);
  return svg;
}

function drawBar(visual) {
  const parts = visual.parts;
  const svg = svgEl("svg", { viewBox: "0 0 420 110", class: "drawing", role: "img", "aria-hidden": "true" });
  svg.append(svgEl("rect", { x: 8, y: 16, width: 404, height: 54, rx: 12, fill: "#e8d7b8", stroke: "#5a4630", "stroke-width": 3 }));
  const gap = parts > 6 ? 3 : 5;
  const inner = 388 - gap * (parts - 1);
  const cell = inner / parts;
  for (let index = 0; index < parts; index += 1) {
    svg.append(svgEl("rect", {
      x: 16 + index * (cell + gap),
      y: 24,
      width: Math.max(4, cell),
      height: 38,
      rx: 6,
      fill: index < visual.shaded ? "#1565c0" : "#fff",
      stroke: "#1c2430",
      "stroke-width": 2,
    }));
  }
  if (visual.label) {
    const text = svgEl("text", { x: 210, y: 98, "text-anchor": "middle", "font-size": 24, "font-weight": "700", fill: "#1c2430" });
    text.textContent = visual.label;
    svg.append(text);
  }
  return svg;
}

function drawLine(visual) {
  const svg = svgEl("svg", { viewBox: "0 0 420 120", class: "drawing", role: "img", "aria-hidden": "true" });
  svg.append(svgEl("line", { x1: 36, y1: 58, x2: 384, y2: 58, stroke: "#1c2430", "stroke-width": 4 }));
  const span = visual.max - visual.min || 1;
  for (const tick of [visual.min, visual.max]) {
    const x = 36 + ((tick - visual.min) / span) * 348;
    svg.append(svgEl("line", { x1: x, y1: 46, x2: x, y2: 72, stroke: "#1c2430", "stroke-width": 3 }));
    const text = svgEl("text", { x, y: 98, "text-anchor": "middle", "font-size": 20, "font-weight": "700", fill: "#1c2430" });
    text.textContent = String(tick);
    svg.append(text);
  }
  const dotX = 36 + ((visual.dot - visual.min) / span) * 348;
  svg.append(svgEl("circle", { cx: dotX, cy: 58, r: 9, fill: "#c62828", stroke: "#1c2430", "stroke-width": 2 }));
  if (visual.label) {
    const label = svgEl("text", { x: dotX, y: 28, "text-anchor": "middle", "font-size": 20, "font-weight": "700", fill: "#c62828" });
    label.textContent = visual.label;
    svg.append(label);
  }
  return svg;
}

function drawClock(hour, minute, label) {
  const svg = svgEl("svg", { viewBox: "0 0 180 200", class: "drawing clock-face", role: "img", "aria-hidden": "true" });
  svg.append(svgEl("circle", { cx: 90, cy: 86, r: 70, fill: "#fff", stroke: "#1c2430", "stroke-width": 4 }));
  for (const mark of [12, 3, 6, 9]) {
    const angle = (mark / 12) * Math.PI * 2 - Math.PI / 2;
    const text = svgEl("text", {
      x: 90 + Math.cos(angle) * 50,
      y: 86 + Math.sin(angle) * 50 + 6,
      "text-anchor": "middle",
      "font-size": 16,
      "font-weight": "700",
      fill: "#1c2430",
    });
    text.textContent = String(mark);
    svg.append(text);
  }
  svg.append(svgEl("line", {
    x1: 90, y1: 86, x2: 90, y2: 34,
    stroke: "#1565c0", "stroke-width": 4, "stroke-linecap": "round",
    transform: `rotate(${minute * 6} 90 86)`,
  }));
  svg.append(svgEl("line", {
    x1: 90, y1: 86, x2: 90, y2: 48,
    stroke: "#c62828", "stroke-width": 6, "stroke-linecap": "round",
    transform: `rotate(${(hour % 12) * 30 + minute * 0.5} 90 86)`,
  }));
  svg.append(svgEl("circle", { cx: 90, cy: 86, r: 5, fill: "#1c2430" }));
  if (label) {
    const text = svgEl("text", { x: 90, y: 184, "text-anchor": "middle", "font-size": 24, "font-weight": "700", fill: "#1c2430" });
    text.textContent = label;
    svg.append(text);
  }
  return svg;
}

function drawClocks(visual) {
  const wrap = el("div", { class: "clock-row" });
  for (const clock of visual.clocks) wrap.append(drawClock(clock.hour, clock.minute, clock.label));
  return wrap;
}

function drawGrid(visual) {
  const max = visual.max || 8;
  const cell = 32;
  const origin = 36;
  const size = origin + max * cell + 24;
  const svg = svgEl("svg", { viewBox: `0 0 ${size} ${size}`, class: "drawing", role: "img", "aria-hidden": "true" });
  for (let n = 0; n <= max; n += 1) {
    const pos = origin + n * cell;
    svg.append(svgEl("line", { x1: origin, y1: pos, x2: origin + max * cell, y2: pos, stroke: "#d9d3c8", "stroke-width": 2 }));
    svg.append(svgEl("line", { x1: pos, y1: origin, x2: pos, y2: origin + max * cell, stroke: "#d9d3c8", "stroke-width": 2 }));
  }
  svg.append(svgEl("line", { x1: origin, y1: origin + max * cell, x2: origin + max * cell + 10, y2: origin + max * cell, stroke: "#1c2430", "stroke-width": 3 }));
  svg.append(svgEl("line", { x1: origin, y1: origin + max * cell, x2: origin, y2: origin - 10, stroke: "#1c2430", "stroke-width": 3 }));
  for (let n = 0; n <= max; n += 1) {
    const across = svgEl("text", { x: origin + n * cell, y: origin + max * cell + 16, "text-anchor": "middle", "font-size": 12, fill: "#1c2430" });
    across.textContent = String(n);
    const up = svgEl("text", { x: origin - 8, y: origin + (max - n) * cell + 4, "text-anchor": "end", "font-size": 12, fill: "#1c2430" });
    up.textContent = String(n);
    svg.append(across, up);
  }
  const px = origin + visual.x * cell;
  const py = origin + (max - visual.y) * cell;
  svg.append(svgEl("circle", { cx: px, cy: py, r: 7, fill: "#c62828", stroke: "#1c2430", "stroke-width": 2 }));
  const name = svgEl("text", { x: px + 10, y: py - 8, "font-size": 16, "font-weight": "700", fill: "#c62828" });
  name.textContent = visual.label || "A";
  svg.append(name);
  return svg;
}

function drawRect(visual) {
  const cols = visual.cols;
  const rows = visual.rows;
  const cell = Math.max(12, Math.min(32, Math.floor(360 / cols) - 2, Math.floor(200 / rows) - 2));
  const width = cols * cell + 36;
  const height = rows * cell + 36;
  const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, class: "drawing", role: "img", "aria-hidden": "true" });
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      svg.append(svgEl("rect", {
        x: 24 + col * cell,
        y: 8 + row * cell,
        width: cell - 2,
        height: cell - 2,
        fill: "#f5c400",
        stroke: "#1c2430",
        "stroke-width": 1.5,
      }));
    }
  }
  const across = svgEl("text", { x: 24 + (cols * cell) / 2, y: height - 8, "text-anchor": "middle", "font-size": 16, "font-weight": "700", fill: "#1c2430" });
  across.textContent = String(cols);
  const up = svgEl("text", { x: 12, y: 8 + (rows * cell) / 2, "text-anchor": "middle", "font-size": 16, "font-weight": "700", fill: "#1c2430" });
  up.textContent = String(rows);
  svg.append(across, up);
  return svg;
}

function drawEquation(visual) {
  const card = el("div", { class: "equation-card" });
  for (const line of visual.lines) card.append(el("p", { class: "equation-line" }, line));
  return card;
}

function drawPlace(visual) {
  const card = el("div", { class: "equation-card" });
  card.append(el("p", { class: "equation-line" }, visual.number));
  card.append(el("p", {}, `Look at the ${visual.place} place.`));
  return card;
}

function drawLadder(visual) {
  const svg = svgEl("svg", { viewBox: "0 0 360 190", class: "drawing", role: "img", "aria-hidden": "true" });
  const colors = ["#1565c0", "#f5c400", "#c62828"];
  visual.words.forEach((word, index) => {
    const bar = 46 + index * 30;
    const y = 150 - bar;
    svg.append(svgEl("rect", { x: 24 + index * 114, y, width: 96, height: bar, rx: 8, fill: colors[index % colors.length], stroke: "#1c2430", "stroke-width": 2 }));
    const text = svgEl("text", { x: 72 + index * 114, y: 176, "text-anchor": "middle", "font-size": word.length > 9 ? 12 : 16, "font-weight": "700", fill: "#1c2430" });
    text.textContent = word;
    svg.append(text);
  });
  return svg;
}

function drawStory(visual) {
  const card = el("div", { class: "story-card" });
  if (visual.title) card.append(el("p", { class: "story-title" }, visual.title));
  for (const line of visual.lines || []) card.append(storyParagraph(line, visual.mark));
  return card;
}

function storyParagraph(line, mark) {
  const paragraph = el("p", {});
  if (!mark || !line.includes(mark)) {
    paragraph.append(line);
    return paragraph;
  }
  const start = line.indexOf(mark);
  paragraph.append(line.slice(0, start));
  paragraph.append(el("mark", { class: "story-mark" }, mark));
  paragraph.append(line.slice(start + mark.length));
  return paragraph;
}

document.addEventListener("keydown", (event) => {
  if (screen === "sprint" && sprint && !event.metaKey && !event.ctrlKey && !event.altKey) {
    if (/^\d$/.test(event.key)) sprintPress(event.key);
    else if (event.key === "Backspace") sprintPress("delete");
    return;
  }
  if (screen !== "gym" || !gym || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === "Enter") {
    event.preventDefault();
    if (gym.feedback?.done) gymNext();
    else gymCheck();
    return;
  }
  if (gym.question.kind !== "numeric") return;
  if (/^\d$/.test(event.key)) gymType(event.key);
  else if (event.key === "Backspace") gymType("delete");
});

initAccount();
render();

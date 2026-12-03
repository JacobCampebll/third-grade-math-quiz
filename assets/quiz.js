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
  isComplete,
  loadQuizState,
  missedQuestions,
  nextIndex,
  recordFirstAnswer,
  saveQuizState,
  scoreState,
  setDraft,
} from "./grade.js?v=study5";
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
import { playCue, soundsEnabled, writeSoundPref } from "./fun.js?v=study8";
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
} from "./lessons.js?v=study9";

const SETS = {
  r1: { id: "r1", subject: "Math", title: "Math quiz", eyebrow: "Round 1", storageKey: "g3-math-quiz-v1", questions: ROUND1, intro: "24 questions about multiplication. No timer. One question at a time.", passage: "" },
  r2: { id: "r2", subject: "Math", title: "Math quiz", eyebrow: "Round 2", storageKey: "g3-math-quiz-r2", questions: ROUND2, intro: "24 questions. 21 are scored, and 3 ask for a sentence. No timer.", passage: "" },
  r3: { id: "r3", subject: "Math", title: "Math quiz", eyebrow: "Round 3", storageKey: "g3-math-quiz-r3", questions: ROUND3, intro: "Mixed practice with missing numbers, true or false, and two stories. 20 are scored, and 3 ask for a sentence.", passage: "" },
  r4: { id: "r4", subject: "Math", title: "Math quiz", eyebrow: "Round 4", storageKey: "g3-math-quiz-r4", questions: ROUND4, intro: "A short tenths lesson, then 21 scored questions and 3 sentences for review. More than half of the scored questions are about tenths.", passage: "" },
  reading: { id: "reading", subject: "Reading", title: "Reading", eyebrow: "Reading", storageKey: "g3-reading-hw9", questions: READING, intro: "Read the passage, then answer. 16 are scored, and 3 ask for a sentence.", passage: PASSAGE, passageTitle: PASSAGE_TITLE },
  vocab: { id: "vocab", subject: "Vocabulary", title: "Vocabulary", eyebrow: "Vocabulary", storageKey: "g3-vocab-hw9", questions: VOCAB, intro: "Context clues, word parts, and strong words. 16 are scored, and 3 ask for a sentence.", passage: "" },
};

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
    el("p", { class: "streak-flame", "aria-hidden": "true" }, "★"),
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
  const score = scoreState(state, QUESTIONS);
  const colors = ["#c62828", "#f5c400", "#1565c0", "#1b7a32", "#f4f7fb", "#e07a2f"];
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
      el("span", { class: "celebrate-label" }, "You built the whole set!"),
      el("span", { class: "celebrate-number" }, `${score.correct} of ${score.total}`),
      streakLine ? el("span", { class: "celebrate-streak" }, streakLine) : "",
      el("span", { class: "celebrate-hint" }, "Tap to keep going"),
    ]),
    ...bits,
  ]);
}

function renderHome() {
  const childName = readActiveProfile(localStorage)?.first_name || "";
  return el("section", { class: "card", "data-screen": "home" }, [
    el("div", { class: "home-banner" }, [
      mascot("hop"),
      el("div", {}, [
        el("p", { class: "eyebrow" }, "Grade 3"),
        el("h1", {}, "Build time!"),
      ]),
    ]),
    el("p", { class: "lede" }, "Pick a build. Each one saves on its own on this iPad."),
    childName ? el("p", { class: "hint", "data-active-child": "true" }, `This iPad is for ${childName}.`) : "",
    soundButton(),
    streakBadge(),
    el("div", { class: "cards" }, [
      subjectTile({
        subject: "math",
        fun: "Castle towers",
        name: "Math",
        art: "castle",
        note: "Rounds 1, 2, 3, and 4",
        onClick: () => { screen = "math"; render(); },
      }),
      el("div", { class: "set-area", "data-set-area": "reading" }, [
        subjectTile({
          subject: "reading",
          fun: "Quest scroll",
          name: "Reading",
          art: "scroll",
          note: peek(SETS.reading),
          onClick: () => openSet(SETS.reading),
        }),
        learnItButton(SETS.reading, "home"),
      ]),
      el("div", { class: "set-area", "data-set-area": "vocab" }, [
        subjectTile({
          subject: "vocab",
          fun: "Star words",
          name: "Vocabulary",
          art: "stars",
          note: peek(SETS.vocab),
          onClick: () => openSet(SETS.vocab),
        }),
        learnItButton(SETS.vocab, "home"),
      ]),
    ]),
  ]);
}

const ROUND_LOOK = {
  r1: { fun: "Castle gate", art: "castle" },
  r2: { fun: "Drawbridge", art: "bridge" },
  r3: { fun: "Watchtower", art: "tower" },
  r4: { fun: "Star tenths", art: "stars" },
};

function subjectTile({ subject, roundId, fun, name, art, note, onClick }) {
  const attrs = { type: "button", class: "subject", onClick };
  if (roundId) attrs["data-round-id"] = roundId;
  else attrs["data-subject"] = subject;
  return el("button", attrs, [
    buildArt(art),
    el("span", { class: "subject-fun" }, fun),
    el("span", { class: "subject-name" }, name),
    el("span", { class: "subject-note" }, note),
  ]);
}

function buildArt(kind) {
  return el("span", { class: `build build-${kind}`, "aria-hidden": "true" }, [
    el("span", { class: "build-brick b0" }),
    el("span", { class: "build-brick b1" }),
    el("span", { class: "build-brick b2" }),
    el("span", { class: "build-brick b3" }),
  ]);
}

function soundButton() {
  const on = soundsEnabled(localStorage);
  return el("button", {
    type: "button",
    class: "sound-toggle",
    "aria-pressed": on ? "true" : "false",
    "aria-label": on ? "Sounds on" : "Sounds off",
    onClick: () => {
      writeSoundPref(localStorage, !on);
      if (!on) playCue("tap", localStorage);
      render();
    },
  }, on ? "Sounds on" : "Sounds off");
}

function renderMath() {
  return el("section", { class: "card", "data-screen": "math" }, [
    el("p", { class: "eyebrow" }, "Math"),
    el("h1", {}, "Choose a tower"),
    el("p", {}, "Older rounds stay saved. Starting Round 4 does not erase them."),
    el("div", { class: "cards" }, [SETS.r1, SETS.r2, SETS.r3, SETS.r4].map((set) => el("div", { class: "set-area", "data-set-area": set.id }, [
      subjectTile({
        roundId: set.id,
        fun: ROUND_LOOK[set.id].fun,
        name: set.eyebrow,
        art: ROUND_LOOK[set.id].art,
        note: peek(set),
        onClick: () => openSet(set),
      }),
      learnItButton(set, "math"),
    ]))),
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
  box.append(el("p", {}, passageText));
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
  practice = null;
  confirmErase = false;
  parentUnlocked = false;
  party = false;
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
    parentStreakLine(),
    report.weeks.length ? trendChart(report) : el("p", {}, "No saved scores yet."),
    el("div", { class: "table-wrap" }, [progressTable(report.rows)]),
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
    if (view.childName) body.push(el("p", { "data-using-child": "true" }, `This iPad is for ${view.childName}.`));
    else body.push(el("p", {}, "Add a first name. That is the child who practices on this iPad."));
    if (account.listError) body.push(el("p", { class: "account-note", "data-account-error": "true" }, account.listError));
    body.push(el("div", { class: "stack" }, account.profiles.map((profile) => {
      const using = view.childName && readActiveProfile(localStorage)?.id === profile.id;
      if (account.confirmRemoveId === profile.id) {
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
        }, using ? `${profile.first_name} · this iPad` : `Use ${profile.first_name}`),
        el("button", { type: "button", class: "text-button", onClick: () => { account.confirmRemoveId = profile.id; paintAccount(); } }, "Remove"),
      ]);
    })));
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
  if (!account.client || account.busy) return;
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
  document.title = screen === "home" || screen === "math" ? "Grade 3 study" : `${setTitle} · ${roundLabel}`;
  document.body.dataset.round = setId || "home";
  document.body.dataset.screen = screen;
  const theme = document.querySelector('meta[name="theme-color"]');
  if (theme) theme.setAttribute("content", screen === "pin" || screen === "parent" ? "#efeae2" : "#3e4654");
  app.replaceChildren();
  const shell = el("main", { class: "shell" });
  if (screen === "home") shell.append(renderHome());
  else if (screen === "math") shell.append(renderMath());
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
  if (party && screen === "results") shell.append(renderParty());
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
      soundButton(),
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
  const next = key === "delete" ? backspaceDigit(current) : applyDigit(current, key);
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
      practice.picked = key === "delete" ? backspaceDigit(practice.picked) : applyDigit(practice.picked, key);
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

function mascot(mood) {
  const svg = svgEl("svg", { viewBox: "0 0 120 156", class: "mascot", "aria-hidden": "true", focusable: "false" });
  const add = (name, attrs) => svg.append(svgEl(name, attrs));
  const armUp = mood === "hop" || mood === "cheer";
  add("path", { d: "M32 82 L16 132 L60 118 L104 132 L88 82 Z", fill: "#243056" });
  add("rect", { x: 38, y: 116, width: 18, height: 26, rx: 4, fill: "#1565c0" });
  add("rect", { x: 64, y: 116, width: 18, height: 26, rx: 4, fill: "#1565c0" });
  add("rect", { x: 34, y: 138, width: 24, height: 10, rx: 3, fill: "#1a1a1a" });
  add("rect", { x: 62, y: 138, width: 24, height: 10, rx: 3, fill: "#1a1a1a" });
  add("rect", { x: 34, y: 74, width: 52, height: 46, rx: 6, fill: "#c62828" });
  add("circle", { cx: 50, cy: 88, r: 5, fill: "#ffd7d4", stroke: "#8e1616", "stroke-width": 1.5 });
  add("circle", { cx: 70, cy: 88, r: 5, fill: "#ffd7d4", stroke: "#8e1616", "stroke-width": 1.5 });
  add("polygon", { points: "60,98 63,106 72,106 65,111 68,120 60,114 52,120 55,111 48,106 57,106", fill: "#f5c400" });
  add("rect", { x: 16, y: 80, width: 16, height: 34, rx: 4, fill: "#f0b8a0" });
  add("rect", { x: 16, y: 108, width: 16, height: 12, rx: 3, fill: "#f0b8a0" });
  if (armUp) {
    add("rect", { x: 90, y: 40, width: 14, height: 40, rx: 4, fill: "#f0b8a0" });
    add("rect", { x: 88, y: 30, width: 16, height: 14, rx: 3, fill: "#f0b8a0" });
  } else {
    add("rect", { x: 88, y: 80, width: 16, height: 34, rx: 4, fill: "#f0b8a0" });
    add("rect", { x: 88, y: 108, width: 16, height: 12, rx: 3, fill: "#f0b8a0" });
  }
  add("rect", { x: 34, y: 24, width: 52, height: 46, rx: 8, fill: "#8fd4f8", stroke: "#1a1a1a", "stroke-width": 2 });
  add("rect", { x: 36, y: 12, width: 12, height: 14, rx: 2, fill: "#d5dbe6" });
  add("rect", { x: 54, y: 8, width: 12, height: 18, rx: 2, fill: "#eef2f8" });
  add("rect", { x: 72, y: 12, width: 12, height: 14, rx: 2, fill: "#d5dbe6" });
  add("rect", { x: 46, y: 38, width: 8, height: 10, rx: 2, fill: "#1a1a1a" });
  add("rect", { x: 66, y: 38, width: 8, height: 10, rx: 2, fill: "#1a1a1a" });
  add("path", { d: "M48 56 Q60 66 72 56", fill: "none", stroke: "#1a1a1a", "stroke-width": 2.5, "stroke-linecap": "round" });
  return el("div", { class: `mascot-wrap${mood === "hop" ? " mascot-cheer" : ""}` }, [svg]);
}

function drawFigure(question) {
  const kind = question.figure;
  if (kind === "tenthsLesson") return tenthsLesson();
  if (kind === "tenthsStrip") return tenthsStrip(question.stripShaded ?? 0, question.stripLabel || "");
  if (kind === "tenthsLine") return tenthsNumberLine(question.lineTenths);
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

function tenthsNumberLine(tenths) {
  const svg = svgEl("svg", { viewBox: "0 0 440 100", role: "img", class: "drawing tenths-line", "aria-hidden": "true" });
  svg.append(svgEl("line", { x1: 30, y1: 44, x2: 410, y2: 44, stroke: "#243044", "stroke-width": 3, "stroke-linecap": "round" }));
  for (let index = 0; index <= 10; index += 1) {
    const x = 30 + index * 38;
    const tall = index === 0 || index === 5 || index === 10 || index === tenths;
    svg.append(svgEl("line", { x1: x, y1: tall ? 28 : 36, x2: x, y2: tall ? 60 : 52, stroke: "#243044", "stroke-width": 2, "stroke-linecap": "round" }));
    const label = index === 0 ? "0" : index === 10 ? "1" : index === 5 ? "0.5" : index === tenths ? `0.${index}` : "";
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

initAccount();
render();

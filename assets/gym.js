// Saved state and rules for the Brain Gym: levels, stars, ranks, the daily
// plan, and the word boxes. Everything here is plain data in local storage.

export const GYM_KEY = "g3-gym-v1";
export const MAX_LEVEL = 6;
export const START_LEVEL = 2;
export const UP_AFTER = 3;
export const DOWN_AFTER = 3;
export const STARS_FIRST_TRY = 3;
export const STARS_SECOND_TRY = 1;
export const DAILY_BONUS = 5;
export const DAILY_MATH = 8;
export const DAILY_WORDS = 2;
export const MASTERED_BOX = 3;
export const TOP_BOX = 4;
export const KEEP_DAYS = 70;

export const RANKS = [
  { stars: 0, name: "Rookie", icon: "🌱" },
  { stars: 30, name: "Explorer", icon: "🧭" },
  { stars: 80, name: "Pathfinder", icon: "🥾" },
  { stars: 150, name: "Problem Solver", icon: "🔧" },
  { stars: 250, name: "Brainiac", icon: "🧠" },
  { stars: 400, name: "Whiz", icon: "⚡" },
  { stars: 600, name: "Mastermind", icon: "🎩" },
  { stars: 850, name: "Genius", icon: "💡" },
  { stars: 1150, name: "Legend", icon: "🏆" },
  { stars: 1500, name: "Grand Master", icon: "👑" },
  { stars: 2000, name: "Galaxy Brain", icon: "🌌" },
];

export function blankGym() {
  return { tracks: {}, words: {}, stars: 0, sessions: 0, dailyDone: "", sprintBest: 0, sprintPlays: 0, days: {} };
}

function wholeNumber(value, fallback = 0) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

function isDay(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function cleanTrack(raw) {
  const level = wholeNumber(raw?.level, START_LEVEL);
  return {
    level: Math.min(MAX_LEVEL, Math.max(1, level || START_LEVEL)),
    run: wholeNumber(raw?.run),
    slips: wholeNumber(raw?.slips),
    right: wholeNumber(raw?.right),
    total: wholeNumber(raw?.total),
    best: Math.min(MAX_LEVEL, Math.max(wholeNumber(raw?.best), Math.max(1, level || START_LEVEL))),
    last: isDay(raw?.last) ? raw.last : "",
  };
}

export function sanitizeGym(raw) {
  const gym = blankGym();
  if (!raw || typeof raw !== "object") return gym;
  if (raw.tracks && typeof raw.tracks === "object") {
    for (const [id, track] of Object.entries(raw.tracks)) {
      if (track && typeof track === "object") gym.tracks[id] = cleanTrack(track);
    }
  }
  if (raw.words && typeof raw.words === "object") {
    for (const [word, row] of Object.entries(raw.words)) {
      if (!row || typeof row !== "object") continue;
      gym.words[word] = {
        box: Math.min(TOP_BOX, wholeNumber(row.box)),
        seen: wholeNumber(row.seen),
        last: isDay(row.last) ? row.last : "",
      };
    }
  }
  gym.stars = wholeNumber(raw.stars);
  gym.sessions = wholeNumber(raw.sessions);
  gym.dailyDone = isDay(raw.dailyDone) ? raw.dailyDone : "";
  gym.sprintBest = wholeNumber(raw.sprintBest);
  gym.sprintPlays = wholeNumber(raw.sprintPlays);
  if (raw.days && typeof raw.days === "object") {
    const kept = Object.keys(raw.days).filter((day) => isDay(day) && raw.days[day] && typeof raw.days[day] === "object").sort().slice(-KEEP_DAYS);
    for (const day of kept) gym.days[day] = cleanDay(raw.days[day]);
  }
  return gym;
}

function cleanDay(raw) {
  return {
    q: wholeNumber(raw?.q),
    right: wholeNumber(raw?.right),
    stars: wholeNumber(raw?.stars),
    sessions: wholeNumber(raw?.sessions),
    sprints: wholeNumber(raw?.sprints),
  };
}

// Adds to one day's totals and drops days older than the newest KEEP_DAYS.
function logDay(gym, today, add) {
  if (!isDay(today)) return gym.days || {};
  const days = { ...(gym.days || {}) };
  const row = cleanDay(days[today]);
  for (const key of Object.keys(add)) row[key] += add[key];
  days[today] = row;
  const keys = Object.keys(days).sort();
  for (const old of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete days[old];
  return days;
}

export function loadGym(storage) {
  try {
    return sanitizeGym(JSON.parse(storage.getItem(GYM_KEY) || "null"));
  } catch {
    return blankGym();
  }
}

export function saveGym(storage, gym) {
  storage.setItem(GYM_KEY, JSON.stringify(gym));
}

export function trackState(gym, trackId) {
  return cleanTrack(gym.tracks[trackId]);
}

export function starsFor(tries, solved) {
  if (!solved) return 0;
  return tries <= 1 ? STARS_FIRST_TRY : STARS_SECOND_TRY;
}

// tries is how many checks it took. solved is false when the answer had to be shown.
export function recordAnswer(gym, trackId, { tries, solved }, today) {
  const before = trackState(gym, trackId);
  const track = { ...before, total: before.total + 1, last: today };
  const firstTry = solved && tries <= 1;
  let change = "";
  if (firstTry) {
    track.right += 1;
    track.run += 1;
    if (track.run >= 2) track.slips = 0;
    if (track.run >= UP_AFTER && track.level < MAX_LEVEL) {
      track.level += 1;
      track.run = 0;
      track.slips = 0;
      change = "up";
    }
  } else {
    track.run = 0;
    track.slips += 1;
    if (track.slips >= DOWN_AFTER && track.level > 1) {
      track.level -= 1;
      track.slips = 0;
      change = "down";
    }
  }
  track.best = Math.max(track.best, track.level);
  const stars = starsFor(tries, solved);
  return {
    gym: { ...gym, tracks: { ...gym.tracks, [trackId]: track }, stars: gym.stars + stars, days: logDay(gym, today, { q: 1, right: firstTry ? 1 : 0, stars }) },
    stars,
    change,
    level: track.level,
    from: before.level,
  };
}

export function recordWord(gym, word, { tries, solved }, today) {
  const before = gym.words[word] || { box: 0, seen: 0, last: "" };
  const firstTry = solved && tries <= 1;
  const box = firstTry ? Math.min(TOP_BOX, before.box + 1) : 0;
  const stars = starsFor(tries, solved);
  return {
    gym: {
      ...gym,
      words: { ...gym.words, [word]: { box, seen: before.seen + 1, last: today } },
      stars: gym.stars + stars,
      days: logDay(gym, today, { q: 1, right: firstTry ? 1 : 0, stars }),
    },
    stars,
    box,
    mastered: box >= MASTERED_BOX && before.box < MASTERED_BOX,
  };
}

export function finishSession(gym, { daily }, today) {
  const firstDaily = daily && gym.dailyDone !== today;
  const bonus = firstDaily ? DAILY_BONUS : 0;
  return {
    gym: {
      ...gym,
      sessions: gym.sessions + 1,
      stars: gym.stars + bonus,
      dailyDone: daily ? today : gym.dailyDone,
      days: logDay(gym, today, { sessions: 1, stars: bonus }),
    },
    bonus,
  };
}

// Saves a finished Fact Sprint. stars is what the run earned.
export function recordSprint(gym, score, stars, today = "") {
  const best = Math.max(gym.sprintBest || 0, score);
  return {
    gym: { ...gym, stars: gym.stars + stars, sprintBest: best, sprintPlays: (gym.sprintPlays || 0) + 1, days: logDay(gym, today, { sprints: 1, stars }) },
    newBest: score > (gym.sprintBest || 0) && score > 0,
    best,
  };
}

export function rankFor(stars) {
  let index = 0;
  for (let step = 0; step < RANKS.length; step += 1) {
    if (stars >= RANKS[step].stars) index = step;
  }
  const rank = RANKS[index];
  const next = RANKS[index + 1] || null;
  return {
    index,
    name: rank.name,
    icon: rank.icon,
    floor: rank.stars,
    next: next ? next.stars : null,
    nextName: next ? next.name : "",
    toGo: next ? next.stars - stars : 0,
    fraction: next ? (stars - rank.stars) / (next.stars - rank.stars) : 1,
  };
}

function shuffled(list, rng) {
  const out = list.slice();
  for (let index = out.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rng() * (index + 1));
    [out[index], out[other]] = [out[other], out[index]];
  }
  return out;
}

// Eight math slots: every track once, plus the track that has had the least
// practice a second time. Two word slots sit in the middle and near the end.
export function planDaily(gym, trackIds, rng = Math.random) {
  const order = shuffled(trackIds, rng);
  const leastFirst = order.slice().sort((a, b) => trackState(gym, a).total - trackState(gym, b).total);
  const math = order.slice();
  for (let index = 0; math.length < DAILY_MATH; index += 1) math.push(leastFirst[index % leastFirst.length]);
  const plan = math.slice(0, DAILY_MATH).map((track) => ({ type: "math", track }));
  plan.splice(3, 0, { type: "word" });
  plan.splice(7, 0, { type: "word" });
  return plan;
}

export function planTrack(trackId, count = 8) {
  return Array.from({ length: count }, () => ({ type: "math", track: trackId }));
}

export function planWords(count = 8) {
  return Array.from({ length: count }, () => ({ type: "word" }));
}

// Picks the next word: words still being learned come first, then a new word
// in list order, then an old word for review. skip holds words already used
// in this session.
export function nextWord(gym, bank, skip = [], rng = Math.random) {
  const open = bank.filter((entry) => !skip.includes(entry.word));
  if (!open.length) return bank.length ? bank[Math.floor(rng() * bank.length)] : null;
  const learning = open.filter((entry) => gym.words[entry.word] && gym.words[entry.word].box < MASTERED_BOX);
  const fresh = open.filter((entry) => !gym.words[entry.word]);
  const known = open.filter((entry) => gym.words[entry.word] && gym.words[entry.word].box >= MASTERED_BOX);
  const roll = rng();
  if (known.length && roll < 0.1) return known[Math.floor(rng() * known.length)];
  const wantLearning = learning.length >= 4 || !fresh.length || (learning.length && roll < 0.55);
  if (learning.length && wantLearning) {
    const lowest = Math.min(...learning.map((entry) => gym.words[entry.word].box));
    const pool = learning.filter((entry) => gym.words[entry.word].box === lowest);
    return pool[Math.floor(rng() * pool.length)];
  }
  if (fresh.length) return fresh[0];
  return known[Math.floor(rng() * known.length)];
}

export function wordCounts(gym, bank) {
  let seen = 0;
  let mastered = 0;
  for (const entry of bank) {
    const row = gym.words[entry.word];
    if (!row) continue;
    seen += 1;
    if (row.box >= MASTERED_BOX) mastered += 1;
  }
  return { seen, mastered, total: bank.length };
}

export function gymReport(gym, tracks) {
  return tracks.map((track) => {
    const row = trackState(gym, track.id);
    return {
      id: track.id,
      name: track.name,
      level: row.level,
      working: track.levels?.[row.level - 1] || "",
      right: row.right,
      total: row.total,
      percent: row.total ? Math.round((row.right / row.total) * 100) : null,
      last: row.last,
    };
  });
}

function shiftDay(day, by) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + by)).toISOString().slice(0, 10);
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function span(gym, end, length) {
  const rows = [];
  for (let back = length - 1; back >= 0; back -= 1) {
    const day = shiftDay(end, -back);
    const [year, month, date] = day.split("-").map(Number);
    rows.push({ day, label: WEEKDAYS[new Date(Date.UTC(year, month - 1, date)).getUTCDay()], ...cleanDay(gym.days?.[day]) });
  }
  const sum = (key) => rows.reduce((total, row) => total + row[key], 0);
  const q = sum("q");
  const right = sum("right");
  return {
    rows,
    q,
    right,
    stars: sum("stars"),
    sessions: sum("sessions"),
    sprints: sum("sprints"),
    daysPracticed: rows.filter((row) => row.q + row.sessions + row.sprints > 0).length,
    percent: q ? Math.round((right / q) * 100) : null,
  };
}

// The last 7 days ending today, and the 7 days before that for comparison.
export function weekSummary(gym, today) {
  if (!isDay(today)) return null;
  return { week: span(gym, today, 7), before: span(gym, shiftDay(today, -7), 7) };
}

// Skills with enough answers to judge, weakest first.
export function focusSkills(report, minimum = 6) {
  return report.filter((row) => row.total >= minimum).sort((left, right) => left.percent - right.percent);
}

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
export const REVIEW_LIMIT = 30;
export const BOSS_BONUS = 10;
export const BOSS_QUESTIONS = 5;
export const BOSS_NEED = 4;
export const DINO_PICTURE_IDS = ["hatchlings", "stego", "waving", "triceratops", "plated"];
export const COLOR_PICTURE_IDS = ["decor-ornament", "decor-stocking", "decor-bells", "decor-globe", "decor-train", "santa-candy", "santa-house", "santa-stand", "santa-gifts", "santa-chimney", "animal-cat", "animal-reindeer", "animal-bear", "animal-penguin", "animal-cookie", "easter-cross", "easter-jesus", "easter-bunny", "easter-bunny-egg", "easter-eggs"];

// Colors for the knight's plume, shield, and crest, and the stars that unlock each.
export const KNIGHT_COLORS = [
  { key: "r", name: "Red", stars: 0 },
  { key: "b", name: "Blue", stars: 0 },
  { key: "g", name: "Green", stars: 50 },
  { key: "y", name: "Gold", stars: 150 },
  { key: "p", name: "Purple", stars: 300 },
  { key: "o", name: "Orange", stars: 500 },
  { key: "t", name: "Teal", stars: 800 },
  { key: "k", name: "Shadow", stars: 1200 },
];
export const KNIGHT_PARTS = ["plume", "shield", "crest"];
export const KNIGHT_DEFAULT = { plume: "r", shield: "b", crest: "r" };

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
  return { tracks: {}, words: {}, stars: 0, sessions: 0, dailyDone: "", sprintBest: 0, sprintPlays: 0, days: {}, review: [], read: {}, spell: {}, lesson: {}, boss: { week: "", won: false, wins: 0 }, knight: { ...KNIGHT_DEFAULT }, reward: null, sprintGhost: [], dinos: { done: [] }, colors: { done: [] } };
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
  if (Array.isArray(raw.review)) {
    for (const item of raw.review.slice(-REVIEW_LIMIT)) {
      if (!item || typeof item.track !== "string" || !isDay(item.due)) continue;
      gym.review.push({ track: item.track, level: Math.min(MAX_LEVEL, Math.max(1, wholeNumber(item.level, START_LEVEL) || START_LEVEL)), due: item.due });
    }
  }
  for (const key of ["read", "spell", "lesson"]) {
    if (!raw[key] || typeof raw[key] !== "object") continue;
    for (const [id, row] of Object.entries(raw[key])) {
      if (!row || typeof row !== "object") continue;
      gym[key][id] = { right: wholeNumber(row.right), total: wholeNumber(row.total), last: isDay(row.last) ? row.last : "" };
    }
  }
  if (raw.boss && typeof raw.boss === "object") {
    gym.boss = { week: isDay(raw.boss.week) ? raw.boss.week : "", won: raw.boss.won === true, wins: wholeNumber(raw.boss.wins) };
  }
  if (raw.knight && typeof raw.knight === "object") {
    for (const part of KNIGHT_PARTS) {
      if (KNIGHT_COLORS.some((color) => color.key === raw.knight[part])) gym.knight[part] = raw.knight[part];
    }
  }
  if (raw.reward && typeof raw.reward === "object" && typeof raw.reward.text === "string" && raw.reward.text.trim()) {
    const start = wholeNumber(raw.reward.start);
    gym.reward = { text: raw.reward.text.trim().slice(0, 40), start, target: Math.max(start + 1, wholeNumber(raw.reward.target)) };
  }
  if (Array.isArray(raw.sprintGhost)) {
    gym.sprintGhost = raw.sprintGhost.map((value) => wholeNumber(value)).filter((value) => value <= 60).slice(0, 200).sort((a, b) => a - b);
  }
  if (raw.days && typeof raw.days === "object") {
    const kept = Object.keys(raw.days).filter((day) => isDay(day) && raw.days[day] && typeof raw.days[day] === "object").sort().slice(-KEEP_DAYS);
    for (const day of kept) gym.days[day] = cleanDay(raw.days[day]);
  }
  gym.dinos = cleanDinos(raw.dinos);
  gym.colors = cleanColors(raw.colors);
  return gym;
}

function cleanDone(raw, allowedIds) {
  const allowed = new Set(allowedIds);
  const found = new Set();
  if (raw && typeof raw === "object" && Array.isArray(raw.done)) {
    for (const id of raw.done) {
      if (typeof id === "string" && allowed.has(id)) found.add(id);
    }
  }
  return { done: allowedIds.filter((id) => found.has(id)) };
}

function cleanDinos(raw) {
  return cleanDone(raw, DINO_PICTURE_IDS);
}

function cleanColors(raw) {
  return cleanDone(raw, COLOR_PICTURE_IDS);
}

function shiftDay(day, by) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + by)).toISOString().slice(0, 10);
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
function sameReview(item, track, level) {
  return item.track === track && item.level === level;
}

// A missed kind of question comes back a day later. Missing it again as a
// review pushes it out two days. A first-try answer on a review clears it.
function nextReview(gym, track, level, firstTry, today, isReview) {
  const list = (gym.review || []).filter((item) => !sameReview(item, track, level));
  if (firstTry) return isReview ? list : gym.review || [];
  if (!isDay(today)) return gym.review || [];
  list.push({ track, level, due: shiftDay(today, isReview ? 2 : 1) });
  return list.slice(-REVIEW_LIMIT);
}

export function dueReviews(gym, today, trackId = "") {
  if (!isDay(today)) return [];
  return (gym.review || []).filter((item) => item.due <= today && (!trackId || item.track === trackId));
}

export function recordAnswer(gym, trackId, { tries, solved }, today, options = {}) {
  const before = trackState(gym, trackId);
  const asked = options.level || before.level;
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
    gym: { ...gym, tracks: { ...gym.tracks, [trackId]: track }, review: nextReview(gym, trackId, asked, firstTry, today, Boolean(options.review)), stars: gym.stars + stars, days: logDay(gym, today, { q: 1, right: firstTry ? 1 : 0, stars }) },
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
export function recordSprint(gym, score, stars, today = "", times = []) {
  const best = Math.max(gym.sprintBest || 0, score);
  const newBest = score > (gym.sprintBest || 0) && score > 0;
  const ghost = newBest ? times.map((value) => wholeNumber(value)).filter((value) => value <= 60).sort((a, b) => a - b) : gym.sprintGhost || [];
  return {
    gym: { ...gym, stars: gym.stars + stars, sprintBest: best, sprintPlays: (gym.sprintPlays || 0) + 1, sprintGhost: ghost, days: logDay(gym, today, { sprints: 1, stars }) },
    newBest,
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
export function planDaily(gym, trackIds, rng = Math.random, today = "") {
  const plan = basicDaily(gym, trackIds, rng);
  const due = dueReviews(gym, today).filter((item) => trackIds.includes(item.track)).slice(0, 2);
  const mathSlots = plan.map((slot, index) => (slot.type === "math" ? index : -1)).filter((index) => index >= 0);
  due.forEach((item, index) => {
    plan[mathSlots[index]] = { type: "math", track: item.track, level: item.level, review: true };
  });
  return plan;
}

function basicDaily(gym, trackIds, rng) {
  const order = shuffled(trackIds, rng);
  const leastFirst = order.slice().sort((a, b) => trackState(gym, a).total - trackState(gym, b).total);
  const math = order.slice();
  for (let index = 0; math.length < DAILY_MATH; index += 1) math.push(leastFirst[index % leastFirst.length]);
  const plan = math.slice(0, DAILY_MATH).map((track) => ({ type: "math", track }));
  plan.splice(3, 0, { type: "word" });
  plan.splice(7, 0, { type: "word" });
  return plan;
}

export function planTrack(trackId, count = 8, gym = null, today = "") {
  const plan = Array.from({ length: count }, () => ({ type: "math", track: trackId }));
  const due = gym ? dueReviews(gym, today, trackId).slice(0, 2) : [];
  due.forEach((item, index) => {
    plan[index] = { type: "math", track: trackId, level: item.level, review: true };
  });
  return plan;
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

// Reading Gym and spelling share one shape: right, total, and the last day.
function tally(gym, key, id, { tries, solved }, today) {
  const before = gym[key]?.[id] || { right: 0, total: 0, last: "" };
  const firstTry = solved && tries <= 1;
  const stars = starsFor(tries, solved);
  return {
    gym: {
      ...gym,
      [key]: { ...gym[key], [id]: { right: before.right + (firstTry ? 1 : 0), total: before.total + 1, last: isDay(today) ? today : before.last } },
      stars: gym.stars + stars,
      days: logDay(gym, today, { q: 1, right: firstTry ? 1 : 0, stars }),
    },
    stars,
  };
}

export function recordRead(gym, passageId, outcome, today) {
  return tally(gym, "read", passageId, outcome, today);
}

export function recordSpell(gym, word, outcome, today) {
  return tally(gym, "spell", word, outcome, today);
}

export function recordLesson(gym, id, outcome, today) {
  return tally(gym, "lesson", String(id), outcome, today);
}

// The next passage is the first one never read, in list order. After that,
// the one read longest ago.
export function nextPassage(gym, passages) {
  const fresh = passages.find((passage) => !gym.read?.[passage.id]);
  if (fresh) return fresh;
  return passages.slice().sort((left, right) => (gym.read[left.id].last < gym.read[right.id].last ? -1 : gym.read[left.id].last > gym.read[right.id].last ? 1 : 0))[0] || null;
}

export function readCounts(gym, passages) {
  return { done: passages.filter((passage) => gym.read?.[passage.id]).length, total: passages.length };
}

// Words to spell: ones already met in the Word Gym come first, and the ones
// spelled right least often lead.
export function spellWords(gym, bank, count = 6, rng = Math.random) {
  const met = bank.filter((entry) => gym.words?.[entry.word]);
  const pool = met.length >= count ? met : bank.slice(0, Math.max(count, met.length + count));
  return shuffled(pool, rng)
    .sort((left, right) => (gym.spell?.[left.word]?.right || 0) - (gym.spell?.[right.word]?.right || 0))
    .slice(0, count);
}

// Weeks run Monday to Sunday and are named by their Monday.
export function weekId(today) {
  if (!isDay(today)) return "";
  const [year, month, date] = today.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  return shiftDay(today, -((weekday + 6) % 7));
}

export function bossState(gym, today) {
  const week = weekId(today);
  const won = Boolean(week) && gym.boss?.week === week && gym.boss.won;
  return { week, won, wins: gym.boss?.wins || 0 };
}

// Five questions from the three strongest skills, each one level above
// where that skill is now.
export function planBoss(gym, trackIds) {
  const strongest = trackIds
    .map((id, index) => ({ id, index, level: trackState(gym, id).level }))
    .sort((left, right) => right.level - left.level || left.index - right.index)
    .slice(0, 3);
  return Array.from({ length: BOSS_QUESTIONS }, (_, index) => {
    const pick = strongest[index % strongest.length];
    return { type: "math", track: pick.id, level: Math.min(MAX_LEVEL, pick.level + 1), boss: true };
  });
}

export function recordBoss(gym, solved, today) {
  const week = weekId(today);
  const already = bossState(gym, today).won;
  const won = solved >= BOSS_NEED;
  const firstWin = won && !already;
  const bonus = firstWin ? BOSS_BONUS : 0;
  return {
    gym: {
      ...gym,
      stars: gym.stars + bonus,
      boss: { week: won || already ? week : gym.boss?.week || "", won: won || already, wins: (gym.boss?.wins || 0) + (firstWin ? 1 : 0) },
      days: logDay(gym, today, { stars: bonus }),
    },
    won,
    firstWin,
    bonus,
  };
}

export function knightOptions(stars) {
  return KNIGHT_COLORS.map((color) => ({ ...color, open: stars >= color.stars }));
}

export function setKnight(gym, part, key) {
  const color = KNIGHT_COLORS.find((item) => item.key === key);
  if (!KNIGHT_PARTS.includes(part) || !color || gym.stars < color.stars) return gym;
  return { ...gym, knight: { ...KNIGHT_DEFAULT, ...gym.knight, [part]: key } };
}

// A reward a parent sets: so many more stars from now. An empty text clears it.
export function setReward(gym, text, amount) {
  const label = String(text || "").trim().slice(0, 40);
  const more = Math.min(5000, wholeNumber(amount));
  if (!label || more < 1) return { ...gym, reward: null };
  return { ...gym, reward: { text: label, start: gym.stars, target: gym.stars + more } };
}

export function rewardProgress(gym) {
  const reward = gym.reward;
  if (!reward) return null;
  const need = reward.target - reward.start;
  const have = Math.min(need, Math.max(0, gym.stars - reward.start));
  return { text: reward.text, have, need, done: have >= need, fraction: need ? have / need : 1 };
}

// How many answers the best sprint had by this many seconds in.
export function ghostCount(ghost, elapsed) {
  return (ghost || []).filter((time) => time <= elapsed).length;
}

// Grading and saved progress for the Bible study deck.

import { BIBLE_CARDS, BIBLE_DECK } from "./bible-quiz-data.js";

export { BIBLE_CARDS, BIBLE_DECK };
export const BIBLE_KEY = "g3-bible-v1";
export const BIBLE_CARD_COUNT = BIBLE_CARDS.length;

export function normalizeBibleAnswer(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\.$/, "")
    .trim()
    .toLowerCase();
}

// Number cards compare digits only. Spaces and commas are stripped, then the
// remaining digits are read as a number, so 800, 0800, and 8 00 all match.
// The full-verse card ignores comma, semicolon, period, and similar marks so
// only the words have to match.
export function normalizeStudyAnswer(value, card) {
  let text = normalizeBibleAnswer(value);
  if (card?.numeric) {
    const digits = text.replace(/[\s,]/g, "");
    text = /^\d+$/.test(digits) ? String(Number(digits)) : digits;
  }
  if (card?.loosePunct) text = text.replace(/[.,;:!?]+/g, " ").replace(/\s+/g, " ").trim();
  return text;
}

// Number pad for study cards. Digits accumulate up to 6. Delete drops the last one.
export function appendStudyDigit(draft, key) {
  const text = String(draft ?? "");
  if (key === "delete") return text.slice(0, -1);
  if (text.length >= 6) return text;
  return `${text}${key}`;
}

function acceptedSet(card) {
  const found = new Set();
  const listed = [card?.a, ...(Array.isArray(card?.accept) ? card.accept : [])];
  for (const item of listed) {
    const normal = normalizeStudyAnswer(item, card);
    if (normal) found.add(normal);
  }
  return found;
}

export function gradeBibleCard(card, raw) {
  const answer = normalizeStudyAnswer(raw, card);
  if (!answer) return { ok: false, kind: "empty" };
  if (acceptedSet(card).has(answer)) return { ok: true, kind: "exact" };
  return { ok: false, kind: "miss" };
}

export function gradeBibleOrder(card, built) {
  const wanted = Array.isArray(card?.parts) ? card.parts : [];
  if (!Array.isArray(built) || built.length !== wanted.length || !wanted.length) {
    return { ok: false, kind: "empty" };
  }
  const ok = built.every((part, index) => normalizeBibleAnswer(part) === normalizeBibleAnswer(wanted[index]));
  return { ok, kind: ok ? "exact" : "miss" };
}

export function bibleMode(card, pick) {
  if (card?.type === "true-false") return "bool";
  if (card?.type === "order") return pick ? "pick" : "order";
  if (card?.mode === "pick") return "pick";
  if (pick) return "pick";
  return "type";
}

export function shuffle(list, random = Math.random) {
  const next = list.slice();
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}

export function shuffledChoices(card, random = Math.random) {
  return shuffle([String(card.a), ...card.choices.map(String)], random);
}

export function shuffledParts(parts, random = Math.random) {
  const source = parts.slice();
  let next = shuffle(source, random);
  if (source.length > 1 && next.every((part, index) => part === source[index])) {
    next = next.slice();
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}

export function cardPlace(deck, cardId) {
  const cards = deck?.cards || [];
  const index = cards.findIndex((item) => item.id === cardId);
  return { number: index < 0 ? 1 : index + 1, total: cards.length || 1 };
}

export function bibleCardById(deck, id) {
  return deck?.cards.find((card) => card.id === id) || null;
}

export function requeueBible(queue, cardId) {
  const rest = queue.filter((id) => id !== cardId);
  rest.splice(Math.min(3, rest.length), 0, cardId);
  return rest;
}

export function dealBibleRun(run, card, pick, random = Math.random) {
  const mode = bibleMode(card, pick);
  run.mode = mode;
  run.draft = "";
  run.picked = "";
  run.built = [];
  run.bank = mode === "order" ? shuffledParts(card.parts, random) : [];
  if (mode === "bool") run.choices = ["True", "False"];
  else if (mode === "pick") run.choices = shuffledChoices(card, random);
  else run.choices = [];
  return run;
}

export function startBibleRun(deck, pick, random = Math.random) {
  const run = {
    deckId: deck.id,
    queue: deck.cards.map((card) => card.id),
    current: deck.cards[0]?.id ?? null,
    cleared: [],
    missed: [],
    firstTry: 0,
    phase: "ask",
    draft: "",
    picked: "",
    built: [],
    bank: [],
    choices: [],
    mode: "type",
    result: null,
    done: false,
    flipSeen: false,
    fresh: true,
  };
  if (deck.cards[0]) dealBibleRun(run, deck.cards[0], pick, random);
  return run;
}

export function blankBible() {
  return blankStudy();
}

export function blankStudy() {
  return { decks: {}, pick: false };
}

export function sanitizeStudy(raw, deck) {
  const cards = Array.isArray(deck?.cards) ? deck.cards : [];
  const ids = new Set(cards.map((card) => card.id));
  const decks = {};
  const source = raw && typeof raw === "object" ? raw.decks : null;
  if (source && typeof source === "object") {
    for (const [id, row] of Object.entries(source)) {
      if (id !== deck?.id || !row || typeof row !== "object") continue;
      const mastered = [];
      if (Array.isArray(row.mastered)) {
        for (const cardId of row.mastered) {
          const numberId = typeof cardId === "number" ? cardId : Number(cardId);
          if (ids.has(numberId) && !mastered.includes(numberId)) mastered.push(numberId);
        }
      }
      const best = Math.min(cards.length, Math.max(0, Math.floor(Number(row.best)) || 0));
      decks[id] = { best, mastered };
    }
  }
  return { decks, pick: raw?.pick === true };
}

export function sanitizeBible(raw) {
  return sanitizeStudy(raw, BIBLE_DECK);
}

export function loadStudy(storage, key, deck) {
  try {
    return sanitizeStudy(JSON.parse(storage.getItem(key) || "null"), deck);
  } catch {
    return blankStudy();
  }
}

export function saveStudy(storage, key, deck, progress) {
  storage.setItem(key, JSON.stringify(sanitizeStudy(progress, deck)));
}

export function loadBible(storage) {
  return loadStudy(storage, BIBLE_KEY, BIBLE_DECK);
}

export function saveBible(storage, progress) {
  saveStudy(storage, BIBLE_KEY, BIBLE_DECK, progress);
}

export function studyMasteredCount(progress, deckId) {
  return progress?.decks?.[deckId]?.mastered.length || 0;
}

export function bibleMasteredCount(progress) {
  return studyMasteredCount(progress, BIBLE_DECK.id);
}

export function rememberStudy(progress, deck, cardId, firstTry) {
  const next = sanitizeStudy(progress, deck);
  const cards = Array.isArray(deck?.cards) ? deck.cards : [];
  if (!cards.some((card) => card.id === cardId)) {
    return { progress: next, star: false };
  }
  const row = next.decks[deck.id] || { best: 0, mastered: [] };
  const star = !row.mastered.includes(cardId);
  const mastered = star ? row.mastered.concat(cardId) : row.mastered.slice();
  const best = Math.max(row.best, Math.max(0, Math.floor(Number(firstTry)) || 0));
  next.decks[deck.id] = { best, mastered };
  return { progress: next, star };
}

export function rememberBible(progress, deckId, cardId, firstTry) {
  if (deckId !== BIBLE_DECK.id) {
    return { progress: sanitizeBible(progress), star: false };
  }
  return rememberStudy(progress, BIBLE_DECK, cardId, firstTry);
}

export function saveStudyPick(progress, deck, on) {
  const next = sanitizeStudy(progress, deck);
  next.pick = on === true;
  return next;
}

export function saveBiblePick(progress, on) {
  return saveStudyPick(progress, BIBLE_DECK, on);
}

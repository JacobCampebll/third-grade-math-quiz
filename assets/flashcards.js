// Grading and saved progress for flash cards.

import { FLASH_DECKS } from "./flashcards-data.js";

export { FLASH_DECKS };
export const FLASH_KEY = "g3-flash-v1";
export const FLASH_CARD_COUNT = FLASH_DECKS.reduce((sum, deck) => sum + deck.cards.length, 0);

const EQUATION = /^(\d+)x(\d+)=(\d+)$/;

export function deckById(id) {
  return FLASH_DECKS.find((deck) => deck.id === id) || null;
}

export function cardById(deck, id) {
  return deck?.cards.find((card) => card.id === id) || null;
}

export function normalizeAnswer(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[×✕✖*]/g, "x")
    .replace(/≠/g, "!=")
    .replace(/\s+/g, "");
}

function equationParts(value) {
  const match = EQUATION.exec(normalizeAnswer(value));
  if (!match) return null;
  return { a: Number(match[1]), b: Number(match[2]), product: Number(match[3]) };
}

function acceptedSet(card) {
  const found = new Set();
  for (const item of card.accept?.length ? card.accept : [card.a]) {
    const normal = normalizeAnswer(item);
    if (!normal) continue;
    found.add(normal);
    const parts = equationParts(normal);
    if (parts) found.add(`${parts.b}x${parts.a}=${parts.product}`);
  }
  return found;
}

// exact: full credit. product: the number is right, and the equation is still shown.
export function gradeCard(deck, card, raw) {
  const answer = normalizeAnswer(raw);
  if (!answer) return { ok: false, kind: "empty" };
  if (acceptedSet(card).has(answer)) return { ok: true, kind: "exact" };
  const canonical = equationParts(card.a);
  const wantsEquation = deck?.kind === "equation" || deck?.kind === "array";
  if (wantsEquation && canonical && answer === String(canonical.product)) {
    return { ok: true, kind: "product" };
  }
  return { ok: false, kind: "miss" };
}

export function prettyMath(value) {
  return String(value ?? "")
    .replace(/[×✕✖*]/g, "x")
    .replace(/(\d)x(\d)/gi, "$1 × $2")
    .replace(/=/g, " = ")
    .replace(/\+/g, " + ")
    .replace(/\s+/g, " ")
    .trim();
}

export function arrayCells(card) {
  const rows = card?.rows || 0;
  const cols = card?.cols || 0;
  const cells = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) cells.push({ row, col });
  }
  return cells;
}

export function repeatedGroups(card) {
  const match = String(card?.addition || card?.q || "").match(/(\d+(?:\s*\+\s*\d+)+)/);
  if (!match) return null;
  const parts = match[1].split("+").map((part) => Number(part.trim()));
  if (!parts.length || parts.some((part) => !Number.isInteger(part))) return null;
  return { each: parts[0], groups: parts.length };
}

export function choiceList(card) {
  const correct = String(card.a);
  const extras = (card.choices || []).map(String).filter((choice) => normalizeAnswer(choice) !== normalizeAnswer(correct));
  const all = [correct, ...extras].slice(0, 4);
  return all
    .map((label, index) => ({ label, rank: ((card.id.length + index * 5) * 13 + index) % 11 }))
    .sort((left, right) => left.rank - right.rank || left.label.localeCompare(right.label))
    .map((item) => item.label);
}

export function cardPlace(deck, cardId) {
  const cards = deck?.cards || [];
  const index = cards.findIndex((item) => item.id === cardId);
  return { number: index < 0 ? 1 : index + 1, total: cards.length || 1 };
}

export function requeue(queue, cardId) {
  const rest = queue.filter((id) => id !== cardId);
  rest.splice(Math.min(3, rest.length), 0, cardId);
  return rest;
}

export function blankFlash() {
  return { decks: {}, pick: false };
}

function knownCards() {
  return new Map(FLASH_DECKS.map((deck) => [deck.id, new Set(deck.cards.map((card) => card.id))]));
}

export function sanitizeFlash(raw) {
  const known = knownCards();
  const decks = {};
  const source = raw && typeof raw === "object" ? raw.decks : null;
  if (source && typeof source === "object") {
    for (const [id, row] of Object.entries(source)) {
      const ids = known.get(id);
      if (!ids || !row || typeof row !== "object") continue;
      const mastered = [];
      if (Array.isArray(row.mastered)) {
        for (const cardId of row.mastered) {
          if (ids.has(cardId) && !mastered.includes(cardId)) mastered.push(cardId);
        }
      }
      const deck = FLASH_DECKS.find((item) => item.id === id);
      const best = Math.min(deck.cards.length, Math.max(0, Math.floor(Number(row.best)) || 0));
      decks[id] = { best, mastered };
    }
  }
  return { decks, pick: raw?.pick === true };
}

export function loadFlash(storage) {
  try {
    return sanitizeFlash(JSON.parse(storage.getItem(FLASH_KEY) || "null"));
  } catch {
    return blankFlash();
  }
}

export function saveFlash(storage, progress) {
  storage.setItem(FLASH_KEY, JSON.stringify(sanitizeFlash(progress)));
}

export function masteredCount(progress) {
  return FLASH_DECKS.reduce((sum, deck) => sum + (progress?.decks?.[deck.id]?.mastered.length || 0), 0);
}

export function rememberCard(progress, deckId, cardId, firstTry) {
  const next = sanitizeFlash(progress);
  const deck = deckById(deckId);
  if (!deck || !deck.cards.some((card) => card.id === cardId)) return { progress: next, star: false };
  const row = next.decks[deckId] || { best: 0, mastered: [] };
  const star = !row.mastered.includes(cardId);
  const mastered = star ? row.mastered.concat(cardId) : row.mastered.slice();
  const best = Math.max(row.best, Math.max(0, Math.floor(Number(firstTry)) || 0));
  next.decks[deckId] = { best, mastered };
  return { progress: next, star };
}

export function savePick(progress, on) {
  const next = sanitizeFlash(progress);
  next.pick = on === true;
  return next;
}

export function startRun(deck) {
  return {
    deckId: deck.id,
    queue: deck.cards.map((card) => card.id),
    current: deck.cards[0]?.id || "",
    cleared: [],
    missed: [],
    firstTry: 0,
    phase: "ask",
    draft: "",
    result: null,
    fixing: false,
    correction: "",
    done: false,
  };
}

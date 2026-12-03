import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FLASH_DECKS } from "../assets/flashcards-data.js";
import {
  FLASH_CARD_COUNT,
  arrayCells,
  cardPlace,
  gradeCard,
  normalizeAnswer,
  requeue,
} from "../assets/flashcards.js";

test("five decks hold 120 cards and every card has a question and an answer", () => {
  assert.equal(FLASH_DECKS.length, 5);
  const cards = FLASH_DECKS.flatMap((deck) => deck.cards);
  assert.equal(cards.length, 120);
  assert.equal(FLASH_CARD_COUNT, 120);
  assert.equal(new Set(cards.map((card) => card.id)).size, 120);
  for (const card of cards) {
    assert.equal(typeof card.q, "string");
    assert.ok(card.q.length > 8, card.id);
    assert.ok(card.a !== undefined && String(card.a).length > 0, card.id);
    assert.doesNotMatch(card.q, /\bsum\b/i, card.id);
  }
  const hidden = FLASH_DECKS.find((deck) => deck.id === "missing-factor").cards.filter((card) => card.blank === "product");
  assert.equal(hidden.length, 6);
  for (const card of hidden) assert.match(card.q, /^Find the missing number\./, card.id);
  const blob = [readFileSync(new URL("../assets/flashcards-data.js", import.meta.url), "utf8"), readFileSync(new URL("../assets/flashcards.js", import.meta.url), "utf8"), readFileSync(new URL("../assets/flash-play.js", import.meta.url), "utf8")].join("\n").replaceAll("http://www.w3.org/2000/svg", "");
  assert.doesNotMatch(blob, /therestlessteacher|mspotts|canva/i);
  assert.doesNotMatch(blob, /https?:\/\//);
});

test("answers accept commutative order and times symbols", () => {
  const deck = FLASH_DECKS.find((item) => item.id === "repeated-addition");
  const card = deck.cards[0];
  assert.equal(normalizeAnswer("  6 × 3 = 18 "), "6x3=18");
  assert.equal(normalizeAnswer("6*3=18"), "6x3=18");
  assert.equal(gradeCard(deck, card, "3x6=18").kind, "exact");
  assert.equal(gradeCard(deck, card, "6 × 3 = 18").ok, true);
  assert.equal(gradeCard(deck, card, "6*3=18").kind, "exact");
  assert.equal(gradeCard(deck, card, "18").kind, "product");
  assert.equal(gradeCard(deck, card, "3+6=9").ok, false);
  const same = deck.cards.find((item) => item.a === "8x8=64");
  assert.equal(gradeCard(deck, same, "8x8=64").ok, true);
  const truth = FLASH_DECKS.find((item) => item.id === "true-false");
  assert.equal(gradeCard(truth, truth.cards[0], "true").ok, true);
  assert.equal(gradeCard(truth, truth.cards[1], "False").ok, true);
  assert.equal(gradeCard(truth, truth.cards[1], "True").ok, false);
  const again = requeue(["a", "b", "c", "d", "e"], "a");
  assert.deepEqual(again, ["b", "c", "d", "a", "e"]);
});

test("every arrays card draws one cell per square", () => {
  const deck = FLASH_DECKS.find((item) => item.id === "arrays");
  assert.equal(deck.cards.length, 24);
  for (const card of deck.cards) {
    const cells = arrayCells(card);
    assert.equal(cells.length, card.rows * card.cols, card.id);
    assert.equal(card.rows * card.cols, Number(card.a.split("=")[1]), card.id);
  }
  const swapped = deck.cards.find((card) => card.id === "arrays-2");
  assert.equal(swapped.rows, 3);
  assert.equal(swapped.cols, 2);
  assert.equal(gradeCard(deck, swapped, "2x3=6").ok, true);
  assert.equal(gradeCard(deck, swapped, "3x2=6").ok, true);
});

test("every deck uses the classic index card", () => {
  const play = readFileSync(new URL("../assets/flash-play.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8");
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(play, /Flash Card \$\{number\} of \$\{total\}/);
  assert.match(play, /Correct!/);
  assert.match(play, /Not quite, it's/);
  assert.match(play, /arrayFigure\(card, false\)/);
  assert.match(css, /Marker Felt/);
  assert.match(css, /#fffdf6/);
  assert.match(css, /#e0373a/);
  assert.match(css, /rotateY\(180deg\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /@keyframes flash-turn/);
  assert.match(worker, /g3-study-v19/);
  assert.match(worker, /flash-play\.js\?v=study19/);
  assert.doesNotMatch(css, /fonts\.google|cdn\.|unpkg/i);
});

test("the header and the tab show the same card number when a miss comes back", () => {
  const deck = FLASH_DECKS.find((item) => item.id === "unknown-product");
  const missed = deck.cards[1];
  const queue = requeue(deck.cards.map((card) => card.id), missed.id);
  const place = cardPlace(deck, missed.id);
  const header = `${place.number} of ${place.total}`;
  const tab = `Flash Card ${place.number} of ${place.total}`;
  assert.equal(place.number, 2);
  assert.equal(place.total, 24);
  assert.equal(header, "2 of 24");
  assert.equal(tab, "Flash Card 2 of 24");
  assert.notEqual(queue.indexOf(missed.id) + 1, place.number);
  assert.equal(cardPlace(deck, queue[queue.indexOf(missed.id)]).number, place.number);
  const play = readFileSync(new URL("../assets/flash-play.js", import.meta.url), "utf8");
  assert.match(play, /cardPlace\(deck, card\.id\)/);
  assert.match(play, /\$\{number\} of \$\{total\}/);
  assert.match(play, /Flash Card \$\{number\} of \$\{total\}/);
  assert.doesNotMatch(play, /doneCount/);
  assert.doesNotMatch(play, /flash-next-hint/);
  assert.equal((play.match(/Next card/g) || []).length, 1);
});

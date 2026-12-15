import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BIBLE_CARDS, BIBLE_DECK } from "../assets/bible-quiz-data.js";
import { FLASH_DECKS } from "../assets/flashcards-data.js";
import {
  bibleMode,
  gradeBibleCard,
  gradeBibleOrder,
  normalizeBibleAnswer,
  requeueBible,
  shuffledChoices,
  shuffledParts,
} from "../assets/bible.js";

const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
const play = readFileSync(new URL("../assets/bible-play.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const streak = readFileSync(new URL("../assets/streak.js", import.meta.url), "utf8");

function card(id) {
  return BIBLE_CARDS.find((item) => item.id === id);
}

test("the Bible deck is 30 original cards with questions, answers, and types", () => {
  assert.equal(BIBLE_DECK.title, "Moses & God");
  assert.equal(BIBLE_DECK.when, "Friday, December 4, 2026");
  assert.equal(BIBLE_CARDS.length, 30);
  assert.equal(new Set(BIBLE_CARDS.map((item) => item.id)).size, 30);
  for (const item of BIBLE_CARDS) {
    assert.equal(typeof item.q, "string", item.id);
    assert.ok(item.q.length > 0, item.id);
    assert.ok(String(item.a).length > 0, item.id);
    assert.equal(typeof item.type, "string", item.id);
  }
  const psalm = BIBLE_CARDS.filter((item) => item.q.includes("Psalm 139:16"));
  assert.equal(psalm.length, 4);
  assert.equal(BIBLE_CARDS.filter((item) => item.type === "order").length, 1);
  const flashBlob = FLASH_DECKS.flatMap((deck) => deck.cards).map((item) => item.q).join("\n");
  assert.equal(flashBlob.includes("Moses"), false);
  assert.equal(streak.includes("Bible"), false);
});

test("true or false cards only offer True and False, and every other card has 3 distractors", () => {
  for (const item of BIBLE_CARDS) {
    if (item.type === "true-false") {
      assert.deepEqual(item.choices, ["True", "False"], item.id);
      continue;
    }
    assert.equal(item.choices.length, 3, item.id);
    for (const choice of item.choices) {
      assert.notEqual(choice, item.a, item.id);
      assert.notEqual(normalizeBibleAnswer(choice), normalizeBibleAnswer(item.a), item.id);
    }
  }
  const order = card(27);
  assert.equal(order.type, "order");
  assert.deepEqual(order.parts, [
    "Your eyes saw me when I was formless",
    "all my days were written in Your book",
    "and planned before a single one of them began",
  ]);
});

test("typed answers ignore case, extra spaces, and a trailing period, and accept the listed variants", () => {
  assert.equal(normalizeBibleAnswer("  I   AM WHO I AM.  "), "i am who i am");
  const sandals = card(7);
  assert.equal(gradeBibleCard(sandals, "take off his sandals").ok, true);
  assert.equal(gradeBibleCard(sandals, "take them off").ok, true);
  assert.equal(gradeBibleCard(sandals, "  Take   off his sandals. ").ok, true);
  assert.equal(gradeBibleCard(sandals, "sandal").ok, false);

  const name = card(9);
  assert.equal(gradeBibleCard(name, "I AM WHO I AM").ok, true);
  assert.equal(gradeBibleCard(name, "i am who i am").ok, true);
  assert.equal(gradeBibleCard(name, "I AM").ok, true);
  assert.equal(gradeBibleCard(name, "I AM WHO I AM.").ok, true);
  assert.equal(gradeBibleCard(name, "i am who").ok, false);

  const jesus = card(23);
  assert.equal(gradeBibleCard(jesus, "Jesus").ok, true);
  assert.equal(gradeBibleCard(jesus, "jesus christ").ok, true);
  assert.equal(gradeBibleCard(jesus, "Jesus.").ok, true);

  const trust = card(16);
  assert.equal(gradeBibleCard(trust, "trustworthy").ok, true);
  assert.equal(gradeBibleCard(trust, "reliable").ok, true);
  assert.equal(gradeBibleCard(trust, "Trustworthy.").ok, true);
  assert.equal(gradeBibleCard(trust, "trust").ok, false);

  const trinity = card(24);
  assert.equal(gradeBibleCard(trinity, "the Trinity").ok, true);
  assert.equal(gradeBibleCard(trinity, "  the   trinity. ").ok, true);
  assert.equal(gradeBibleCard(trinity, "Trinity").ok, true);

  const spirit = card(26);
  assert.equal(gradeBibleCard(spirit, "Holy Spirit").ok, true);
  assert.equal(gradeBibleCard(spirit, "the Holy Spirit").ok, true);
  assert.equal(gradeBibleCard(spirit, "holy").ok, false);

  const holy = card(8);
  assert.equal(gradeBibleCard(holy, "God was there.").ok, true);
  assert.equal(gradeBibleCard(holy, "god was there").ok, true);
});

test("order parts must match the stored order, and a missed card comes back later", () => {
  const order = card(27);
  assert.equal(gradeBibleOrder(order, order.parts).ok, true);
  assert.equal(gradeBibleOrder(order, [order.parts[1], order.parts[0], order.parts[2]]).ok, false);
  assert.equal(gradeBibleOrder(order, order.parts.slice(0, 2)).kind, "empty");
  assert.equal(gradeBibleCard(order, order.a).ok, true);
  assert.equal(gradeBibleCard(order, order.choices[0]).ok, false);
  assert.equal(bibleMode(order, false), "order");
  assert.equal(bibleMode(order, true), "pick");
  assert.equal(bibleMode(card(2), true), "bool");
  assert.equal(bibleMode(card(1), false), "type");
  assert.equal(bibleMode(card(1), true), "pick");
  const choices = shuffledChoices(card(1), () => 0);
  assert.equal(choices.length, 4);
  assert.equal(choices.includes(card(1).a), true);
  const parts = shuffledParts(order.parts, () => 0);
  assert.equal(parts.length, 3);
  assert.notDeepEqual(parts, order.parts);
  const again = requeueBible([1, 2, 3, 4, 5], 1);
  assert.deepEqual(again, [2, 3, 4, 1, 5]);
});

test("Bible stays reachable from deck data and the shell is g3-study-v24", () => {
  assert.equal(BIBLE_DECK.testDate, "2026-12-04");
  assert.equal(BIBLE_DECK.storageKey, "g3-bible-v1");
  assert.doesNotMatch(BIBLE_DECK.title, /tomorrow/i);
  assert.doesNotMatch(BIBLE_DECK.when, /tomorrow/i);
  assert.doesNotMatch(quiz, /Tomorrow's test/);
  assert.doesNotMatch(quiz, /Friday, December 4, 2026/);
  assert.match(quiz, /data-study/);
  assert.match(play, /deck\.title/);
  assert.match(play, /deck\.when/);
  assert.match(quiz, /screen === "studyplay"/);
  assert.match(play, /Correct!/);
  assert.match(play, /Not quite, it's/);
  assert.match(play, /autocapitalize/);
  assert.match(play, /autocomplete/);
  assert.match(play, /autocorrect/);
  assert.match(play, /data-bible-input/);
  assert.match(play, /data-study-input/);
  assert.doesNotMatch(play, /flash-key/);
  assert.match(worker, /g3-study-v24/);
  assert.match(worker, /bible-quiz-data\.js/);
  assert.match(worker, /bible\.js\?v=study22/);
  assert.match(worker, /bible-play\.js\?v=study22/);
  assert.match(worker, /quiz\.js\?v=study22/);
  assert.match(worker, /styles\.css\?v=study22/);
});

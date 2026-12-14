import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BIBLE_CARDS } from "../assets/bible-quiz-data.js";
import { FLASH_DECKS } from "../assets/flashcards-data.js";
import { SCIENCE_CARDS, SCIENCE_DECK } from "../assets/science-plants-data.js";
import {
  SCIENCE_KEY,
  gradeScienceCard,
  gradeScienceOrder,
  loadScience,
  normalizeScienceAnswer,
  rememberScience,
  requeueScience,
  saveScience,
  scienceMasteredCount,
  scienceMode,
  shuffledParts,
} from "../assets/science.js";

const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
const play = readFileSync(new URL("../assets/bible-play.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const streak = readFileSync(new URL("../assets/streak.js", import.meta.url), "utf8");
const parent = readFileSync(new URL("../assets/parent-progress.js", import.meta.url), "utf8");
const bibleData = readFileSync(new URL("../assets/bible-quiz-data.js", import.meta.url), "utf8");
const flashData = readFileSync(new URL("../assets/flashcards-data.js", import.meta.url), "utf8");

function card(id) {
  return SCIENCE_CARDS.find((item) => item.id === id);
}

function memory(data = {}) {
  return {
    data,
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = String(value); },
  };
}

test("every plants card has a question, an official answer, and a type", () => {
  assert.equal(SCIENCE_DECK.title, "Plants");
  assert.equal(SCIENCE_DECK.when, "Friday, December 4, 2026");
  assert.equal(SCIENCE_DECK.storageKey, SCIENCE_KEY);
  assert.doesNotMatch(SCIENCE_DECK.when, /tomorrow/i);
  assert.equal(SCIENCE_CARDS.length, 30);
  assert.equal(new Set(SCIENCE_CARDS.map((item) => item.id)).size, 30);
  for (const item of SCIENCE_CARDS) {
    assert.equal(typeof item.q, "string", item.id);
    assert.ok(item.q.length > 0, item.id);
    assert.equal(typeof item.a, "string", item.id);
    assert.ok(item.a.length > 0, item.id);
    assert.equal(typeof item.type, "string", item.id);
    assert.ok(item.type.length > 0, item.id);
  }
  assert.equal(SCIENCE_CARDS.filter((item) => item.type === "order").length, 1);
  const flashQuestions = FLASH_DECKS.flatMap((deck) => deck.cards).map((item) => item.q).join("\n");
  assert.equal(flashQuestions.includes("photosynthesis"), false);
  assert.equal(BIBLE_CARDS.some((item) => item.q === SCIENCE_CARDS[0].q), false);
  assert.equal(bibleData.includes("photosynthesis"), false);
  assert.equal(flashData.includes("photosynthesis"), false);
  assert.equal(streak.includes("photosynthesis"), false);
  assert.equal(parent.includes(SCIENCE_KEY), false);
});

test("true or false cards only offer True and False, and every other card has 3 distractors", () => {
  for (const item of SCIENCE_CARDS) {
    if (item.type === "true-false") {
      assert.deepEqual(item.choices, ["True", "False"], item.id);
      continue;
    }
    assert.equal(item.choices.length, 3, item.id);
    for (const choice of item.choices) {
      assert.notEqual(choice, item.a, item.id);
      assert.notEqual(normalizeScienceAnswer(choice), normalizeScienceAnswer(item.a), item.id);
      assert.equal(gradeScienceCard(item, choice).ok, false, item.id);
    }
  }
});

test("the photosynthesis order card keeps the four taught steps", () => {
  const order = card(20);
  assert.equal(order.type, "order");
  assert.deepEqual(order.parts, [
    "Sunshine is caught by the leaves, giving the plant energy.",
    "Little pores under the leaves let a gas called carbon dioxide come inside.",
    "Water the roots pulled from the soil is used while the plant makes food.",
    "Those little pores let oxygen out into the air.",
  ]);
  assert.equal(order.parts.join(" "), order.a);
  assert.match(order.parts[0], /Sunshine/);
  assert.match(order.parts[1], /carbon dioxide/);
  assert.match(order.parts[2], /Water/);
  assert.match(order.parts[3], /oxygen/);
  assert.equal(gradeScienceOrder(order, order.parts).ok, true);
  assert.equal(gradeScienceOrder(order, [order.parts[1], order.parts[0], order.parts[2], order.parts[3]]).ok, false);
  assert.equal(gradeScienceOrder(order, order.parts.slice(0, 3)).kind, "empty");
  assert.equal(gradeScienceCard(order, order.a).ok, true);
  assert.equal(gradeScienceCard(order, order.choices[0]).ok, false);
  assert.equal(scienceMode(order, false), "order");
  assert.equal(scienceMode(order, true), "pick");
  assert.equal(scienceMode(card(1), true), "bool");
  assert.equal(scienceMode(card(2), false), "type");
  assert.equal(scienceMode(card(2), true), "pick");
  const parts = shuffledParts(order.parts, () => 0);
  assert.equal(parts.length, 4);
  assert.notDeepEqual(parts, order.parts);
  assert.deepEqual(requeueScience([1, 2, 3, 4, 5], 1), [2, 3, 4, 1, 5]);
});

test("typed answers ignore case, extra spaces, and a trailing period, and accept only the listed variants", () => {
  assert.equal(normalizeScienceAnswer("  Carbon   Dioxide. "), "carbon dioxide");

  const water = card(2);
  assert.equal(gradeScienceCard(water, "water").ok, true);
  assert.equal(gradeScienceCard(water, "moisture").ok, true);
  assert.equal(gradeScienceCard(water, "  Water. ").ok, true);
  assert.equal(gradeScienceCard(water, "light").ok, false);
  assert.equal(gradeScienceCard(water, "wet").ok, false);

  const germinate = card(4);
  for (const answer of germinate.accept) {
    assert.equal(gradeScienceCard(germinate, answer).ok, true, answer);
  }
  assert.equal(gradeScienceCard(germinate, "  Warmth,   air, and water. ").ok, true);
  assert.equal(gradeScienceCard(germinate, "light, warmth, and air").ok, false);
  assert.equal(gradeScienceCard(germinate, "warmth and air and water").ok, false);

  const odd = card(5);
  assert.equal(gradeScienceCard(odd, "light").ok, true);
  assert.equal(gradeScienceCard(odd, "sunlight").ok, true);
  assert.equal(gradeScienceCard(odd, "Sunlight.").ok, true);
  assert.equal(gradeScienceCard(odd, "water").ok, false);
  assert.equal(gradeScienceCard(odd, "warmth").ok, false);

  assert.equal(gradeScienceCard(card(6), "roots").ok, true);
  assert.equal(gradeScienceCard(card(6), "root").ok, true);
  assert.equal(gradeScienceCard(card(6), "  The   root. ").ok, true);
  assert.equal(gradeScienceCard(card(6), "leaves").ok, false);

  assert.equal(gradeScienceCard(card(7), "nutrients").ok, true);
  assert.equal(gradeScienceCard(card(7), "minerals").ok, true);
  assert.equal(gradeScienceCard(card(7), "Minerals.").ok, true);
  assert.equal(gradeScienceCard(card(7), "food").ok, false);

  assert.equal(gradeScienceCard(card(8), "stem").ok, true);
  assert.equal(gradeScienceCard(card(8), "stalk").ok, true);
  assert.equal(gradeScienceCard(card(8), "leaves").ok, false);

  for (const id of [9, 16]) {
    assert.equal(gradeScienceCard(card(id), "leaves").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "leaf").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "  Leaf. ").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "stem").ok, false, id);
  }

  assert.equal(gradeScienceCard(card(10), "the flower").ok, true);
  assert.equal(gradeScienceCard(card(10), "flower").ok, true);
  assert.equal(gradeScienceCard(card(10), "Flower.").ok, true);
  assert.equal(gradeScienceCard(card(10), "the roots").ok, false);

  assert.equal(gradeScienceCard(card(12), "food").ok, true);
  assert.equal(gradeScienceCard(card(12), "Food.").ok, true);
  assert.equal(gradeScienceCard(card(12), "lunch").ok, false);

  assert.equal(gradeScienceCard(card(13), "photosynthesis").ok, true);
  assert.equal(gradeScienceCard(card(13), "  Photosynthesis. ").ok, true);
  assert.equal(gradeScienceCard(card(13), "photo synthesis").ok, false);

  assert.equal(gradeScienceCard(card(14), "carbon dioxide").ok, true);
  assert.equal(gradeScienceCard(card(14), "CO2").ok, true);
  assert.equal(gradeScienceCard(card(14), "  co2. ").ok, true);
  assert.equal(gradeScienceCard(card(14), "oxygen").ok, false);

  assert.equal(gradeScienceCard(card(15), "oxygen").ok, true);
  assert.equal(gradeScienceCard(card(15), "O2").ok, true);
  assert.equal(gradeScienceCard(card(15), "o2").ok, true);
  assert.equal(gradeScienceCard(card(15), "carbon dioxide").ok, false);

  for (const id of [21, 22, 27]) {
    assert.equal(gradeScienceCard(card(id), "Biblical view").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "Biblical").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "biblical").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "  biblical. ").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "Evolutionary view").ok, false, id);
  }

  for (const id of [23, 24]) {
    assert.equal(gradeScienceCard(card(id), "Evolutionary view").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "Evolutionary").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "evolution").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "  Evolution. ").ok, true, id);
    assert.equal(gradeScienceCard(card(id), "Biblical view").ok, false, id);
  }

  const closet = card(29);
  assert.equal(gradeScienceCard(closet, "the seed in the closet").ok, true);
  assert.equal(gradeScienceCard(closet, "the closet seed").ok, true);
  assert.equal(gradeScienceCard(closet, "  The   Closet Seed. ").ok, true);
  assert.equal(gradeScienceCard(closet, "the dry seed in the sun").ok, false);

  assert.equal(gradeScienceCard(card(28), "water").ok, true);
  assert.equal(gradeScienceCard(card(28), "moisture").ok, false);
});

test("science progress stays in its own localStorage key", () => {
  const storage = memory({ "g3-bible-v1": "{\"decks\":{}}" });
  const saved = rememberScience(loadScience(storage), 2, 1);
  assert.equal(saved.star, true);
  saveScience(storage, saved.progress);
  assert.equal(scienceMasteredCount(loadScience(storage)), 1);
  assert.equal(storage.getItem("g3-bible-v1"), "{\"decks\":{}}");
  assert.equal(storage.getItem(SCIENCE_KEY).includes("plants"), true);
  const again = rememberScience(loadScience(storage), 2, 4);
  assert.equal(again.star, false);
});

test("Science plants stay reachable from deck data and the shell is g3-study-v22", () => {
  assert.doesNotMatch(quiz, /Tomorrow's test/);
  assert.doesNotMatch(quiz, /Study deck/);
  assert.doesNotMatch(quiz, /Friday, December 4, 2026 \(tomorrow\)/);
  assert.match(quiz, /screen === "studyplay"/);
  assert.match(quiz, /data-study/);
  assert.match(quiz, /data-flash": "menu"/);
  assert.equal(quiz.includes("photosynthesis"), false);
  assert.match(play, /deck\.title/);
  assert.match(play, /deck\.when/);
  assert.match(play, /data-date-placeholder/);
  assert.match(play, /Correct!/);
  assert.match(play, /Not quite, it's/);
  assert.match(play, /autocapitalize/);
  assert.match(play, /autocomplete/);
  assert.match(play, /autocorrect/);
  assert.match(play, /data-bible-input/);
  assert.match(play, /data-science-input|data-\$\{prefix\}-input/);
  assert.match(play, /data-study-pad/);
  assert.doesNotMatch(play, /flash-key/);
  assert.match(worker, /g3-study-v22/);
  assert.match(worker, /science-plants-data\.js/);
  assert.match(worker, /science\.js\?v=study21/);
  assert.match(worker, /quiz\.js\?v=study22/);
  assert.match(worker, /styles\.css\?v=study22/);
});

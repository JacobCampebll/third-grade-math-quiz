import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BIBLE_DECK } from "../assets/bible-quiz-data.js";
import { BIBLE_KEY, gradeBibleCard, normalizeStudyAnswer } from "../assets/bible.js";
import { FLASH_DECKS } from "../assets/flashcards-data.js";
import {
  LESSON_VOCAB,
  LESSONS,
  READING_PASSAGE,
  SPELLING_WORDS,
  activityById,
  buildChoice,
} from "../assets/lesson-week.js";
import { MATH_CARDS, MATH_DECK } from "../assets/math-multidigit-data.js";
import { SCIENCE_DECK } from "../assets/science-plants-data.js";
import { SCIENCE_KEY } from "../assets/science.js";
import { COLD_CARDS, COLD_DECK } from "../assets/science-cold-data.js";
import { arrangeHome, deckArea, deckKicker, upcomingBanner, upcomingTests } from "../assets/study-home.js";
import { VERSE_CARDS, VERSE_DECK } from "../assets/verse-psalm-data.js";
import { WORDS } from "../assets/words.js";
import { READ_PASSAGES } from "../assets/reading-gym.js";

const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const streak = readFileSync(new URL("../assets/streak.js", import.meta.url), "utf8");
const parent = readFileSync(new URL("../assets/parent-progress.js", import.meta.url), "utf8");
const lessonSource = readFileSync(new URL("../assets/lesson-week.js", import.meta.url), "utf8");

const VERSE = "Your eyes saw me when I was formless; all my days were written in Your book and planned before a single one of them began.";
const NIV = "Your eyes saw my unformed body; all the days ordained for me were written in your book before one of them came to be.";

function assertDeck(cards, count) {
  assert.equal(cards.length, count);
  const ids = cards.map((card) => card.id);
  assert.deepEqual(ids, Array.from({ length: count }, (_, index) => index + 1));
  for (const card of cards) {
    assert.equal(typeof card.q, "string", card.id);
    assert.ok(card.q.length > 0, card.id);
    assert.ok(String(card.a).length > 0, card.id);
    assert.equal(typeof card.type, "string", card.id);
    if (card.type === "true-false") {
      assert.deepEqual(card.choices, ["True", "False"], card.id);
      continue;
    }
    assert.equal(card.choices.length, 3, card.id);
    for (const choice of card.choices) {
      assert.notEqual(choice, card.a, card.id);
      assert.notEqual(normalizeStudyAnswer(choice, card), normalizeStudyAnswer(card.a, card), card.id);
      assert.equal(gradeBibleCard(card, choice).ok, false, card.id);
    }
  }
}

function equationValue(question) {
  const match = question.match(/^([\d,]+)\s*([+−\-])\s*([\d,]+)\s*=/);
  if (!match) return null;
  const left = Number(match[1].replace(/,/g, ""));
  const right = Number(match[3].replace(/,/g, ""));
  return match[2] === "+" ? left + right : left - right;
}

function area(today, id) {
  return arrangeHome(today).find((section) => section.id === id) || null;
}

test("verse, cold-blooded, and multi-digit decks keep the written cards", () => {
  assertDeck(VERSE_CARDS, 10);
  assertDeck(COLD_CARDS, 25);
  assertDeck(MATH_CARDS, 25);
  assert.equal(VERSE_DECK.id, "psalm-139-16");
  assert.equal(VERSE_DECK.storageKey, "g3-verse-psalm-139-16-v1");
  assert.equal(VERSE_DECK.testDate, null);
  assert.equal(COLD_DECK.id, "cold-blooded");
  assert.equal(COLD_DECK.storageKey, "g3-science-cold-blooded-v1");
  assert.equal(MATH_DECK.id, "multidigit-add-sub");
  assert.equal(MATH_DECK.storageKey, "g3-math-multidigit-v1");
  assert.equal(MATH_DECK.input, "number");
  assert.equal(BIBLE_DECK.storageKey, BIBLE_KEY);
  assert.equal(SCIENCE_DECK.storageKey, SCIENCE_KEY);
  assert.deepEqual(VERSE_CARDS.find((card) => card.id === 8).parts, [
    "Your eyes saw me when I was formless",
    "all my days were written in Your book",
    "and planned before a single one of them began",
  ]);
  const flash = FLASH_DECKS.flatMap((deck) => deck.cards).map((card) => card.q).join("\n");
  assert.equal(flash.includes("cold-blooded"), false);
  assert.equal(flash.includes("503 − 187"), false);
  assert.equal(streak.includes("psalm-139-16"), false);
  assert.equal(parent.includes("g3-math-multidigit-v1"), false);
  assert.equal(parent.includes("g3-verse-psalm-139-16-v1"), false);
});

test("typed answers accept the class variants and reject a different translation", () => {
  const verse = VERSE_CARDS.find((card) => card.id === 9);
  assert.equal(verse.loosePunct, true);
  assert.equal(verse.long, true);
  assert.equal(gradeBibleCard(verse, VERSE).ok, true);
  assert.equal(gradeBibleCard(verse, VERSE.replace(";", ",")).ok, true);
  assert.equal(gradeBibleCard(verse, VERSE.replace(";", ".")).ok, true);
  assert.equal(gradeBibleCard(verse, VERSE.replace(";", "")).ok, true);
  assert.equal(gradeBibleCard(verse, VERSE.toLowerCase()).ok, true);
  assert.equal(gradeBibleCard(verse, `  ${VERSE.toUpperCase()}  `).ok, true);
  assert.equal(gradeBibleCard(verse, NIV).ok, false);
  assert.equal(gradeBibleCard(verse, "The Lord is my shepherd; I shall not want.").ok, false);
  assert.equal(gradeBibleCard(VERSE_CARDS[0], "unformed").ok, false);
  assert.equal(gradeBibleCard(VERSE_CARDS[0], "formless").ok, true);
  assert.equal(gradeBibleCard(VERSE_CARDS[1], "Your book").ok, true);
  assert.equal(gradeBibleCard(VERSE_CARDS[2], "planned").ok, true);
  assert.equal(gradeBibleCard(VERSE_CARDS[3], "single").ok, true);
  assert.equal(gradeBibleCard(VERSE_CARDS[4], "eyes formless").ok, true);
  assert.equal(gradeBibleCard(VERSE_CARDS[5], "days written book").ok, true);
  assert.equal(gradeBibleCard(VERSE_CARDS[6], "planned single began").ok, true);
  for (const reference of ["Psalm 139:16", "Psalms 139:16", "Ps. 139:16", "Ps 139:16", "Psalm 139 16"]) {
    assert.equal(gradeBibleCard(VERSE_CARDS[9], reference).ok, true, reference);
  }
  assert.equal(gradeBibleCard(VERSE_CARDS[9], "John 3:16").ok, false);

  assert.equal(gradeBibleCard(COLD_CARDS[0], "cold blooded").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[0], "ectotherm").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[3], "warm blooded").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[4], "lying in the sun").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[5], "to cool off").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[7], "reptile").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[8], "amphibian").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[17], "brumating").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[18], "hibernating").ok, true);
  assert.equal(gradeBibleCard(COLD_CARDS[4], "hibernating").ok, false);

  const wide = MATH_CARDS.find((card) => card.id === 5);
  assert.equal(gradeBibleCard(wide, "4025").ok, true);
  assert.equal(gradeBibleCard(wide, "4,025").ok, true);
  assert.equal(gradeBibleCard(wide, "  4,025. ").ok, true);
  assert.equal(gradeBibleCard(wide, "4026").ok, false);
  assert.equal(normalizeStudyAnswer("4,025", wide), "4025");
});

test("bare math equations equal the expression, including regrouping across zero", () => {
  for (const card of MATH_CARDS) {
    const value = equationValue(card.q);
    if (value == null) continue;
    assert.equal(Number(card.a), value, card.q);
  }
  const expect = {
    7: 316,
    8: 544,
    10: 2744,
    11: 1235,
    19: 2416,
    23: 853,
    25: 1025,
  };
  for (const [id, value] of Object.entries(expect)) {
    const card = MATH_CARDS.find((item) => item.id === Number(id));
    assert.equal(Number(card.a), value, card.q);
    if (equationValue(card.q) != null) assert.equal(equationValue(card.q), value, card.q);
    assert.equal(gradeBibleCard(card, value.toLocaleString("en-US")).ok, true, card.q);
  }
  assert.equal(Number(MATH_CARDS.find((card) => card.id === 25).a), 2400 - 1375);
});

test("home sections on December 14 come from deck data", () => {
  const today = "2026-12-14";
  const home = arrangeHome(today);
  assert.deepEqual(home.map((section) => section.id), ["week", "extra", "past"]);
  assert.equal(home[0].title, "This Week");
  assert.match(home[0].note, /Christmas break starts December 18/);
  assert.match(home[0].note, /How can we prepare for weather/);
  assert.deepEqual(home[0].tiles.map((tile) => tile.deckId || tile.activityId), ["unit3-math-test", "read", "vocab", "spell", "meanings", "grammar"]);
  assert.equal(home[0].tiles[0].name, "Unit 3 Math Test Practice");
  assert.equal(home[0].tiles[0].kicker, "Tomorrow's test");
  assert.equal(home[0].tiles[1].name, "Hot Enough to Fry an Egg");
  assert.deepEqual(
    home[0].tiles.filter((tile) => tile.activityId).map((tile) => tile.kicker),
    Array(5).fill("Test Wednesday, Dec 16"),
  );
  assert.equal(home[1].title, "Extra practice");
  assert.deepEqual(home[1].tiles.map((tile) => tile.deckId), ["psalm-139-16", "cold-blooded", "multidigit-add-sub"]);
  for (const tile of home[1].tiles) {
    assert.equal(tile.kicker.includes("12/11"), false, tile.kicker);
    assert.equal(tile.kicker.includes("Friday"), false, tile.kicker);
    assert.equal(/tomorrow/i.test(tile.kicker), false);
  }
  assert.equal(home[2].title, "Past tests");
  assert.deepEqual(home[2].tiles.map((tile) => tile.deckId), ["moses-and-god", "plants"]);
  assert.deepEqual(home[2].tiles.map((tile) => tile.kicker), ["Bible", "Science"]);
  assert.equal(home[2].tiles[0].name, "Moses & God");
  assert.equal(home[2].tiles[1].name, "Plants");
  assert.equal(/tomorrow/i.test(SCIENCE_DECK.when), false);
  assert.equal(/tomorrow/i.test(BIBLE_DECK.when), false);
  assert.equal(deckArea(BIBLE_DECK, today), "past");
  assert.equal(deckArea(VERSE_DECK, today), "extra");
  assert.doesNotMatch(quiz, /Tomorrow's test/);
  assert.doesNotMatch(quiz, /Study deck/);
  assert.doesNotMatch(quiz, /This Week/);
  assert.doesNotMatch(quiz, /Extra practice/);
  assert.doesNotMatch(quiz, /Past tests/);
  assert.doesNotMatch(quiz, /Spelling Test Monday/);
  assert.doesNotMatch(quiz, /December 4/);
  assert.match(quiz, /name: "Spelling"/);
  assert.match(quiz, /note: "6 words"/);
  assert.match(quiz, /spellWords\(gymData, WORDS, 6\)/);
  assert.match(quiz, /speechSynthesis/);
  assert.match(quiz, /data-study-pad|pad: deck\.input === "number"/);
});

test("date kickers move with the calendar and do not invent a Monday spelling list", () => {
  assert.equal(deckKicker(BIBLE_DECK, "2026-12-03"), "Tomorrow's test");
  assert.equal(deckKicker(SCIENCE_DECK, "2026-12-03"), "Tomorrow's test");
  assert.equal(deckKicker(BIBLE_DECK, "2026-12-04"), "Test today");
  assert.equal(deckKicker(BIBLE_DECK, "2026-12-14"), "Bible");
  assert.equal(area("2026-12-03", "upcoming").tiles.map((tile) => tile.kicker).join(" "), "Tomorrow's test Tomorrow's test Math Tuesday 12/15");
  assert.equal(area("2026-12-03", "past"), null);
  assert.equal(area("2026-12-13", "week").title, "Next week");
  assert.equal(area("2026-12-13", "week").tiles.find((tile) => tile.activityId === "read").kicker, "Test Wednesday, Dec 16");
  assert.equal(area("2026-12-18", "week"), null);
  const afterBreak = area("2026-12-18", "extra");
  assert.equal(afterBreak.tiles.some((tile) => tile.activityId === "read"), false);
  assert.ok(area("2026-12-18", "past").tiles.some((tile) => tile.activityId === "read"));
  assert.ok(afterBreak.tiles.some((tile) => tile.deckId === "cold-blooded"));
  assert.equal(afterBreak.tiles.some((tile) => tile.deckId === "unit3-math-test"), false);
  assert.ok(area("2026-12-18", "past").tiles.some((tile) => tile.deckId === "unit3-math-test"));
  assert.equal(lessonSource.includes("Get the Facts"), false);
  assert.equal(lessonSource.includes("Spelling Test Monday"), false);
  assert.equal(WORDS.length, 96);
  assert.equal(READ_PASSAGES.length, 24);
});

test("Lesson 5 stays December 16 while Unit 3 follows December 15", () => {
  const lessonTiles = (today) => arrangeHome(today)
    .flatMap((section) => section.tiles)
    .filter((tile) => tile.lessonId === "lesson-5");
  const sectionFor = (today, activityId) => arrangeHome(today)
    .find((section) => section.tiles.some((tile) => tile.activityId === activityId))?.id;
  const mathTile = (today) => {
    const home = arrangeHome(today);
    const section = home.find((item) => item.tiles.some((tile) => tile.deckId === "unit3-math-test"));
    return { section: section?.id, kicker: section?.tiles.find((tile) => tile.deckId === "unit3-math-test").kicker };
  };

  assert.deepEqual(lessonTiles("2026-12-14").map((tile) => tile.kicker), Array(5).fill("Test Wednesday, Dec 16"));
  assert.equal(sectionFor("2026-12-14", "read"), "week");
  assert.equal(arrangeHome("2026-12-14")[0].tiles[0].deckId, "unit3-math-test");
  assert.deepEqual(mathTile("2026-12-14"), { section: "week", kicker: "Tomorrow's test" });

  assert.deepEqual(lessonTiles("2026-12-15").map((tile) => tile.kicker), Array(5).fill("Tomorrow's test"));
  assert.equal(sectionFor("2026-12-15", "spell"), "week");
  assert.equal(arrangeHome("2026-12-15").find((section) => section.id === "week").tiles[0].deckId, "unit3-math-test");
  assert.deepEqual(mathTile("2026-12-15"), { section: "week", kicker: "Test today" });

  assert.deepEqual(lessonTiles("2026-12-16").map((tile) => tile.kicker), Array(5).fill("Test today"));
  assert.equal(sectionFor("2026-12-16", "grammar"), "week");
  assert.equal(sectionFor("2026-12-16", "read"), "week");
  assert.deepEqual(mathTile("2026-12-16"), { section: "past", kicker: "Math" });

  assert.deepEqual(lessonTiles("2026-12-17").map((tile) => tile.activityId), ["read", "vocab", "spell", "meanings", "grammar"]);
  assert.deepEqual(lessonTiles("2026-12-17").map((tile) => tile.kicker), [
    "Reading", "Vocabulary", "Hear it, type it", "Multiple meanings", "Grammar",
  ]);
  assert.equal(sectionFor("2026-12-17", "read"), "past");
  assert.equal(sectionFor("2026-12-17", "vocab"), "past");
  assert.equal(sectionFor("2026-12-17", "meanings"), "past");
  assert.deepEqual(mathTile("2026-12-17"), { section: "past", kicker: "Math" });

  assert.equal(sectionFor("2026-12-18", "read"), "past");
  assert.equal(sectionFor("2026-12-18", "grammar"), "past");
  assert.deepEqual(mathTile("2026-12-18"), { section: "past", kicker: "Math" });
  assert.doesNotMatch(quiz, /2026-12-16/);
  assert.doesNotMatch(quiz, /Test Wednesday/);
});

test("upcoming tests sit soonest first and drop off after the day", () => {
  const monday = upcomingTests("2026-12-14");
  assert.deepEqual(monday.map((item) => item.id), [
    "unit3-math-test", "lesson-5-read", "lesson-5-vocab", "lesson-5-spell", "lesson-5-meanings", "lesson-5-grammar",
  ]);
  assert.equal(monday[0].urgency, "tomorrow");
  assert.equal(monday[0].headline, "TOMORROW: Math Test");
  assert.equal(monday[0].kicker, "");
  assert.deepEqual(monday.slice(1).map((item) => item.urgency), Array(5).fill("soon"));
  assert.deepEqual(monday.slice(1).map((item) => item.kicker), Array(5).fill("Wednesday"));
  assert.deepEqual(monday.slice(1).map((item) => item.headline), [
    "Reading", "Vocabulary", "Spelling", "Which meaning?", "Pronoun Swap",
  ]);
  assert.equal(monday.some((item) => item.id === "moses-and-god" || item.id === "plants"), false);

  const tuesday = upcomingTests("2026-12-15");
  assert.equal(tuesday[0].headline, "TODAY: Math Test");
  assert.equal(tuesday[0].urgency, "today");
  assert.deepEqual(tuesday.slice(1).map((item) => item.headline), [
    "TOMORROW: Reading", "TOMORROW: Vocabulary", "TOMORROW: Spelling", "TOMORROW: Which meaning?", "TOMORROW: Pronoun Swap",
  ]);

  const wednesday = upcomingTests("2026-12-16");
  assert.equal(wednesday.some((item) => item.deckId === "unit3-math-test"), false);
  assert.deepEqual(wednesday.map((item) => item.headline), [
    "TODAY: Reading", "TODAY: Vocabulary", "TODAY: Spelling", "TODAY: Which meaning?", "TODAY: Pronoun Swap",
  ]);
  assert.deepEqual(wednesday.map((item) => item.urgency), Array(5).fill("today"));

  assert.equal(upcomingBanner("2026-12-17"), null);
  assert.equal(upcomingTests("2026-12-18").length, 0);
  assert.deepEqual(upcomingTests("2026-12-08").map((item) => item.id), ["unit3-math-test"]);
  assert.equal(upcomingTests("2026-12-07").some((item) => item.testDate === "2026-12-15"), false);

  const sunday = upcomingTests("2026-12-13");
  assert.equal(sunday[0].kicker, "Tuesday");
  assert.equal(sunday[0].headline, "Math Test");
  assert.equal(sunday[0].urgency, "soon");
  assert.equal(sunday.find((item) => item.activityId === "spell").kicker, "Wednesday");

  const beforeBible = upcomingTests("2026-12-03");
  assert.deepEqual(beforeBible.map((item) => item.headline), ["TOMORROW: Bible Test", "TOMORROW: Science Test"]);

  const banner = upcomingBanner("2026-12-14");
  assert.equal(banner.title, "Upcoming Tests");
  assert.equal(banner.tiles[0].headline, "TOMORROW: Math Test");
  assert.doesNotMatch(quiz, /TOMORROW: Math Test/);
  assert.doesNotMatch(quiz, /2026-12-15/);
  assert.match(quiz, /upcomingBanner/);
  assert.match(quiz, /data-upcoming/);
  const css = readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8");
  assert.match(css, /urgent-today/);
  assert.match(css, /urgent-tomorrow/);
  assert.match(worker, /g3-study-v24/);
});

test("Lesson 5 rides the reading, word, and spelling players", () => {
  const lesson = LESSONS[0];
  assert.equal(lesson.id, "lesson-5");
  assert.equal(lesson.start, "2026-12-14");
  assert.equal(lesson.end, "2026-12-17");
  assert.equal(lesson.testDate, "2026-12-16");
  assert.equal(lesson.kickerLabel, "Test");
  assert.equal(lesson.bigIdea, "How can we prepare for weather?");
  assert.deepEqual(LESSON_VOCAB.map((entry) => entry.def), [
    "relating to the South Pole or surrounding regions",
    "one of the seven large land areas on Earth",
    "height above sea level",
    "change from a liquid or solid into a gas",
    "no longer active or burning (as in an extinct volcano)",
    "an illusion in which a distant object is not really there",
    "areas of flat land higher than the surrounding country",
    "having to do with the North or South Pole",
    "fit or squeezed in tightly",
    "harsh, or causing hardship or discomfort",
    "flat, treeless land of permanently frozen soil",
    "small particles of mist, steam, or smoke that can be seen in the air",
  ]);
  const vocab = activityById("lesson-5", "vocab");
  assert.equal(vocab.items.length >= 12, true);
  assert.ok(vocab.items.some((item) => item.tag === "Vocabulary"));
  assert.ok(vocab.items.some((item) => item.tag === "Use it"));
  assert.ok(vocab.items.some((item) => item.tag === "Fill in"));
  const built = buildChoice(vocab.items[0], () => 0);
  assert.equal(built.kind, "choice");
  assert.equal(built.choices.find((choice) => choice.id === built.answer).label, vocab.items[0].a);

  assert.deepEqual(SPELLING_WORDS.filter((entry) => !entry.bonus).map((entry) => entry.word), [
    "clue", "tuna", "fine", "mind", "root", "yard", "noodle", "cool", "rude", "file", "chew", "choose", "permit", "waves", "letter",
  ]);
  assert.deepEqual(SPELLING_WORDS.filter((entry) => entry.bonus).map((entry) => entry.word), ["patient", "duet", "jewel"]);
  for (const entry of SPELLING_WORDS) {
    assert.equal(entry.lesson, true);
    assert.match(entry.sentence.toLowerCase(), new RegExp(`\\b${entry.word}\\b`));
  }

  const meanings = activityById("lesson-5", "meanings");
  const quotes = meanings.items.map((item) => item.quote);
  for (const word of ["mind", "permit", "file", "fine", "yard", "letter", "waves"]) {
    const hits = quotes.filter((quote) => quote.toLowerCase().includes(word));
    assert.equal(hits.length >= 2, true, word);
  }
  assert.match(quotes.join(" "), /Did you mind the dog/);
  assert.match(quotes.join(" "), /Use your mind/);

  const grammar = activityById("lesson-5", "grammar");
  assert.equal(grammar.items.length, 15);
  const answers = grammar.items.map((item) => item.a);
  for (const pronoun of ["He", "She", "They", "It", "Him", "Her", "Them"]) {
    assert.equal(answers.includes(pronoun), true, pronoun);
  }
  assert.equal(grammar.items.some((item) => /Jackson|classmate/i.test(item.q)), false);

  assert.equal(READING_PASSAGE.title, "Hot Enough to Fry an Egg");
  const text = READING_PASSAGE.paragraphs.join(" ");
  for (const name of ["Mojave", "Sonoran", "Sahara", "Gobi"]) assert.match(text, new RegExp(name));
  assert.match(text, /dry|rain/i);
  assert.equal(READING_PASSAGE.questions.length, 4);
  const words = text.split(/\s+/).filter(Boolean).length;
  assert.equal(words >= 90 && words <= 160, true, String(words));

  assert.match(worker, /g3-study-v24/);
  for (const file of ["verse-psalm-data.js", "science-cold-data.js", "math-multidigit-data.js", "math-unit3-data.js", "lesson-week.js", "study-home.js?v=study22"]) {
    assert.match(worker, new RegExp(file.replace("?", "\\?")));
  }
});

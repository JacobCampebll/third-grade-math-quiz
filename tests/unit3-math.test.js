import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { appendStudyDigit, bibleMode, dealBibleRun, gradeBibleCard, startBibleRun } from "../assets/bible.js";
import { UNIT3_CARDS, UNIT3_DECK } from "../assets/math-unit3-data.js";
import { STUDY_DECKS, arrangeHome, deckArea, deckById, deckKicker } from "../assets/study-home.js";

const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const play = readFileSync(new URL("../assets/bible-play.js", import.meta.url), "utf8");
const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");

const BANNED = [45, 365, 350, 650, 248, 152, 317, 198, 467, 238, 652, 397, 342, 75, 28, 295, 64, 29, 183, 46, 302, 288];

function typeKeys(keys) {
  let draft = "";
  for (const key of keys) draft = appendStudyDigit(draft, key);
  return draft;
}

function apply(op, left, right) {
  return op === "+" ? left + right : left - right;
}

function signedJump(label) {
  const match = String(label).match(/^([+−-])(\d+)$/);
  if (!match) return null;
  const amount = Number(match[2]);
  return match[1] === "+" ? amount : -amount;
}

function sideValue(text) {
  const match = String(text).trim().match(/^(\d+)\s*([+−-])\s*(\d+)$/);
  if (!match) return Number(text);
  return apply(match[2], Number(match[1]), Number(match[3]));
}

function equationHolds(equation, letter, value) {
  const replaced = equation.split(letter).join(String(value));
  const [left, right] = replaced.split("=").map((part) => part.trim());
  return sideValue(left) === sideValue(right);
}

test("unit 3 deck is 40 mixed original cards for Tuesday, December 15", () => {
  assert.equal(UNIT3_CARDS.length, 40);
  assert.deepEqual(UNIT3_CARDS.map((card) => card.id), Array.from({ length: 40 }, (_, index) => index + 1));
  assert.equal(new Set(UNIT3_CARDS.map((card) => card.q)).size, 40);
  assert.equal(UNIT3_DECK.id, "unit3-math-test");
  assert.equal(UNIT3_DECK.title, "Unit 3 Math Test Practice");
  assert.equal(UNIT3_DECK.testDate, "2026-12-15");
  assert.equal(UNIT3_DECK.when, "Tuesday, December 15, 2026");
  assert.equal(UNIT3_DECK.area, "week");
  assert.equal(UNIT3_DECK.input, "number");
  assert.equal(UNIT3_DECK.storageKey, "g3-math-unit3-v1");
  assert.equal(deckById("unit3-math-test"), UNIT3_DECK);
  assert.equal(/tomorrow/i.test(UNIT3_DECK.when), false);
  assert.equal(/Jackson|classmate/i.test(UNIT3_CARDS.map((card) => card.q).join(" ")), false);

  const questions = UNIT3_CARDS.map((card) => card.q).join("\n");
  for (const number of BANNED) {
    assert.equal(new RegExp(`\\b${number}\\b`).test(questions), false, String(number));
  }
  for (const name of ["Ava", "Leo", "Nico", "Tess", "Sam", "Mia"]) {
    assert.match(questions, new RegExp(`\\b${name}\\b`));
    assert.equal(new RegExp(`\\b${name} [A-Z]`).test(questions), false, name);
  }

  const skills = UNIT3_CARDS.map((card) => card.skill);
  assert.equal(new Set(skills.slice(0, 12)).size >= 6, true);
  let changes = 0;
  for (let index = 1; index < skills.length; index += 1) {
    if (skills[index] !== skills[index - 1]) changes += 1;
  }
  assert.equal(changes >= 30, true, String(changes));

  const counts = {};
  for (const skill of skills) counts[skill] = (counts[skill] || 0) + 1;
  assert.equal(counts["round-ten"], 5);
  assert.equal(counts["round-hundred"], 4);
  assert.equal(counts.compensate, 5);
  assert.equal(counts.balance, 4);
  assert.equal(counts.closest, 3);
  assert.equal(counts.more, 3);
  assert.equal(counts["not-match"], 3);
  assert.equal(counts.multi >= 6, true);
  assert.equal(counts.strategy, 6);
});

test("every unit 3 answer is mathematically correct", () => {
  for (const card of UNIT3_CARDS) {
    assert.equal(typeof card.explain, "string", card.id);
    assert.equal(card.explain.length > 20, true, card.id);
    assert.equal(gradeBibleCard(card, card.a).ok, true, card.q);
    if (card.type === "true-false") {
      assert.deepEqual(card.choices, ["True", "False"], card.id);
      const other = card.a === "True" ? "False" : "True";
      assert.equal(gradeBibleCard(card, other).ok, false, card.q);
      continue;
    }
    assert.equal(card.choices.length, 3, card.id);
    for (const choice of card.choices) {
      assert.notEqual(choice, card.a, card.q);
      assert.equal(gradeBibleCard(card, choice).ok, false, `${card.q} / ${choice}`);
    }
  }

  for (const card of UNIT3_CARDS.filter((item) => item.numeric)) {
    const pretty = Number(card.a).toLocaleString("en-US");
    assert.equal(gradeBibleCard(card, pretty).ok, true, card.q);
    assert.equal(gradeBibleCard(card, ` ${pretty} `).ok, true, card.q);
    assert.equal(gradeBibleCard(card, String(Number(card.a) + 1)).ok, false, card.q);
    assert.equal(bibleMode(card, false), "type", card.q);
  }

  const wide = UNIT3_CARDS.find((card) => card.a === "1025");
  assert.ok(wide);
  assert.equal(gradeBibleCard(wide, "1025").ok, true);
  assert.equal(gradeBibleCard(wide, "1,025").ok, true);
  assert.equal(gradeBibleCard(wide, "1,026").ok, false);
});

test("rounding, compensation, blanks, closest pairs, and stories check out", () => {
  const rounding = UNIT3_CARDS.filter((card) => card.skill === "round-ten" || card.skill === "round-hundred");
  assert.equal(rounding.length, 9);
  assert.ok(rounding.some((card) => card.place === 10 && card.n < 100));
  assert.ok(rounding.some((card) => card.place === 10 && card.n >= 100 && card.n % 10 === 5));
  assert.ok(rounding.filter((card) => card.place === 100 && Math.floor(card.n / 10) % 10 === 5).length >= 2);
  for (const card of rounding) {
    assert.equal(Number(card.a), Math.round(card.n / card.place) * card.place, card.q);
    assert.match(card.q, new RegExp(`\\b${card.n}\\b`));
    assert.match(card.q, card.place === 10 ? /nearest ten/ : /nearest hundred/);
  }

  const compensate = UNIT3_CARDS.filter((card) => card.skill === "compensate");
  assert.ok(compensate.some((card) => card.op === "+" && card.a === "True"));
  assert.ok(compensate.some((card) => card.op === "+" && card.a === "False"));
  assert.ok(compensate.some((card) => card.op === "−" && card.a === "True"));
  assert.ok(compensate.some((card) => card.op === "−" && card.a === "False"));
  for (const card of compensate) {
    const same = apply(card.op, card.left[0], card.left[1]) === apply(card.op, card.right[0], card.right[1]);
    assert.equal(card.a === "True", same, card.q);
    assert.match(card.hint, /if one number goes up/);
    assert.match(card.hint, /both move the same way/);
    for (const number of [...card.left, ...card.right]) assert.match(card.q, new RegExp(`\\b${number}\\b`));
  }

  for (const card of UNIT3_CARDS.filter((item) => item.skill === "balance")) {
    const fill = (pair) => pair.map((number) => (number == null ? Number(card.a) : number));
    assert.equal(apply(card.op, ...fill(card.left)), apply(card.op, ...fill(card.right)), card.q);
    assert.equal([...card.left, ...card.right].filter((number) => number == null).length, 1, card.q);
    assert.match(card.q, /___/);
    assert.match(card.hint, /if one number goes up/);
  }

  for (const card of UNIT3_CARDS.filter((item) => item.skill === "closest")) {
    const scored = card.pairs.map(([left, right]) => ({
      label: `${left} and ${right}`,
      dist: Math.abs(left + right - card.target),
    }));
    scored.sort((left, right) => left.dist - right.dist);
    assert.equal(scored[0].label, card.a, card.q);
    assert.equal(scored[0].dist < scored[1].dist, true, card.q);
    assert.deepEqual(new Set([card.a, ...card.choices]), new Set(scored.map((item) => item.label)));
    assert.equal(card.mode, "pick");
  }

  for (const card of UNIT3_CARDS.filter((item) => item.skill === "more")) {
    assert.equal(Number(card.a), card.left - card.right, card.q);
    assert.match(card.q, /how many more/i);
    assert.match(card.q, new RegExp(`\\b${card.left}\\b`));
    assert.match(card.q, new RegExp(`\\b${card.right}\\b`));
  }

  for (const card of UNIT3_CARDS.filter((item) => item.skill === "multi")) {
    assert.equal(Number(card.a), card.start - card.leave + card.arrive, card.q);
    assert.match(card.hint, /one step at a time/i);
    for (const number of [card.start, card.leave, card.arrive]) {
      assert.match(card.q, new RegExp(`\\b${number}\\b`));
    }
  }
});

test("each NOT item has exactly one equation that does not match the story", () => {
  const cards = UNIT3_CARDS.filter((card) => card.skill === "not-match");
  assert.equal(cards.length, 3);
  for (const card of cards) {
    const minus = "−";
    const match = new Set([
      `${card.total} ${minus} ${card.part} = ${card.letter}`,
      `${card.part} + ${card.letter} = ${card.total}`,
      `${card.total} ${minus} ${card.letter} = ${card.part}`,
    ]);
    const wrong = `${card.total} + ${card.part} = ${card.letter}`;
    assert.equal(card.a, wrong, card.q);
    assert.deepEqual(new Set(card.choices), match, card.q);
    const shown = [card.a, ...card.choices];
    const unknown = card.total - card.part;
    const misses = shown.filter((equation) => !equationHolds(equation, card.letter, unknown));
    assert.deepEqual(misses, [wrong], card.q);
    assert.match(card.q, /does NOT match/i);
    assert.match(card.q, new RegExp(`\\b${card.letter}\\b`));
  }
});

test("strategy jumps, give-and-take, and counting up agree with the number", () => {
  const strategy = UNIT3_CARDS.filter((card) => card.skill === "strategy");
  const jumps = strategy.filter((card) => card.move === "jump");
  assert.equal(jumps.length, 4);
  for (const card of jumps) {
    assert.equal(card.jump, Math.round(card.amount / 10) * 10, card.q);
    const exact = apply(card.op, card.start, card.amount);
    if (card.type === "fill-in") {
      assert.equal(Number(card.a), exact, card.q);
    } else {
      assert.match(card.q, /smart first jump/);
      const wanted = card.op === "+" ? card.jump : -card.jump;
      const labels = [card.a, ...card.choices];
      const hits = labels.filter((label) => signedJump(label) === wanted);
      assert.deepEqual(hits, [card.a], card.q);
    }
  }

  const give = strategy.find((card) => card.move === "give");
  const expressions = [give.a, ...give.choices].map((label) => {
    const match = label.match(/^(\d+) \+ (\d+)$/);
    return Number(match[1]) + Number(match[2]);
  });
  const sum = give.pair[0] + give.pair[1];
  assert.equal(give.friendly[0] + give.friendly[1], sum);
  assert.equal(expressions.filter((value) => value === sum).length, 1);
  assert.equal(expressions[0], sum);

  const count = strategy.find((card) => card.move === "count");
  assert.equal(Number(count.a), count.start - count.amount);
  assert.match(count.explain, /count up/i);
  assert.match(count.hint, /count up/i);
});

test("card 19 grades 800 from the number pad, including spaces and a leading zero", () => {
  const card = UNIT3_CARDS.find((item) => item.id === 19);
  assert.equal(card.q, "Round 750 to the nearest hundred.");
  assert.equal(card.a, "800");
  assert.equal(card.numeric, true);
  assert.equal(card.type, "fill-in");
  assert.equal(typeKeys(["8", "0", "0"]), "800");
  assert.equal(gradeBibleCard(card, typeKeys(["8", "0", "0"])).ok, true);
  assert.equal(gradeBibleCard(card, " 800 ").ok, true);
  assert.equal(gradeBibleCard(card, typeKeys(["0", "8", "0", "0"])).ok, true);
  assert.equal(gradeBibleCard(card, "8 00").ok, true);
  assert.equal(gradeBibleCard(card, "700").ok, false);
  assert.equal(gradeBibleCard(card, "8,000").ok, false);

  const run = startBibleRun(UNIT3_DECK, false);
  run.draft = "700";
  dealBibleRun(run, card, false);
  assert.equal(run.draft, "");
  assert.equal(run.mode, "type");
});

test("every unit 3 card and every numeric deck grades its answer and each accept value", () => {
  const numericDecks = STUDY_DECKS.filter((deck) => deck.cards.some((card) => card.numeric));
  assert.deepEqual(numericDecks.map((deck) => deck.id), ["multidigit-add-sub", "unit3-math-test"]);
  for (const deck of numericDecks) {
    assert.equal(deck.cards.length > 0, true, deck.id);
    for (const card of deck.cards) {
      assert.equal(gradeBibleCard(card, card.a).ok, true, `${deck.id} ${card.id} ${card.a}`);
      for (const accepted of card.accept || []) {
        assert.equal(gradeBibleCard(card, accepted).ok, true, `${deck.id} ${card.id} ${accepted}`);
        assert.equal(gradeBibleCard(card, ` ${accepted} `).ok, true, `${deck.id} ${card.id} spaced ${accepted}`);
      }
      if (!card.numeric) continue;
      const answer = String(card.a);
      assert.match(answer, /^\d+$/, card.q);
      if (answer.length <= 6) {
        assert.equal(gradeBibleCard(card, typeKeys([...answer])).ok, true, `${deck.id} typed ${answer}`);
      }
      assert.equal(gradeBibleCard(card, ` ${answer} `).ok, true, `${deck.id} spaced ${answer}`);
      assert.equal(gradeBibleCard(card, `0${answer}`).ok, true, `${deck.id} leading zero ${answer}`);
      if (answer.length >= 2) {
        assert.equal(gradeBibleCard(card, `${answer.slice(0, 1)} ${answer.slice(1)}`).ok, true, `${deck.id} split ${answer}`);
      }
      assert.equal(gradeBibleCard(card, String(Number(answer) + 1)).ok, false, `${deck.id} ${answer} plus one`);
    }
  }
  assert.equal(UNIT3_CARDS.length, 40);
});

test("unit 3 is first on This Week through December 15, then Past tests, and the shell stays v24", () => {
  assert.equal(deckKicker(UNIT3_DECK, "2026-12-14"), "Tomorrow's test");
  assert.equal(deckArea(UNIT3_DECK, "2026-12-14"), "week");
  assert.equal(deckKicker(UNIT3_DECK, "2026-12-15"), "Test today");
  assert.equal(deckArea(UNIT3_DECK, "2026-12-15"), "week");
  assert.equal(deckKicker(UNIT3_DECK, "2026-12-16"), "Math");
  assert.equal(deckArea(UNIT3_DECK, "2026-12-16"), "past");
  assert.equal(deckArea(UNIT3_DECK, "2026-12-13"), "upcoming");
  assert.equal(deckKicker(UNIT3_DECK, "2026-12-13"), "Math Tuesday 12/15");

  const monday = arrangeHome("2026-12-14");
  assert.equal(monday[0].id, "week");
  assert.equal(monday[0].tiles[0].deckId, "unit3-math-test");
  assert.equal(monday[0].tiles[0].kicker, "Tomorrow's test");
  assert.equal(monday[0].tiles[1].activityId, "read");
  const tuesday = arrangeHome("2026-12-15");
  assert.equal(tuesday.find((section) => section.id === "week").tiles[0].deckId, "unit3-math-test");
  assert.equal(tuesday.find((section) => section.id === "week").tiles[0].kicker, "Test today");
  const wednesday = arrangeHome("2026-12-16");
  assert.equal(wednesday.find((section) => section.id === "week").tiles.some((tile) => tile.deckId === "unit3-math-test"), false);
  assert.ok(wednesday.find((section) => section.id === "past").tiles.some((tile) => tile.deckId === "unit3-math-test"));
  assert.equal(wednesday.find((section) => section.id === "week").tiles[0].activityId, "read");

  const dated = { ...UNIT3_DECK, testDate: "2026-12-21" };
  assert.equal(deckArea(dated, "2026-12-14"), "week");
  assert.equal(deckKicker(dated, "2026-12-14"), "Math Monday 12/21");
  assert.equal(deckKicker(dated, "2026-12-20"), "Tomorrow's test");
  assert.equal(deckKicker(dated, "2026-12-21"), "Test today");
  assert.equal(deckArea(dated, "2026-12-18"), "upcoming");
  assert.equal(deckArea(dated, "2026-12-22"), "past");

  const pad = UNIT3_CARDS.find((card) => card.type === "fill-in");
  const pick = UNIT3_CARDS.find((card) => card.mode === "pick");
  assert.equal(bibleMode(pad, false), "type");
  assert.equal(bibleMode(pad, true), "pick");
  assert.equal(bibleMode(pick, false), "pick");
  assert.equal(bibleMode(UNIT3_CARDS.find((card) => card.type === "true-false"), true), "bool");

  assert.match(play, /card\.explain/);
  assert.match(play, /card\.hint/);
  assert.match(play, /data-study-explain/);
  assert.match(play, /You put /);
  assert.match(play, /data-study-yours/);
  assert.match(quiz, /appendStudyDigit/);
  assert.match(quiz, /pad: deck\.input === "number"/);
  assert.match(worker, /g3-study-v24/);
  assert.match(worker, /math-unit3-data\.js/);
  assert.doesNotMatch(quiz, /Unit 3 Math Test Practice/);
});

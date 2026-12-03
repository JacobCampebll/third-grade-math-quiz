import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { applyDigit, canonical, digitLimit } from "../assets/grade.js";
import { MAX_LEVEL, START_LEVEL, TRACKS, makeQuestion } from "../assets/gym-math.js";
import {
  DAILY_BONUS,
  GYM_KEY,
  MASTERED_BOX,
  RANKS,
  blankGym,
  finishSession,
  gymReport,
  loadGym,
  nextWord,
  planDaily,
  rankFor,
  recordAnswer,
  recordWord,
  sanitizeGym,
  saveGym,
  trackState,
  wordCounts,
} from "../assets/gym.js";
import * as gymRules from "../assets/gym.js";
import { PASSAGE_SETS } from "../assets/passages.js";
import { WORDS, blanked, wordQuestion } from "../assets/words.js";

function seeded(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function plain(text) {
  return Number(String(text).replace(/,/g, ""));
}

test("every track makes valid questions at every level", () => {
  assert.equal(TRACKS.length, 9);
  assert.equal(gymRules.MAX_LEVEL, MAX_LEVEL);
  assert.equal(gymRules.START_LEVEL, START_LEVEL);
  const rng = seeded(20261203);
  for (const track of TRACKS) {
    assert.equal(track.levels.length, MAX_LEVEL, track.id);
    for (let level = 1; level <= MAX_LEVEL; level += 1) {
      const prompts = new Set();
      for (let round = 0; round < 400; round += 1) {
        const question = makeQuestion(track.id, level, rng);
        const where = `${track.id} level ${level}: ${question.prompt}`;
        assert.equal(question.track, track.id, where);
        assert.equal(question.level, level, where);
        assert.ok(["numeric", "choice"].includes(question.kind), where);
        for (const field of ["prompt", "hint", "explanation"]) {
          assert.ok(question[field].length > 8, `${where} ${field}`);
          assert.doesNotMatch(question[field], /NaN|undefined|Infinity|null|-\d/, `${where} ${field}`);
        }
        assert.equal(canonical(question, question.answer), question.answer, where);
        if (question.kind === "numeric") {
          assert.match(question.answer, /^(0|[1-9]\d*)$/, where);
          assert.ok(question.answer.length <= digitLimit(question), where);
          assert.ok(Number(question.answer) >= 0, where);
        } else {
          const labels = question.choices.map((choice) => choice.label);
          assert.ok(labels.length >= 3 && labels.length <= 4, where);
          assert.equal(new Set(labels).size, labels.length, where);
          assert.equal(new Set(question.choices.map((choice) => choice.id)).size, labels.length, where);
          assert.equal(question.choices.filter((choice) => choice.id === question.answer).length, 1, where);
        }
        if (question.figure) assert.ok(question.figureAlt.length > 10, where);
        prompts.add(`${question.prompt}|${question.figureAlt || ""}`);
      }
      assert.ok(prompts.size >= 12, `${track.id} level ${level} only makes ${prompts.size} different questions`);
    }
  }
  assert.equal(makeQuestion("nope", 2, rng), null);
  assert.equal(makeQuestion("multiply", 99, rng).level, MAX_LEVEL);
  assert.equal(makeQuestion("multiply", -4, rng).level, 1);
});

test("generated arithmetic is right", () => {
  const rng = seeded(7);
  let checked = 0;
  for (const track of TRACKS) {
    for (let level = 1; level <= MAX_LEVEL; level += 1) {
      for (let round = 0; round < 300; round += 1) {
        const question = makeQuestion(track.id, level, rng);
        const answer = Number(question.answer);
        const text = question.prompt;
        let match = text.match(/^What is ([\d,]+) ([×÷+−]) ([\d,]+)\?$/);
        if (match) {
          const a = plain(match[1]);
          const b = plain(match[3]);
          const expected = { "×": a * b, "÷": a / b, "+": a + b, "−": a - b }[match[2]];
          assert.equal(answer, expected, text);
          checked += 1;
          continue;
        }
        match = text.match(/^What is (\d+) \+ (\d+) \+ (\d+)\?$/);
        if (match) {
          assert.equal(answer, Number(match[1]) + Number(match[2]) + Number(match[3]), text);
          checked += 1;
          continue;
        }
        match = text.match(/^What is (\d+) \+ (\d+) × (\d+)\?$/);
        if (match) {
          assert.equal(answer, Number(match[1]) + Number(match[2]) * Number(match[3]), text);
          checked += 1;
          continue;
        }
        match = text.match(/^What is \((\d+) \+ (\d+)\) × (\d+)\?$/);
        if (match) {
          assert.equal(answer, (Number(match[1]) + Number(match[2])) * Number(match[3]), text);
          checked += 1;
          continue;
        }
        match = text.match(/^(\d+) × ____ = (\d+)\./);
        if (match) {
          assert.equal(Number(match[1]) * answer, Number(match[2]), text);
          checked += 1;
          continue;
        }
        match = text.match(/^____ ÷ (\d+) = (\d+)\./);
        if (match) {
          assert.equal(answer / Number(match[1]), Number(match[2]), text);
          checked += 1;
          continue;
        }
        match = text.match(/^(\d+) ÷ (\d+) does not come out even/);
        if (match) {
          assert.equal(answer, Number(match[1]) % Number(match[2]), text);
          assert.ok(answer > 0, text);
          checked += 1;
          continue;
        }
        match = text.match(/^(\d+)\/(\d+) = ____\/(\d+)\./);
        if (match) {
          assert.equal(Number(match[1]) * Number(match[3]), answer * Number(match[2]), text);
          checked += 1;
          continue;
        }
        match = text.match(/^What is (\d+)\/(\d+) of (\d+)\?$/);
        if (match) {
          assert.equal(answer, (Number(match[1]) * Number(match[3])) / Number(match[2]), text);
          checked += 1;
          continue;
        }
        match = text.match(/^Round ([\d,]+) to the nearest (ten|hundred|thousand)\.$/);
        if (match) {
          const place = { ten: 10, hundred: 100, thousand: 1000 }[match[2]];
          const value = plain(match[1]);
          assert.notEqual(value % place, place / 2, text);
          assert.equal(answer, Math.round(value / place) * place, text);
          checked += 1;
          continue;
        }
        match = text.match(/^(\d+) students are going on a trip\. Each van holds (\d+)/);
        if (match) {
          assert.equal(answer, Math.ceil(Number(match[1]) / Number(match[2])), text);
          checked += 1;
          continue;
        }
        match = text.match(/^Which is greater, (\d+)\/(\d+) or (\d+)\/(\d+)\?$/);
        if (match) {
          const first = Number(match[1]) / Number(match[2]);
          const second = Number(match[3]) / Number(match[4]);
          assert.notEqual(first, second, text);
          const right = question.choices.find((choice) => choice.id === question.answer).label;
          assert.equal(right, first > second ? `${match[1]}/${match[2]}` : `${match[3]}/${match[4]}`, text);
          checked += 1;
          continue;
        }
        match = text.match(/^Which is greater, (0\.\d+) or (0\.\d+)\?$/);
        if (match) {
          assert.notEqual(Number(match[1]), Number(match[2]), text);
          const right = question.choices.find((choice) => choice.id === question.answer).label;
          assert.equal(right, Number(match[1]) > Number(match[2]) ? match[1] : match[2], text);
          checked += 1;
        }
      }
    }
  }
  assert.ok(checked > 4000, `only ${checked} questions were checked`);
});

test("numeric answers can be longer than three digits only when the question allows it", () => {
  const plainQuestion = { kind: "numeric" };
  assert.equal(digitLimit(plainQuestion), 3);
  assert.equal(canonical(plainQuestion, "999"), "999");
  assert.equal(canonical(plainQuestion, "1000"), null);
  const long = { kind: "numeric", maxDigits: 5 };
  assert.equal(canonical(long, "16953"), "16953");
  assert.equal(canonical(long, "169530"), null);
  assert.equal(canonical(long, "0123"), null);
  assert.equal(digitLimit({ kind: "numeric", maxDigits: 40 }), 3);
  assert.equal(applyDigit("123", "4"), "123");
  assert.equal(applyDigit("123", "4", 5), "1234");
  assert.equal(applyDigit("12345", "6", 5), "12345");
});

test("three first-try answers in a row move a skill up, and three slips move it down", () => {
  let gym = blankGym();
  assert.equal(trackState(gym, "multiply").level, START_LEVEL);
  let step = recordAnswer(gym, "multiply", { tries: 1, solved: true }, "2026-12-03");
  assert.equal(step.stars, 3);
  assert.equal(step.change, "");
  step = recordAnswer(step.gym, "multiply", { tries: 1, solved: true }, "2026-12-03");
  step = recordAnswer(step.gym, "multiply", { tries: 1, solved: true }, "2026-12-03");
  assert.equal(step.change, "up");
  assert.equal(step.from, START_LEVEL);
  assert.equal(step.level, START_LEVEL + 1);
  assert.equal(step.gym.stars, 9);
  assert.equal(trackState(step.gym, "multiply").run, 0);
  assert.equal(trackState(step.gym, "divide").level, START_LEVEL);

  step = recordAnswer(step.gym, "multiply", { tries: 2, solved: true }, "2026-12-04");
  assert.equal(step.stars, 1);
  assert.equal(step.change, "");
  step = recordAnswer(step.gym, "multiply", { tries: 2, solved: false }, "2026-12-04");
  assert.equal(step.stars, 0);
  step = recordAnswer(step.gym, "multiply", { tries: 2, solved: false }, "2026-12-04");
  assert.equal(step.change, "down");
  assert.equal(step.level, START_LEVEL);
  const row = trackState(step.gym, "multiply");
  assert.deepEqual({ right: row.right, total: row.total, best: row.best, last: row.last }, { right: 3, total: 6, best: START_LEVEL + 1, last: "2026-12-04" });

  gym = blankGym();
  for (let count = 0; count < 60; count += 1) gym = recordAnswer(gym, "addsub", { tries: 1, solved: true }, "2026-12-03").gym;
  assert.equal(trackState(gym, "addsub").level, MAX_LEVEL);
  for (let count = 0; count < 60; count += 1) gym = recordAnswer(gym, "addsub", { tries: 2, solved: false }, "2026-12-03").gym;
  assert.equal(trackState(gym, "addsub").level, 1);

  // A slip between right answers does not pile up forever.
  gym = blankGym();
  for (let count = 0; count < 5; count += 1) {
    gym = recordAnswer(gym, "divide", { tries: 2, solved: true }, "2026-12-03").gym;
    gym = recordAnswer(gym, "divide", { tries: 1, solved: true }, "2026-12-03").gym;
    gym = recordAnswer(gym, "divide", { tries: 1, solved: true }, "2026-12-03").gym;
  }
  assert.equal(trackState(gym, "divide").level, START_LEVEL);
});

test("the daily plan covers every skill and the bonus is paid once a day", () => {
  const ids = TRACKS.map((track) => track.id);
  let gym = blankGym();
  gym = recordAnswer(gym, "multiply", { tries: 1, solved: true }, "2026-12-03").gym;
  const plan = planDaily(gym, ids, seeded(3));
  assert.equal(plan.length, 10);
  const math = plan.filter((slot) => slot.type === "math");
  assert.equal(math.length, 8);
  assert.equal(plan.filter((slot) => slot.type === "word").length, 2);
  assert.equal(new Set(math.map((slot) => slot.track)).size, 8);
  for (const slot of math) assert.ok(ids.includes(slot.track));
  const counts = {};
  for (const slot of math) counts[slot.track] = (counts[slot.track] || 0) + 1;
  assert.ok((counts.multiply || 0) <= 1);

  let done = finishSession(gym, { daily: true }, "2026-12-03");
  assert.equal(done.bonus, DAILY_BONUS);
  assert.equal(done.gym.dailyDone, "2026-12-03");
  assert.equal(done.gym.sessions, 1);
  done = finishSession(done.gym, { daily: true }, "2026-12-03");
  assert.equal(done.bonus, 0);
  done = finishSession(done.gym, { daily: false }, "2026-12-04");
  assert.equal(done.bonus, 0);
  assert.equal(done.gym.dailyDone, "2026-12-03");
  done = finishSession(done.gym, { daily: true }, "2026-12-04");
  assert.equal(done.bonus, DAILY_BONUS);
  assert.equal(done.gym.sessions, 4);
});

test("ranks rise with stars", () => {
  assert.equal(rankFor(0).name, RANKS[0].name);
  assert.equal(rankFor(0).fraction, 0);
  assert.equal(rankFor(29).index, 0);
  assert.equal(rankFor(29).toGo, 1);
  assert.equal(rankFor(30).index, 1);
  assert.equal(rankFor(55).fraction, 0.5);
  const top = rankFor(999999);
  assert.equal(top.index, RANKS.length - 1);
  assert.equal(top.next, null);
  assert.equal(top.fraction, 1);
  for (let index = 1; index < RANKS.length; index += 1) assert.ok(RANKS[index].stars > RANKS[index - 1].stars);
});

test("gym state saves, loads, and ignores junk", () => {
  const storage = {
    data: {},
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = value; },
  };
  assert.deepEqual(loadGym(storage), blankGym());
  let gym = recordAnswer(blankGym(), "stories", { tries: 1, solved: true }, "2026-12-03").gym;
  gym = recordWord(gym, "fragile", { tries: 1, solved: true }, "2026-12-03").gym;
  saveGym(storage, gym);
  assert.deepEqual(loadGym(storage), gym);
  assert.deepEqual(Object.keys(storage.data), [GYM_KEY]);
  storage.data[GYM_KEY] = "{not json";
  assert.deepEqual(loadGym(storage), blankGym());
  const cleaned = sanitizeGym({ tracks: { multiply: { level: 40, run: -3, right: "x" }, divide: null }, words: { fragile: { box: 99 } }, stars: -5, dailyDone: "yesterday" });
  assert.equal(cleaned.tracks.multiply.level, MAX_LEVEL);
  assert.equal(cleaned.tracks.multiply.run, 0);
  assert.equal(cleaned.tracks.multiply.right, 0);
  assert.equal(cleaned.tracks.divide, undefined);
  assert.equal(cleaned.words.fragile.box, 4);
  assert.equal(cleaned.stars, 0);
  assert.equal(cleaned.dailyDone, "");
  const report = gymReport(gym, TRACKS);
  assert.equal(report.length, TRACKS.length);
  const stories = report.find((row) => row.id === "stories");
  assert.deepEqual({ right: stories.right, total: stories.total, percent: stories.percent, last: stories.last }, { right: 1, total: 1, percent: 100, last: "2026-12-03" });
  assert.equal(report.find((row) => row.id === "divide").percent, null);
});

test("the word bank and its questions", () => {
  assert.equal(WORDS.length, 96);
  assert.equal(new Set(WORDS.map((entry) => entry.word)).size, WORDS.length);
  assert.equal(new Set(WORDS.map((entry) => entry.def)).size, WORDS.length);
  const rng = seeded(11);
  for (const entry of WORDS) {
    assert.ok(["adj", "verb", "noun"].includes(entry.pos), entry.word);
    assert.notEqual(blanked(entry), entry.sentence, `${entry.word} is not in its sentence`);
    assert.doesNotMatch(blanked(entry), new RegExp(`\\b${entry.word}\\b`, "i"), entry.word);
    assert.doesNotMatch(entry.def, new RegExp(entry.word, "i"), entry.word);
    for (const box of [0, 2]) {
      const question = wordQuestion(entry, WORDS, box, rng);
      assert.equal(question.word, entry.word);
      assert.equal(question.choices.length, 4, entry.word);
      assert.equal(new Set(question.choices.map((choice) => choice.label)).size, 4, entry.word);
      assert.equal(canonical(question, question.answer), question.answer);
      const right = question.choices.find((choice) => choice.id === question.answer).label;
      if (box === 0) {
        assert.equal(question.mode, "meaning");
        assert.equal(right, entry.def);
        assert.equal(question.quote, entry.sentence);
        assert.match(question.prompt, new RegExp(entry.word));
      } else {
        assert.equal(question.mode, "recall");
        assert.equal(right, entry.word);
        assert.equal(question.quote, "");
        assert.doesNotMatch(question.prompt, new RegExp(`\\b${entry.word}\\b`, "i"));
        assert.doesNotMatch(question.hint, new RegExp(`\\b${entry.word}\\b`, "i"));
      }
    }
  }
});

test("words move up a box when known and start over when missed", () => {
  let gym = blankGym();
  const rng = seeded(5);
  assert.equal(nextWord(gym, WORDS, [], rng).word, WORDS[0].word);
  assert.equal(nextWord(gym, WORDS, [WORDS[0].word], rng).word, WORDS[1].word);
  let step = recordWord(gym, "enormous", { tries: 1, solved: true }, "2026-12-03");
  assert.equal(step.box, 1);
  assert.equal(step.stars, 3);
  assert.equal(step.mastered, false);
  step = recordWord(step.gym, "enormous", { tries: 1, solved: true }, "2026-12-03");
  step = recordWord(step.gym, "enormous", { tries: 1, solved: true }, "2026-12-03");
  assert.equal(step.box, MASTERED_BOX);
  assert.equal(step.mastered, true);
  assert.deepEqual(wordCounts(step.gym, WORDS), { seen: 1, mastered: 1, total: 96 });
  step = recordWord(step.gym, "enormous", { tries: 2, solved: true }, "2026-12-04");
  assert.equal(step.box, 0);
  assert.equal(step.stars, 1);
  assert.deepEqual(wordCounts(step.gym, WORDS), { seen: 1, mastered: 0, total: 96 });

  // With four words still being learned, those come before any new word.
  gym = blankGym();
  for (const entry of WORDS.slice(0, 4)) gym = recordWord(gym, entry.word, { tries: 2, solved: false }, "2026-12-03").gym;
  for (let round = 0; round < 40; round += 1) {
    const picked = nextWord(gym, WORDS, [], rng).word;
    assert.ok(WORDS.slice(0, 4).some((entry) => entry.word === picked), picked);
  }
  // A session never repeats a word while others are left.
  const used = [];
  for (let round = 0; round < WORDS.length; round += 1) {
    const entry = nextWord(gym, WORDS, used, rng);
    assert.equal(used.includes(entry.word), false);
    used.push(entry.word);
  }
  assert.ok(nextWord(gym, WORDS, used, rng));
});

test("new reading passages have sound answer keys", () => {
  assert.equal(PASSAGE_SETS.length, 3);
  const keys = new Set(["g3-reading-hw9"]);
  const ids = new Set(["r1", "r2", "r3", "r4", "reading", "vocab"]);
  for (const set of PASSAGE_SETS) {
    assert.equal(keys.has(set.storageKey), false, set.storageKey);
    assert.equal(ids.has(set.id), false, set.id);
    keys.add(set.storageKey);
    ids.add(set.id);
    const words = set.passage.split(/\s+/).length;
    assert.ok(words >= 280 && words <= 400, `${set.id} has ${words} words`);
    assert.ok(set.passage.split(/\n\s*\n/).length >= 5, set.id);
    const scored = set.questions.filter((question) => question.kind !== "written");
    assert.equal(scored.length, 9, set.id);
    assert.equal(set.questions.filter((question) => question.kind === "written").length, 1, set.id);
    const positions = new Set();
    for (const question of scored) {
      assert.equal(question.choices.length, 4, question.id);
      assert.equal(new Set(question.choices.map((choice) => choice.id)).size, 4, question.id);
      assert.equal(new Set(question.choices.map((choice) => choice.label)).size, 4, question.id);
      assert.equal(canonical(question, question.answer), question.answer, question.id);
      assert.ok(question.explanation.length > 40, question.id);
      positions.add(question.choices.findIndex((choice) => choice.id === question.answer));
      if (question.skill === "text_evidence") {
        for (const choice of question.choices) {
          const body = choice.label.slice(1);
          assert.ok(set.passage.includes(body), `${question.id} is not quoted from the passage: ${choice.label}`);
        }
      }
      for (const quoted of `${question.prompt} ${question.explanation}`.match(/“[^”]+”/g) || []) {
        const body = quoted.slice(2, -1).replace(/[.,]$/, "");
        assert.ok(set.passage.includes(body), `${question.id} misquotes the passage: ${quoted}`);
      }
    }
    assert.equal(positions.size, 4, `${set.id} answers should not sit in one position`);
    for (const question of set.questions.filter((item) => item.kind === "written")) {
      assert.ok(canonical(question, question.example), question.id);
    }
  }
});

test("every versioned import in the app is in the offline shell", () => {
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const imports = [...quiz.matchAll(/from "\.\/([^"]+)"/g)].map((match) => match[1]);
  assert.ok(imports.length >= 14);
  for (const file of imports) assert.ok(worker.includes(`"./assets/${file}"`), file);
  for (const file of ["gym-math.js?v=study13", "gym.js?v=study16", "words.js?v=study13", "passages.js?v=study13", "grade.js?v=study13"]) {
    assert.ok(imports.includes(file), file);
  }
  for (const name of ["parent-progress.js", "gym.js", "gym-math.js", "words.js", "passages.js"]) {
    const source = readFileSync(new URL(`../assets/${name}`, import.meta.url), "utf8");
    for (const match of source.matchAll(/from "\.\/([^"]+)"/g)) {
      assert.ok(worker.includes(`"./assets/${match[1]}"`), `${name} imports ${match[1]}`);
    }
  }
});

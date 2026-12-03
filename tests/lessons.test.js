import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { QUESTIONS as ROUND1 } from "../assets/questions-r1.js";
import { QUESTIONS as ROUND2 } from "../assets/questions.js";
import { QUESTIONS as ROUND3 } from "../assets/questions-r3.js";
import { QUESTIONS as ROUND4 } from "../assets/questions-r4.js";
import { QUESTIONS as READING } from "../assets/reading.js";
import { QUESTIONS as VOCAB } from "../assets/vocabulary.js";
import { SKILLS, STYLES } from "../assets/taxonomy.js";
import {
  answerLabel,
  canonical,
  loadQuizState,
  recordFirstAnswer,
  saveQuizState,
  scoreState,
} from "../assets/grade.js";
import {
  LESSONS_SEEN_KEY,
  answerCousin,
  generateCousin,
  lessonFor,
  loadSeen,
  planMissFollowUp,
  rememberSeen,
  skillTitle,
  skillsInQuestions,
  unseenSkills,
} from "../assets/lessons.js";

const BANKS = [ROUND1, ROUND2, ROUND3, ROUND4, READING, VOCAB];
const BANK_IDS = new Set(BANKS.flatMap((questions) => questions.map((question) => question.id)));
const STRUCTURE_LABELS = {
  order: "It tells steps in order.",
  compare: "It compares two things.",
  problem: "It tells a problem and how it was solved.",
  cause: "It tells a cause and what happened because of it.",
};

const SINGLES = [
  "fraction_of_a_whole",
  "order_of_operations",
  "multi_digit_multiplication",
  "elapsed_time",
  "rounding",
  "area",
  "coordinates",
  "vocab_in_context",
];

const PASSAGE_WORDS = {
  soggy: "wet and soft",
  glance: "a quick look",
  scarce: "hard to find",
  sturdy: "strong and solid",
  weary: "very tired",
  frantic: "very rushed and worried",
};

const CLUE_WORDS = {
  ancient: "very old",
  brief: "short",
  generous: "happy to share",
  murmur: "a soft quiet sound",
  vanish: "to go out of sight",
  timid: "shy",
};

const PURPOSE = {
  inform: "tell facts",
  entertain: "tell a fun story",
  persuade: "ask the reader to do something",
};

const RANK = {
  okay: 0,
  cool: 1,
  cold: 2,
  freezing: 3,
  big: 1,
  huge: 2,
  enormous: 3,
  tired: 1,
  sleepy: 2,
  exhausted: 3,
  mad: 1,
  angry: 2,
  furious: 3,
  small: 1,
  tiny: 2,
  microscopic: 3,
  hungry: 1,
  starving: 2,
  ravenous: 3,
};

function memory(data = {}) {
  return {
    data,
    getItem(key) { return Object.prototype.hasOwnProperty.call(this.data, key) ? this.data[key] : null; },
    setItem(key, value) { this.data[key] = value; },
  };
}

function commas(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function timeLabel(hour, minute) {
  return `${hour}:${String(minute).padStart(2, "0")}`;
}

function factorLabel(number) {
  const list = [];
  for (let factor = 1; factor <= number; factor += 1) {
    if (number % factor === 0) list.push(factor);
  }
  return list.join(", ");
}

function affixMeaning(word) {
  if (word.startsWith("un")) return `not ${word.slice(2)}`;
  if (word.startsWith("pre")) return `before ${word.slice(3)}`;
  if (word.startsWith("re")) return `${word.slice(2)} again`;
  if (word.endsWith("less")) return `without ${word.slice(0, -4)}`;
  if (word.endsWith("ful")) return `full of ${word.slice(0, -3)}`;
  if (word.endsWith("en")) return `to make ${word.slice(0, -2)}`;
  throw new Error(word);
}

function correctText(question) {
  if (question.kind === "choice") {
    const choice = question.choices.find((item) => item.id === question.answer);
    assert.ok(choice, question.skill);
    return choice.label;
  }
  return question.answer;
}

function expectedText(question) {
  const facts = question.facts;
  switch (question.skill) {
    case "multiplication_facts":
      return String(facts.a * facts.b);
    case "commutative_property": {
      const [a, b] = facts.left;
      const [c, d] = facts.right;
      assert.deepEqual([c, d], [b, a]);
      if (facts.op === "×") return "true";
      assert.equal(facts.op, "−");
      assert.notEqual(a - b, b - a);
      return "false";
    }
    case "equivalent_products":
      assert.equal(facts.a * facts.b, facts.c * facts.d);
      return `${facts.c} × ${facts.d}`;
    case "equivalent_sums":
      assert.equal(facts.a + facts.b, facts.c + facts.d);
      return `${facts.c} + ${facts.d}`;
    case "equivalent_differences":
      assert.equal(facts.a - facts.b, facts.c - facts.d);
      return `${facts.c} − ${facts.d}`;
    case "missing_factor":
      assert.equal(facts.product % facts.factor, 0);
      return String(facts.product / facts.factor);
    case "skip_counting":
    case "number_patterns":
      return String(facts.start + facts.step * facts.shown);
    case "times_as_long":
      return String(facts.short * facts.times);
    case "equal_groups":
      return String(facts.groups * facts.each);
    case "array_total":
      return String(facts.rows * facts.cols);
    case "unit_price":
      return String(facts.price * facts.count);
    case "addition_missing_number":
      return String(facts.total - facts.known);
    case "subtraction_missing_number":
      return String(facts.start - facts.result);
    case "tenths_fraction_decimal":
      return facts.ask === "decimal" ? `0.${facts.shaded}` : `${facts.shaded}/10`;
    case "fraction_of_a_whole":
      return `${facts.shaded}/${facts.parts}`;
    case "factors":
      return factorLabel(facts.n);
    case "order_of_operations":
      return String(facts.a + facts.b * (facts.c - facts.d) - facts.e / facts.f);
    case "multi_digit_multiplication":
      return commas(facts.a * facts.b);
    case "elapsed_time": {
      const total = facts.startH * 60 + facts.startM + facts.add;
      return timeLabel(Math.floor(total / 60), total % 60);
    }
    case "rounding":
      return commas(Math.round(facts.n / facts.place) * facts.place);
    case "area":
      return String(facts.length * facts.width);
    case "coordinates":
      return `(${facts.x}, ${facts.y})`;
    case "main_idea_purpose":
      return PURPOSE[facts.purpose];
    case "key_detail":
      assert.equal(question.passage.includes(facts.fact), true, facts.fact);
      return facts.fact;
    case "sequence": {
      let at = -1;
      for (const event of facts.events) {
        const index = question.passage.indexOf(event);
        assert.ok(index > at, event);
        at = index;
      }
      return facts.ask === "first" ? facts.events[0] : facts.events[facts.events.length - 1];
    }
    case "text_evidence":
      assert.equal(question.passage.includes(facts.evidence), true);
      assert.equal(question.prompt.includes(facts.claim), true);
      return facts.evidence;
    case "vocab_in_context":
      assert.equal(question.prompt.includes(facts.word), true);
      return PASSAGE_WORDS[facts.word];
    case "context_clues":
      assert.equal(question.prompt.includes(facts.word), true);
      return CLUE_WORDS[facts.word];
    case "affixes":
      return affixMeaning(facts.word);
    case "stronger_words": {
      const ranked = facts.words.map((word) => {
        assert.equal(typeof RANK[word], "number", word);
        return word;
      });
      return ranked.sort((left, right) => RANK[right] - RANK[left])[0];
    }
    case "inference":
      assert.equal(question.passage.includes(facts.clue), true, facts.clue);
      return facts.answer;
    case "theme":
      assert.ok(facts.lesson.length > 10);
      return facts.lesson;
    case "figurative_language":
      assert.equal(question.prompt.includes(facts.phrase), true, facts.phrase);
      return facts.meaning;
    case "text_structure":
      assert.equal(question.passage.includes(facts.signal), true, facts.signal);
      return STRUCTURE_LABELS[facts.kind];
    default:
      throw new Error(`no checker for ${question.skill}`);
  }
}

function assertValidQuestion(question, { guide = false } = {}) {
  assert.equal(typeof question.prompt, "string");
  assert.ok(question.prompt.length > 8, question.skill);
  assert.equal(typeof question.explanation, "string");
  assert.ok(question.explanation.length > 8, question.skill);
  assert.ok(SKILLS.includes(question.skill), question.skill);
  assert.ok(STYLES.includes(question.style), `${question.skill} ${question.style}`);
  assert.equal(canonical(question, question.answer), question.answer, question.skill);
  const expected = expectedText(question);
  assert.equal(correctText(question), expected, `${question.skill} ${question.prompt}`);
  if (question.kind === "numeric") {
    assert.equal(question.style === "fact_fluency" || question.style === "word_problem", true, question.skill);
    assert.equal(question.figure, undefined);
  }
  if (question.kind === "true_false") assert.equal(question.style, "true_false");
  if (question.kind === "choice") {
    assert.equal(question.choices.length, 4, question.skill);
    const labels = question.choices.map((choice) => choice.label);
    assert.equal(new Set(labels).size, labels.length, `${question.skill} ${labels.join(" | ")}`);
    assert.equal(labels.filter((label) => label === expected).length, 1);
  }
  if (question.kind === "words") assert.fail(`${question.skill} cousins stay choice or numeric`);
  if (!guide) {
    assert.equal(question.id.startsWith(`cousin-${question.skill}-`), true, question.id);
    assert.equal(BANK_IDS.has(question.id), false);
  }
  if (question.skill === "key_detail") {
    for (const choice of question.choices) {
      if (choice.id !== question.answer) assert.equal(question.passage.includes(choice.label), false, choice.label);
    }
  }
}

test("every tagged skill has a picture lesson and a guided turn", () => {
  assert.equal(LESSONS_SEEN_KEY, "g3-lessons-seen-v1");
  const seen = new Set();
  for (const skill of SKILLS) {
    const lesson = lessonFor(skill);
    assert.ok(lesson, skill);
    assert.equal(lesson.skill, skill);
    assert.equal(lesson.title, skillTitle(skill));
    assert.equal(typeof lesson.example.headline, "string");
    assert.ok(lesson.example.steps.length >= 2, skill);
    assert.equal(typeof lesson.example.visual?.type, "string", skill);
    assert.ok(lesson.guided.hints.length >= 2, skill);
    assert.equal(lesson.guided.question.skill, skill);
    assertValidQuestion(lesson.guided.question, { guide: true });
    seen.add(skill);
  }
  assert.equal(seen.size, SKILLS.length);
  const tagged = new Set(BANKS.flatMap((questions) => questions.map((question) => question.skill)));
  for (const skill of tagged) assert.ok(lessonFor(skill), skill);
});

test("every generator yields valid questions with correct answers", () => {
  for (const skill of SKILLS) {
    const answers = new Set();
    for (let index = 0; index < 30; index += 1) {
      const question = generateCousin(skill);
      assert.equal(question.skill, skill);
      assertValidQuestion(question);
      answers.add(correctText(question));
      const graded = answerCousin(question, question.answer);
      assert.equal(graded.ok, true, skill);
      assert.equal(graded.correct, true, skill);
      const wrong = wrongRaw(question);
      const missed = answerCousin(question, wrong);
      assert.equal(missed.ok, true, skill);
      assert.equal(missed.correct, false, skill);
    }
    const minimum = SINGLES.includes(skill) ? 3 : 2;
    assert.ok(answers.size >= minimum, `${skill} only produced ${[...answers].join(", ")}`);
  }
});

test("a miss, a re-teach, and a cousin do not change the saved score", () => {
  const storage = memory({
    "g3-math-quiz-v1": "{\"answers\":{}}",
    "g3-math-quiz-r2": "{\"answers\":{\"q1\":{\"value\":\"q1-multiply\"}}}",
    "g3-sound-v1": "on",
    "g3-parent-pin": "keep",
  });
  const area = ROUND4.find((question) => question.skill === "area");
  const fraction = ROUND4.find((question) => question.skill === "fraction_of_a_whole");
  let state = loadQuizState(storage, ROUND4, "g3-math-quiz-r4");
  state = recordFirstAnswer(state, area, "1").state;
  state = recordFirstAnswer(state, fraction, fraction.choices.find((choice) => choice.id !== fraction.answer).id).state;
  saveQuizState(storage, state, "g3-math-quiz-r4");
  const before = scoreState(state, ROUND4);
  const snapshot = storage.getItem("g3-math-quiz-r4");
  const keys = Object.keys(storage.data).sort();
  assert.equal(before.correct, 0);
  assert.equal(before.answered, 2);

  for (const question of [area, fraction]) {
    const plan = planMissFollowUp(question);
    assert.equal(plan.skill, question.skill);
    assert.equal(plan.recap.headline, lessonFor(question.skill).example.headline);
    assert.equal(typeof plan.recap.visual.type, "string");
    assertValidQuestion(plan.cousin);
    assert.equal(BANK_IDS.has(plan.cousin.id), false);
    const right = answerCousin(plan.cousin, plan.cousin.answer);
    const wrong = answerCousin(plan.cousin, wrongRaw(plan.cousin));
    assert.equal(right.correct, true);
    assert.equal(wrong.correct, false);
    assert.equal(right.value === question.answer && plan.cousin.id === question.id, false);
  }

  const duplicate = recordFirstAnswer(state, area, area.answer);
  assert.equal(duplicate.duplicate, true);
  const after = scoreState(duplicate.state, ROUND4);
  assert.equal(after.correct, before.correct);
  assert.equal(after.answered, before.answered);
  assert.equal(after.total, before.total);
  assert.equal(storage.getItem("g3-math-quiz-r4"), snapshot);
  assert.deepEqual(Object.keys(storage.data).sort(), keys);
  assert.equal(answerLabel(area, state.answers[area.id].value), "1");
  assert.notEqual(state.answers[fraction.id].value, fraction.answer);

  const written = ROUND4.find((question) => question.kind === "written");
  const lesson = ROUND4.find((question) => question.kind === "lesson");
  assert.equal(planMissFollowUp(written), null);
  assert.equal(planMissFollowUp(lesson), null);
});

test("seen lessons use their own key and do not hide a started set", () => {
  const roundOne = JSON.stringify({ answers: { q1: { value: "q1-multiply" } }, drafts: {} });
  const storage = memory({ "g3-math-quiz-v1": roundOne });
  assert.deepEqual(loadSeen(storage), []);
  rememberSeen(storage, "area");
  rememberSeen(storage, "area");
  rememberSeen(storage, "not-a-skill");
  assert.deepEqual(loadSeen(storage), ["area"]);
  assert.equal(storage.getItem("g3-math-quiz-v1"), roundOne);
  assert.equal(Object.keys(storage.data).length, 2);
  const unseen = unseenSkills(ROUND4, loadSeen(storage));
  assert.equal(unseen.includes("area"), false);
  assert.equal(unseen.includes("rounding"), true);
  assert.deepEqual(skillsInQuestions(ROUND1).includes("multiplication_facts"), true);
  const loaded = loadQuizState(storage, ROUND1, "g3-math-quiz-v1");
  assert.equal(scoreState(loaded, ROUND1).quizAnswered, 1);
});

test("cousin practice in the page does not record an answer", () => {
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8");
  const start = quiz.indexOf("function gradeCousin(");
  const end = quiz.indexOf("function finishReteach(");
  assert.ok(start > 0 && end > start);
  const body = quiz.slice(start, end);
  assert.match(body, /answerCousin\(/);
  assert.doesNotMatch(body, /recordFirstAnswer|saveState|saveQuizState/);
  assert.match(quiz, /LESSONS_SEEN_KEY/);
  assert.match(quiz, /motionOk\(/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(`${quiz}\n${css}`, /\bLEGO\b/);
});

function wrongRaw(question) {
  if (question.kind === "numeric") return question.answer === "0" ? "1" : "0";
  if (question.kind === "true_false") return question.answer === "true" ? "false" : "true";
  return question.choices.find((choice) => choice.id !== question.answer).id;
}

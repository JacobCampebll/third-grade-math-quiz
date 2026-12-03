import assert from "node:assert/strict";
import test from "node:test";
import { QUESTIONS as ROUND1 } from "../assets/questions-r1.js";
import { QUESTIONS as ROUND2 } from "../assets/questions.js";
import { QUESTIONS as ROUND3 } from "../assets/questions-r3.js";
import { QUESTIONS as ROUND4 } from "../assets/questions-r4.js";
import { QUESTIONS as READING } from "../assets/reading.js";
import { QUESTIONS as VOCAB } from "../assets/vocabulary.js";
import { PASSAGE_SETS } from "../assets/passages.js";
import { SKILLS, STYLES } from "../assets/taxonomy.js";

const BANKS = [
  ["round 1", ROUND1],
  ["round 2", ROUND2],
  ["round 3", ROUND3],
  ["round 4", ROUND4],
  ["reading", READING],
  ["vocabulary", VOCAB],
  ...PASSAGE_SETS.map((set) => [set.id, set.questions]),
];

function allQuestions() {
  return BANKS.flatMap(([, questions]) => questions);
}

test("every question has a skill and a style from the allowed lists", () => {
  assert.equal(new Set(SKILLS).size, SKILLS.length);
  assert.equal(new Set(STYLES).size, STYLES.length);
  const skills = new Set(SKILLS);
  const styles = new Set(STYLES);
  const usedSkills = new Set();
  const usedStyles = new Set();
  let count = 0;
  for (const [name, questions] of BANKS) {
    assert.ok(questions.length > 0, name);
    const ids = new Set();
    for (const question of questions) {
      count += 1;
      assert.equal(ids.has(question.id), false, `${name} duplicate ${question.id}`);
      ids.add(question.id);
      assert.equal(typeof question.skill, "string", `${name} ${question.id} skill`);
      assert.equal(typeof question.style, "string", `${name} ${question.id} style`);
      assert.ok(question.skill.length > 0, `${name} ${question.id} skill`);
      assert.ok(question.style.length > 0, `${name} ${question.id} style`);
      assert.ok(skills.has(question.skill), `${name} ${question.id} skill ${question.skill}`);
      assert.ok(styles.has(question.style), `${name} ${question.id} style ${question.style}`);
      usedSkills.add(question.skill);
      usedStyles.add(question.style);
      if (question.kind === "written") assert.equal(question.style, "written_explain", question.id);
      if (question.kind === "lesson") assert.equal(question.style, "lesson", question.id);
      if (question.kind === "true_false") assert.equal(question.style, "true_false", question.id);
      if (question.style === "fact_fluency") {
        assert.equal(question.kind, "numeric", question.id);
        assert.equal(question.figure, undefined, question.id);
      }
      if (question.style === "equation_choice") assert.equal(question.kind, "choice", question.id);
      if (question.style === "array_figure") assert.equal(typeof question.figure, "string", question.id);
      if (question.style === "passage_question") assert.equal(question.kind, "choice", question.id);
    }
  }
  assert.equal(count, 164);
  for (const skill of SKILLS) assert.ok(usedSkills.has(skill), `unused skill ${skill}`);
  for (const style of STYLES) assert.ok(usedStyles.has(style), `unused style ${style}`);
});

test("tenths is one skill shown in several styles", () => {
  const tenths = allQuestions().filter((question) => question.skill === "tenths_fraction_decimal");
  const styles = new Set(tenths.map((question) => question.style));
  for (const style of ["shaded_tenths_strip", "number_line", "word_problem", "symbol_conversion", "true_false", "lesson", "written_explain"]) {
    assert.ok(styles.has(style), style);
  }
  for (const question of tenths) {
    if (question.style === "symbol_conversion") assert.equal(question.figure, undefined, question.id);
    if (question.style === "shaded_tenths_strip") assert.equal(question.figure, "tenthsStrip", question.id);
    if (question.style === "number_line") assert.equal(question.figure, "tenthsLine", question.id);
  }
  const lesson = ROUND4.find((question) => question.id === "r4lesson");
  assert.equal(lesson.skill, "tenths_fraction_decimal");
  assert.equal(lesson.style, "lesson");
  const eighths = allQuestions().find((question) => question.style === "shaded_fraction");
  assert.equal(eighths.skill, "fraction_of_a_whole");
  assert.equal(eighths.figure, "eighths");
  const point = allQuestions().find((question) => question.style === "coordinate_grid");
  assert.equal(point.skill, "coordinates");
  assert.equal(point.figure, "coordGrid");
});

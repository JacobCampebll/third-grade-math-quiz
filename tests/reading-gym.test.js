import test from "node:test";
import assert from "node:assert/strict";
import { READ_PASSAGES } from "../assets/reading-gym.js";

const KINDS = ["Story", "Science", "History"];
const SKILLS = [
  "key_detail",
  "inference",
  "main_idea",
  "vocab_in_context",
  "sequence",
  "text_evidence",
  "theme",
  "text_structure",
  "figurative_language",
];
const WORD_RANGE = { 1: [90, 130], 2: [140, 190], 3: [190, 250] };

const passageText = (p) => p.paragraphs.join(" ");
const wordCount = (p) => passageText(p).split(/\s+/).filter(Boolean).length;
const allQuestions = () => READ_PASSAGES.flatMap((p) => p.questions.map((q) => ({ p, q })));

// First quoted word or phrase in a prompt, accepting straight or curly quotes.
function firstQuoted(prompt) {
  const m = prompt.match(/“([^”]+)”|"([^"]+)"/);
  return m ? (m[1] ?? m[2]).trim().replace(/[.,!?]+$/, "") : null;
}

function stripQuotesAndPeriod(s) {
  return s
    .trim()
    .replace(/^["“”]+/, "")
    .replace(/["“”]+$/, "")
    .replace(/\.$/, "")
    .trim();
}

test("24 passages: 8 per level, level 1 first", () => {
  assert.equal(READ_PASSAGES.length, 24);
  const levels = READ_PASSAGES.map((p) => p.level);
  assert.deepEqual(levels, [...Array(8).fill(1), ...Array(8).fill(2), ...Array(8).fill(3)]);
});

test("ids are unique, well formed, and in order rg01..rg24", () => {
  const ids = READ_PASSAGES.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  ids.forEach((id, i) => {
    assert.match(id, /^rg\d\d$/);
    assert.equal(id, `rg${String(i + 1).padStart(2, "0")}`);
  });
});

test("kinds are allowed and each level has a mix", () => {
  for (const p of READ_PASSAGES) assert.ok(KINDS.includes(p.kind), `${p.id} kind ${p.kind}`);
  for (const level of [1, 2, 3]) {
    const inLevel = READ_PASSAGES.filter((p) => p.level === level);
    for (const kind of KINDS) {
      const n = inLevel.filter((p) => p.kind === kind).length;
      assert.ok(n >= 2 && n <= 4, `level ${level} has ${n} ${kind} passages`);
    }
  }
});

test("titles and paragraphs are well formed", () => {
  for (const p of READ_PASSAGES) {
    assert.equal(typeof p.title, "string");
    assert.ok(p.title.trim().length > 3, `${p.id} title`);
    assert.ok(Array.isArray(p.paragraphs), `${p.id} paragraphs`);
    assert.ok(p.paragraphs.length >= 2 && p.paragraphs.length <= 4, `${p.id} has ${p.paragraphs.length} paragraphs`);
    for (const para of p.paragraphs) {
      assert.equal(typeof para, "string");
      assert.ok(para.trim().length > 20, `${p.id} has a very short paragraph`);
    }
  }
  const titles = READ_PASSAGES.map((p) => p.title);
  assert.equal(new Set(titles).size, titles.length, "titles are unique");
});

test("word count fits the level", () => {
  for (const p of READ_PASSAGES) {
    const [min, max] = WORD_RANGE[p.level];
    const n = wordCount(p);
    assert.ok(n >= min && n <= max, `${p.id} has ${n} words, expected ${min}-${max}`);
  }
});

test("each passage has exactly 4 well formed questions", () => {
  for (const p of READ_PASSAGES) {
    assert.equal(p.questions.length, 4, `${p.id} question count`);
    p.questions.forEach((q, i) => {
      const where = `${p.id} q${i + 1}`;
      assert.ok(SKILLS.includes(q.skill), `${where} skill ${q.skill}`);
      assert.equal(typeof q.prompt, "string", where);
      assert.ok(q.prompt.trim().length > 10, `${where} prompt`);
      assert.ok(Array.isArray(q.choices), where);
      assert.equal(q.choices.length, 4, `${where} choice count`);
      for (const c of q.choices) {
        assert.equal(typeof c, "string", where);
        assert.ok(c.trim().length > 0, `${where} empty choice`);
      }
      const distinct = new Set(q.choices.map((c) => c.trim().toLowerCase()));
      assert.equal(distinct.size, 4, `${where} choices must all differ`);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, `${where} answer index`);
      assert.equal(typeof q.hint, "string", where);
      assert.equal(typeof q.explain, "string", where);
      assert.ok(q.hint.trim().length > 15, `${where} hint too short`);
      assert.ok(q.explain.trim().length > 15, `${where} explain too short`);
    });
  }
});

test("hints do not give away the answer text", () => {
  for (const { p, q } of allQuestions()) {
    const answer = q.choices[q.answer].toLowerCase().replace(/\.$/, "");
    if (answer.length < 12) continue;
    assert.ok(!q.hint.toLowerCase().includes(answer), `${p.id} hint contains the answer: ${q.prompt}`);
  }
});

test("each passage uses at least 3 skills and has a big-picture question", () => {
  for (const p of READ_PASSAGES) {
    const skills = new Set(p.questions.map((q) => q.skill));
    assert.ok(skills.size >= 3, `${p.id} uses only ${skills.size} skills`);
    assert.ok(
      ["inference", "main_idea", "theme"].some((s) => skills.has(s)),
      `${p.id} needs an inference, main_idea, or theme question`,
    );
  }
});

test("level 3 passages each have an inference question", () => {
  for (const p of READ_PASSAGES.filter((x) => x.level === 3)) {
    assert.ok(p.questions.some((q) => q.skill === "inference"), `${p.id} needs an inference question`);
  }
});

test("every skill is used at least 4 times overall", () => {
  const counts = Object.fromEntries(SKILLS.map((s) => [s, 0]));
  for (const { q } of allQuestions()) counts[q.skill] += 1;
  for (const s of SKILLS) assert.ok(counts[s] >= 4, `${s} used ${counts[s]} times`);
});

test("answer positions are balanced", () => {
  const counts = [0, 0, 0, 0];
  for (const { q } of allQuestions()) counts[q.answer] += 1;
  counts.forEach((n, i) => assert.ok(n >= 20 && n <= 28, `index ${i} is correct ${n} times`));
  for (const p of READ_PASSAGES) {
    const distinct = new Set(p.questions.map((q) => q.answer));
    assert.ok(distinct.size > 1, `${p.id} uses the same answer index for all questions`);
  }
});

test("vocab questions quote a word that appears in the passage", () => {
  for (const { p, q } of allQuestions()) {
    if (q.skill !== "vocab_in_context") continue;
    const word = firstQuoted(q.prompt);
    assert.ok(word, `${p.id} vocab prompt must quote the word: ${q.prompt}`);
    assert.ok(
      passageText(p).toLowerCase().includes(word.toLowerCase()),
      `${p.id} vocab word "${word}" is not in the passage`,
    );
  }
});

test("figurative language questions quote a phrase from the passage", () => {
  for (const { p, q } of allQuestions()) {
    if (q.skill !== "figurative_language") continue;
    const phrase = firstQuoted(q.prompt);
    assert.ok(phrase, `${p.id} figurative prompt must quote the phrase: ${q.prompt}`);
    assert.ok(
      passageText(p).toLowerCase().includes(phrase.toLowerCase()),
      `${p.id} phrase "${phrase}" is not in the passage`,
    );
  }
});

test("text_evidence correct choice appears verbatim in the passage", () => {
  for (const { p, q } of allQuestions()) {
    if (q.skill !== "text_evidence") continue;
    const text = passageText(p);
    const raw = q.choices[q.answer];
    const ok = text.includes(raw) || text.includes(stripQuotesAndPeriod(raw));
    assert.ok(ok, `${p.id} evidence choice is not in the passage: ${raw}`);
  }
});

test("no forbidden strings anywhere", () => {
  const everything = JSON.stringify(READ_PASSAGES);
  assert.doesNotMatch(everything, /\bLEGO\b/i);
  assert.doesNotMatch(everything, /Bridges|Mia\b|Nathan/);
  for (const p of READ_PASSAGES) {
    for (const s of [p.title, ...p.paragraphs]) assert.doesNotMatch(s, /undefined|null/, p.id);
    for (const q of p.questions) {
      for (const s of [q.prompt, q.hint, q.explain, ...q.choices]) {
        assert.doesNotMatch(s, /undefined|null/, `${p.id}: ${q.prompt}`);
      }
    }
  }
});

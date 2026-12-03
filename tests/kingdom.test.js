import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KINGDOM_COLS, KINGDOM_ROWS, PIECES, kingdomFor, newPieces } from "../assets/kingdom.js";
import { SPRINT_STAR_CAP, sprintQuestion, sprintStars, sprintType } from "../assets/sprint.js";
import { blankGym, recordSprint, sanitizeGym } from "../assets/gym.js";

test("kingdom pieces unlock in order and fit in the scene", () => {
  assert.equal(new Set(PIECES.map((piece) => piece.id)).size, PIECES.length);
  let last = 0;
  for (const piece of PIECES) {
    assert.ok(piece.stars > last, piece.id);
    last = piece.stars;
    assert.ok(piece.name.length > 2);
    assert.ok(piece.lift + piece.rows.length <= KINGDOM_ROWS, piece.id);
    for (const row of piece.rows) {
      assert.ok(piece.x >= 0 && piece.x + row.length <= KINGDOM_COLS, piece.id);
      assert.match(row, /^[a-z.]+$/, piece.id);
    }
  }
  assert.equal(kingdomFor(0).built.length, 0);
  assert.equal(kingdomFor(0).next.id, PIECES[0].id);
  assert.equal(kingdomFor(0).toGo, PIECES[0].stars);
  assert.equal(kingdomFor(PIECES[2].stars).built.length, 3);
  assert.equal(kingdomFor(99999).next, null);
  assert.equal(kingdomFor(0, 2).built.length, 2);
  assert.equal(kingdomFor(0).total, PIECES.length + 5);
  assert.deepEqual(newPieces(0, 0, 0, 1).map((piece) => piece.id), ["banner"]);
  assert.equal(kingdomFor("junk").built.length, 0);
  assert.deepEqual(newPieces(0, PIECES[1].stars).map((piece) => piece.id), [PIECES[0].id, PIECES[1].id]);
  assert.deepEqual(newPieces(PIECES[1].stars, PIECES[1].stars + 1), []);
});

test("fact sprint questions, typing, stars, and best score", () => {
  let seed = 5;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let last = "";
  for (let round = 0; round < 500; round += 1) {
    const question = sprintQuestion(rng, last);
    assert.notEqual(question.prompt, last);
    const times = question.prompt.match(/^(\d+) × (\d+)$/);
    const over = question.prompt.match(/^(\d+) ÷ (\d+)$/);
    assert.ok(times || over, question.prompt);
    const expected = times ? Number(times[1]) * Number(times[2]) : Number(over[1]) / Number(over[2]);
    assert.equal(question.answer, String(expected));
    assert.ok(question.answer.length <= 3);
    assert.ok(question.fact.endsWith(`= ${question.answer}`));
    last = question.prompt;
  }
  assert.deepEqual(sprintType("", "5", "56"), { typed: "5", result: "" });
  assert.deepEqual(sprintType("5", "6", "56"), { typed: "", result: "right" });
  assert.deepEqual(sprintType("5", "4", "56"), { typed: "", result: "miss" });
  assert.deepEqual(sprintType("5", "delete", "56"), { typed: "", result: "" });
  assert.deepEqual(sprintType("", "8", "8"), { typed: "", result: "right" });
  assert.equal(sprintStars(0), 0);
  assert.equal(sprintStars(7), 3);
  assert.equal(sprintStars(500), SPRINT_STAR_CAP);

  let saved = recordSprint(blankGym(), 12, sprintStars(12));
  assert.equal(saved.newBest, true);
  assert.equal(saved.gym.stars, 6);
  assert.equal(saved.gym.sprintBest, 12);
  saved = recordSprint(saved.gym, 9, sprintStars(9));
  assert.equal(saved.newBest, false);
  assert.equal(saved.gym.sprintBest, 12);
  assert.equal(saved.gym.sprintPlays, 2);
  assert.equal(sanitizeGym(JSON.parse(JSON.stringify(saved.gym))).sprintBest, 12);
  assert.equal(sanitizeGym({ sprintBest: "x" }).sprintBest, 0);
});

test("the new modules are in the offline shell", () => {
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  for (const file of ["kingdom.js", "sprint.js"]) {
    const used = quiz.match(new RegExp(`\\./${file.replace(".", "\\.")}\\?v=study\\d+`));
    assert.ok(used, file);
    assert.ok(worker.includes(`"./assets/${used[0].slice(2)}"`), file);
  }
});

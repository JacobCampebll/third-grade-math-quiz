import test from "node:test";
import assert from "node:assert/strict";
import { KINGDOM_COLS, KINGDOM_ROWS, TROPHIES } from "../assets/kingdom.js";
import { TRACKS, hintPicture, makeQuestion } from "../assets/gym-math.js";
import { WORDS } from "../assets/words.js";
import {
  BOSS_BONUS,
  blankGym,
  bossState,
  dueReviews,
  ghostCount,
  knightOptions,
  loadGym,
  nextPassage,
  planBoss,
  planDaily,
  planTrack,
  readCounts,
  recordAnswer,
  recordBoss,
  recordRead,
  recordSpell,
  recordSprint,
  rewardProgress,
  sanitizeGym,
  saveGym,
  setKnight,
  setReward,
  spellWords,
  weekId,
} from "../assets/gym.js";

const ids = TRACKS.map((track) => track.id);

function seeded(seed) {
  let value = seed;
  return () => { value = (value * 1103515245 + 12345) % 2147483648; return value / 2147483648; };
}

test("a missed question comes back the next day and clears when answered", () => {
  let gym = blankGym();
  gym = recordAnswer(gym, "divide", { tries: 2, solved: true }, "2026-12-01").gym;
  assert.deepEqual(gym.review, [{ track: "divide", level: 2, due: "2026-12-02" }]);
  assert.deepEqual(dueReviews(gym, "2026-12-01"), []);
  assert.equal(dueReviews(gym, "2026-12-02").length, 1);
  assert.equal(dueReviews(gym, "2026-12-02", "multiply").length, 0);
  gym = recordAnswer(gym, "divide", { tries: 2, solved: true }, "2026-12-01").gym;
  assert.equal(gym.review.length, 1, "the same skill and level is queued once");

  const daily = planDaily(gym, ids, seeded(4), "2026-12-02");
  assert.equal(daily.length, 10);
  assert.deepEqual(daily.filter((slot) => slot.review), [{ type: "math", track: "divide", level: 2, review: true }]);
  assert.equal(planDaily(gym, ids, seeded(4), "2026-12-01").filter((slot) => slot.review).length, 0);
  assert.deepEqual(planTrack("divide", 8, gym, "2026-12-02")[0], { type: "math", track: "divide", level: 2, review: true });
  assert.equal(planTrack("multiply", 8, gym, "2026-12-02").filter((slot) => slot.review).length, 0);

  const missedAgain = recordAnswer(gym, "divide", { tries: 3, solved: false }, "2026-12-02", { level: 2, review: true }).gym;
  assert.deepEqual(missedAgain.review, [{ track: "divide", level: 2, due: "2026-12-04" }]);
  const fixed = recordAnswer(gym, "divide", { tries: 1, solved: true }, "2026-12-02", { level: 2, review: true }).gym;
  assert.deepEqual(fixed.review, []);
  const plain = recordAnswer(gym, "divide", { tries: 1, solved: true }, "2026-12-02").gym;
  assert.equal(plain.review.length, 1, "a normal right answer leaves the queue alone");
});

test("reading and spelling tallies, and which come next", () => {
  const passages = [{ id: "rg01" }, { id: "rg02" }, { id: "rg03" }];
  let gym = blankGym();
  assert.equal(nextPassage(gym, passages).id, "rg01");
  let step = recordRead(gym, "rg01", { tries: 1, solved: true }, "2026-12-01");
  assert.equal(step.stars, 3);
  gym = recordRead(step.gym, "rg01", { tries: 3, solved: false }, "2026-12-01").gym;
  assert.deepEqual(gym.read.rg01, { right: 1, total: 2, last: "2026-12-01" });
  assert.equal(gym.days["2026-12-01"].q, 2);
  assert.equal(nextPassage(gym, passages).id, "rg02");
  gym = recordRead(gym, "rg02", { tries: 1, solved: true }, "2026-12-03").gym;
  gym = recordRead(gym, "rg03", { tries: 1, solved: true }, "2026-12-02").gym;
  assert.equal(nextPassage(gym, passages).id, "rg01");
  assert.deepEqual(readCounts(gym, passages), { done: 3, total: 3 });

  step = recordSpell(gym, "fragile", { tries: 2, solved: true }, "2026-12-03");
  assert.equal(step.stars, 1);
  assert.deepEqual(step.gym.spell.fragile, { right: 0, total: 1, last: "2026-12-03" });
  const words = spellWords(blankGym(), WORDS, 6, seeded(2));
  assert.equal(words.length, 6);
  assert.equal(new Set(words.map((entry) => entry.word)).size, 6);
  let met = blankGym();
  for (const entry of WORDS.slice(20, 30)) met.words[entry.word] = { box: 1, seen: 1, last: "2026-12-01" };
  for (const entry of spellWords(met, WORDS, 6, seeded(9))) assert.ok(met.words[entry.word], entry.word);
});

test("the weekly boss can be won once a week", () => {
  assert.equal(weekId("2026-12-03"), "2026-11-30");
  assert.equal(weekId("2026-11-30"), "2026-11-30");
  assert.equal(weekId("2026-12-06"), "2026-11-30");
  assert.equal(weekId("2026-12-07"), "2026-12-07");
  let gym = blankGym();
  gym.tracks.fractions = { level: 5, run: 0, slips: 0, right: 0, total: 0, best: 5, last: "" };
  const plan = planBoss(gym, ids);
  assert.equal(plan.length, 5);
  assert.deepEqual(plan[0], { type: "math", track: "fractions", level: 6, boss: true });
  for (const slot of plan) assert.ok(slot.level >= 3 && slot.level <= 6 && slot.boss);
  assert.equal(bossState(gym, "2026-12-03").won, false);
  let result = recordBoss(gym, 3, "2026-12-03");
  assert.equal(result.won, false);
  assert.equal(result.gym.boss.wins, 0);
  result = recordBoss(result.gym, 4, "2026-12-03");
  assert.deepEqual([result.won, result.firstWin, result.bonus], [true, true, BOSS_BONUS]);
  assert.equal(result.gym.stars, BOSS_BONUS);
  assert.equal(bossState(result.gym, "2026-12-05").won, true);
  const again = recordBoss(result.gym, 5, "2026-12-05");
  assert.deepEqual([again.firstWin, again.bonus, again.gym.boss.wins], [false, 0, 1]);
  assert.equal(recordBoss(again.gym, 1, "2026-12-06").gym.boss.won, true, "a later loss keeps the week's win");
  assert.equal(bossState(again.gym, "2026-12-07").won, false);
  assert.equal(recordBoss(again.gym, 5, "2026-12-08").gym.boss.wins, 2);
  for (const piece of TROPHIES) {
    assert.ok(piece.lift + piece.rows.length <= KINGDOM_ROWS, piece.id);
    for (const row of piece.rows) assert.ok(piece.x + row.length <= KINGDOM_COLS, piece.id);
  }
});

test("knight colors unlock with stars, and a reward counts stars from when it was set", () => {
  let gym = blankGym();
  assert.deepEqual(gym.knight, { plume: "r", shield: "b", crest: "r" });
  assert.equal(setKnight(gym, "plume", "p"), gym, "locked colors are refused");
  assert.equal(setKnight(gym, "cape", "b"), gym);
  assert.equal(setKnight(gym, "plume", "b").knight.plume, "b");
  gym.stars = 300;
  assert.equal(setKnight(gym, "shield", "p").knight.shield, "p");
  assert.deepEqual(knightOptions(60).filter((color) => color.open).map((color) => color.key), ["r", "b", "g"]);

  assert.equal(rewardProgress(gym), null);
  gym = setReward(gym, "  Movie night  ", 200);
  assert.deepEqual(gym.reward, { text: "Movie night", start: 300, target: 500 });
  assert.deepEqual(rewardProgress(gym), { text: "Movie night", have: 0, need: 200, done: false, fraction: 0 });
  gym.stars = 400;
  assert.equal(rewardProgress(gym).fraction, 0.5);
  gym.stars = 900;
  assert.deepEqual([rewardProgress(gym).have, rewardProgress(gym).done], [200, true]);
  assert.equal(setReward(gym, "", 50).reward, null);
  assert.equal(setReward(gym, "Zoo", 0).reward, null);
});

test("the sprint ghost is the best run's answer times", () => {
  let gym = recordSprint(blankGym(), 3, 1, "2026-12-03", [4, 9, 30]).gym;
  assert.deepEqual(gym.sprintGhost, [4, 9, 30]);
  gym = recordSprint(gym, 2, 1, "2026-12-03", [1, 2]).gym;
  assert.deepEqual(gym.sprintGhost, [4, 9, 30], "a worse run keeps the old ghost");
  assert.equal(ghostCount(gym.sprintGhost, 3), 0);
  assert.equal(ghostCount(gym.sprintGhost, 9), 2);
  assert.equal(ghostCount(gym.sprintGhost, 60), 3);
  assert.equal(ghostCount(undefined, 10), 0);
});

test("the new saved fields survive a save and ignore junk", () => {
  let gym = blankGym();
  gym = recordAnswer(gym, "logic", { tries: 2, solved: true }, "2026-12-03").gym;
  gym = recordRead(gym, "rg05", { tries: 1, solved: true }, "2026-12-03").gym;
  gym = recordSpell(gym, "ancient", { tries: 1, solved: true }, "2026-12-03").gym;
  gym = recordBoss(gym, 5, "2026-12-03").gym;
  gym = setReward(gym, "Pizza", 50);
  gym = recordSprint(gym, 5, 2, "2026-12-03", [3, 8, 20, 31, 50]).gym;
  const storage = { data: {}, getItem(key) { return this.data[key] ?? null; }, setItem(key, value) { this.data[key] = String(value); } };
  saveGym(storage, gym);
  assert.deepEqual(loadGym(storage), gym);
  const junk = sanitizeGym({ review: [{ track: 5 }, { track: "divide", level: 99, due: "2026-12-04" }, "x"], read: { a: null, b: { right: -2 } }, boss: { week: "soon", won: "yes", wins: -1 }, knight: { plume: "zz", shield: "g" }, reward: { text: "   " }, sprintGhost: [5, "x", 400, 2] });
  assert.deepEqual(junk.review, [{ track: "divide", level: 6, due: "2026-12-04" }]);
  assert.deepEqual(junk.read, { b: { right: 0, total: 0, last: "" } });
  assert.deepEqual(junk.boss, { week: "", won: false, wins: 0 });
  assert.deepEqual(junk.knight, { plume: "r", shield: "g", crest: "r" });
  assert.equal(junk.reward, null);
  assert.deepEqual(junk.sprintGhost, [0, 2, 5]);
});

test("hint pictures match their questions", () => {
  assert.deepEqual(hintPicture("What is 7 × 8?"), { type: "array", rows: 7, cols: 8, alt: "7 rows of 8 dots" });
  assert.equal(hintPicture("What is 56 ÷ 8?").rows, 7);
  assert.equal(hintPicture("What is 34 × 6?"), null);
  assert.deepEqual(hintPicture("Round 3,470 to the nearest hundred."), { type: "line", low: 3400, high: 3500, value: 3470, alt: "A number line from 3400 to 3500 with 3470 marked" });
  assert.equal(hintPicture("How many tens are in 340?"), null);
  const rng = seeded(12);
  let seen = 0;
  for (let round = 0; round < 200; round += 1) {
    const question = makeQuestion("multiply", 1, rng);
    if (!question.hintPicture) continue;
    seen += 1;
    assert.equal(question.hintPicture.rows * question.hintPicture.cols, Number(question.answer));
  }
  assert.ok(seen > 20);
});

test("backup saves one row per child profile and reads it back", async () => {
  const { saveBackup, fetchBackup, BACKUP_TABLE } = await import("../assets/account.js");
  const calls = [];
  const chain = (result) => {
    const step = { select: () => step, eq: (col, value) => { calls.push(["eq", col, value]); return step; }, single: async () => result, maybeSingle: async () => result };
    return step;
  };
  const client = {
    from(table) {
      calls.push(["from", table]);
      return {
        upsert(row, options) { calls.push(["upsert", row, options]); return chain({ data: { updated_at: row.updated_at }, error: null }); },
        select() { return chain({ data: { data: { stars: 7 }, updated_at: "2026-12-01T00:00:00Z" }, error: null }); },
      };
    },
  };
  const saved = await saveBackup(client, "p1", { stars: 7 }, "2026-12-01T00:00:00Z");
  assert.equal(saved.error, null);
  const upsert = calls.find((call) => call[0] === "upsert");
  assert.deepEqual(upsert[1], { profile_id: "p1", data: { stars: 7 }, updated_at: "2026-12-01T00:00:00Z" });
  assert.equal(upsert[2].onConflict, "profile_id");
  assert.equal(calls[0][1], BACKUP_TABLE);
  const found = await fetchBackup(client, "p1");
  assert.equal(found.data.data.stars, 7);
  assert.deepEqual(calls.find((call) => call[0] === "eq"), ["eq", "profile_id", "p1"]);
  assert.ok((await saveBackup(null, "p1", {})).error);
  assert.ok((await fetchBackup(client, "")).error);
});

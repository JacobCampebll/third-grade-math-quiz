import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BADGES, badgesFor, earnedIds, newBadges } from "../assets/badges.js";
import { COLOR_PICTURE_IDS } from "../assets/color-packs.js";
import { KEEP_DAYS, blankGym, finishSession, focusSkills, loadGym, recordAnswer, recordSprint, recordWord, sanitizeGym, saveGym, weekSummary } from "../assets/gym.js";

const quizSource = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");

test("badges are earned from the numbers and never by default", () => {
  assert.equal(new Set(BADGES.map((badge) => badge.id)).size, BADGES.length);
  assert.deepEqual(earnedIds({}), []);
  assert.deepEqual(earnedIds({ sessions: 1 }), ["first-steps"]);
  assert.deepEqual(earnedIds({ sprintPlays: 1, sprintBest: 26 }), ["first-steps", "sprint-15", "sprint-25"]);
  assert.deepEqual(earnedIds({ bestStreak: 7 }), ["streak-3", "streak-7"]);
  assert.deepEqual(earnedIds({ topLevel: 6, lowLevel: 2 }), ["level-4", "level-6"]);
  assert.deepEqual(earnedIds({ wordsMastered: 96, wordsTotal: 96 }), ["words-10", "words-25", "words-50", "words-all"]);
  assert.deepEqual(earnedIds({ wordsMastered: 0, wordsTotal: 0 }), []);
  const everything = { stars: 5000, sessions: 9, sprintPlays: 9, dailyDone: true, bestStreak: 99, topLevel: 6, lowLevel: 6, wordsMastered: 96, wordsTotal: 96, sprintBest: 99, kingdomDone: true, passagesRead: 24, passagesTotal: 24, bossWins: 9, dinoIds: ["hatchlings", "stego", "waving", "triceratops", "plated"], colorIds: COLOR_PICTURE_IDS };
  assert.equal(earnedIds(everything).length, BADGES.length);
  for (const badge of badgesFor({})) {
    assert.ok(badge.name.length > 2 && badge.how.length > 8, badge.id);
    assert.match(badge.art, /^[a-z]+$/, badge.id);
    assert.match(badge.tone, /^[a-z]$/, badge.id);
    assert.ok(new RegExp(`${badge.art}: \\[`).test(quizSource), `no picture for ${badge.art}`);
    assert.equal(badge.earned, false);
  }
  assert.deepEqual(newBadges(["first-steps"], { sessions: 1, dailyDone: true }).map((badge) => badge.id), ["daily-hero"]);
  assert.deepEqual(newBadges(["first-steps", "daily-hero"], { sessions: 1, dailyDone: true }), []);
});

test("each day's practice is logged and summed into a week", () => {
  let gym = blankGym();
  gym = recordAnswer(gym, "multiply", { tries: 1, solved: true }, "2026-12-01").gym;
  gym = recordAnswer(gym, "multiply", { tries: 2, solved: true }, "2026-12-01").gym;
  gym = recordWord(gym, "fragile", { tries: 1, solved: true }, "2026-12-01").gym;
  gym = finishSession(gym, { daily: true }, "2026-12-01").gym;
  gym = recordAnswer(gym, "divide", { tries: 3, solved: false }, "2026-12-03").gym;
  gym = recordSprint(gym, 10, 5, "2026-12-03").gym;
  gym = recordAnswer(gym, "divide", { tries: 1, solved: true }, "2026-11-25").gym;
  assert.deepEqual(gym.days["2026-12-01"], { q: 3, right: 2, stars: 3 + 1 + 3 + 5, sessions: 1, sprints: 0 });
  assert.deepEqual(gym.days["2026-12-03"], { q: 1, right: 0, stars: 5, sessions: 0, sprints: 1 });

  const { week, before } = weekSummary(gym, "2026-12-03");
  assert.equal(week.rows.length, 7);
  assert.equal(week.rows[0].day, "2026-11-27");
  assert.equal(week.rows[6].day, "2026-12-03");
  assert.equal(week.rows[6].label, "Thu");
  assert.equal(week.q, 4);
  assert.equal(week.right, 2);
  assert.equal(week.percent, 50);
  assert.equal(week.stars, 17);
  assert.equal(week.daysPracticed, 2);
  assert.equal(week.sprints, 1);
  assert.equal(before.q, 1);
  assert.equal(before.daysPracticed, 1);
  assert.equal(weekSummary(blankGym(), "2026-12-03").week.percent, null);
  assert.equal(weekSummary(gym, "junk"), null);

  const storage = { data: {}, getItem(key) { return this.data[key] ?? null; }, setItem(key, value) { this.data[key] = String(value); } };
  saveGym(storage, gym);
  assert.deepEqual(loadGym(storage), gym);
  assert.deepEqual(sanitizeGym({ days: { nope: { q: 4 }, "2026-12-03": { q: "x", stars: 2 } } }).days, { "2026-12-03": { q: 0, right: 0, stars: 2, sessions: 0, sprints: 0 } });

  let long = blankGym();
  for (let day = 1; day <= KEEP_DAYS + 20; day += 1) {
    const stamp = new Date(Date.UTC(2026, 0, day)).toISOString().slice(0, 10);
    long = recordAnswer(long, "multiply", { tries: 1, solved: true }, stamp).gym;
  }
  assert.equal(Object.keys(long.days).length, KEEP_DAYS);
  assert.equal(recordSprint(blankGym(), 4, 2).gym.stars, 2);
});

test("focus skills need enough answers and come weakest first", () => {
  const report = [
    { id: "a", total: 10, percent: 90 },
    { id: "b", total: 3, percent: 0 },
    { id: "c", total: 8, percent: 50 },
  ];
  assert.deepEqual(focusSkills(report).map((row) => row.id), ["c", "a"]);
});

test("the badge module is in the offline shell", () => {
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  const used = quiz.match(/\.\/badges\.js\?v=study\d+/);
  assert.ok(used);
  assert.ok(worker.includes(`"./assets/${used[0].slice(2)}"`));
});

// Fact Sprint: as many times-table facts as possible before the clock runs out.

export const SPRINT_SECONDS = 60;
export const SPRINT_STAR_CAP = 15;

// Harder facts come up more often than the 2s, 5s, and 10s.
const FACTORS = [2, 3, 3, 4, 4, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 11, 12, 12];

export function sprintQuestion(rng = Math.random, last = "") {
  for (let tries = 0; tries < 20; tries += 1) {
    const a = FACTORS[Math.floor(rng() * FACTORS.length)];
    const b = FACTORS[Math.floor(rng() * FACTORS.length)];
    const divide = rng() < 0.35;
    const prompt = divide ? `${a * b} ÷ ${a}` : `${a} × ${b}`;
    if (prompt === last) continue;
    return { prompt, answer: String(divide ? b : a * b), fact: divide ? `${a * b} ÷ ${a} = ${b}` : `${a} × ${b} = ${a * b}` };
  }
  return { prompt: "7 × 8", answer: "56", fact: "7 × 8 = 56" };
}

// One star for every two right answers, up to the cap.
export function sprintStars(score) {
  return Math.min(SPRINT_STAR_CAP, Math.floor(Math.max(0, score) / 2));
}

// What typing a digit does: nothing yet, a right answer, or a miss.
export function sprintType(typed, key, answer) {
  const next = key === "delete" ? typed.slice(0, -1) : `${typed}${key}`.slice(0, 3);
  if (next === answer) return { typed: "", result: "right" };
  if (next.length >= answer.length) return { typed: "", result: "miss" };
  return { typed: next, result: "" };
}

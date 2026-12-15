// Unit 3 math test practice. Original problems for the same skills.
// Official number answers are digits with no comma. The number pad still
// accepts a comma form, spaces, and leading zeros because these cards are marked numeric.
//
// The test is Tuesday, December 15, 2026.
// Home labels read testDate (and kickerLabel). The deck screen reads `when`.

const COMP_HINT = "When adding, if one number goes up, the other goes down. When subtracting, both move the same way.";
const STEP_HINT = "Do it one step at a time. First take away the ones that leave. Then add the ones that come.";

function apply(op, left, right) {
  return op === "+" ? left + right : left - right;
}

function uniqueWrongs(answer, pool) {
  const wrongs = [];
  for (const value of pool) {
    const text = String(value);
    if (text === String(answer) || wrongs.includes(text)) continue;
    wrongs.push(text);
    if (wrongs.length === 3) return wrongs;
  }
  throw new Error(`need 3 wrong choices for ${answer}`);
}

function numberCard(card, wrongs) {
  const answer = String(card.a);
  const pretty = Number(answer).toLocaleString("en-US");
  return {
    ...card,
    a: answer,
    type: "fill-in",
    numeric: true,
    accept: pretty === answer ? [answer] : [answer, pretty],
    choices: uniqueWrongs(answer, wrongs),
  };
}

function roundCard(n, place) {
  const answer = Math.round(n / place) * place;
  const placeName = place === 10 ? "ten" : "hundred";
  const digit = place === 10 ? n % 10 : Math.floor(n / 10) % 10;
  const spot = place === 10 ? "ones" : "tens";
  const direction = answer >= n ? "up" : "down";
  return numberCard({
    skill: place === 10 ? "round-ten" : "round-hundred",
    n,
    place,
    q: `Round ${n} to the nearest ${placeName}.`,
    a: answer,
    hint: `Look at the ${spot} digit. 5 or more rounds up.`,
    explain: `The ${spot} digit is ${digit}. ${digit >= 5 ? "5 or more rounds up." : "Less than 5 rounds down."} ${n} rounds ${direction} to ${answer}.`,
  }, [answer - place, answer + place, n, answer - 2 * place, answer + 2 * place]);
}

function compensateCard(op, left, right) {
  const leftValue = apply(op, left[0], left[1]);
  const rightValue = apply(op, right[0], right[1]);
  const truth = leftValue === rightValue;
  const d0 = right[0] - left[0];
  const d1 = right[1] - left[1];
  const moved = (delta) => (delta > 0 ? `up ${delta}` : delta < 0 ? `down ${-delta}` : "nowhere");
  const sameLine = truth
    ? `Both sides equal ${leftValue}, so this is true.`
    : `${leftValue} is not ${rightValue}, so this is false.`;
  const explain = op === "+"
    ? `The first number went ${moved(d0)} and the second went ${moved(d1)}. ${sameLine}`
    : `The first number went ${moved(d0)} and the second went ${moved(d1)}. ${truth ? "Both moved the same way, so the difference stays the same." : "They did not both move the same way."} ${sameLine}`;
  return {
    skill: "compensate",
    op,
    left,
    right,
    q: `True or false? ${left[0]} ${op} ${left[1]} = ${right[0]} ${op} ${right[1]}`,
    a: truth ? "True" : "False",
    type: "true-false",
    choices: ["True", "False"],
    hint: COMP_HINT,
    explain,
  };
}

function balanceCard(op, left, right) {
  const known = left.every((n) => n != null) ? left : right;
  const open = left.some((n) => n == null) ? left : right;
  if (open.filter((n) => n == null).length !== 1) throw new Error("balance needs one blank");
  const knownValue = apply(op, known[0], known[1]);
  const blankFirst = open[0] == null;
  const other = blankFirst ? open[1] : open[0];
  const answer = op === "+"
    ? knownValue - other
    : (blankFirst ? knownValue + other : other - knownValue);
  const full = left.some((n) => n == null) ? right : left;
  const blankSide = left.some((n) => n == null) ? left : right;
  const index = blankSide.findIndex((n) => n != null);
  const before = full[index];
  const after = blankSide[index];
  const delta = after - before;
  if (!delta) throw new Error("balance needs a change");
  const way = delta > 0 ? "up" : "down";
  const explain = op === "+"
    ? `${before} went ${way} by ${Math.abs(delta)}, so the other number moves the opposite way. The blank is ${answer}.`
    : `${before} went ${way} by ${Math.abs(delta)}. When you subtract, the other number moves the same way. The blank is ${answer}.`;
  const slot = (n) => (n == null ? "___" : String(n));
  return numberCard({
    skill: "balance",
    op,
    left,
    right,
    q: `Fill in the blank. ${slot(left[0])} ${op} ${slot(left[1])} = ${slot(right[0])} ${op} ${slot(right[1])}`,
    a: answer,
    hint: COMP_HINT,
    explain,
  }, [answer + 10, answer - 10, answer + 4, before, after]);
}

function closestCard(target, pairs, lead) {
  if (pairs.length !== 4) throw new Error("closest needs 4 pairs");
  const scored = pairs.map(([a, b]) => ({
    a,
    b,
    label: `${a} and ${b}`,
    sum: a + b,
    dist: Math.abs(a + b - target),
  }));
  const best = Math.min(...scored.map((item) => item.dist));
  const winners = scored.filter((item) => item.dist === best);
  if (winners.length !== 1) throw new Error(`closest tie for ${target}`);
  const winner = winners[0];
  const shown = target.toLocaleString("en-US");
  return {
    skill: "closest",
    target,
    pairs,
    q: `${lead} Which two numbers have a sum closest to ${shown}?`,
    a: winner.label,
    type: "multiple-choice",
    mode: "pick",
    choices: scored.filter((item) => item !== winner).map((item) => item.label),
    hint: "Round each number, then add. Pick the pair whose estimate is nearest the target.",
    explain: `${winner.a} + ${winner.b} = ${winner.sum}. That sum is only ${winner.dist} away from ${shown}, closer than the other pairs.`,
  };
}

function moreCard(left, right, q) {
  const answer = left - right;
  return numberCard({
    skill: "more",
    left,
    right,
    q,
    a: answer,
    explain: `This asks how many more, so subtract. ${left} − ${right} = ${answer}.`,
  }, [answer + 10, answer - 10, left + right, answer + 100]);
}

function notMatchCard(total, part, letter, q) {
  const minus = "−";
  const match = [
    `${total} ${minus} ${part} = ${letter}`,
    `${part} + ${letter} = ${total}`,
    `${total} ${minus} ${letter} = ${part}`,
  ];
  return {
    skill: "not-match",
    total,
    part,
    letter,
    q,
    a: `${total} + ${part} = ${letter}`,
    type: "multiple-choice",
    mode: "pick",
    choices: match,
    explain: `The story takes a part away from the whole. ${total} + ${part} = ${letter} adds them, so it does not match. The other three equations all name the missing part.`,
  };
}

function multiCard(start, leave, arrive, q) {
  const afterLeave = start - leave;
  const answer = afterLeave + arrive;
  return numberCard({
    skill: "multi",
    start,
    leave,
    arrive,
    q,
    a: answer,
    hint: STEP_HINT,
    explain: `First, ${start} − ${leave} = ${afterLeave}. Then add ${arrive}. That makes ${answer}.`,
  }, [afterLeave, start + arrive, afterLeave - arrive, answer + 10, answer - 10, start - arrive + leave]);
}

function mixGroups(groups) {
  const buckets = groups.map((group) => group.slice());
  const out = [];
  let flip = false;
  while (buckets.some((bucket) => bucket.length)) {
    const order = flip ? [...buckets].reverse() : buckets;
    for (const bucket of order) {
      if (bucket.length) out.push(bucket.shift());
    }
    flip = !flip;
  }
  return out.map((card, index) => ({ ...card, id: index + 1 }));
}

const ROUND_TEN = [
  roundCard(85, 10),
  roundCard(42, 10),
  roundCard(67, 10),
  roundCard(735, 10),
  roundCard(214, 10),
];

const ROUND_HUNDRED = [
  roundCard(450, 100),
  roundCard(750, 100),
  roundCard(328, 100),
  roundCard(861, 100),
];

const COMPENSATE = [
  compensateCard("+", [436, 275], [440, 271]),
  compensateCard("+", [159, 348], [160, 347]),
  compensateCard("+", [582, 149], [580, 147]),
  compensateCard("−", [640, 285], [645, 290]),
  compensateCard("−", [814, 256], [816, 254]),
];

const BALANCE = [
  balanceCard("+", [538, 176], [null, 180]),
  balanceCard("−", [819, 246], [null, 250]),
  balanceCard("+", [274, 389], [270, null]),
  balanceCard("−", [905, 438], [900, null]),
];

const CLOSEST = [
  closestCard(500, [[241, 256], [190, 270], [320, 250], [140, 210]], "The sticker shop wants a total near 500."),
  closestCard(1000, [[648, 347], [510, 420], [780, 360], [455, 405]], "The book drive wants a total near 1,000."),
  closestCard(500, [[186, 309], [220, 240], [340, 210], [125, 175]], "The bake sale wants a total near 500."),
];

const MORE = [
  moreCard(486, 259, "The pet shop has 486 fish stickers and 259 bird stickers. How many more fish stickers are there?"),
  moreCard(372, 164, "Ava read 372 pages. Leo read 164 pages. How many more pages did Ava read?"),
  moreCard(815, 458, "Nico collected 815 bottle caps. Tess collected 458. How many more bottle caps does Nico have?"),
];

const NOT_MATCH = [
  notMatchCard(356, 129, "p", "The park planted 356 trees. 129 are maples, and the rest are oaks. Let p be the number of oaks. Which equation does NOT match this story?"),
  notMatchCard(540, 287, "n", "A train has 540 seats, and 287 of them are filled. Let n be the number of empty seats. Which equation does NOT match this story?"),
  notMatchCard(725, 268, "p", "A baker had 725 cookies and gave 268 away. Let p be the number of cookies left. Which equation does NOT match this story?"),
];

const MULTI = [
  multiCard(468, 86, 34, "The classroom shelf had 468 books. Students borrowed 86. Later, 34 books were returned. How many books are on the shelf now?"),
  multiCard(72, 18, 11, "A bus left the school with 72 riders. 18 got off at the park. Then 11 more riders got on. How many riders are on the bus now?"),
  multiCard(215, 48, 36, "The art room had 215 crayons. The class used up 48. Then a new box of 36 arrived. How many crayons are there now?"),
  multiCard(180, 27, 15, "Sam's team had 180 soccer balls in the shed. They took 27 to the field. Later they brought 15 back. How many balls are in the shed now?"),
  multiCard(506, 94, 40, "The snack stand had 506 juice boxes. It sold 94 at lunch. Then a delivery added 40 more. How many juice boxes are there now?"),
  multiCard(273, 58, 16, "Mia's garden had 273 strawberries. She picked 58 for a picnic. Then 16 more ripened. How many strawberries are in the garden now?"),
  multiCard(940, 85, 170, "The cafeteria started the morning with 940 apples. Kids took 85. Then a delivery brought 170 more. How many apples are there now?"),
];

const STRATEGY_MC = [
  {
    skill: "strategy",
    move: "jump",
    op: "+",
    start: 76,
    amount: 39,
    jump: 40,
    q: "76 + 39. Which is a smart first jump?",
    a: "+40",
    type: "multiple-choice",
    mode: "pick",
    choices: ["+30", "+50", "+9"],
    hint: "A friendly ten can be a smart first jump.",
    explain: "39 is one less than 40. Jump forward 40 first, then go back 1.",
  },
  {
    skill: "strategy",
    move: "jump",
    op: "−",
    start: 268,
    amount: 53,
    jump: 50,
    q: "268 − 53. Which is a smart first jump?",
    a: "−50",
    type: "multiple-choice",
    mode: "pick",
    choices: ["−40", "−60", "+50"],
    hint: "A friendly ten can be a smart first jump.",
    explain: "53 is close to 50. Jump back 50 first, then back 3 more.",
  },
  {
    skill: "strategy",
    move: "give",
    pair: [347, 296],
    friendly: [343, 300],
    q: "347 + 296. Which give-and-take keeps the same sum?",
    a: "343 + 300",
    type: "multiple-choice",
    mode: "pick",
    choices: ["351 + 300", "347 + 300", "343 + 296"],
    hint: "When you add, you can give some from one number to the other. The sum stays the same.",
    explain: "Move 4 from 347 to 296. 343 + 300 = 643, the same sum as 347 + 296.",
  },
];

const STRATEGY_PAD = [
  numberCard({
    skill: "strategy",
    move: "jump",
    op: "+",
    start: 76,
    amount: 39,
    jump: 40,
    q: "76 + 39 = ?",
    a: 76 + 39,
    hint: "Try a jump of a friendly ten, then fix it by 1.",
    explain: "Jump +40 to make 116, then go back 1. 76 + 39 = 115.",
  }, [116, 106, 125, 114]),
  numberCard({
    skill: "strategy",
    move: "jump",
    op: "−",
    start: 268,
    amount: 53,
    jump: 50,
    q: "268 − 53 = ?",
    a: 268 - 53,
    hint: "Jump back a friendly ten, then take the rest.",
    explain: "Jump back 50 to 218, then back 3. 268 − 53 = 215.",
  }, [218, 221, 205, 225]),
  numberCard({
    skill: "strategy",
    move: "count",
    op: "−",
    start: 502,
    amount: 487,
    q: "502 − 487 = ?",
    a: 502 - 487,
    hint: "Start at the smaller number and count up to the bigger one.",
    explain: "Count up from 487 to 502. That is 15, so 502 − 487 = 15.",
  }, [25, 5, 115, 13]),
];

export const UNIT3_CARDS = mixGroups([
  ROUND_TEN,
  ROUND_HUNDRED,
  COMPENSATE,
  BALANCE,
  CLOSEST,
  MORE,
  NOT_MATCH,
  MULTI,
  STRATEGY_MC,
  STRATEGY_PAD,
]);

export const UNIT3_DECK = {
  id: "unit3-math-test",
  title: "Unit 3 Math Test Practice",
  subject: "Math",
  kickerLabel: "Math",
  testDate: "2026-12-15",
  when: "Tuesday, December 15, 2026",
  area: "week",
  storageKey: "g3-math-unit3-v1",
  input: "number",
  tone: "red",
  art: "cards",
  mark: "MATH",
  prefix: "study",
  cardNoun: "Math Card",
  cards: UNIT3_CARDS,
};

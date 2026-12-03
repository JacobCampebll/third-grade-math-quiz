// Generated math practice for the Brain Gym.
// Every track has six levels. Level 2 is about where grade 3 sits in the
// middle of the year, and levels 4 to 6 reach into grades 4 and 5.
// Each question has a hint for a second try and an explanation.

export const MAX_LEVEL = 6;
export const START_LEVEL = 2;

export const TRACKS = [
  {
    id: "multiply",
    name: "Multiplication",
    icon: "✖️",
    levels: ["Facts with 2, 3, 4, 5, 10", "Facts with 6, 7, 8, 9", "Missing factors, 11s and 12s", "2-digit × 1-digit", "Tens × tens, 3-digit × 1-digit", "2-digit × 2-digit"],
  },
  {
    id: "divide",
    name: "Division",
    icon: "➗",
    levels: ["Dividing by 2, 3, 4, 5, 10", "Dividing by 6, 7, 8, 9", "Missing numbers", "Remainders", "2-digit ÷ 1-digit", "3-digit ÷ 1-digit"],
  },
  {
    id: "addsub",
    name: "Add & Subtract",
    icon: "➕",
    levels: ["2-digit numbers", "3-digit numbers", "Missing numbers", "4-digit numbers", "Three numbers at once", "5-digit numbers"],
  },
  {
    id: "fractions",
    name: "Fractions & Decimals",
    icon: "🍕",
    levels: ["Name the fraction", "Compare fractions", "Equal fractions", "Tenths as decimals", "Add and subtract fractions", "Fraction of a number, hundredths"],
  },
  {
    id: "stories",
    name: "Story Problems",
    icon: "📖",
    levels: ["One step, × and ÷", "One step, bigger numbers", "Two steps", "Two steps with money", "What to do with leftovers", "Three steps"],
  },
  {
    id: "patterns",
    name: "Patterns & Puzzles",
    icon: "🧩",
    levels: ["Skip counting", "What comes next", "Order of operations", "Mystery numbers", "Tricky patterns", "Shape equations"],
  },
  {
    id: "measure",
    name: "Time, Shapes & Money",
    icon: "📐",
    levels: ["Time, same hour", "Perimeter", "Area", "Time past the hour", "Missing sides", "Rounding and coins"],
  },
  {
    id: "place",
    name: "Big Numbers",
    icon: "🔢",
    levels: ["What a digit is worth", "Rounding to 10 and 100", "Expanded form", "1,000 more, rounding to 1,000", "Tens and hundreds inside a number", "Comparing decimals"],
  },
  {
    id: "logic",
    name: "Brain Teasers",
    icon: "🧠",
    levels: ["Mystery number clues", "Sum and difference", "Age puzzles", "Heads and legs", "Counting combinations", "Working backward"],
  },
];

const NAMES = ["Maya", "Leo", "Ava", "Noah", "Zoe", "Eli", "Ruby", "Owen", "Nora", "Sam"];

function int(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function shuffle(rng, list) {
  const out = list.slice();
  for (let index = out.length - 1; index > 0; index -= 1) {
    const other = Math.floor(rng() * (index + 1));
    [out[index], out[other]] = [out[other], out[index]];
  }
  return out;
}

function fmt(value) {
  return value.toLocaleString("en-US");
}

function num(prompt, answer, hint, explanation, extra = {}) {
  const text = String(answer);
  return {
    kind: "numeric",
    prompt,
    answer: text,
    hint,
    explanation,
    maxDigits: Math.min(6, Math.max(3, text.length + 1)),
    ...extra,
  };
}

function choose(rng, prompt, right, wrongs, hint, explanation, extra = {}) {
  const correct = String(right);
  const others = [];
  for (const label of wrongs.map(String)) {
    if (label !== correct && !others.includes(label)) others.push(label);
  }
  const labels = shuffle(rng, [correct, ...others.slice(0, 3)]);
  const choices = labels.map((label, index) => ({ id: `c${index}`, label }));
  return {
    kind: "choice",
    prompt,
    choices,
    answer: choices.find((choice) => choice.label === correct).id,
    hint,
    explanation,
    ...extra,
  };
}

function clock(minutes) {
  const total = ((minutes % 720) + 720) % 720;
  const hour = Math.floor(total / 60) || 12;
  return `${hour}:${String(total % 60).padStart(2, "0")}`;
}

function multiply(level, rng) {
  if (level <= 2) {
    const a = level === 1 ? pick(rng, [2, 3, 4, 5, 10]) : int(rng, 6, 9);
    const b = level === 1 ? int(rng, 2, 10) : int(rng, 3, 9);
    const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
    return num(
      `What is ${x} × ${y}?`,
      x * y,
      `Think of ${x} groups of ${y}. You can skip count by ${y}.`,
      `${x} groups of ${y} is ${x * y}.`,
    );
  }
  if (level === 3) {
    if (rng() < 0.5) {
      const a = int(rng, 3, 9);
      const b = int(rng, 6, 12);
      return num(
        `${a} × ____ = ${a * b}. What number goes in the blank?`,
        b,
        `Ask yourself: ${a} times what number makes ${a * b}? You can also divide ${a * b} by ${a}.`,
        `${a} × ${b} = ${a * b}, so the blank is ${b}.`,
      );
    }
    const a = pick(rng, [11, 12]);
    const b = int(rng, 3, 12);
    return num(
      `What is ${a} × ${b}?`,
      a * b,
      `Break ${a} into 10 and ${a - 10}. Multiply each part by ${b}, then add.`,
      `10 × ${b} = ${10 * b} and ${a - 10} × ${b} = ${(a - 10) * b}. ${10 * b} + ${(a - 10) * b} = ${a * b}.`,
    );
  }
  if (level === 4) {
    const tens = int(rng, 1, 4) * 10;
    const ones = int(rng, 2, 9);
    const a = tens + ones;
    const b = int(rng, 3, 9);
    return num(
      `What is ${a} × ${b}?`,
      a * b,
      `Break ${a} into ${tens} and ${ones}. Multiply each part by ${b}, then add.`,
      `${tens} × ${b} = ${tens * b} and ${ones} × ${b} = ${ones * b}. ${tens * b} + ${ones * b} = ${a * b}.`,
    );
  }
  if (level === 5) {
    if (rng() < 0.5) {
      const a = int(rng, 2, 9);
      const b = int(rng, 2, 9);
      return num(
        `What is ${a * 10} × ${b * 10}?`,
        a * b * 100,
        `Multiply ${a} × ${b} first. Both numbers are tens, so the answer has two more zeros.`,
        `${a} × ${b} = ${a * b}. Tens times tens makes hundreds, so ${a * 10} × ${b * 10} = ${fmt(a * b * 100)}.`,
      );
    }
    const hundreds = int(rng, 1, 4) * 100;
    const tens = int(rng, 1, 8) * 10;
    const ones = int(rng, 1, 9);
    const a = hundreds + tens + ones;
    const b = int(rng, 3, 7);
    return num(
      `What is ${a} × ${b}?`,
      a * b,
      `Break ${a} into ${hundreds}, ${tens}, and ${ones}. Multiply each part by ${b}, then add all three.`,
      `${hundreds} × ${b} = ${fmt(hundreds * b)}, ${tens} × ${b} = ${tens * b}, and ${ones} × ${b} = ${ones * b}. Added together, that is ${fmt(a * b)}.`,
    );
  }
  const a = int(rng, 1, 3) * 10 + int(rng, 2, 9);
  const bTens = int(rng, 1, 2) * 10;
  const bOnes = int(rng, 2, 9);
  const b = bTens + bOnes;
  return num(
    `What is ${a} × ${b}?`,
    a * b,
    `Break ${b} into ${bTens} and ${bOnes}. Find ${a} × ${bTens} and ${a} × ${bOnes}, then add.`,
    `${a} × ${bTens} = ${fmt(a * bTens)} and ${a} × ${bOnes} = ${a * bOnes}. ${fmt(a * bTens)} + ${a * bOnes} = ${fmt(a * b)}.`,
  );
}

function divide(level, rng) {
  if (level <= 2) {
    const d = level === 1 ? pick(rng, [2, 3, 4, 5, 10]) : int(rng, 6, 9);
    const q = level === 1 ? int(rng, 2, 10) : int(rng, 3, 9);
    return num(
      `What is ${d * q} ÷ ${d}?`,
      q,
      `Think: ${d} times what number makes ${d * q}?`,
      `${d} × ${q} = ${d * q}, so ${d * q} ÷ ${d} = ${q}.`,
    );
  }
  if (level === 3) {
    const d = int(rng, 3, 9);
    const q = int(rng, 4, 12);
    if (rng() < 0.5) {
      return num(
        `____ ÷ ${d} = ${q}. What number goes in the blank?`,
        d * q,
        `Work backward. If you split the mystery number into ${d} equal groups, each group has ${q}. Multiply to rebuild it.`,
        `${q} × ${d} = ${d * q}, so the blank is ${d * q}.`,
      );
    }
    return num(
      `${d * q} ÷ ____ = ${q}. What number goes in the blank?`,
      d,
      `Think: ${q} times what number makes ${d * q}?`,
      `${q} × ${d} = ${d * q}, so ${d * q} ÷ ${d} = ${q}. The blank is ${d}.`,
    );
  }
  if (level === 4) {
    const d = int(rng, 3, 9);
    const q = int(rng, 3, 9);
    const r = int(rng, 1, d - 1);
    const n = d * q + r;
    if (rng() < 0.5) {
      return num(
        `${n} ÷ ${d} does not come out even. What is the remainder?`,
        r,
        `Find the biggest multiple of ${d} that is not more than ${n}. The remainder is what is left over.`,
        `${d} × ${q} = ${d * q}. ${n} − ${d * q} = ${r}, so the remainder is ${r}.`,
      );
    }
    return num(
      `You split ${n} marbles into groups of ${d}. How many full groups can you make?`,
      q,
      `Skip count by ${d} and stop before you pass ${n}.`,
      `${d} × ${q} = ${d * q}, and one more group would need ${d * (q + 1)}. So there are ${q} full groups, with ${r} left over.`,
    );
  }
  if (level === 5) {
    const d = int(rng, 3, 8);
    const q = int(rng, 11, Math.floor(99 / d));
    const n = d * q;
    const chunk = Math.floor(q / 10) * 10;
    const rest = n - d * chunk;
    return num(
      `What is ${n} ÷ ${d}?`,
      q,
      `Take out ${chunk} groups of ${d} first. That uses ${d * chunk}. Then divide what is left.`,
      rest
        ? `${d} × ${chunk} = ${d * chunk}. That leaves ${rest}, and ${rest} ÷ ${d} = ${rest / d}. ${chunk} + ${rest / d} = ${q}.`
        : `${d} × ${chunk} = ${n}, so ${n} ÷ ${d} = ${q}.`,
    );
  }
  const d = int(rng, 3, 9);
  const q = int(rng, 24, Math.min(160, Math.floor(999 / d)));
  const n = d * q;
  const chunk = Math.floor(q / 10) * 10;
  const rest = n - d * chunk;
  return num(
    `What is ${n} ÷ ${d}?`,
    q,
    `Take out ${chunk} groups of ${d} first. ${d} × ${chunk} = ${d * chunk}. Then divide what is left.`,
    rest
      ? `${d} × ${chunk} = ${d * chunk}. That leaves ${rest}, and ${rest} ÷ ${d} = ${rest / d}. ${chunk} + ${rest / d} = ${q}.`
      : `${d} × ${chunk} = ${n}, so ${n} ÷ ${d} = ${q}.`,
  );
}

function sumOrDifference(rng, lo, hi) {
  const a = int(rng, lo, hi);
  const b = int(rng, lo, hi);
  if (rng() < 0.5) {
    return num(
      `What is ${fmt(a)} + ${fmt(b)}?`,
      a + b,
      "Line up the places. Add the ones first, then the tens, and keep going. Carry when a place makes 10 or more.",
      `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.`,
    );
  }
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  return num(
    `What is ${fmt(big)} − ${fmt(small)}?`,
    big - small,
    `You can count up from ${fmt(small)} to ${fmt(big)}, or subtract place by place and regroup when you need to.`,
    `${fmt(big)} − ${fmt(small)} = ${fmt(big - small)}. Check it: ${fmt(big - small)} + ${fmt(small)} = ${fmt(big)}.`,
  );
}

function addsub(level, rng) {
  if (level === 1) return sumOrDifference(rng, 14, 89);
  if (level === 2) return sumOrDifference(rng, 115, 489);
  if (level === 3) {
    const a = int(rng, 18, 280);
    const b = int(rng, 18, 280);
    if (rng() < 0.5) {
      return num(
        `____ + ${a} = ${a + b}. What number goes in the blank?`,
        b,
        `Undo the addition. Subtract ${a} from ${a + b}.`,
        `${a + b} − ${a} = ${b}, so the blank is ${b}.`,
      );
    }
    return num(
      `${a + b} − ____ = ${a}. What number goes in the blank?`,
      b,
      `How far apart are ${a + b} and ${a}? Subtract to find out.`,
      `${a + b} − ${b} = ${a}, so the blank is ${b}.`,
    );
  }
  if (level === 4) return sumOrDifference(rng, 1150, 4890);
  if (level === 5) {
    const a = int(rng, 26, 98);
    const b = int(rng, 104, 390);
    const c = int(rng, 26, 98);
    return num(
      `What is ${a} + ${b} + ${c}?`,
      a + b + c,
      "Add two of the numbers first. Then add the third number to that sum.",
      `${a} + ${b} = ${a + b}, and ${a + b} + ${c} = ${a + b + c}.`,
    );
  }
  const a = int(rng, 12000, 48000);
  const b = int(rng, 1200, 9800);
  if (rng() < 0.5) {
    return num(
      `What is ${fmt(a)} + ${fmt(b)}?`,
      a + b,
      "Line up the places from the ones side. Carry when a place makes 10 or more.",
      `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.`,
    );
  }
  return num(
    `What is ${fmt(a)} − ${fmt(b)}?`,
    a - b,
    "Line up the places from the ones side. Regroup when the top digit is too small.",
    `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}. Check it: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}.`,
  );
}

function fractions(level, rng) {
  if (level === 1) {
    const parts = pick(rng, [3, 4, 5, 6, 8]);
    const shaded = int(rng, 1, parts - 1);
    return choose(
      rng,
      "What fraction of the bar is shaded?",
      `${shaded}/${parts}`,
      [`${parts - shaded}/${parts}`, `${shaded}/${parts - shaded}`, `${parts}/${shaded}`, `${shaded}/${parts + 1}`, `1/${parts}`],
      "The bottom number is how many equal parts the whole bar has. The top number is how many are shaded.",
      `The bar has ${parts} equal parts and ${shaded} ${shaded === 1 ? "is" : "are"} shaded, so the fraction is ${shaded}/${parts}.`,
      { figure: "fractionBar", barParts: parts, stripShaded: shaded, figureAlt: `A bar split into ${parts} equal parts with ${shaded} shaded.` },
    );
  }
  if (level === 2) {
    if (rng() < 0.5) {
      const d = pick(rng, [4, 5, 6, 8, 10]);
      const a = int(rng, 1, d - 2);
      const b = int(rng, a + 1, d - 1);
      const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
      return choose(
        rng,
        `Which is greater, ${x}/${d} or ${y}/${d}?`,
        `${b}/${d}`,
        [`${a}/${d}`, "They are equal"],
        "The pieces are the same size, so count who has more pieces.",
        `Both fractions use pieces the same size. ${b} pieces is more than ${a} pieces, so ${b}/${d} is greater.`,
      );
    }
    const n = pick(rng, [1, 1, 2, 3]);
    const a = int(rng, n + 1, 6);
    const b = int(rng, a + 1, 12);
    const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
    return choose(
      rng,
      `Which is greater, ${n}/${x} or ${n}/${y}?`,
      `${n}/${a}`,
      [`${n}/${b}`, "They are equal"],
      "A bigger bottom number means the whole is cut into more pieces, so each piece is smaller.",
      `Pieces that are 1/${a} of a whole are bigger than pieces that are 1/${b}. Both fractions have ${n} ${n === 1 ? "piece" : "pieces"}, so ${n}/${a} is greater.`,
    );
  }
  if (level === 3) {
    const [n, d] = pick(rng, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]]);
    const k = int(rng, 2, 5);
    return num(
      `${n}/${d} = ____/${d * k}. What number goes in the blank?`,
      n * k,
      `${d} was multiplied by ${k} to make ${d * k}. Do the same thing to the top number.`,
      `${d} × ${k} = ${d * k}, so multiply the top by ${k} too. ${n} × ${k} = ${n * k}, and ${n}/${d} = ${n * k}/${d * k}.`,
    );
  }
  if (level === 4) {
    const type = int(rng, 0, 2);
    if (type === 0) {
      const t = int(rng, 1, 9);
      return choose(
        rng,
        `Which decimal is the same as ${t}/10?`,
        `0.${t}`,
        [`${t}.0`, `0.0${t}`, `${t}.10`],
        "The first place after the decimal point is the tenths place.",
        `${t}/10 means ${t} tenths. The tenths place is the first place after the point, so it is 0.${t}.`,
      );
    }
    if (type === 1) {
      const t = pick(rng, [1, 2, 3, 4, 6, 7, 8, 9]);
      return choose(
        rng,
        "What decimal is at the dot?",
        `0.${t}`,
        [`0.${t === 9 ? 8 : t + 1}`, `${t}.0`, `0.0${t}`],
        "The line from 0 to 1 is cut into 10 equal jumps. Each jump is one tenth. Count the jumps from 0.",
        `The dot is ${t} jumps from 0, and each jump is one tenth. That is 0.${t}.`,
        { figure: "tenthsLine", lineTenths: t, hideLineLabel: true, figureAlt: `A number line from 0 to 1 with ten equal jumps and a dot ${t} jumps from 0.` },
      );
    }
    const a = int(rng, 1, 7);
    const b = int(rng, 1, 9 - a);
    return choose(
      rng,
      `What is 0.${a} + 0.${b}?`,
      `0.${a + b}`,
      [`${a + b}.0`, `0.0${a + b}`, `0.${a}${b}`],
      `0.${a} is ${a} tenths and 0.${b} is ${b} tenths. How many tenths is that altogether?`,
      `${a} tenths + ${b} tenths = ${a + b} tenths, and ${a + b} tenths is 0.${a + b}.`,
    );
  }
  if (level === 5) {
    const d = pick(rng, [5, 6, 8, 10, 12]);
    if (rng() < 0.4) {
      const a = int(rng, 1, d - 1);
      return num(
        `1 − ${a}/${d} = ____/${d}. What number goes in the blank?`,
        d - a,
        `One whole is the same as ${d}/${d}. Take ${a} of those pieces away.`,
        `1 is ${d}/${d}. ${d}/${d} − ${a}/${d} = ${d - a}/${d}.`,
      );
    }
    const a = int(rng, 1, d - 2);
    const b = int(rng, 1, d - 1 - a);
    return num(
      `${a}/${d} + ${b}/${d} = ____/${d}. What number goes in the blank?`,
      a + b,
      "The pieces are the same size, so the bottom number stays the same. Just add the top numbers.",
      `${a} pieces + ${b} pieces = ${a + b} pieces. ${a}/${d} + ${b}/${d} = ${a + b}/${d}.`,
    );
  }
  if (rng() < 0.6) {
    const d = pick(rng, [3, 4, 5, 6, 8]);
    const n = int(rng, 2, d - 1);
    const unit = int(rng, 2, 9);
    return num(
      `What is ${n}/${d} of ${d * unit}?`,
      n * unit,
      `Find 1/${d} of ${d * unit} first by dividing by ${d}. Then take ${n} of those.`,
      `${d * unit} ÷ ${d} = ${unit}, so 1/${d} of ${d * unit} is ${unit}. ${n} × ${unit} = ${n * unit}.`,
    );
  }
  const t = int(rng, 2, 8);
  const h = pick(rng, [t * 10 - int(rng, 3, 9), t * 10 + int(rng, 3, 9)]);
  const tenths = `0.${t}`;
  const hundredths = `0.${h}`;
  const greater = t * 10 > h ? tenths : hundredths;
  const [x, y] = rng() < 0.5 ? [tenths, hundredths] : [hundredths, tenths];
  return choose(
    rng,
    `Which is greater, ${x} or ${y}?`,
    greater,
    [greater === tenths ? hundredths : tenths, "They are equal"],
    `Write ${tenths} with two places: ${tenths}0. Now both numbers are in hundredths.`,
    `${tenths} is the same as ${tenths}0, which is ${t * 10} hundredths. ${hundredths} is ${h} hundredths. ${Math.max(t * 10, h)} hundredths is more, so ${greater} is greater.`,
  );
}

function stories(level, rng) {
  const name = pick(rng, NAMES);
  if (level === 1) {
    const a = int(rng, 3, 9);
    const b = int(rng, 3, 9);
    if (rng() < 0.5) {
      return num(
        `${name} has ${a} bags with ${b} marbles in each bag. How many marbles does ${name} have in all?`,
        a * b,
        `There are ${a} equal groups of ${b}. Equal groups mean you can multiply.`,
        `${a} bags of ${b} marbles is ${a} × ${b} = ${a * b} marbles.`,
      );
    }
    return num(
      `${name} shares ${a * b} stickers equally among ${a} friends. How many stickers does each friend get?`,
      b,
      `Sharing equally means dividing. Split ${a * b} into ${a} equal groups.`,
      `${a * b} ÷ ${a} = ${b}, so each friend gets ${b} stickers.`,
    );
  }
  if (level === 2) {
    const type = int(rng, 0, 2);
    if (type === 0) {
      const y = int(rng, 120, 380);
      const x = y + int(rng, 35, 260);
      return num(
        `A school library has ${x} books about animals and ${y} books about space. How many more animal books than space books are there?`,
        x - y,
        "“How many more” means find the difference. Subtract the smaller number from the bigger one.",
        `${x} − ${y} = ${x - y}, so there are ${x - y} more animal books.`,
      );
    }
    if (type === 1) {
      const a = int(rng, 12, 24);
      const k = int(rng, 3, 6);
      return num(
        `${name} read ${a} pages on Monday. On Tuesday, ${name} read ${k} times as many pages as on Monday. How many pages did ${name} read on Tuesday?`,
        a * k,
        `“${k} times as many” means multiply by ${k}.`,
        `${a} × ${k} = ${a * k} pages on Tuesday.`,
      );
    }
    const x = int(rng, 130, 460);
    const y = int(rng, 130, 460);
    return num(
      `A farmer picked ${x} apples in the morning and ${y} apples in the afternoon. How many apples did the farmer pick that day?`,
      x + y,
      "Both amounts were picked on the same day, so put them together.",
      `${x} + ${y} = ${x + y} apples.`,
    );
  }
  if (level === 3) {
    const type = int(rng, 0, 2);
    const a = int(rng, 3, 8);
    const b = int(rng, 4, 9);
    if (type === 0) {
      const c = int(rng, 3, a * b - 5);
      return num(
        `${name} buys ${a} packs of pencils. Each pack has ${b} pencils. Then ${name} gives ${c} pencils to a friend. How many pencils does ${name} have left?`,
        a * b - c,
        "This takes two steps. First find how many pencils were bought. Then take away the ones given to the friend.",
        `${a} × ${b} = ${a * b} pencils were bought. ${a * b} − ${c} = ${a * b - c} pencils are left.`,
      );
    }
    if (type === 1) {
      const c = int(rng, 4, 15);
      return num(
        `A classroom has ${a} tables with ${b} chairs at each table. There are also ${c} extra chairs along the wall. How many chairs are in the room?`,
        a * b + c,
        "This takes two steps. First find the chairs at the tables. Then add the extra chairs.",
        `${a} × ${b} = ${a * b} chairs at tables. ${a * b} + ${c} = ${a * b + c} chairs in all.`,
      );
    }
    const c = int(rng, 4, 18);
    return num(
      `${name} had ${a * b + c} trading cards and gave ${c} of them away. The rest were sorted into ${a} equal piles. How many cards are in each pile?`,
      b,
      "This takes two steps. First take away the cards that were given away. Then split the rest into equal piles.",
      `${a * b + c} − ${c} = ${a * b} cards left. ${a * b} ÷ ${a} = ${b} cards in each pile.`,
    );
  }
  if (level === 4) {
    const type = int(rng, 0, 2);
    if (type === 0) {
      const price = int(rng, 6, 12);
      const count = int(rng, 3, 7);
      const paid = Math.ceil((price * count + 1) / 50) * 50;
      return num(
        `A movie ticket costs $${price}. A family buys ${count} tickets and pays with $${paid}. How many dollars do they get back in change?`,
        paid - price * count,
        "First find what all the tickets cost. Change is the money paid minus the cost.",
        `${count} × $${price} = $${price * count}. $${paid} − $${price * count} = $${paid - price * count} in change.`,
      );
    }
    if (type === 1) {
      const weekly = int(rng, 4, 9);
      const weeks = int(rng, 4, 9);
      const have = int(rng, 11, 38);
      const cost = have + weekly * weeks;
      return num(
        `${name} wants a skateboard that costs $${cost}. ${name} already has $${have} and saves $${weekly} every week. How many weeks will it take to have enough?`,
        weeks,
        `First find how much more money is needed. Then see how many $${weekly} weeks fit into that amount.`,
        `$${cost} − $${have} = $${cost - have} still needed. ${cost - have} ÷ ${weekly} = ${weeks} weeks.`,
      );
    }
    const trays = int(rng, 6, 9);
    const each = int(rng, 12, 24);
    const sold = int(rng, 30, trays * each - 20);
    return num(
      `A bakery made ${trays} trays of rolls with ${each} rolls on each tray. By noon, ${sold} rolls were sold. How many rolls are left?`,
      trays * each - sold,
      "First find how many rolls were made. Then subtract the rolls that were sold.",
      `${trays} × ${each} = ${trays * each} rolls made. ${trays * each} − ${sold} = ${trays * each - sold} rolls left.`,
    );
  }
  if (level === 5) {
    const size = int(rng, 4, 9);
    const full = int(rng, 4, 9);
    const extra = int(rng, 1, size - 1);
    const total = size * full + extra;
    const type = int(rng, 0, 2);
    if (type === 0) {
      return num(
        `${total} students are going on a trip. Each van holds ${size} students. How many vans are needed so that every student gets a seat?`,
        full + 1,
        "Divide to see how many vans get filled. Then think about the students who are left over. They need a seat too.",
        `${size} × ${full} = ${size * full}, so ${full} vans are full and ${extra} ${extra === 1 ? "student is" : "students are"} left over. One more van is needed, which makes ${full + 1} vans.`,
      );
    }
    if (type === 1) {
      return num(
        `${name} has ${total} beads. One bracelet needs ${size} beads. How many full bracelets can ${name} make?`,
        full,
        "Divide, then think about the leftover beads. Are there enough of them for another whole bracelet?",
        `${size} × ${full} = ${size * full}, and the ${extra} leftover ${extra === 1 ? "bead is" : "beads are"} not enough for another bracelet. ${name} can make ${full} full bracelets.`,
      );
    }
    return num(
      `${name} has ${total} beads. One bracelet needs ${size} beads. After making as many bracelets as possible, how many beads are left over?`,
      extra,
      `Find the biggest multiple of ${size} that is not more than ${total}. The leftover beads are the remainder.`,
      `${size} × ${full} = ${size * full} beads get used. ${total} − ${size * full} = ${extra} left over.`,
    );
  }
  const type = int(rng, 0, 2);
  if (type === 0) {
    const box = pick(rng, [4, 6, 8]);
    const each = pick(rng, [6, 8, 12]);
    const trays = box * int(rng, 1, 3);
    const total = trays * each;
    const sold = int(rng, 2, 6);
    return num(
      `A baker makes ${trays} trays of muffins with ${each} muffins on each tray. The muffins are packed in boxes of ${box}. Then ${sold} boxes are sold. How many boxes are left?`,
      total / box - sold,
      "Three steps. Find the total muffins, then how many boxes that fills, then subtract the boxes that were sold.",
      `${trays} × ${each} = ${total} muffins. ${total} ÷ ${box} = ${total / box} boxes. ${total / box} − ${sold} = ${total / box - sold} boxes left.`,
    );
  }
  if (type === 1) {
    const rate = int(rng, 12, 25);
    const days = int(rng, 4, 9);
    const left = int(rng, 20, 120);
    const total = rate * days + left;
    return num(
      `${name} reads ${rate} pages every day. The book has ${total} pages. After ${days} days, how many pages are left to read?`,
      left,
      `First find how many pages get read in ${days} days. Then subtract that from the whole book.`,
      `${rate} × ${days} = ${rate * days} pages read. ${total} − ${rate * days} = ${left} pages left.`,
    );
  }
  const speed = int(rng, 4, 9) * 10 + pick(rng, [0, 5]);
  const hours = int(rng, 3, 6);
  const more = int(rng, 15, 140);
  return num(
    `A train travels ${speed} miles every hour. After ${hours} hours, it still has ${more} miles to go. How many miles long is the whole trip?`,
    speed * hours + more,
    `First find how far the train went in ${hours} hours. Then add the miles it still has to go.`,
    `${speed} × ${hours} = ${speed * hours} miles so far. ${speed * hours} + ${more} = ${speed * hours + more} miles for the whole trip.`,
  );
}

function listWithBlank(terms, blank) {
  return terms.map((term, index) => (index === blank ? "____" : fmt(term))).join(", ");
}

function patterns(level, rng) {
  if (level === 1) {
    const step = int(rng, 3, 9);
    const start = step * int(rng, 1, 6);
    const terms = Array.from({ length: 5 }, (_, index) => start + step * index);
    const blank = int(rng, 1, 4);
    return num(
      `What number is missing? ${listWithBlank(terms, blank)}`,
      terms[blank],
      "Find how much each number jumps to get to the next one. The jump is the same every time.",
      `Each number goes up by ${step}. The missing number is ${terms[blank - 1]} + ${step} = ${terms[blank]}.`,
    );
  }
  if (level === 2) {
    const step = int(rng, 4, 15);
    if (rng() < 0.5) {
      const start = int(rng, 2, 40);
      const terms = Array.from({ length: 4 }, (_, index) => start + step * index);
      return num(
        `What comes next? ${terms.join(", ")}, ____`,
        start + step * 4,
        "Subtract one number from the next one to find the rule.",
        `The rule is add ${step}. ${terms[3]} + ${step} = ${start + step * 4}.`,
      );
    }
    const end = int(rng, 3, 30);
    const terms = Array.from({ length: 4 }, (_, index) => end + step * (4 - index));
    return num(
      `What comes next? ${terms.join(", ")}, ____`,
      end,
      "The numbers are getting smaller. Find how much is taken away each time.",
      `The rule is subtract ${step}. ${terms[3]} − ${step} = ${end}.`,
    );
  }
  if (level === 3) {
    const a = int(rng, 2, 9);
    const b = int(rng, 2, 9);
    const c = int(rng, 2, 9);
    const type = int(rng, 0, 2);
    if (type === 0) {
      return num(
        `What is ${a} + ${b} × ${c}?`,
        a + b * c,
        "Multiply before you add, even when the adding comes first in the line.",
        `Multiply first: ${b} × ${c} = ${b * c}. Then add: ${a} + ${b * c} = ${a + b * c}.`,
      );
    }
    if (type === 1) {
      return num(
        `What is (${a} + ${b}) × ${c}?`,
        (a + b) * c,
        "Do the part inside the parentheses first.",
        `Parentheses first: ${a} + ${b} = ${a + b}. Then multiply: ${a + b} × ${c} = ${(a + b) * c}.`,
      );
    }
    const d = int(rng, 2, Math.min(9, b * c - 1));
    return num(
      `What is ${b} × ${c} − ${d} + ${a}?`,
      b * c - d + a,
      "Multiply first. Then do the adding and subtracting from left to right.",
      `Multiply first: ${b} × ${c} = ${b * c}. Then go left to right: ${b * c} − ${d} = ${b * c - d}, and ${b * c - d} + ${a} = ${b * c - d + a}.`,
    );
  }
  if (level === 4) {
    const n = int(rng, 3, 12);
    const a = int(rng, 2, 9);
    const b = int(rng, 2, 15);
    if (rng() < 0.5) {
      return num(
        `I am thinking of a number. I multiply it by ${a}, then add ${b}. I get ${n * a + b}. What is my number?`,
        n,
        `Work backward. Undo the last step first: take away ${b}. Then undo the multiplying.`,
        `${n * a + b} − ${b} = ${n * a}. Then ${n * a} ÷ ${a} = ${n}. Check: ${n} × ${a} + ${b} = ${n * a + b}.`,
      );
    }
    return num(
      `I am thinking of a number. I add ${b}, then multiply by ${a}. I get ${(n + b) * a}. What is my number?`,
      n,
      `Work backward. Undo the last step first: divide by ${a}. Then undo the adding.`,
      `${(n + b) * a} ÷ ${a} = ${n + b}. Then ${n + b} − ${b} = ${n}. Check: (${n} + ${b}) × ${a} = ${(n + b) * a}.`,
    );
  }
  if (level === 5) {
    const type = int(rng, 0, 2);
    if (type === 0) {
      const start = int(rng, 2, 7);
      const terms = Array.from({ length: 5 }, (_, index) => start * 2 ** index);
      return num(
        `What comes next? ${terms.join(", ")}, ____`,
        start * 32,
        "The jumps are not the same size. Try comparing each number to the one before it. Is it double? Triple?",
        `Each number is double the one before it. ${terms[4]} × 2 = ${start * 32}.`,
      );
    }
    if (type === 1) {
      const start = int(rng, 1, 9);
      const first = int(rng, 1, 4);
      const terms = [start];
      for (let index = 0; index < 5; index += 1) terms.push(terms[index] + first + index);
      const shown = terms.slice(0, 5);
      return num(
        `What comes next? ${shown.join(", ")}, ____`,
        terms[5],
        "Write down the jump between each pair of numbers. The jumps make their own pattern.",
        `The jumps are ${[0, 1, 2, 3].map((index) => `+${first + index}`).join(", ")}. The next jump is +${first + 4}, so ${shown[4]} + ${first + 4} = ${terms[5]}.`,
      );
    }
    const start = int(rng, 1, 4);
    const terms = [start];
    for (let index = 0; index < 5; index += 1) terms.push(terms[index] * 2 + 1);
    const shown = terms.slice(0, 5);
    return num(
      `What comes next? ${shown.join(", ")}, ____`,
      terms[5],
      "Try doubling each number. How far off is the next number from the double?",
      `Each number is double the one before it, plus 1. ${shown[4]} × 2 + 1 = ${terms[5]}.`,
    );
  }
  const triangle = int(rng, 3, 12);
  let circle = int(rng, 2, 12);
  if (circle === triangle) circle += 1;
  if (rng() < 0.5) {
    return num(
      `▲ + ▲ + ▲ = ${triangle * 3} and ▲ + ● = ${triangle + circle}. What number is ●?`,
      circle,
      "Start with the first equation. Three equal triangles make the total, so you can find one triangle by dividing.",
      `${triangle * 3} ÷ 3 = ${triangle}, so ▲ is ${triangle}. Then ${triangle} + ● = ${triangle + circle}, so ● is ${circle}.`,
    );
  }
  return num(
    `▲ × ${circle > 9 ? 4 : circle} = ${triangle * (circle > 9 ? 4 : circle)} and ▲ + ■ + ■ = ${triangle + circle * 2}. What number is ■?`,
    circle,
    "Find ▲ from the first equation. Then take ▲ away from the second total. What is left is two equal squares.",
    `▲ is ${triangle}. ${triangle + circle * 2} − ${triangle} = ${circle * 2}, and that is two squares, so ■ is ${circle * 2} ÷ 2 = ${circle}.`,
  );
}

function measure(level, rng) {
  if (level === 1) {
    const hour = int(rng, 1, 11);
    const startMinute = pick(rng, [0, 5, 10, 15, 20, 25]);
    const add = pick(rng, [10, 15, 20, 25, 30]);
    const start = hour * 60 + startMinute;
    return choose(
      rng,
      `It is ${clock(start)}. What time will it be in ${add} minutes?`,
      clock(start + add),
      [clock(start + add + 10), clock(start + add - 5), clock(start + 60), clock(start + add + 60)],
      `Leave the hour alone and add ${add} to the minutes.`,
      `${startMinute} minutes + ${add} minutes = ${startMinute + add} minutes, so the time is ${clock(start + add)}.`,
    );
  }
  if (level === 2 || level === 3) {
    const width = int(rng, 4, level === 2 ? 15 : 12);
    let height = int(rng, 3, level === 2 ? 12 : 9);
    if (height === width) height -= 1;
    const extra = { figure: "rect", rectW: width, rectH: height, figureAlt: `A rectangle ${width} centimeters long and ${height} centimeters tall.` };
    if (level === 2) {
      return num(
        `What is the perimeter of this rectangle, in centimeters?`,
        2 * (width + height),
        "Perimeter is the distance all the way around. A rectangle has four sides, and opposite sides match.",
        `${width} + ${height} + ${width} + ${height} = ${2 * (width + height)} centimeters.`,
        extra,
      );
    }
    return num(
      `What is the area of this rectangle, in square centimeters?`,
      width * height,
      "Area is how many unit squares cover the inside. Multiply the length by the width.",
      `${width} × ${height} = ${width * height} square centimeters.`,
      extra,
    );
  }
  if (level === 4) {
    const hour = int(rng, 1, 10);
    const startMinute = pick(rng, [35, 40, 45, 50, 55]);
    const add = pick(rng, [25, 30, 35, 40, 45, 50]);
    const start = hour * 60 + startMinute;
    const toHour = 60 - startMinute;
    if (rng() < 0.5) {
      return choose(
        rng,
        `Practice starts at ${clock(start)} and lasts ${add} minutes. When does it end?`,
        clock(start + add),
        [clock(start + add - 60), clock(start + add + 10), clock(start + add - 10), clock(start + 60)],
        `First jump to the next hour. That takes ${toHour} minutes. Then add the minutes that are left.`,
        `${toHour} minutes gets to ${clock(start + toHour)}. ${add} − ${toHour} = ${add - toHour} more minutes makes ${clock(start + add)}.`,
      );
    }
    return num(
      `A show starts at ${clock(start)} and ends at ${clock(start + add)}. How many minutes long is the show?`,
      add,
      `Count up to the next hour first. Then count the minutes after the hour.`,
      `${clock(start)} to ${clock(start + toHour)} is ${toHour} minutes. ${clock(start + toHour)} to ${clock(start + add)} is ${add - toHour} minutes. ${toHour} + ${add - toHour} = ${add} minutes.`,
    );
  }
  if (level === 5) {
    const width = int(rng, 3, 9);
    const length = int(rng, width + 1, 14);
    if (rng() < 0.5) {
      return num(
        `A rectangle has an area of ${width * length} square centimeters. It is ${width} centimeters wide. How many centimeters long is it?`,
        length,
        `Area is length × width. So ${width} times what number makes ${width * length}?`,
        `${width * length} ÷ ${width} = ${length}, so the rectangle is ${length} centimeters long.`,
      );
    }
    return num(
      `A rectangle has a perimeter of ${2 * (width + length)} centimeters. It is ${length} centimeters long. How many centimeters wide is it?`,
      width,
      `The two long sides use up ${length} + ${length} of the perimeter. The rest is shared by the two short sides.`,
      `${length} + ${length} = ${2 * length}. ${2 * (width + length)} − ${2 * length} = ${2 * width} for two sides, and ${2 * width} ÷ 2 = ${width} centimeters.`,
    );
  }
  if (rng() < 0.5) {
    const place = pick(rng, [10, 100, 1000]);
    let value = int(rng, 1100, 8900);
    if (value % place === place / 2 || value % place === 0) value += 1;
    const rounded = Math.round(value / place) * place;
    const lower = Math.floor(value / place) * place;
    return num(
      `Round ${fmt(value)} to the nearest ${place === 10 ? "ten" : place === 100 ? "hundred" : "thousand"}.`,
      rounded,
      `${fmt(value)} is between ${fmt(lower)} and ${fmt(lower + place)}. Which one is it closer to?`,
      `${fmt(value)} is between ${fmt(lower)} and ${fmt(lower + place)}. The halfway point is ${fmt(lower + place / 2)}, and ${fmt(value)} is ${value > lower + place / 2 ? "past" : "below"} it, so it rounds to ${fmt(rounded)}.`,
    );
  }
  const quarters = int(rng, 1, 7);
  const dimes = int(rng, 1, 6);
  const nickels = int(rng, 1, 5);
  const pennies = int(rng, 1, 4);
  const cents = quarters * 25 + dimes * 10 + nickels * 5 + pennies;
  return num(
    `${pick(rng, NAMES)} has ${quarters} ${quarters === 1 ? "quarter" : "quarters"}, ${dimes} ${dimes === 1 ? "dime" : "dimes"}, ${nickels} ${nickels === 1 ? "nickel" : "nickels"}, and ${pennies} ${pennies === 1 ? "penny" : "pennies"}. How many cents is that?`,
    cents,
    "A quarter is 25¢, a dime is 10¢, a nickel is 5¢, and a penny is 1¢. Find the value of each kind of coin, then add.",
    `Quarters: ${quarters * 25}¢. Dimes: ${dimes * 10}¢. Nickels: ${nickels * 5}¢. Pennies: ${pennies}¢. Altogether that is ${cents}¢.`,
  );
}

const PLACE_NAMES = ["ones", "tens", "hundreds", "thousands", "ten thousands"];

function distinctDigits(rng, count) {
  const digits = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, count);
  return digits;
}

function place(level, rng) {
  if (level === 1) {
    const digits = distinctDigits(rng, int(rng, 3, 4));
    const number = Number(digits.join(""));
    const at = int(rng, 0, digits.length - 1);
    const power = digits.length - 1 - at;
    const value = digits[at] * 10 ** power;
    return num(
      `What is the digit ${digits[at]} worth in ${fmt(number)}?`,
      value,
      `Find which place the ${digits[at]} sits in: ones, tens, hundreds, or thousands.`,
      `The ${digits[at]} is in the ${PLACE_NAMES[power]} place, so it is worth ${fmt(value)}.`,
    );
  }
  if (level === 2) {
    const toTen = rng() < 0.5;
    const unit = toTen ? 10 : 100;
    let number = toTen ? int(rng, 12, 989) : int(rng, 110, 9890);
    if (number % unit === 0) number += toTen ? 3 : 30;
    if (number % unit === unit / 2) number += 1;
    const answer = Math.round(number / unit) * unit;
    const low = Math.floor(number / unit) * unit;
    return num(
      `Round ${fmt(number)} to the nearest ${unit === 10 ? "ten" : "hundred"}.`,
      answer,
      `${fmt(number)} is between ${fmt(low)} and ${fmt(low + unit)}. Which one is it closer to?`,
      `${fmt(number)} is between ${fmt(low)} and ${fmt(low + unit)}. It is closer to ${fmt(answer)}.`,
    );
  }
  if (level === 3) {
    const digits = distinctDigits(rng, int(rng, 4, 5));
    const drop = int(rng, 1, digits.length - 1);
    const parts = digits.map((digit, index) => (index === drop ? 0 : digit * 10 ** (digits.length - 1 - index)));
    const shown = parts.filter((part) => part > 0);
    const total = parts.reduce((sum, part) => sum + part, 0);
    return num(
      `What number is ${shown.map(fmt).join(" + ")}?`,
      total,
      "One place has nothing in it. That place needs a zero.",
      `There are no ${PLACE_NAMES[digits.length - 1 - drop]}, so that place gets a 0. The number is ${fmt(total)}.`,
    );
  }
  if (level === 4) {
    if (rng() < 0.5) {
      const jump = pick(rng, [1000, 100, 10000]);
      const more = rng() < 0.5;
      const number = int(rng, 11, 89) * 1000 + int(rng, 1, 999);
      const answer = more ? number + jump : number - jump;
      return num(
        `What is ${fmt(jump)} ${more ? "more" : "less"} than ${fmt(number)}?`,
        answer,
        `Only the ${PLACE_NAMES[String(jump).length - 1]} digit needs to change, unless it rolls over.`,
        `${fmt(number)} ${more ? "+" : "−"} ${fmt(jump)} = ${fmt(answer)}.`,
      );
    }
    let number = int(rng, 1100, 98900);
    if (number % 1000 === 0) number += 250;
    if (number % 1000 === 500) number += 20;
    const answer = Math.round(number / 1000) * 1000;
    const low = Math.floor(number / 1000) * 1000;
    return num(
      `Round ${fmt(number)} to the nearest thousand.`,
      answer,
      `Look at the hundreds digit. 5 or more rounds up. It is between ${fmt(low)} and ${fmt(low + 1000)}.`,
      `${fmt(number)} is between ${fmt(low)} and ${fmt(low + 1000)}. It is closer to ${fmt(answer)}.`,
    );
  }
  if (level === 5) {
    const tens = rng() < 0.5;
    const unit = tens ? 10 : 100;
    const count = tens ? int(rng, 12, 980) : int(rng, 12, 480);
    const number = count * unit;
    return num(
      `How many ${tens ? "tens" : "hundreds"} are in ${fmt(number)}?`,
      count,
      `Think: what times ${unit} makes ${fmt(number)}? Dividing by ${unit} drops ${tens ? "one zero" : "two zeros"}.`,
      `${fmt(count)} × ${unit} = ${fmt(number)}, so there are ${fmt(count)} ${tens ? "tens" : "hundreds"}.`,
    );
  }
  const whole = int(rng, 0, 9);
  const [a, b, c] = distinctDigits(rng, 3);
  const values = [...new Set([
    whole + a / 10,
    whole + a / 10 + b / 100,
    whole + b / 10,
    whole + c / 100,
    whole + b / 10 + a / 100,
  ].map((value) => value.toFixed(2).replace(/0$/, "")))].slice(0, 4);
  const biggest = rng() < 0.5;
  const sorted = values.slice().sort((left, right) => Number(left) - Number(right));
  const right = biggest ? sorted[sorted.length - 1] : sorted[0];
  return choose(
    rng,
    `Which number is the ${biggest ? "greatest" : "smallest"}: ${values.join(", ")}?`,
    right,
    values.filter((value) => value !== right),
    "Line up the decimal points. Compare the tenths first, then the hundredths. A longer number is not always bigger.",
    `Compare tenths first, then hundredths. From smallest to greatest: ${sorted.join(", ")}.`,
  );
}

function logic(level, rng) {
  if (level === 1) {
    const factor = int(rng, 6, 9);
    const answer = factor * int(rng, 2, 11);
    const below = int(rng, 1, factor - 2);
    const above = int(rng, 1, factor - 1 - below);
    return num(
      `I am a number between ${answer - below - 1} and ${answer + above + 1}. You say me when you count by ${factor}s. What number am I?`,
      answer,
      `Count by ${factor}s until you land between the two numbers.`,
      `${factor} × ${answer / factor} = ${answer}, and ${answer} is the only number in that range you say when counting by ${factor}s.`,
    );
  }
  if (level === 2) {
    const small = int(rng, 3, 30);
    const gap = int(rng, 2, 12);
    const big = small + gap;
    const askBig = rng() < 0.5;
    return num(
      `Two numbers add up to ${small + big}. One is ${gap} more than the other. What is the ${askBig ? "bigger" : "smaller"} number?`,
      askBig ? big : small,
      `Take away the extra ${gap} first. Then split what is left into two equal parts.`,
      `${small + big} − ${gap} = ${small * 2}, and half of that is ${small}. The numbers are ${small} and ${big}.`,
    );
  }
  if (level === 3) {
    const [older, younger] = shuffle(rng, NAMES).slice(0, 2);
    const times = int(rng, 2, 5);
    const young = int(rng, 2, 9);
    const old = young * times;
    const askOld = rng() < 0.6;
    return num(
      `${older} is ${times} times as old as ${younger}. Their ages add up to ${old + young}. How old is ${askOld ? older : younger}?`,
      askOld ? old : young,
      `Picture ${younger} as 1 block and ${older} as ${times} blocks. That is ${times + 1} equal blocks in all.`,
      `There are ${times + 1} equal parts. ${old + young} ÷ ${times + 1} = ${young}, so ${younger} is ${young} and ${older} is ${old}.`,
    );
  }
  if (level === 4) {
    const [two, four] = pick(rng, [["chickens", "cows"], ["ducks", "goats"], ["birds", "dogs"], ["bikes", "wagons"]]);
    const part = two === "bikes" ? "wheels" : "legs";
    const fours = int(rng, 2, 9);
    const twos = int(rng, 2, 9);
    const heads = fours + twos;
    const total = fours * 4 + twos * 2;
    const askFour = rng() < 0.5;
    return num(
      `There are ${heads} ${two} and ${four} in all. Together they have ${total} ${part}. How many are ${askFour ? four : two}?`,
      askFour ? fours : twos,
      `Pretend all ${heads} are ${two}. That makes ${heads * 2} ${part}. Each ${four.slice(0, -1)} adds 2 more.`,
      `If all were ${two}, there would be ${heads * 2} ${part}. The extra ${total - heads * 2} ${part} come from ${fours} ${four}. That leaves ${twos} ${two}.`,
    );
  }
  if (level === 5) {
    const name = pick(rng, NAMES);
    if (rng() < 0.6) {
      const sets = shuffle(rng, [["shirts", int(rng, 2, 6)], ["pairs of pants", int(rng, 2, 5)], ["hats", int(rng, 2, 4)], ["pairs of shoes", int(rng, 2, 3)]]).slice(0, int(rng, 2, 3));
      const total = sets.reduce((product, [, count]) => product * count, 1);
      const list = sets.map(([label, count]) => `${count} ${label}`);
      const listed = list.length === 2 ? list.join(" and ") : `${list[0]}, ${list[1]}, and ${list[2]}`;
      return num(
        `${name} has ${listed}. How many different outfits can ${name} make using one of each?`,
        total,
        "Each choice of one thing can go with every choice of the next. Multiply the numbers.",
        `${sets.map(([, count]) => count).join(" × ")} = ${total} outfits.`,
      );
    }
    const people = int(rng, 4, 9);
    const total = (people * (people - 1)) / 2;
    return num(
      `${people} friends meet. Each one shakes hands once with every other friend. How many handshakes is that?`,
      total,
      `The first friend shakes ${people - 1} hands. The next has ${people - 2} new ones. Keep going down to 1 and add.`,
      `${Array.from({ length: people - 1 }, (_, index) => people - 1 - index).join(" + ")} = ${total} handshakes.`,
    );
  }
  const start = int(rng, 3, 12);
  const times = int(rng, 2, 9);
  const plus = int(rng, 3, 25);
  const doubled = (start * times + plus) * 2;
  return num(
    `I think of a number. I multiply it by ${times}, add ${plus}, and then double it. I get ${doubled}. What was my number?`,
    start,
    "Work backward. Undo the last step first: halve, then subtract, then divide.",
    `${doubled} ÷ 2 = ${start * times + plus}. ${start * times + plus} − ${plus} = ${start * times}. ${start * times} ÷ ${times} = ${start}.`,
  );
}

const MAKERS = { multiply, divide, addsub, fractions, stories, patterns, measure, place, logic };

export function clampLevel(level) {
  const value = Math.round(Number(level));
  if (!Number.isFinite(value)) return START_LEVEL;
  return Math.min(MAX_LEVEL, Math.max(1, value));
}

export function makeQuestion(trackId, level, rng = Math.random) {
  const maker = MAKERS[trackId];
  if (!maker) return null;
  const safeLevel = clampLevel(level);
  const question = { ...maker(safeLevel, rng), track: trackId, level: safeLevel };
  const picture = hintPicture(question.prompt);
  if (picture) question.hintPicture = picture;
  return question;
}

// A picture to show with the hint, for the kinds of question where seeing it helps.
export function hintPicture(prompt) {
  let match = prompt.match(/^What is (\d+) × (\d+)\?$/);
  if (match && Number(match[1]) <= 12 && Number(match[2]) <= 12) {
    return { type: "array", rows: Number(match[1]), cols: Number(match[2]), alt: `${match[1]} rows of ${match[2]} dots` };
  }
  match = prompt.match(/^What is (\d+) ÷ (\d+)\?$/);
  if (match && Number(match[1]) <= 144 && Number(match[2]) <= 12 && Number(match[1]) % Number(match[2]) === 0 && Number(match[1]) / Number(match[2]) <= 12) {
    return { type: "array", rows: Number(match[1]) / Number(match[2]), cols: Number(match[2]), alt: `${match[1]} dots in rows of ${match[2]}` };
  }
  match = prompt.match(/^Round ([\d,]+) to the nearest (ten|hundred|thousand)\.$/);
  if (match) {
    const unit = { ten: 10, hundred: 100, thousand: 1000 }[match[2]];
    const value = Number(match[1].replace(/,/g, ""));
    const low = Math.floor(value / unit) * unit;
    return { type: "line", low, high: low + unit, value, alt: `A number line from ${low} to ${low + unit} with ${value} marked` };
  }
  return null;
}

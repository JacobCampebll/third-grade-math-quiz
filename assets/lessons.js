import { checkPractice } from "./grade.js?v=study5";

export const LESSONS_SEEN_KEY = "g3-lessons-seen-v1";

const TITLES = {
  multiplication_facts: "Multiplication facts",
  commutative_property: "Turnaround facts",
  equivalent_products: "Matching products",
  equivalent_sums: "Matching sums",
  equivalent_differences: "Matching differences",
  missing_factor: "Missing factor",
  skip_counting: "Skip counting",
  times_as_long: "Times as long",
  equal_groups: "Equal groups",
  array_total: "Arrays",
  unit_price: "Price of one",
  addition_missing_number: "Missing addend",
  subtraction_missing_number: "Missing subtracted number",
  tenths_fraction_decimal: "Tenths",
  fraction_of_a_whole: "Fractions of a whole",
  factors: "Factors",
  order_of_operations: "Order of operations",
  number_patterns: "Number patterns",
  multi_digit_multiplication: "Bigger products",
  elapsed_time: "Elapsed time",
  rounding: "Rounding",
  area: "Area",
  coordinates: "Coordinates",
  main_idea_purpose: "Main idea",
  key_detail: "Key details",
  sequence: "Order of events",
  text_evidence: "Text evidence",
  vocab_in_context: "Words in a passage",
  context_clues: "Context clues",
  affixes: "Prefixes and suffixes",
  stronger_words: "Stronger words",
  inference: "Reading between the lines",
  theme: "The lesson of a story",
  figurative_language: "Word pictures",
  text_structure: "How a text is built",
};

const PLACE_NAME = {
  10: "tens",
  100: "hundreds",
  1000: "thousands",
  10000: "ten thousands",
  100000: "hundred thousands",
};

const AFFIX_WORDS = ["unhappy", "unkind", "replay", "reread", "preheat", "preview", "careful", "hopeful", "careless", "shorten", "soften"];

const STRONG_SETS = [
  ["cool", "cold", "freezing"],
  ["big", "huge", "enormous"],
  ["tired", "sleepy", "exhausted"],
  ["mad", "angry", "furious"],
  ["small", "tiny", "microscopic"],
  ["hungry", "starving", "ravenous"],
];

const PASSAGE_WORDS = [
  { word: "soggy", meaning: "wet and soft", sentence: "The soggy towel dripped on the floor because it was full of water." },
  { word: "glance", meaning: "a quick look", sentence: "She took a glance at the clock and then ran to class." },
  { word: "scarce", meaning: "hard to find", sentence: "Ripe berries were scarce, so the children found only a few." },
  { word: "sturdy", meaning: "strong and solid", sentence: "The sturdy stool held both books and did not wobble." },
  { word: "weary", meaning: "very tired", sentence: "After the long hike, Jordan felt weary and sat down." },
  { word: "frantic", meaning: "very rushed and worried", sentence: "The frantic puppy ran in circles looking for its ball." },
];

const CLUE_WORDS = [
  { word: "ancient", meaning: "very old", sentence: "The ancient coin was made hundreds of years ago." },
  { word: "brief", meaning: "short", sentence: "The brief note had only two sentences." },
  { word: "generous", meaning: "happy to share", sentence: "A generous friend split the snack with everyone." },
  { word: "murmur", meaning: "a soft quiet sound", sentence: "We heard a murmur, a soft quiet sound, from the next room." },
  { word: "vanish", meaning: "to go out of sight", sentence: "The fog will vanish when the sun comes out and we can see again." },
  { word: "timid", meaning: "shy", sentence: "The timid kitten hid behind the chair and would not come out." },
];

const PURPOSE_BANK = [
  {
    purpose: "inform",
    label: "tell facts",
    title: "Honeybees",
    lines: ["Bees visit flowers and carry pollen home.", "They use that pollen as they make honey.", "A hive can hold a lot of honey."],
  },
  {
    purpose: "inform",
    label: "tell facts",
    title: "The school garden",
    lines: ["Tomato plants need sun and water.", "The class checks the soil every morning.", "Green tomatoes turn red when they are ready."],
  },
  {
    purpose: "entertain",
    label: "tell a fun story",
    title: "The skating sock",
    lines: ["A sock wanted a holiday.", "It hopped out of the drawer and rode a skateboard down the hall.", "The other socks cheered."],
  },
  {
    purpose: "entertain",
    label: "tell a fun story",
    title: "The moon's joke",
    lines: ["The moon told the stars a joke.", "The stars giggled so hard they twinkled.", "Night smiled and kept the secret."],
  },
  {
    purpose: "persuade",
    label: "ask the reader to do something",
    title: "Plant flowers",
    lines: ["Our class should plant flowers by the door.", "Flowers help bees, and they make the school brighter.", "Ask your teacher if we can start this week."],
  },
  {
    purpose: "persuade",
    label: "ask the reader to do something",
    title: "Library hour",
    lines: ["Please come to library hour on Thursday.", "You can read a new book and help shelve two of them.", "Sign the sheet by the door if you can come."],
  },
];

const DETAIL_BANK = [
  {
    fact: "Sam planted six beans",
    lines: ["On Monday, Sam planted six beans.", "The pot sat in the sun.", "By Friday a green stem showed."],
    wrongs: ["Sam planted six trees", "The pot sat in the snow", "A red flower showed on Monday"],
  },
  {
    fact: "The team scored four goals",
    lines: ["The team scored four goals before lunch.", "Two goals came from corner kicks.", "Everyone drank water at the break."],
    wrongs: ["The team scored nine goals", "Two goals came from a storm", "Everyone ate soup at the break"],
  },
  {
    fact: "Nia read three chapters",
    lines: ["Nia read three chapters after school.", "The book was about a lighthouse.", "She stopped when the bell rang."],
    wrongs: ["Nia read ten chapters", "The book was about a subway", "She stopped when the snow melted"],
  },
  {
    fact: "The baker used two cups of oats",
    lines: ["The baker used two cups of oats.", "Then the baker added honey.", "The pan went into a warm oven."],
    wrongs: ["The baker used nine cups of oats", "Then the baker added pickles", "The pan went into a freezer"],
  },
];

const SEQUENCE_BANK = [
  {
    events: ["packed a lunch", "walked to the park", "fed the ducks"],
    lines: ["First, Jordan packed a lunch.", "Next, Jordan walked to the park.", "Last, Jordan fed the ducks."],
  },
  {
    events: ["washed the brushes", "mixed blue paint", "hung the picture"],
    lines: ["First, the class washed the brushes.", "Next, the class mixed blue paint.", "Last, the class hung the picture."],
  },
  {
    events: ["found the map", "crossed the bridge", "reached the garden"],
    lines: ["First, Ari found the map.", "Next, Ari crossed the bridge.", "Last, Ari reached the garden."],
  },
];

const EVIDENCE_BANK = [
  {
    claim: "hats block the sun",
    evidence: "A hat keeps the sun off your face.",
    lines: ["The class played outside at noon.", "A hat keeps the sun off your face.", "They also took water breaks."],
    wrongs: ["A hat makes the rain fall harder.", "Water breaks happen at midnight.", "The class played inside a cave."],
  },
  {
    claim: "the bridge is closed",
    evidence: "Workers put a rope across the bridge.",
    lines: ["The path to the pond splits in two.", "Workers put a rope across the bridge.", "People use the long way around."],
    wrongs: ["Workers painted the rope bright gold.", "People swim across the pond at night.", "The path to the pond is a new road."],
  },
  {
    claim: "the seeds need water",
    evidence: "Dry seeds in the cup did not sprout.",
    lines: ["The window box has two cups.", "Dry seeds in the cup did not sprout.", "The watered cup has a tiny stem."],
    wrongs: ["Dry seeds grew into a tree overnight.", "The window box is full of snow.", "The watered cup has a tiny boat."],
  },
];

const INFER_BANK = [
  { lines: ["Dad shook the water off his umbrella.", "He left his wet boots by the door."], ask: "What is the weather like outside?", answer: "It is raining.", wrongs: ["It is hot and sunny.", "It is dry and windy.", "It is foggy but dry."], clue: "wet boots" },
  { lines: ["Maya yawned and rubbed her eyes.", "She pulled the blanket up to her chin."], ask: "How does Maya feel?", answer: "She is sleepy.", wrongs: ["She is hungry.", "She is angry.", "She is excited."], clue: "yawned" },
  { lines: ["Leo's tail wagged so fast it thumped the floor.", "He ran to the door with his leash in his mouth."], ask: "What does Leo want?", answer: "He wants to go for a walk.", wrongs: ["He wants to take a nap.", "He wants a bath.", "He wants to hide."], clue: "leash" },
  { lines: ["Ana put candles on the cake.", "She hung balloons and wrapped a gift."], ask: "What is Ana getting ready for?", answer: "A birthday party.", wrongs: ["A soccer game.", "A spelling test.", "A camping trip."], clue: "candles" },
];

const THEME_BANK = [
  { lines: ["Tia fell off her bike five times.", "She got back on each time.", "By Sunday she rode all the way down the street."], lesson: "Keep trying and you will get better." },
  { lines: ["Ben told his mom that he broke the vase.", "She was sad about the vase, but she thanked him for telling the truth."], lesson: "It is best to be honest." },
  { lines: ["Nobody could lift the log alone.", "Four friends lifted it together and cleared the trail."], lesson: "Working together gets big jobs done." },
  { lines: ["Rosa shared her lunch with the new kid.", "The next day, he saved her a seat on the bus."], lesson: "Kindness comes back to you." },
];

const FIGURE_BANK = [
  { sentence: "The baby's cheeks were as red as apples.", phrase: "as red as apples", meaning: "very red" },
  { sentence: "Sam ran like the wind to catch the bus.", phrase: "like the wind", meaning: "very fast" },
  { sentence: "It was raining cats and dogs all morning.", phrase: "raining cats and dogs", meaning: "raining very hard" },
  { sentence: "After the hike, my legs felt like noodles.", phrase: "like noodles", meaning: "weak and wobbly" },
  { sentence: "The classroom was a zoo before the bell rang.", phrase: "a zoo", meaning: "loud and wild" },
];

const STRUCTURES = {
  order: "It tells steps in order.",
  compare: "It compares two things.",
  problem: "It tells a problem and how it was solved.",
  cause: "It tells a cause and what happened because of it.",
};

const STRUCTURE_BANK = [
  { kind: "order", signal: "First", lines: ["First, fill the pot with soil.", "Next, push a seed into the soil.", "Last, water it."] },
  { kind: "order", signal: "Then", lines: ["First, crack two eggs.", "Then, stir them.", "Finally, cook them in a pan."] },
  { kind: "compare", signal: "Both", lines: ["Frogs have smooth, wet skin.", "Toads have dry, bumpy skin.", "Both lay their eggs in water."] },
  { kind: "problem", signal: "So", lines: ["The playground was covered in litter.", "So the third graders set out bins and made signs.", "Now the playground stays clean."] },
  { kind: "cause", signal: "Because", lines: ["It did not rain for six weeks.", "Because of that, the pond dried up."] },
];

function makeRng(random) {
  const next = typeof random === "function" ? random : Math.random;
  return {
    next,
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
  };
}

function commas(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function timeLabel(hour, minute) {
  return `${hour}:${String(minute).padStart(2, "0")}`;
}

function factorList(number) {
  const list = [];
  for (let factor = 1; factor <= number; factor += 1) {
    if (number % factor === 0) list.push(factor);
  }
  return list;
}

function roundTo(number, place) {
  return Math.round(number / place) * place;
}

function wrongs(correct, candidates) {
  const out = [];
  const seen = new Set([String(correct)]);
  for (const item of candidates) {
    const text = String(item);
    if (seen.has(text)) continue;
    seen.add(text);
    out.push(text);
    if (out.length === 3) return out;
  }
  throw new Error(`need wrong answers for ${correct}`);
}

function stamp(rng) {
  return Math.floor(rng.next() * 1e9).toString(36);
}

function asNumeric(rng, spec) {
  const text = String(spec.answer);
  if (!/^(0|[1-9]\d{0,2})$/.test(text)) throw new Error(`bad numeric ${spec.skill} ${text}`);
  return {
    id: `cousin-${spec.skill}-${stamp(rng)}`,
    skill: spec.skill,
    style: spec.style || "fact_fluency",
    kind: "numeric",
    prompt: spec.prompt,
    answer: text,
    explanation: spec.explanation,
    facts: spec.facts,
    visual: spec.visual,
  };
}

function asChoice(rng, spec) {
  const correct = String(spec.correct);
  const labels = [correct, ...spec.wrongs.map(String)];
  if (new Set(labels).size !== labels.length) throw new Error(`duplicate choices for ${spec.skill}`);
  const idStem = `cousin-${spec.skill}-${stamp(rng)}`;
  const choices = labels.map((label, index) => ({ id: `${idStem}-${index}`, label }));
  for (let index = choices.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng.next() * (index + 1));
    [choices[index], choices[swap]] = [choices[swap], choices[index]];
  }
  return {
    id: idStem,
    skill: spec.skill,
    style: spec.style,
    kind: "choice",
    prompt: spec.prompt,
    choices,
    answer: choices.find((choice) => choice.label === correct).id,
    explanation: spec.explanation,
    facts: spec.facts,
    visual: spec.visual,
    passage: spec.passage,
  };
}

function asBool(rng, spec) {
  return {
    id: `cousin-${spec.skill}-${stamp(rng)}`,
    skill: spec.skill,
    style: "true_false",
    kind: "true_false",
    prompt: spec.prompt,
    answer: spec.answer,
    explanation: spec.explanation,
    facts: spec.facts,
    visual: spec.visual,
  };
}

function otherMeanings(bank, meaning) {
  return wrongs(meaning, bank.map((item) => item.meaning).filter((item) => item !== meaning));
}

function wordQuestion(rng, skill, style, bank) {
  const item = rng.pick(bank);
  return asChoice(rng, {
    skill,
    style,
    prompt: `What does the word ${item.word} mean in this sentence? ${item.sentence}`,
    correct: item.meaning,
    wrongs: otherMeanings(bank, item.meaning),
    explanation: `The sentence helps you. ${item.word} means ${item.meaning}.`,
    facts: { word: item.word },
    visual: { type: "story", title: "Read the sentence", lines: [item.sentence], mark: item.word, alt: item.sentence },
  });
}

const GENERATORS = {
  multiplication_facts(rng) {
    const a = rng.int(2, 12);
    const b = rng.int(2, 12);
    const product = a * b;
    return asNumeric(rng, {
      skill: "multiplication_facts",
      prompt: `What is ${a} × ${b}?`,
      answer: product,
      explanation: `${a} groups of ${b} is ${product}.`,
      facts: { a, b },
      visual: a <= 6 && b <= 6
        ? { type: "groups", groups: a, each: b, alt: `${a} groups of ${b} studs` }
        : { type: "equation", lines: [`${a} × ${b}`], alt: `${a} times ${b}` },
    });
  },
  commutative_property(rng) {
    const a = rng.int(3, 12);
    const b = rng.int(2, 9);
    if (rng.next() < 0.5) {
      return asBool(rng, {
        skill: "commutative_property",
        prompt: `True or false: ${a} × ${b} = ${b} × ${a}`,
        answer: "true",
        explanation: `You can turn the factors around. ${a} × ${b} and ${b} × ${a} are both ${a * b}.`,
        facts: { left: [a, b], right: [b, a], op: "×" },
        visual: { type: "balance", left: `${a} × ${b}`, right: `${b} × ${a}`, equal: true, alt: "Two matching products" },
      });
    }
    const start = rng.int(6, 14);
    const take = rng.int(1, start - 1);
    return asBool(rng, {
      skill: "commutative_property",
      prompt: `True or false: ${start} − ${take} = ${take} − ${start}`,
      answer: "false",
      explanation: `Subtraction does not turn around. ${start} − ${take} = ${start - take}, but ${take} − ${start} is not the same.`,
      facts: { left: [start, take], right: [take, start], op: "−" },
      visual: { type: "balance", left: `${start} − ${take}`, right: `${take} − ${start}`, equal: false, alt: "Two differences that do not match" },
    });
  },
  equivalent_products(rng) {
    let a = rng.int(2, 5);
    let d = rng.int(2, 6);
    if (a === d) d = d === 6 ? 2 : d + 1;
    const k = rng.pick([2, 3]);
    const b = d * k;
    const c = a * k;
    const product = a * b;
    const correct = `${c} × ${d}`;
    return asChoice(rng, {
      skill: "equivalent_products",
      style: "equation_choice",
      prompt: `Which product equals ${a} × ${b}?`,
      correct,
      wrongs: wrongs(correct, [`${c + 1} × ${d}`, `${c} × ${d + 1}`, `${a} × ${b + 1}`, `${c + 2} × ${d}`]),
      explanation: `${a} × ${b} = ${product} and ${c} × ${d} = ${product}. The products match.`,
      facts: { a, b, c, d },
      visual: { type: "balance", left: `${a} × ${b}`, right: `${c} × ${d}`, equal: true, alt: "Two products with the same total" },
    });
  },
  equivalent_sums(rng) {
    const a = rng.int(5, 16);
    const b = rng.int(5, 16);
    const shift = rng.int(1, Math.min(3, b - 2));
    const c = a + shift;
    const d = b - shift;
    const correct = `${c} + ${d}`;
    return asChoice(rng, {
      skill: "equivalent_sums",
      style: "equation_choice",
      prompt: `Which sum equals ${a} + ${b}?`,
      correct,
      wrongs: wrongs(correct, [`${c + 1} + ${d}`, `${c} + ${d + 2}`, `${a} + ${b + 1}`, `${c + 2} + ${d - 1}`]),
      explanation: `${a} + ${b} = ${a + b} and ${c} + ${d} = ${c + d}. Both sums are ${a + b}.`,
      facts: { a, b, c, d },
      visual: { type: "balance", left: `${a} + ${b}`, right: `${c} + ${d}`, equal: true, alt: "Two sums with the same total" },
    });
  },
  equivalent_differences(rng) {
    const diff = rng.int(3, 12);
    const b = rng.int(2, 9);
    const a = b + diff;
    const shift = rng.int(1, 4);
    const d = b + shift;
    const c = d + diff;
    const correct = `${c} − ${d}`;
    return asChoice(rng, {
      skill: "equivalent_differences",
      style: "equation_choice",
      prompt: `Which difference equals ${a} − ${b}?`,
      correct,
      wrongs: wrongs(correct, [`${c} − ${d + 1}`, `${c + 2} − ${d}`, `${a} − ${b + 1}`, `${c + 1} − ${d + 1}`]),
      explanation: `${a} − ${b} = ${diff} and ${c} − ${d} = ${diff}. The differences match.`,
      facts: { a, b, c, d },
      visual: { type: "balance", left: `${a} − ${b}`, right: `${c} − ${d}`, equal: true, alt: "Two differences with the same result" },
    });
  },
  missing_factor(rng) {
    const factor = rng.int(2, 9);
    const missing = rng.int(2, 9);
    const product = factor * missing;
    return asNumeric(rng, {
      skill: "missing_factor",
      prompt: `${factor} × ____ = ${product}. What is the missing factor?`,
      answer: missing,
      explanation: `${factor} groups make ${product}, so each group has ${missing}. ${factor} × ${missing} = ${product}.`,
      facts: { factor, product },
      visual: { type: "equation", lines: [`${factor} × ? = ${product}`], alt: `${factor} times a missing factor equals ${product}` },
    });
  },
  skip_counting(rng) {
    const step = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const start = step * rng.int(1, 4);
    const shown = 4;
    const seq = Array.from({ length: shown }, (_, index) => start + index * step);
    const next = start + shown * step;
    return asNumeric(rng, {
      skill: "skip_counting",
      prompt: `Count by ${step}s. What number comes next? ${seq.join(", ")}, ____`,
      answer: next,
      explanation: `Each jump adds ${step}. ${seq[shown - 1]} + ${step} = ${next}.`,
      facts: { start, step, shown },
      visual: { type: "line", min: start, max: next, dot: next, label: String(next), alt: `A number line jumping by ${step}s to ${next}` },
    });
  },
  times_as_long(rng) {
    const short = rng.int(3, 9);
    const times = rng.int(2, 6);
    const answer = short * times;
    return asNumeric(rng, {
      skill: "times_as_long",
      style: "word_problem",
      prompt: `A short brick strip is ${short} studs long. A longer strip is ${times} times as long. How many studs is the longer strip?`,
      answer,
      explanation: `${times} times as long means multiply. ${short} × ${times} = ${answer}.`,
      facts: { short, times },
      visual: { type: "groups", groups: times, each: short, alt: `${times} strips of ${short} studs` },
    });
  },
  equal_groups(rng) {
    const groups = rng.int(2, 8);
    const each = rng.int(2, 9);
    const answer = groups * each;
    return asNumeric(rng, {
      skill: "equal_groups",
      style: "word_problem",
      prompt: `There are ${groups} baskets with ${each} apples in each basket. How many apples are there?`,
      answer,
      explanation: `${groups} equal groups of ${each} is ${groups} × ${each} = ${answer}.`,
      facts: { groups, each },
      visual: { type: "groups", groups, each, alt: `${groups} baskets with ${each} apples` },
    });
  },
  array_total(rng) {
    const rows = rng.int(2, 6);
    const cols = rng.int(2, 8);
    const answer = rows * cols;
    return asNumeric(rng, {
      skill: "array_total",
      prompt: `This array has ${rows} rows with ${cols} tiles in each row. How many tiles are there?`,
      answer,
      explanation: `${rows} rows of ${cols} is ${rows} × ${cols} = ${answer}.`,
      facts: { rows, cols },
      visual: { type: "array", rows, cols, alt: `An array of ${rows} rows and ${cols} columns` },
    });
  },
  unit_price(rng) {
    const price = rng.int(2, 9);
    const count = rng.int(2, 8);
    const answer = price * count;
    return asNumeric(rng, {
      skill: "unit_price",
      style: "word_problem",
      prompt: `One sticker costs $${price}. How much do ${count} stickers cost?`,
      answer,
      explanation: `${count} stickers at $${price} each cost ${count} × ${price} = ${answer} dollars.`,
      facts: { price, count },
      visual: { type: "groups", groups: count, each: price, alt: `${count} groups of $${price}` },
    });
  },
  addition_missing_number(rng) {
    const known = rng.int(3, 40);
    const missing = rng.int(3, 40);
    const total = known + missing;
    return asNumeric(rng, {
      skill: "addition_missing_number",
      prompt: `${known} + ____ = ${total}. What is the missing number?`,
      answer: missing,
      explanation: `The missing number is ${total} − ${known} = ${missing}.`,
      facts: { known, total },
      visual: { type: "equation", lines: [`${known} + ? = ${total}`], alt: `${known} plus a missing number equals ${total}` },
    });
  },
  subtraction_missing_number(rng) {
    const result = rng.int(2, 30);
    const missing = rng.int(2, 30);
    const start = result + missing;
    return asNumeric(rng, {
      skill: "subtraction_missing_number",
      prompt: `${start} − ____ = ${result}. What is the missing number?`,
      answer: missing,
      explanation: `The missing number is ${start} − ${result} = ${missing}.`,
      facts: { start, result },
      visual: { type: "equation", lines: [`${start} − ? = ${result}`], alt: `${start} minus a missing number equals ${result}` },
    });
  },
  tenths_fraction_decimal(rng) {
    const shaded = rng.int(1, 9);
    const ask = rng.next() < 0.5 ? "decimal" : "fraction";
    const correct = ask === "decimal" ? `0.${shaded}` : `${shaded}/10`;
    const wrongChoices = ask === "decimal"
      ? [`${shaded}.0`, `0.0${shaded}`, `0.${shaded === 9 ? 8 : shaded + 1}`, `${shaded}/10`]
      : [`${shaded}/100`, `${shaded}/${shaded}`, `0.${shaded}`, `${shaded === 9 ? 8 : 10 - shaded}/10`];
    return asChoice(rng, {
      skill: "tenths_fraction_decimal",
      style: "shaded_tenths_strip",
      prompt: ask === "decimal"
        ? "This bar is split into 10 equal parts. What decimal is shaded?"
        : "This bar is split into 10 equal parts. What fraction is shaded?",
      correct,
      wrongs: wrongs(correct, wrongChoices),
      explanation: ask === "decimal"
        ? `${shaded} of 10 parts is ${shaded}/10, which is the same as 0.${shaded}.`
        : `${shaded} of 10 equal parts are shaded, so the fraction is ${shaded}/10.`,
      facts: { shaded, ask },
      visual: { type: "bar", parts: 10, shaded, label: `${shaded}/10`, alt: `A bar with ${shaded} of 10 parts shaded` },
    });
  },
  fraction_of_a_whole(rng) {
    const parts = rng.pick([2, 3, 4, 6, 8]);
    const shaded = rng.int(1, parts - 1);
    const correct = `${shaded}/${parts}`;
    return asChoice(rng, {
      skill: "fraction_of_a_whole",
      style: "shaded_fraction",
      prompt: `This bar is split into ${parts} equal parts. What fraction is shaded?`,
      correct,
      wrongs: wrongs(correct, [
        `${shaded}/${shaded}`,
        `${parts}/${parts}`,
        `${Math.max(1, parts - shaded)}/${parts}`,
        `${shaded}/${parts + 1}`,
        `${shaded + 1}/${parts}`,
        `${parts}/${shaded}`,
      ]),
      explanation: `${shaded} of the ${parts} equal parts are shaded, so the fraction is ${shaded}/${parts}.`,
      facts: { parts, shaded },
      visual: { type: "bar", parts, shaded, label: correct, alt: `A bar with ${shaded} of ${parts} parts shaded` },
    });
  },
  factors(rng) {
    const number = rng.pick([12, 15, 16, 18, 20, 21, 24, 28]);
    const factors = factorList(number);
    const correct = factors.join(", ");
    let extra = number - 1;
    while (extra > 1 && number % extra === 0) extra -= 1;
    return asChoice(rng, {
      skill: "factors",
      style: "equation_choice",
      prompt: `Which list shows all the factors of ${number}?`,
      correct,
      wrongs: wrongs(correct, [
        factors.slice(0, -1).join(", "),
        factors.slice(1).join(", "),
        [...factors, String(extra)].join(", "),
        factors.filter((_, index) => index !== 1).join(", "),
      ]),
      explanation: `Factors of ${number} are the whole numbers that multiply to make ${number}: ${correct}.`,
      facts: { n: number },
      visual: { type: "equation", lines: factors.map((factor) => `${factor} × ${number / factor} = ${number}`).slice(0, 3), alt: `Factor pairs of ${number}` },
    });
  },
  order_of_operations(rng) {
    const d = rng.int(1, 4);
    const c = d + rng.int(1, 5);
    const paren = c - d;
    const b = rng.int(2, 8);
    const f = rng.pick([2, 4, 5]);
    const e = f * rng.int(1, 4);
    const a = rng.int(8, 30);
    const value = a + b * paren - e / f;
    const correct = String(value);
    return asChoice(rng, {
      skill: "order_of_operations",
      style: "equation_choice",
      prompt: `Use the order of operations. What is ${a} + ${b} × (${c} − ${d}) − ${e} ÷ ${f}?`,
      correct,
      wrongs: wrongs(correct, [
        value + 1,
        value + 2,
        value + 10,
        a + b * c - d - e / f,
        (a + b) * paren - e / f,
      ]),
      explanation: `Parentheses first: ${c} − ${d} = ${paren}. Then multiply and divide: ${b} × ${paren} = ${b * paren} and ${e} ÷ ${f} = ${e / f}. Then ${a} + ${b * paren} − ${e / f} = ${value}.`,
      facts: { a, b, c, d, e, f },
      visual: { type: "equation", lines: [`${a} + ${b} × (${c} − ${d}) − ${e} ÷ ${f}`, `${a} + ${b * paren} − ${e / f}`, String(value)], alt: "Order of operations worked in three lines" },
    });
  },
  number_patterns(rng) {
    const step = rng.int(2, 9);
    const start = rng.int(2, 16);
    const shown = 4;
    const seq = Array.from({ length: shown }, (_, index) => start + index * step);
    const next = start + shown * step;
    return asNumeric(rng, {
      skill: "number_patterns",
      prompt: `What is the next number? ${seq.join(", ")}, ____`,
      answer: next,
      explanation: `The rule is add ${step}. ${seq[shown - 1]} + ${step} = ${next}.`,
      facts: { start, step, shown },
      visual: { type: "equation", lines: [`+ ${step} each time`, `${seq.join(", ")}, ${next}`], alt: `A pattern that adds ${step}` },
    });
  },
  multi_digit_multiplication(rng) {
    const a = rng.int(12, 36);
    const b = rng.int(12, 36);
    const ones = b % 10 === 0 ? b - 1 : b;
    const product = a * ones;
    const tens = Math.floor(ones / 10) * 10;
    const rest = ones % 10;
    const correct = commas(product);
    return asChoice(rng, {
      skill: "multi_digit_multiplication",
      style: "equation_choice",
      prompt: `What is ${a} × ${ones}?`,
      correct,
      wrongs: wrongs(correct, [
        commas(product + a),
        commas(product + 2 * a),
        commas(product + 3 * a),
        commas(a * tens),
        commas(product - rest),
      ]),
      explanation: `Break ${ones} into ${tens} and ${rest}. ${a} × ${tens} = ${commas(a * tens)} and ${a} × ${rest} = ${a * rest}. Add the parts: ${commas(a * tens)} + ${a * rest} = ${correct}.`,
      facts: { a, b: ones },
      visual: { type: "equation", lines: [`${a} × ${ones}`, `${a} × ${tens} = ${commas(a * tens)}`, `${a} × ${rest} = ${a * rest}`], alt: `${a} times ${ones} split into tens and ones` },
    });
  },
  elapsed_time(rng) {
    const startH = rng.int(1, 9);
    const startM = rng.pick([0, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
    const add = rng.pick([15, 20, 25, 30, 35, 40, 45, 50, 55]);
    const total = startH * 60 + startM + add;
    const endH = Math.floor(total / 60);
    const endM = total % 60;
    const correct = timeLabel(endH, endM);
    const laterHour = endH >= 12 ? 1 : endH + 1;
    return asChoice(rng, {
      skill: "elapsed_time",
      style: "word_problem",
      prompt: `The clock shows ${timeLabel(startH, startM)}. What time will it be in ${add} minutes?`,
      correct,
      wrongs: wrongs(correct, [
        `${startH}:${startM + add}`,
        timeLabel(laterHour, startM),
        timeLabel(endH, (endM + 10) % 60),
        timeLabel(startH, startM),
        timeLabel(endH, endM === 0 ? 15 : 0),
      ]),
      explanation: `Start at ${timeLabel(startH, startM)} and add ${add} minutes. That lands on ${correct}.`,
      facts: { startH, startM, add },
      visual: { type: "clock", hour: startH, minute: startM, label: timeLabel(startH, startM), alt: `A clock at ${timeLabel(startH, startM)}` },
    });
  },
  rounding(rng) {
    const place = rng.pick([10, 100, 1000, 10000, 100000]);
    const caps = { 10: [21, 980], 100: [140, 9800], 1000: [1400, 98000], 10000: [14000, 980000], 100000: [140000, 980000] };
    const [min, max] = caps[place];
    const number = rng.int(min, max);
    const correctValue = roundTo(number, place);
    const down = Math.floor(number / place) * place;
    const otherPlace = place >= 100 ? place / 10 : place * 10;
    const correct = commas(correctValue);
    return asChoice(rng, {
      skill: "rounding",
      style: "equation_choice",
      prompt: `Round ${commas(number)} to the ${PLACE_NAME[place]} place.`,
      correct,
      wrongs: wrongs(correct, [
        commas(correctValue + place),
        commas(correctValue + 2 * place),
        commas(correctValue + 3 * place),
        commas(down === correctValue ? Math.max(0, correctValue - place) : down),
        commas(roundTo(number, otherPlace)),
      ]),
      explanation: `Look at the digit just after the ${PLACE_NAME[place]} place. ${commas(number)} rounded to the ${PLACE_NAME[place]} place is ${correct}.`,
      facts: { n: number, place },
      visual: { type: "place", number: commas(number), place: PLACE_NAME[place], alt: `${commas(number)} with the ${PLACE_NAME[place]} place named` },
    });
  },
  area(rng) {
    const length = rng.int(3, 16);
    const width = rng.int(2, 9);
    const answer = length * width;
    return asNumeric(rng, {
      skill: "area",
      style: "word_problem",
      prompt: `A rectangle is ${length} feet long and ${width} feet wide. What is the area in square feet?`,
      answer,
      explanation: `Area is length times width. ${length} × ${width} = ${answer} square feet.`,
      facts: { length, width },
      visual: { type: "rect", cols: length, rows: width, alt: `A ${length} by ${width} rectangle` },
    });
  },
  coordinates(rng) {
    const x = rng.int(1, 8);
    let y = rng.int(1, 8);
    if (y === x) y = x === 8 ? 1 : x + 1;
    const correct = `(${x}, ${y})`;
    return asChoice(rng, {
      skill: "coordinates",
      style: "coordinate_grid",
      prompt: "What are the coordinates of point A?",
      correct,
      wrongs: wrongs(correct, [
        `(${y}, ${x})`,
        `(${x}, ${x})`,
        `(${y}, ${y})`,
        `(${Math.min(8, x + 1)}, ${y})`,
        `(${x}, ${Math.min(8, y + 1)})`,
        `(${Math.max(1, x - 1)}, ${y})`,
      ]),
      explanation: `Go right ${x}, then up ${y}. The coordinates are (${x}, ${y}). The first number is across.`,
      facts: { x, y },
      visual: { type: "grid", max: 8, x, y, label: "A", alt: `Point A is ${x} right and ${y} up` },
    });
  },
  main_idea_purpose(rng) {
    const item = rng.pick(PURPOSE_BANK);
    const others = ["tell facts", "tell a fun story", "ask the reader to do something", "teach a multiplication fact"];
    return asChoice(rng, {
      skill: "main_idea_purpose",
      style: "passage_question",
      prompt: "Why did the author write this?",
      correct: item.label,
      wrongs: wrongs(item.label, others),
      explanation: `The author wanted to ${item.label}.`,
      facts: { purpose: item.purpose },
      passage: item.lines.join(" "),
      visual: { type: "story", title: item.title, lines: item.lines, alt: item.lines.join(" ") },
    });
  },
  key_detail(rng) {
    const item = rng.pick(DETAIL_BANK);
    return asChoice(rng, {
      skill: "key_detail",
      style: "passage_question",
      prompt: "Which fact does the passage say?",
      correct: item.fact,
      wrongs: wrongs(item.fact, item.wrongs),
      explanation: `The passage says "${item.fact}." A key detail is a fact you can point to.`,
      facts: { fact: item.fact },
      passage: item.lines.join(" "),
      visual: { type: "story", title: "Read", lines: item.lines, mark: item.fact.replace(/^Sam |^The team |^Nia |^The baker /, ""), alt: item.lines.join(" ") },
    });
  },
  sequence(rng) {
    const item = rng.pick(SEQUENCE_BANK);
    const ask = rng.next() < 0.5 ? "first" : "last";
    const correct = ask === "first" ? item.events[0] : item.events[item.events.length - 1];
    return asChoice(rng, {
      skill: "sequence",
      style: "passage_question",
      prompt: ask === "first" ? "Which of these happens first?" : "Which of these happens last?",
      correct,
      wrongs: wrongs(correct, [...item.events, "took a nap"]),
      explanation: ask === "first"
        ? `The passage says first: ${item.events[0]}.`
        : `The passage says last: ${item.events[item.events.length - 1]}.`,
      facts: { events: item.events, ask },
      passage: item.lines.join(" "),
      visual: { type: "story", title: "Read in order", lines: item.lines, alt: item.lines.join(" ") },
    });
  },
  text_evidence(rng) {
    const item = rng.pick(EVIDENCE_BANK);
    return asChoice(rng, {
      skill: "text_evidence",
      style: "passage_question",
      prompt: `Which sentence shows that ${item.claim}?`,
      correct: item.evidence,
      wrongs: wrongs(item.evidence, item.wrongs),
      explanation: `"${item.evidence}" is the sentence that shows ${item.claim}.`,
      facts: { claim: item.claim, evidence: item.evidence },
      passage: item.lines.join(" "),
      visual: { type: "story", title: "Find the sentence", lines: item.lines, mark: item.evidence, alt: item.lines.join(" ") },
    });
  },
  vocab_in_context(rng) {
    return wordQuestion(rng, "vocab_in_context", "context_sentence", PASSAGE_WORDS);
  },
  inference(rng) {
    const item = rng.pick(INFER_BANK);
    return asChoice(rng, {
      skill: "inference",
      style: "passage_question",
      prompt: item.ask,
      correct: item.answer,
      wrongs: item.wrongs,
      explanation: `The passage does not say it, but the clue "${item.clue}" tells you. ${item.answer}`,
      facts: { clue: item.clue, answer: item.answer },
      passage: item.lines.join(" "),
      visual: { type: "story", title: "Read", lines: item.lines, mark: item.clue, alt: item.lines.join(" ") },
    });
  },
  theme(rng) {
    const item = rng.pick(THEME_BANK);
    return asChoice(rng, {
      skill: "theme",
      style: "passage_question",
      prompt: "What lesson does this story teach?",
      correct: item.lesson,
      wrongs: THEME_BANK.map((other) => other.lesson).filter((lesson) => lesson !== item.lesson),
      explanation: `Look at what happened at the end. The lesson is: ${item.lesson}`,
      facts: { lesson: item.lesson },
      passage: item.lines.join(" "),
      visual: { type: "story", title: "Read", lines: item.lines, alt: item.lines.join(" ") },
    });
  },
  figurative_language(rng) {
    const item = rng.pick(FIGURE_BANK);
    const others = FIGURE_BANK.map((other) => other.meaning).filter((meaning) => meaning !== item.meaning);
    const start = Math.floor(rng.next() * others.length);
    return asChoice(rng, {
      skill: "figurative_language",
      style: "context_sentence",
      prompt: `What does "${item.phrase}" mean in this sentence? ${item.sentence}`,
      correct: item.meaning,
      wrongs: [0, 1, 2].map((step) => others[(start + step) % others.length]),
      explanation: `The words paint a picture. "${item.phrase}" means ${item.meaning}.`,
      facts: { phrase: item.phrase, meaning: item.meaning },
      visual: { type: "story", title: "Read the sentence", lines: [item.sentence], mark: item.phrase, alt: item.sentence },
    });
  },
  text_structure(rng) {
    const item = rng.pick(STRUCTURE_BANK);
    const correct = STRUCTURES[item.kind];
    return asChoice(rng, {
      skill: "text_structure",
      style: "passage_question",
      prompt: "How is this text built?",
      correct,
      wrongs: Object.values(STRUCTURES).filter((label) => label !== correct),
      explanation: `The word "${item.signal}" is a clue. ${correct}`,
      facts: { kind: item.kind, signal: item.signal },
      passage: item.lines.join(" "),
      visual: { type: "story", title: "Read", lines: item.lines, mark: item.signal, alt: item.lines.join(" ") },
    });
  },
  context_clues(rng) {
    return wordQuestion(rng, "context_clues", "context_sentence", CLUE_WORDS);
  },
  affixes(rng) {
    const word = rng.pick(AFFIX_WORDS);
    const meaning = affixMeaning(word);
    const pool = AFFIX_WORDS.map((item) => affixMeaning(item));
    return asChoice(rng, {
      skill: "affixes",
      style: "word_parts",
      prompt: `What does ${word} mean?`,
      correct: meaning,
      wrongs: wrongs(meaning, pool),
      explanation: `${word} means ${meaning}. Use the prefix or the suffix to build the meaning.`,
      facts: { word },
      visual: { type: "equation", lines: [word, meaning], alt: `${word} means ${meaning}` },
    });
  },
  stronger_words(rng) {
    const words = rng.pick(STRONG_SETS);
    const correct = words[words.length - 1];
    return asChoice(rng, {
      skill: "stronger_words",
      style: "stronger_word",
      prompt: "Which word is the strongest?",
      correct,
      wrongs: wrongs(correct, [...words, "okay"]),
      explanation: `${correct} is the strongest word in this set.`,
      facts: { words },
      visual: { type: "ladder", words, alt: `${words.join(", ")} from milder to stronger` },
    });
  },
};

function affixMeaning(word) {
  if (word.startsWith("un")) return `not ${word.slice(2)}`;
  if (word.startsWith("pre")) return `before ${word.slice(3)}`;
  if (word.startsWith("re")) return `${word.slice(2)} again`;
  if (word.endsWith("less")) return `without ${word.slice(0, -4)}`;
  if (word.endsWith("ful")) return `full of ${word.slice(0, -3)}`;
  if (word.endsWith("en")) return `to make ${word.slice(0, -2)}`;
  throw new Error(word);
}

function guide(spec) {
  return {
    hints: spec.hints,
    question: {
      id: `guide-${spec.skill}`,
      skill: spec.skill,
      style: spec.style,
      kind: spec.kind,
      prompt: spec.prompt,
      answer: spec.answer,
      choices: spec.choices,
      explanation: spec.explanation,
      facts: spec.facts,
      visual: spec.visual,
      passage: spec.passage,
    },
  };
}

function choiceGuide(spec) {
  const choices = spec.labels.map((label, index) => ({ id: `guide-${spec.skill}-${index}`, label }));
  const answer = choices.find((choice) => choice.label === spec.correct).id;
  return guide({ ...spec, kind: "choice", answer, choices });
}

const LESSONS = [
  {
    skill: "multiplication_facts",
    title: TITLES.multiplication_facts,
    example: {
      headline: "3 groups of 4 studs is 12.",
      steps: ["Make 3 groups.", "Put 4 studs in each group.", "3 × 4 = 12."],
      visual: { type: "groups", groups: 3, each: 4, alt: "Three groups of four studs" },
    },
    guided: guide({
      skill: "multiplication_facts",
      style: "fact_fluency",
      kind: "numeric",
      prompt: "What is 2 × 6?",
      answer: "12",
      explanation: "2 groups of 6 is 12.",
      facts: { a: 2, b: 6 },
      visual: { type: "groups", groups: 2, each: 6, alt: "Two groups of six studs" },
      hints: ["Make 2 groups.", "Put 6 in each group.", "2 × 6 = 12."],
    }),
  },
  {
    skill: "commutative_property",
    title: TITLES.commutative_property,
    example: {
      headline: "3 × 5 and 5 × 3 are the same product. 8 − 3 does not turn around.",
      steps: ["3 × 5 = 15 and 5 × 3 = 15.", "Factors can trade places.", "8 − 3 = 5, but 3 − 8 is not 5."],
      visual: { type: "balance", left: "3 × 5", right: "5 × 3", equal: true, alt: "3 times 5 matches 5 times 3" },
    },
    guided: guide({
      skill: "commutative_property",
      style: "true_false",
      kind: "true_false",
      prompt: "True or false: 4 × 7 = 7 × 4",
      answer: "true",
      explanation: "The factors turned around. Both products are 28.",
      facts: { left: [4, 7], right: [7, 4], op: "×" },
      visual: { type: "balance", left: "4 × 7", right: "7 × 4", equal: true, alt: "4 times 7 matches 7 times 4" },
      hints: ["This is multiplication, so the factors may trade places.", "4 × 7 = 28.", "7 × 4 is also 28, so it is true."],
    }),
  },
  {
    skill: "equivalent_products",
    title: TITLES.equivalent_products,
    example: {
      headline: "2 × 6 and 3 × 4 both make 12.",
      steps: ["2 × 6 = 12.", "3 × 4 = 12.", "Same product, so they match."],
      visual: { type: "balance", left: "2 × 6", right: "3 × 4", equal: true, alt: "2 times 6 matches 3 times 4" },
    },
    guided: choiceGuide({
      skill: "equivalent_products",
      style: "equation_choice",
      prompt: "Which product equals 2 × 8?",
      correct: "4 × 4",
      labels: ["4 × 4", "3 × 4", "2 × 6", "5 × 5"],
      explanation: "2 × 8 = 16 and 4 × 4 = 16.",
      facts: { a: 2, b: 8, c: 4, d: 4 },
      hints: ["Find 2 × 8 first. That is 16.", "Look for another pair that makes 16.", "4 × 4 = 16, so it matches."],
    }),
  },
  {
    skill: "equivalent_sums",
    title: TITLES.equivalent_sums,
    example: {
      headline: "7 + 8 and 9 + 6 both make 15.",
      steps: ["7 + 8 = 15.", "Move 2 from 8 onto 7 and you get 9 + 6.", "9 + 6 = 15 too."],
      visual: { type: "balance", left: "7 + 8", right: "9 + 6", equal: true, alt: "7 plus 8 matches 9 plus 6" },
    },
    guided: choiceGuide({
      skill: "equivalent_sums",
      style: "equation_choice",
      prompt: "Which sum equals 6 + 5?",
      correct: "7 + 4",
      labels: ["7 + 4", "6 + 6", "8 + 4", "5 + 5"],
      explanation: "6 + 5 = 11 and 7 + 4 = 11.",
      facts: { a: 6, b: 5, c: 7, d: 4 },
      hints: ["6 + 5 = 11.", "One number went up by 1, so the other goes down by 1.", "7 + 4 = 11."],
    }),
  },
  {
    skill: "equivalent_differences",
    title: TITLES.equivalent_differences,
    example: {
      headline: "15 − 6 and 14 − 5 both leave 9.",
      steps: ["15 − 6 = 9.", "If you take 1 from both numbers, the difference stays the same.", "14 − 5 = 9."],
      visual: { type: "balance", left: "15 − 6", right: "14 − 5", equal: true, alt: "15 minus 6 matches 14 minus 5" },
    },
    guided: choiceGuide({
      skill: "equivalent_differences",
      style: "equation_choice",
      prompt: "Which difference equals 12 − 4?",
      correct: "13 − 5",
      labels: ["13 − 5", "13 − 6", "12 − 5", "11 − 2"],
      explanation: "12 − 4 = 8 and 13 − 5 = 8.",
      facts: { a: 12, b: 4, c: 13, d: 5 },
      hints: ["12 − 4 = 8.", "Add 1 to both numbers and the difference stays 8.", "13 − 5 = 8."],
    }),
  },
  {
    skill: "missing_factor",
    title: TITLES.missing_factor,
    example: {
      headline: "4 × ____ = 20. The missing factor is 5.",
      steps: ["Think: 4 groups make 20.", "20 ÷ 4 = 5.", "4 × 5 = 20."],
      visual: { type: "equation", lines: ["4 × ? = 20", "20 ÷ 4 = 5"], alt: "4 times a missing factor equals 20" },
    },
    guided: guide({
      skill: "missing_factor",
      style: "fact_fluency",
      kind: "numeric",
      prompt: "3 × ____ = 18. What is the missing factor?",
      answer: "6",
      explanation: "3 × 6 = 18, so the missing factor is 6.",
      facts: { factor: 3, product: 18 },
      visual: { type: "equation", lines: ["3 × ? = 18"], alt: "3 times a missing factor equals 18" },
      hints: ["You need a number that makes 18 with 3.", "18 ÷ 3 = 6.", "3 × 6 = 18."],
    }),
  },
  {
    skill: "skip_counting",
    title: TITLES.skip_counting,
    example: {
      headline: "Count by 5s: 5, 10, 15, 20.",
      steps: ["The jump is 5.", "15 + 5 = 20.", "The next number keeps the same jump."],
      visual: { type: "line", min: 5, max: 20, dot: 20, label: "20", alt: "A number line from 5 to 20 marked at the end" },
    },
    guided: guide({
      skill: "skip_counting",
      style: "fact_fluency",
      kind: "numeric",
      prompt: "Count by 4s. What number comes next? 4, 8, 12, 16, ____",
      answer: "20",
      explanation: "Each jump adds 4. 16 + 4 = 20.",
      facts: { start: 4, step: 4, shown: 4 },
      hints: ["The numbers go up by 4.", "Start at 16.", "16 + 4 = 20."],
    }),
  },
  {
    skill: "times_as_long",
    title: TITLES.times_as_long,
    example: {
      headline: "A crayon is 5 studs. A pencil is 3 times as long, so it is 15 studs.",
      steps: ["Times as long means multiply.", "5 × 3 = 15.", "The pencil is 15 studs."],
      visual: { type: "groups", groups: 3, each: 5, alt: "Three strips of five studs" },
    },
    guided: guide({
      skill: "times_as_long",
      style: "word_problem",
      kind: "numeric",
      prompt: "A ribbon is 4 inches long. Another ribbon is 3 times as long. How many inches is the longer ribbon?",
      answer: "12",
      explanation: "3 times as long means 4 × 3 = 12 inches.",
      facts: { short: 4, times: 3 },
      visual: { type: "groups", groups: 3, each: 4, alt: "Three ribbons of four inches" },
      hints: ["Times as long means multiply.", "The short ribbon is 4 inches.", "4 × 3 = 12."],
    }),
  },
  {
    skill: "equal_groups",
    title: TITLES.equal_groups,
    example: {
      headline: "4 baskets with 3 apples in each is 12 apples.",
      steps: ["Every basket has the same number.", "4 × 3 = 12.", "Equal groups are a multiplication fact."],
      visual: { type: "groups", groups: 4, each: 3, alt: "Four groups of three apples" },
    },
    guided: guide({
      skill: "equal_groups",
      style: "word_problem",
      kind: "numeric",
      prompt: "There are 5 boxes with 2 crayons in each box. How many crayons?",
      answer: "10",
      explanation: "5 groups of 2 is 5 × 2 = 10.",
      facts: { groups: 5, each: 2 },
      visual: { type: "groups", groups: 5, each: 2, alt: "Five groups of two crayons" },
      hints: ["There are 5 equal groups.", "Each group has 2.", "5 × 2 = 10."],
    }),
  },
  {
    skill: "array_total",
    title: TITLES.array_total,
    example: {
      headline: "3 rows of 4 tiles is 12 tiles.",
      steps: ["Count the rows.", "Count the tiles in one row.", "3 × 4 = 12."],
      visual: { type: "array", rows: 3, cols: 4, alt: "Three rows of four tiles" },
    },
    guided: guide({
      skill: "array_total",
      style: "fact_fluency",
      kind: "numeric",
      prompt: "This array has 2 rows with 5 tiles in each row. How many tiles?",
      answer: "10",
      explanation: "2 rows of 5 is 2 × 5 = 10.",
      facts: { rows: 2, cols: 5 },
      visual: { type: "array", rows: 2, cols: 5, alt: "Two rows of five tiles" },
      hints: ["Count the rows: 2.", "Count across one row: 5.", "2 × 5 = 10."],
    }),
  },
  {
    skill: "unit_price",
    title: TITLES.unit_price,
    example: {
      headline: "One brick costs $3. Four bricks cost $12.",
      steps: ["The price of one is $3.", "You want 4 of them.", "4 × 3 = 12."],
      visual: { type: "groups", groups: 4, each: 3, alt: "Four groups worth three dollars" },
    },
    guided: guide({
      skill: "unit_price",
      style: "word_problem",
      kind: "numeric",
      prompt: "One eraser costs $2. How much do 6 erasers cost?",
      answer: "12",
      explanation: "6 erasers at $2 each cost 6 × 2 = 12 dollars.",
      facts: { price: 2, count: 6 },
      hints: ["One eraser is $2.", "You are buying 6.", "6 × 2 = 12."],
    }),
  },
  {
    skill: "addition_missing_number",
    title: TITLES.addition_missing_number,
    example: {
      headline: "9 + ____ = 17. The missing number is 8.",
      steps: ["You know the total is 17.", "Subtract the number you already have.", "17 − 9 = 8."],
      visual: { type: "equation", lines: ["9 + ? = 17", "17 − 9 = 8"], alt: "9 plus a missing number equals 17" },
    },
    guided: guide({
      skill: "addition_missing_number",
      style: "fact_fluency",
      kind: "numeric",
      prompt: "7 + ____ = 15. What is the missing number?",
      answer: "8",
      explanation: "15 − 7 = 8, and 7 + 8 = 15.",
      facts: { known: 7, total: 15 },
      hints: ["The total is 15.", "Take away the 7 you already have.", "15 − 7 = 8."],
    }),
  },
  {
    skill: "subtraction_missing_number",
    title: TITLES.subtraction_missing_number,
    example: {
      headline: "15 − ____ = 6. The missing number is 9.",
      steps: ["Start at 15 and end at 6.", "The jump between them is the missing number.", "15 − 6 = 9."],
      visual: { type: "equation", lines: ["15 − ? = 6", "15 − 6 = 9"], alt: "15 minus a missing number equals 6" },
    },
    guided: guide({
      skill: "subtraction_missing_number",
      style: "fact_fluency",
      kind: "numeric",
      prompt: "14 − ____ = 5. What is the missing number?",
      answer: "9",
      explanation: "14 − 5 = 9, so the missing number is 9.",
      facts: { start: 14, result: 5 },
      hints: ["You start at 14 and land on 5.", "Find the space between them.", "14 − 5 = 9."],
    }),
  },
  {
    skill: "tenths_fraction_decimal",
    title: TITLES.tenths_fraction_decimal,
    example: {
      headline: "4 shaded parts out of 10 is 4/10, and that is 0.4.",
      steps: ["The bar has 10 equal parts.", "4 parts are shaded, so the fraction is 4/10.", "The first digit after the decimal point is tenths, so 4/10 = 0.4."],
      visual: { type: "bar", parts: 10, shaded: 4, label: "4/10 = 0.4", alt: "Four of ten parts shaded, labeled 4/10 and 0.4" },
    },
    guided: choiceGuide({
      skill: "tenths_fraction_decimal",
      style: "shaded_tenths_strip",
      prompt: "This bar has 10 equal parts and 3 are shaded. What decimal is shaded?",
      correct: "0.3",
      labels: ["0.3", "3.0", "0.03", "0.7"],
      explanation: "3 of 10 is 3/10, and 3/10 is 0.3.",
      facts: { shaded: 3, ask: "decimal" },
      visual: { type: "bar", parts: 10, shaded: 3, label: "3/10", alt: "Three of ten parts shaded" },
      hints: ["Count the shaded parts: 3.", "There are 10 parts, so this is 3 tenths.", "3 tenths is written 0.3."],
    }),
  },
  {
    skill: "fraction_of_a_whole",
    title: TITLES.fraction_of_a_whole,
    example: {
      headline: "3 of 8 equal parts are shaded, so the fraction is 3/8.",
      steps: ["Count all the equal parts. That number goes on the bottom.", "Count the shaded parts. That number goes on the top.", "3 shaded parts out of 8 is 3/8."],
      visual: { type: "bar", parts: 8, shaded: 3, label: "3/8", alt: "Three of eight equal parts shaded" },
    },
    guided: choiceGuide({
      skill: "fraction_of_a_whole",
      style: "shaded_fraction",
      prompt: "This bar is split into 6 equal parts, and 2 are shaded. What fraction is shaded?",
      correct: "2/6",
      labels: ["2/6", "2/2", "6/6", "6/2"],
      explanation: "2 of the 6 equal parts are shaded, so the fraction is 2/6.",
      facts: { parts: 6, shaded: 2 },
      visual: { type: "bar", parts: 6, shaded: 2, label: "2/6", alt: "Two of six equal parts shaded" },
      hints: ["The bottom number is how many equal parts in all.", "There are 6 parts.", "2 are shaded, so the fraction is 2/6."],
    }),
  },
  {
    skill: "factors",
    title: TITLES.factors,
    example: {
      headline: "The factors of 12 are 1, 2, 3, 4, 6, and 12.",
      steps: ["A factor multiplies with another whole number to make 12.", "1 × 12, 2 × 6, and 3 × 4 all work.", "Those numbers are the whole list."],
      visual: { type: "equation", lines: ["1 × 12 = 12", "2 × 6 = 12", "3 × 4 = 12"], alt: "Factor pairs that make 12" },
    },
    guided: choiceGuide({
      skill: "factors",
      style: "equation_choice",
      prompt: "Which list shows all the factors of 10?",
      correct: "1, 2, 5, 10",
      labels: ["1, 2, 5, 10", "1, 2, 4, 10", "2, 5", "1, 3, 5, 10"],
      explanation: "1 × 10 and 2 × 5 make 10. The factors are 1, 2, 5, and 10.",
      facts: { n: 10 },
      hints: ["Start with 1 and the number itself.", "2 × 5 = 10, so 2 and 5 belong.", "The full list is 1, 2, 5, 10."],
    }),
  },
  {
    skill: "order_of_operations",
    title: TITLES.order_of_operations,
    example: {
      headline: "4 + 2 × (6 − 3) = 10.",
      steps: ["Parentheses first: 6 − 3 = 3.", "Then multiply: 2 × 3 = 6.", "Then add: 4 + 6 = 10."],
      visual: { type: "equation", lines: ["4 + 2 × (6 − 3)", "4 + 2 × 3", "4 + 6 = 10"], alt: "An expression solved parentheses first" },
    },
    guided: choiceGuide({
      skill: "order_of_operations",
      style: "equation_choice",
      prompt: "What is 5 + 3 × (4 − 2)?",
      correct: "11",
      labels: ["11", "16", "10", "14"],
      explanation: "Parentheses: 4 − 2 = 2. Then 3 × 2 = 6. Then 5 + 6 = 11.",
      facts: { a: 5, b: 3, c: 4, d: 2, e: 0, f: 1 },
      hints: ["Do the parentheses first: 4 − 2 = 2.", "Multiply before you add: 3 × 2 = 6.", "5 + 6 = 11."],
    }),
  },
  {
    skill: "number_patterns",
    title: TITLES.number_patterns,
    example: {
      headline: "5, 8, 11, 14. The rule is add 3, so the next number is 17.",
      steps: ["Find the jump: 8 − 5 = 3.", "Check it: 11 − 8 = 3 and 14 − 11 = 3.", "14 + 3 = 17."],
      visual: { type: "equation", lines: ["5, 8, 11, 14", "+ 3 each time", "next = 17"], alt: "A pattern that adds 3 and ends at 17" },
    },
    guided: guide({
      skill: "number_patterns",
      style: "fact_fluency",
      kind: "numeric",
      prompt: "What is the next number? 6, 10, 14, 18, ____",
      answer: "22",
      explanation: "The rule is add 4. 18 + 4 = 22.",
      facts: { start: 6, step: 4, shown: 4 },
      hints: ["Subtract neighbors: 10 − 6 = 4.", "The rule is add 4.", "18 + 4 = 22."],
    }),
  },
  {
    skill: "multi_digit_multiplication",
    title: TITLES.multi_digit_multiplication,
    example: {
      headline: "23 × 14 = 322.",
      steps: ["Break 14 into 10 and 4.", "23 × 10 = 230 and 23 × 4 = 92.", "230 + 92 = 322."],
      visual: { type: "equation", lines: ["23 × 14", "23 × 10 = 230", "23 × 4 = 92", "230 + 92 = 322"], alt: "23 times 14 split into 10 and 4" },
    },
    guided: choiceGuide({
      skill: "multi_digit_multiplication",
      style: "equation_choice",
      prompt: "What is 12 × 13?",
      correct: "156",
      labels: ["156", "146", "120", "36"],
      explanation: "12 × 10 = 120 and 12 × 3 = 36. 120 + 36 = 156.",
      facts: { a: 12, b: 13 },
      hints: ["Break 13 into 10 and 3.", "12 × 10 = 120 and 12 × 3 = 36.", "120 + 36 = 156."],
    }),
  },
  {
    skill: "elapsed_time",
    title: TITLES.elapsed_time,
    example: {
      headline: "2:15 plus 50 minutes is 3:05.",
      steps: ["From 2:15, 45 minutes reaches 3:00.", "50 is 45 plus 5 more minutes.", "3:00 plus 5 minutes is 3:05."],
      visual: { type: "clocks", clocks: [{ hour: 2, minute: 15, label: "2:15" }, { hour: 3, minute: 5, label: "3:05" }], alt: "Clocks showing 2:15 and 3:05" },
    },
    guided: choiceGuide({
      skill: "elapsed_time",
      style: "word_problem",
      prompt: "The clock shows 1:20. What time will it be in 30 minutes?",
      correct: "1:50",
      labels: ["1:50", "2:50", "1:30", "2:00"],
      explanation: "1:20 plus 30 minutes is 1:50. The hour does not change yet.",
      facts: { startH: 1, startM: 20, add: 30 },
      visual: { type: "clock", hour: 1, minute: 20, label: "1:20", alt: "A clock at 1:20" },
      hints: ["Start at 1:20.", "Add the minutes: 20 + 30 = 50.", "The time is 1:50."],
    }),
  },
  {
    skill: "rounding",
    title: TITLES.rounding,
    example: {
      headline: "47 rounded to the nearest ten is 50.",
      steps: ["47 is between 40 and 50.", "The ones digit is 7.", "7 is 5 or more, so 47 rounds up to 50."],
      visual: { type: "line", min: 40, max: 50, dot: 47, label: "47", alt: "47 on a number line between 40 and 50" },
    },
    guided: choiceGuide({
      skill: "rounding",
      style: "equation_choice",
      prompt: "Round 62 to the tens place.",
      correct: "60",
      labels: ["60", "70", "62", "50"],
      explanation: "62 is between 60 and 70. The ones digit is 2, which is less than 5, so it rounds down to 60.",
      facts: { n: 62, place: 10 },
      visual: { type: "line", min: 60, max: 70, dot: 62, label: "62", alt: "62 on a number line between 60 and 70" },
      hints: ["62 is between 60 and 70.", "Look at the ones digit: 2.", "2 is less than 5, so round down to 60."],
    }),
  },
  {
    skill: "area",
    title: TITLES.area,
    example: {
      headline: "A rectangle 5 studs by 3 studs covers 15 squares.",
      steps: ["Area tells how many squares cover the shape.", "Multiply the two sides.", "5 × 3 = 15 square units."],
      visual: { type: "rect", cols: 5, rows: 3, alt: "A rectangle five studs by three studs" },
    },
    guided: guide({
      skill: "area",
      style: "word_problem",
      kind: "numeric",
      prompt: "A rectangle is 4 feet long and 3 feet wide. What is the area in square feet?",
      answer: "12",
      explanation: "4 × 3 = 12 square feet.",
      facts: { length: 4, width: 3 },
      visual: { type: "rect", cols: 4, rows: 3, alt: "A rectangle four by three" },
      hints: ["Area of a rectangle is length times width.", "The sides are 4 and 3.", "4 × 3 = 12."],
    }),
  },
  {
    skill: "coordinates",
    title: TITLES.coordinates,
    example: {
      headline: "Point A is 4 right and 2 up, so it is (4, 2).",
      steps: ["Start at 0.", "The first number tells how far right.", "The second number tells how far up."],
      visual: { type: "grid", max: 8, x: 4, y: 2, label: "A", alt: "Point A at 4 right and 2 up" },
    },
    guided: choiceGuide({
      skill: "coordinates",
      style: "coordinate_grid",
      prompt: "What are the coordinates of point A?",
      correct: "(3, 5)",
      labels: ["(3, 5)", "(5, 3)", "(3, 3)", "(4, 5)"],
      explanation: "Point A is 3 right and 5 up, so it is (3, 5).",
      facts: { x: 3, y: 5 },
      visual: { type: "grid", max: 8, x: 3, y: 5, label: "A", alt: "Point A at 3 right and 5 up" },
      hints: ["Count across from 0 first.", "The point is 3 to the right.", "It is 5 up, so the pair is (3, 5)."],
    }),
  },
  {
    skill: "main_idea_purpose",
    title: TITLES.main_idea_purpose,
    example: {
      headline: "The main idea is what the whole text is doing.",
      steps: ["Facts that teach you something are written to tell facts.", "A silly tale is written to tell a fun story.", "Words that say you should do something are asking the reader to act."],
      visual: {
        type: "story",
        title: "Bees",
        lines: ["Bees visit flowers.", "They carry pollen home and help make honey.", "A hive can hold a lot of honey."],
        alt: "A short fact passage about bees",
      },
    },
    guided: choiceGuide({
      skill: "main_idea_purpose",
      style: "passage_question",
      prompt: "Why did the author write this?",
      correct: "tell facts",
      labels: ["tell facts", "tell a fun story", "ask the reader to do something", "teach a multiplication fact"],
      explanation: "The passage gives facts about rain. The author wrote it to tell facts.",
      facts: { purpose: "inform" },
      passage: "Rain fills rivers and helps plants grow. Too much rain can flood a street. A coat keeps you drier.",
      visual: { type: "story", title: "Rain", lines: ["Rain fills rivers and helps plants grow.", "Too much rain can flood a street.", "A coat keeps you drier."], alt: "A short fact passage about rain" },
      hints: ["Ask: is this mostly facts, a joke, or a request?", "It tells true things about rain.", "The author wrote it to tell facts."],
    }),
  },
  {
    skill: "key_detail",
    title: TITLES.key_detail,
    example: {
      headline: "A key detail is a fact the passage actually says.",
      steps: ["Read one sentence at a time.", "A detail is something you can point to.", "If the passage does not say it, it is not the detail."],
      visual: {
        type: "story",
        title: "The pot",
        lines: ["On Monday, Sam planted six beans.", "The pot sat in the sun."],
        mark: "six beans",
        alt: "A short passage that says Sam planted six beans",
      },
    },
    guided: choiceGuide({
      skill: "key_detail",
      style: "passage_question",
      prompt: "Which fact does the passage say?",
      correct: "The team scored four goals",
      labels: ["The team scored four goals", "The team scored nine goals", "Two goals came from a storm", "Everyone ate soup at the break"],
      explanation: "The passage says the team scored four goals. That is the detail.",
      facts: { fact: "The team scored four goals" },
      passage: "The team scored four goals before lunch. Two goals came from corner kicks. Everyone drank water at the break.",
      visual: { type: "story", title: "The game", lines: ["The team scored four goals before lunch.", "Two goals came from corner kicks.", "Everyone drank water at the break."], mark: "four goals", alt: "A short passage about a game" },
      hints: ["Look for a sentence you can point to.", "The first sentence tells the score.", "It says the team scored four goals."],
    }),
  },
  {
    skill: "sequence",
    title: TITLES.sequence,
    example: {
      headline: "Sequence is what happens first, next, and last.",
      steps: ["Words like first, next, and last show the order.", "Do not sort the events by which one you like.", "The passage order is the answer."],
      visual: {
        type: "story",
        title: "The park",
        lines: ["First, Jordan packed a lunch.", "Next, Jordan walked to the park.", "Last, Jordan fed the ducks."],
        alt: "Three events in order",
      },
    },
    guided: choiceGuide({
      skill: "sequence",
      style: "passage_question",
      prompt: "Which of these happens last?",
      correct: "hung the picture",
      labels: ["hung the picture", "washed the brushes", "mixed blue paint", "took a nap"],
      explanation: "The last sentence says the class hung the picture.",
      facts: { events: ["washed the brushes", "mixed blue paint", "hung the picture"], ask: "last" },
      passage: "First, the class washed the brushes. Next, the class mixed blue paint. Last, the class hung the picture.",
      visual: { type: "story", title: "Art class", lines: ["First, the class washed the brushes.", "Next, the class mixed blue paint.", "Last, the class hung the picture."], alt: "Art class events in order" },
      hints: ["Find the word last.", "The last sentence is about the picture.", "They hung the picture."],
    }),
  },
  {
    skill: "text_evidence",
    title: TITLES.text_evidence,
    example: {
      headline: "Evidence is the sentence that proves the answer.",
      steps: ["Know what you are trying to show.", "Find the sentence that says that idea.", "The other sentences may be true and still not be the proof."],
      visual: {
        type: "story",
        title: "Outside",
        lines: ["The class played outside at noon.", "A hat keeps the sun off your face."],
        mark: "A hat keeps the sun off your face.",
        alt: "A sentence that shows hats block the sun",
      },
    },
    guided: choiceGuide({
      skill: "text_evidence",
      style: "passage_question",
      prompt: "Which sentence shows that the bridge is closed?",
      correct: "Workers put a rope across the bridge.",
      labels: [
        "Workers put a rope across the bridge.",
        "Workers painted the rope bright gold.",
        "People swim across the pond at night.",
        "The path to the pond is a new road.",
      ],
      explanation: "The rope across the bridge is the sentence that shows it is closed.",
      facts: { claim: "the bridge is closed", evidence: "Workers put a rope across the bridge." },
      passage: "The path to the pond splits in two. Workers put a rope across the bridge. People use the long way around.",
      visual: { type: "story", title: "The path", lines: ["The path to the pond splits in two.", "Workers put a rope across the bridge.", "People use the long way around."], mark: "rope across the bridge", alt: "A passage about a closed bridge" },
      hints: ["You need proof that people cannot cross.", "A rope across the bridge blocks the path.", "The sentence is: Workers put a rope across the bridge."],
    }),
  },
  {
    skill: "vocab_in_context",
    title: TITLES.vocab_in_context,
    example: {
      headline: "The words around a new word can tell you what it means.",
      steps: ["Find the new word.", "Read the rest of the sentence for a clue.", "Soggy is explained by dripped and full of water, so it means wet and soft."],
      visual: {
        type: "story",
        title: "In the sentence",
        lines: ["The soggy towel dripped because it was full of water."],
        mark: "soggy",
        alt: "A sentence using the word soggy",
      },
    },
    guided: choiceGuide({
      skill: "vocab_in_context",
      style: "context_sentence",
      prompt: "What does the word glance mean in this sentence? She took a glance at the clock and then ran to class.",
      correct: "a quick look",
      labels: ["a quick look", "wet and soft", "hard to find", "very tired"],
      explanation: "She looks at the clock and then runs, so a glance is a quick look.",
      facts: { word: "glance" },
      visual: { type: "story", title: "Read the sentence", lines: ["She took a glance at the clock and then ran to class."], mark: "glance", alt: "A sentence using the word glance" },
      hints: ["She does it to the clock, then she runs.", "There is no time for a long look.", "A glance is a quick look."],
    }),
  },
  {
    skill: "context_clues",
    title: TITLES.context_clues,
    example: {
      headline: "A context clue is a nearby hint.",
      steps: ["The sentence may give a synonym, an example, or the opposite.", "Ancient is next to the clue hundreds of years ago.", "So ancient means very old."],
      visual: {
        type: "story",
        title: "Clue",
        lines: ["The ancient coin was made hundreds of years ago."],
        mark: "ancient",
        alt: "A sentence using the word ancient",
      },
    },
    guided: choiceGuide({
      skill: "context_clues",
      style: "context_sentence",
      prompt: "What does the word brief mean in this sentence? The brief note had only two sentences.",
      correct: "short",
      labels: ["short", "very old", "happy to share", "shy"],
      explanation: "Only two sentences is the clue. Brief means short.",
      facts: { word: "brief" },
      visual: { type: "story", title: "Clue", lines: ["The brief note had only two sentences."], mark: "brief", alt: "A sentence using the word brief" },
      hints: ["Look at what the note is like.", "It has only two sentences.", "Brief means short."],
    }),
  },
  {
    skill: "affixes",
    title: TITLES.affixes,
    example: {
      headline: "A prefix or a suffix changes the base word.",
      steps: ["un- means not, so unhappy means not happy.", "-ful means full of, so careful means full of care.", "Read the base word, then add the part."],
      visual: { type: "equation", lines: ["un + happy = not happy", "care + ful = full of care"], alt: "Prefix un and suffix ful built onto base words" },
    },
    guided: choiceGuide({
      skill: "affixes",
      style: "word_parts",
      prompt: "What does replay mean?",
      correct: "play again",
      labels: ["play again", "not play", "before play", "full of play"],
      explanation: "The prefix re- means again. Replay means play again.",
      facts: { word: "replay" },
      hints: ["Find the base word: play.", "The prefix re- means again.", "Replay means play again."],
    }),
  },
  {
    skill: "stronger_words",
    title: TITLES.stronger_words,
    example: {
      headline: "Some words mean the same idea, but one is stronger.",
      steps: ["Cool is mild.", "Cold is stronger.", "Freezing is the strongest of the three."],
      visual: { type: "ladder", words: ["cool", "cold", "freezing"], alt: "Cool, cold, and freezing from mild to strong" },
    },
    guided: choiceGuide({
      skill: "stronger_words",
      style: "stronger_word",
      prompt: "Which word is the strongest?",
      correct: "exhausted",
      labels: ["exhausted", "tired", "sleepy", "okay"],
      explanation: "Tired and sleepy are milder. Exhausted is the strongest.",
      facts: { words: ["tired", "sleepy", "exhausted"] },
      visual: { type: "ladder", words: ["tired", "sleepy", "exhausted"], alt: "Tired, sleepy, and exhausted" },
      hints: ["All of these are about being tired except okay.", "Sleepy is stronger than tired here, but not the top.", "Exhausted is the strongest."],
    }),
  },
  {
    skill: "inference",
    title: TITLES.inference,
    example: {
      headline: "Sometimes the author gives clues and you work out the rest.",
      steps: ["Look for clues in the words.", "Add what you already know.", "Put them together to work out what the author did not say."],
      visual: {
        type: "story",
        title: "After school",
        lines: ["Kai dropped his backpack and ran to the kitchen.", "His stomach growled as he opened the fridge."],
        mark: "stomach growled",
        alt: "A short passage with clues that Kai is hungry",
      },
    },
    guided: choiceGuide({
      skill: "inference",
      style: "passage_question",
      prompt: "What season is it?",
      correct: "It is winter.",
      labels: ["It is winter.", "It is summer.", "It is the first day of school.", "It is spring."],
      explanation: "A scarf, mittens, and breath you can see are clues that it is cold. It is winter.",
      facts: { clue: "mittens", answer: "It is winter." },
      passage: "Jo zipped her coat and pulled on her mittens. She wrapped a scarf around her neck. She could see her breath in the air.",
      visual: { type: "story", title: "Going out", lines: ["Jo zipped her coat and pulled on her mittens.", "She wrapped a scarf around her neck.", "She could see her breath in the air."], mark: "mittens", alt: "A short passage with clues that it is winter" },
      hints: ["The passage never names the season. Look for clues.", "When do you wear mittens and a scarf?", "You see your breath when it is very cold. It is winter."],
    }),
  },
  {
    skill: "theme",
    title: TITLES.theme,
    example: {
      headline: "The theme is the lesson the story teaches.",
      steps: ["Ask what the character wanted.", "Look at what the character did and how it turned out.", "The lesson is what the character, and you, can learn from that."],
      visual: {
        type: "story",
        title: "The slow turtle",
        lines: ["The turtle walked slowly but never stopped.", "The rabbit ran fast, then took a nap.", "The turtle crossed the line first."],
        alt: "A short story where a steady turtle beats a fast rabbit",
      },
    },
    guided: choiceGuide({
      skill: "theme",
      style: "passage_question",
      prompt: "What lesson does this story teach?",
      correct: "Practice helps you do hard things.",
      labels: ["Practice helps you do hard things.", "Pianos are very heavy.", "Shows are always scary.", "It is fine to give up."],
      explanation: "Omar practiced every day and then played well. The lesson is that practice helps you do hard things.",
      facts: { lesson: "Practice helps you do hard things." },
      passage: "Omar was nervous about the piano show. He practiced his song every day for a month. On the big night, he played every note.",
      visual: { type: "story", title: "The piano show", lines: ["Omar was nervous about the piano show.", "He practiced his song every day for a month.", "On the big night, he played every note."], alt: "A short story about Omar practicing for a piano show" },
      hints: ["A lesson is bigger than one fact from the story.", "What did Omar do every day?", "He practiced, and it worked. Practice helps you do hard things."],
    }),
  },
  {
    skill: "figurative_language",
    title: TITLES.figurative_language,
    example: {
      headline: "Some words paint a picture and do not mean exactly what they say.",
      steps: ["Find the words that compare one thing to another.", "Picture it. What is that thing like?", "Use the picture to say the plain meaning."],
      visual: {
        type: "story",
        title: "Read the sentence",
        lines: ["The lake was as smooth as glass."],
        mark: "as smooth as glass",
        alt: "A sentence that compares a lake to glass",
      },
    },
    guided: choiceGuide({
      skill: "figurative_language",
      style: "context_sentence",
      prompt: "What does \"as quiet as a mouse\" mean in this sentence? Lin was as quiet as a mouse in the library.",
      correct: "very quiet",
      labels: ["very quiet", "very small", "afraid of cats", "hungry for cheese"],
      explanation: "A mouse hardly makes a sound. The words mean very quiet.",
      facts: { phrase: "as quiet as a mouse", meaning: "very quiet" },
      visual: { type: "story", title: "Read the sentence", lines: ["Lin was as quiet as a mouse in the library."], mark: "as quiet as a mouse", alt: "Lin was as quiet as a mouse in the library." },
      hints: ["Lin is not really a mouse.", "How much noise does a mouse make?", "Almost none. Lin was very quiet."],
    }),
  },
  {
    skill: "text_structure",
    title: TITLES.text_structure,
    example: {
      headline: "Authors build a text in a way that fits what they want to tell.",
      steps: ["Words like first, next, and last show steps in order.", "Words like both and but show two things being compared.", "Words like because and so show a cause, or a problem and how it was solved."],
      visual: {
        type: "story",
        title: "Making a sandwich",
        lines: ["First, lay out two slices of bread.", "Next, add cheese.", "Last, press the slices together."],
        mark: "First",
        alt: "Three steps for making a sandwich, in order",
      },
    },
    guided: choiceGuide({
      skill: "text_structure",
      style: "passage_question",
      prompt: "How is this text built?",
      correct: STRUCTURES.compare,
      labels: [STRUCTURES.compare, STRUCTURES.order, STRUCTURES.problem, STRUCTURES.cause],
      explanation: "The text tells how cats and dogs are different and how both are alike. It compares two things.",
      facts: { kind: "compare", signal: "Both" },
      passage: "Cats like to climb. Dogs like to dig. Both can be good pets.",
      visual: { type: "story", title: "Pets", lines: ["Cats like to climb.", "Dogs like to dig.", "Both can be good pets."], mark: "Both", alt: "A short passage about cats and dogs" },
      hints: ["How many kinds of animals is the text about?", "The word both is a clue.", "It tells how two things are alike and different. It compares two things."],
    }),
  },
];

const BY_SKILL = Object.fromEntries(LESSONS.map((lesson) => [lesson.skill, lesson]));

export function lessonFor(skill) {
  return BY_SKILL[skill] || null;
}

export function skillTitle(skill) {
  return TITLES[skill] || skill;
}

export function skillsInQuestions(questions) {
  const list = [];
  const seen = new Set();
  for (const question of questions || []) {
    if (!question?.skill || seen.has(question.skill) || !BY_SKILL[question.skill]) continue;
    seen.add(question.skill);
    list.push(question.skill);
  }
  return list;
}

export function unseenSkills(questions, seen) {
  const known = new Set(seen || []);
  return skillsInQuestions(questions).filter((skill) => !known.has(skill));
}

export function loadSeen(storage) {
  try {
    const raw = JSON.parse(storage.getItem(LESSONS_SEEN_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter((skill) => typeof skill === "string" && BY_SKILL[skill]);
  } catch {
    return [];
  }
}

export function rememberSeen(storage, skill) {
  if (!BY_SKILL[skill]) return loadSeen(storage);
  const current = loadSeen(storage);
  if (current.includes(skill)) return current;
  const next = [...current, skill];
  storage.setItem(LESSONS_SEEN_KEY, JSON.stringify(next));
  return next;
}

export function generateCousin(skill, random = Math.random) {
  const generate = GENERATORS[skill];
  if (!generate) throw new Error(`No cousin generator for ${skill}`);
  let lastError = null;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      const question = generate(makeRng(random));
      if (question.skill !== skill) throw new Error(`generator changed skill ${skill}`);
      return question;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

export function planMissFollowUp(question, random = Math.random) {
  if (!question || question.kind === "written" || question.kind === "lesson") return null;
  const lesson = lessonFor(question.skill);
  if (!lesson) return null;
  return {
    skill: question.skill,
    recap: {
      title: lesson.title,
      headline: lesson.example.headline,
      steps: lesson.example.steps,
      visual: lesson.example.visual,
    },
    cousin: generateCousin(question.skill, random),
  };
}

export function answerCousin(question, raw) {
  return checkPractice(question, raw);
}

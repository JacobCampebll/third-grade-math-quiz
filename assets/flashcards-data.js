// Flash card facts. Text and math only. No outside art.

function both(equation) {
  const match = /^(\d+)x(\d+)=(\d+)$/.exec(equation);
  if (!match || match[1] === match[2]) return [equation];
  return [equation, `${match[2]}x${match[1]}=${match[3]}`];
}

function repeated(rows) {
  return rows.map(([id, addition, answer, choices]) => ({
    id: `repeated-addition-${id}`,
    q: `Write a multiplication equation to match the repeated addition. Then find the product. ${addition.split("+").join(" + ")} =`,
    a: answer,
    accept: both(answer),
    choices,
    addition,
  }));
}

function arrays(rows) {
  return rows.map(([id, rowsN, cols, choices]) => {
    const product = rowsN * cols;
    const answer = `${rowsN}x${cols}=${product}`;
    return {
      id: `arrays-${id}`,
      q: "Write a multiplication equation to match the array. Then find the product.",
      a: answer,
      accept: both(answer),
      choices,
      rows: rowsN,
      cols,
    };
  });
}

function truth(rows) {
  return rows.map(([id, statement, answer, why]) => ({
    id: `true-false-${id}`,
    q: `True or false? ${statement.replaceAll("x", " × ").replace("=", " = ")}`,
    a: answer,
    accept: [answer],
    choices: ["True", "False"],
    statement,
    why,
  }));
}

function products(rows) {
  return rows.map(([id, left, right, answer, choices]) => ({
    id: `unknown-product-${id}`,
    q: `Find the product. ${left} × ${right} = __`,
    a: String(answer),
    accept: [String(answer)],
    choices: choices.map(String),
  }));
}

function factors(rows) {
  return rows.map(([id, prompt, answer, choices, blank]) => ({
    id: `missing-factor-${id}`,
    q: `${blank === "product" ? "Find the missing number." : "Find the missing factor."} ${prompt.replaceAll("x", " × ").replace("=", " = ")}`,
    a: String(answer),
    accept: [String(answer)],
    choices: choices.map(String),
    blank,
  }));
}

const REPEATED = repeated([
  [1, "3+3+3+3+3+3", "3x6=18", ["3x5=15", "3x7=21", "3+6=9"]],
  [2, "6+6+6+6", "6x4=24", ["6x3=18", "6x5=30", "6+4=10"]],
  [3, "7+7+7", "7x3=21", ["7x2=14", "7x4=28", "7+3=10"]],
  [4, "2+2+2+2", "2x4=8", ["2x3=6", "2x5=10", "2+4=6"]],
  [5, "8+8", "8x2=16", ["8x1=8", "8x3=24", "8+2=10"]],
  [6, "10+10+10+10", "10x4=40", ["10x3=30", "10x5=50", "10+4=14"]],
  [7, "12+12+12", "12x3=36", ["12x2=24", "12x4=48", "12+3=15"]],
  [8, "7+7+7+7+7", "7x5=35", ["7x4=28", "7x6=42", "7+5=12"]],
  [9, "9+9+9+9+9+9+9", "9x7=63", ["9x6=54", "9x8=72", "9+7=16"]],
  [10, "11+11+11", "11x3=33", ["11x2=22", "11x4=44", "11+3=14"]],
  [11, "1+1+1+1+1+1", "1x6=6", ["1x5=5", "1x7=7", "1+6=7"]],
  [12, "8+8+8+8+8+8+8+8", "8x8=64", ["8x7=56", "8x9=72", "8+8=16"]],
  [13, "5+5+5", "5x3=15", ["5x2=10", "5x4=20", "5+3=8"]],
  [14, "4+4+4+4+4", "4x5=20", ["4x4=16", "4x6=24", "4+5=9"]],
  [15, "1+1+1", "1x3=3", ["1x2=2", "1x4=4", "1+3=4"]],
  [16, "6+6+6+6+6+6+6", "6x7=42", ["6x6=36", "6x8=48", "6+7=13"]],
  [17, "9+9+9", "9x3=27", ["9x2=18", "9x4=36", "9+3=12"]],
  [18, "5+5", "5x2=10", ["5x1=5", "5x3=15", "5+2=7"]],
  [19, "12+12+12+12+12", "12x5=60", ["12x4=48", "12x6=72", "12+5=17"]],
  [20, "10+10+10+10+10+10", "10x6=60", ["10x5=50", "10x7=70", "10+6=16"]],
  [21, "3+3+3+3+3+3+3", "3x7=21", ["3x6=18", "3x8=24", "3+7=10"]],
  [22, "8+8+8", "8x3=24", ["8x2=16", "8x4=32", "8+3=11"]],
  [23, "2+2", "2x2=4", ["2x1=2", "2x3=6", "2+2=4"]],
  [24, "11+11+11+11", "11x4=44", ["11x3=33", "11x5=55", "11+4=15"]],
]);

const ARRAYS = arrays([
  [1, 3, 6, ["3x5=15", "3x7=21", "3+6=9"]],
  [2, 3, 2, ["3x1=3", "3x3=9", "3+2=5"]],
  [3, 4, 3, ["4x2=8", "4x4=16", "4+3=7"]],
  [4, 6, 6, ["6x5=30", "6x7=42", "6+6=12"]],
  [5, 6, 9, ["6x8=48", "6x10=60", "6+9=15"]],
  [6, 3, 3, ["3x2=6", "3x4=12", "3+3=6"]],
  [7, 3, 5, ["3x4=12", "3x6=18", "3+5=8"]],
  [8, 2, 2, ["2x1=2", "2x3=6", "2+2=4"]],
  [9, 2, 1, ["3x1=3", "2x2=4", "2+1=3"]],
  [10, 3, 8, ["3x7=21", "3x9=27", "3+8=11"]],
  [11, 4, 5, ["4x4=16", "4x6=24", "4+5=9"]],
  [12, 1, 1, ["2x1=2", "1x2=2", "1+1=2"]],
  [13, 3, 7, ["3x6=18", "3x8=24", "3+7=10"]],
  [14, 1, 3, ["1x2=2", "1x4=4", "1+3=4"]],
  [15, 1, 8, ["1x7=7", "1x9=9", "1+8=9"]],
  [16, 2, 5, ["2x4=8", "2x6=12", "2+5=7"]],
  [17, 1, 5, ["1x4=4", "1x6=6", "1+5=6"]],
  [18, 2, 7, ["2x6=12", "2x8=16", "2+7=9"]],
  [19, 4, 6, ["4x5=20", "4x7=28", "4+6=10"]],
  [20, 1, 12, ["1x11=11", "1x13=13", "1+12=13"]],
  [21, 6, 12, ["6x11=66", "6x13=78", "6+12=18"]],
  [22, 2, 6, ["2x5=10", "2x7=14", "2+6=8"]],
  [23, 4, 8, ["4x7=28", "4x9=36", "4+8=12"]],
  [24, 4, 4, ["4x3=12", "4x5=20", "4+4=8"]],
]);

const TRUTH = truth([
  [1, "6x7=42", "True", "42"],
  [2, "3x8=21", "False", "24"],
  [3, "5x4=16", "False", "20"],
  [4, "12x12=141", "False", "144"],
  [5, "5x8=8x5", "True", "40 = 40"],
  [6, "4x2=1x8", "True", "8 = 8"],
  [7, "6x6=34", "False", "36"],
  [8, "5x7=4x9", "False", "35 ≠ 36"],
  [9, "11x5=55", "True", "55"],
  [10, "6x10=7x8", "False", "60 ≠ 56"],
  [11, "8x8=62", "False", "64"],
  [12, "7x5=35", "True", "35"],
  [13, "12x7=8x11", "False", "84 ≠ 88"],
  [14, "9x9=81", "True", "81"],
  [15, "8x10=80", "True", "80"],
  [16, "11x8=9x9", "False", "88 ≠ 81"],
  [17, "2x12=4x6", "True", "24 = 24"],
  [18, "7x4=4x7", "True", "28 = 28"],
  [19, "3x9=4x7", "False", "27 ≠ 28"],
  [20, "3x8=4x6", "True", "24 = 24"],
  [21, "2x12=22", "False", "24"],
  [22, "6x6=12x3", "True", "36 = 36"],
  [23, "8x6=6x8", "True", "48 = 48"],
  [24, "12x11=132", "True", "132"],
]);

const PRODUCTS = products([
  [1, 3, 4, 12, [7, 15, 8]],
  [2, 5, 2, 10, [7, 15, 8]],
  [3, 6, 3, 18, [9, 24, 15]],
  [4, 7, 2, 14, [9, 21, 12]],
  [5, 4, 6, 24, [10, 28, 18]],
  [6, 8, 5, 40, [13, 48, 35]],
  [7, 9, 3, 27, [12, 36, 24]],
  [8, 2, 10, 20, [12, 22, 10]],
  [9, 6, 7, 42, [13, 48, 35]],
  [10, 8, 4, 32, [12, 40, 28]],
  [11, 3, 9, 27, [12, 30, 18]],
  [12, 5, 5, 25, [10, 30, 20]],
  [13, 11, 2, 22, [13, 33, 20]],
  [14, 12, 3, 36, [15, 48, 33]],
  [15, 11, 4, 44, [15, 55, 40]],
  [16, 12, 5, 60, [17, 72, 55]],
  [17, 6, 11, 66, [17, 72, 55]],
  [18, 7, 12, 84, [19, 77, 72]],
  [19, 1, 12, 12, [13, 11, 24]],
  [20, 12, 9, 108, [21, 120, 99]],
  [21, 12, 0, 0, [12, 1, 120]],
  [22, 12, 4, 48, [16, 60, 44]],
  [23, 11, 3, 33, [14, 44, 30]],
  [24, 12, 12, 144, [24, 132, 0]],
]);

const FACTORS = factors([
  [1, "6x__=42", 7, [6, 8, 9], "factor"],
  [2, "3x__=21", 7, [6, 8, 9], "factor"],
  [3, "__x4=16", 4, [3, 5, 6], "factor"],
  [4, "12x12=___", 144, [24, 132, 288], "product"],
  [5, "5x__=30", 6, [5, 7, 8], "factor"],
  [6, "__x2=18", 9, [8, 10, 11], "factor"],
  [7, "6x6=__", 36, [12, 30, 72], "product"],
  [8, "__x7=49", 7, [6, 8, 9], "factor"],
  [9, "11x__=55", 5, [4, 6, 7], "factor"],
  [10, "6x__=60", 10, [9, 11, 12], "factor"],
  [11, "8x__=64", 8, [7, 9, 10], "factor"],
  [12, "__x5=35", 7, [6, 8, 9], "factor"],
  [13, "__x7=84", 12, [11, 13, 14], "factor"],
  [14, "9x9=__", 81, [18, 72, 162], "product"],
  [15, "8x__=80", 10, [9, 11, 12], "factor"],
  [16, "11x11=__", 121, [22, 110, 242], "product"],
  [17, "3x3=__", 9, [6, 18, 0], "product"],
  [18, "7x__=28", 4, [3, 5, 6], "factor"],
  [19, "__x9=9", 1, [0, 2, 3], "factor"],
  [20, "9x__=72", 8, [7, 9, 10], "factor"],
  [21, "2x12=__", 24, [14, 22, 12], "product"],
  [22, "9x__=27", 3, [2, 4, 5], "factor"],
  [23, "__x10=40", 4, [3, 5, 6], "factor"],
  [24, "12x__=132", 11, [10, 12, 13], "factor"],
]);

export const FLASH_DECKS = [
  { id: "repeated-addition", name: "Repeated Addition", tease: "Turn adding into a product", kind: "equation", tone: "yellow", cards: REPEATED },
  { id: "arrays", name: "Arrays", tease: "Rows and columns of squares", kind: "array", tone: "blue", cards: ARRAYS },
  { id: "true-false", name: "True or False", tease: "Is the equation true?", kind: "truefalse", tone: "green", cards: TRUTH },
  { id: "unknown-product", name: "Unknown Product", tease: "Find the product", kind: "number", tone: "red", cards: PRODUCTS },
  { id: "missing-factor", name: "Missing Factor", tease: "Fill the blank", kind: "number", tone: "purple", cards: FACTORS },
];

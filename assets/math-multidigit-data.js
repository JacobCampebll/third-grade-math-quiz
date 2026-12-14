// Multi-digit addition and subtraction. Official answers are digits with no comma.
// Typed answers use the number pad. Comma forms still count.

const RAW = [
  { id: 1, q: "347 + 286 = ?", a: "633", type: "fill-in", choices: ["623", "533", "643"], accept: ["633"] },
  { id: 2, q: "529 + 178 = ?", a: "707", type: "fill-in", choices: ["697", "607", "717"], accept: ["707"] },
  { id: 3, q: "658 + 274 = ?", a: "932", type: "fill-in", choices: ["822", "922", "942"], accept: ["932"] },
  { id: 4, q: "815 + 397 = ?", a: "1212", type: "fill-in", choices: ["1112", "1202", "1312"], accept: ["1212", "1,212"] },
  { id: 5, q: "1,436 + 2,589 = ?", a: "4025", type: "fill-in", choices: ["3925", "4015", "4125"], accept: ["4025", "4,025"] },
  { id: 6, q: "762 − 348 = ?", a: "414", type: "fill-in", choices: ["424", "426", "314"], accept: ["414"] },
  { id: 7, q: "503 − 187 = ?", a: "316", type: "fill-in", choices: ["424", "386", "216"], accept: ["316"] },
  { id: 8, q: "800 − 256 = ?", a: "544", type: "fill-in", choices: ["656", "554", "444"], accept: ["544"] },
  { id: 9, q: "640 − 275 = ?", a: "365", type: "fill-in", choices: ["435", "375", "265"], accept: ["365"] },
  { id: 10, q: "4,000 − 1,256 = ?", a: "2744", type: "fill-in", choices: ["2844", "2756", "1856"], accept: ["2744", "2,744"] },
  { id: 11, q: "2,070 − 835 = ?", a: "1235", type: "fill-in", choices: ["1335", "1245", "2235"], accept: ["1235", "1,235"] },
  { id: 12, q: "3,516 + 2,794 = ?", a: "6310", type: "fill-in", choices: ["6210", "6300", "6410"], accept: ["6310", "6,310"] },
  { id: 13, q: "925 − 468 = ?", a: "457", type: "fill-in", choices: ["467", "543", "357"], accept: ["457"] },
  { id: 14, q: "399 + 601 = ?", a: "1000", type: "fill-in", choices: ["990", "1001", "999"], accept: ["1000", "1,000"] },
  { id: 15, q: "1,250 + 1,750 = ?", a: "3000", type: "fill-in", choices: ["2900", "2000", "3100"], accept: ["3000", "3,000"] },
  { id: 16, q: "Jackson collected 248 stickers, then got 176 more. How many stickers does he have now?", a: "424", type: "fill-in", choices: ["414", "324", "4240"], accept: ["424"] },
  { id: 17, q: "The school library has 615 books. Kids check out 287 of them. How many books are left on the shelves?", a: "328", type: "fill-in", choices: ["428", "372", "228"], accept: ["328"] },
  { id: 18, q: "Mia's class folded 1,084 paper cranes. The other class folded 759. How many more cranes did Mia's class fold?", a: "325", type: "fill-in", choices: ["335", "425", "225"], accept: ["325"] },
  { id: 19, q: "4,603 − 2,187 = ?", a: "2416", type: "fill-in", choices: ["2516", "2426", "1516"], accept: ["2416", "2,416"] },
  { id: 20, q: "736 + 89 = ?", a: "825", type: "fill-in", choices: ["815", "725", "8250"], accept: ["825"] },
  { id: 21, q: "5,555 − 2,786 = ?", a: "2769", type: "fill-in", choices: ["2869", "2779", "3769"], accept: ["2769", "2,769"] },
  { id: 22, q: "The school carnival sold 1,346 tickets on Friday and 2,089 tickets on Saturday. How many tickets were sold in all?", a: "3435", type: "fill-in", choices: ["3335", "3425", "3535"], accept: ["3435", "3,435"] },
  { id: 23, q: "900 − 47 = ?", a: "853", type: "fill-in", choices: ["953", "863", "847"], accept: ["853"] },
  { id: 24, q: "1,999 + 126 = ?", a: "2125", type: "fill-in", choices: ["2025", "2115", "1125"], accept: ["2125", "2,125"] },
  { id: 25, q: "Coach has 2,400 water bottles. The team uses 1,375 of them. How many bottles are left?", a: "1025", type: "fill-in", choices: ["1125", "1035", "2025"], accept: ["1025", "1,025"] },
];

export const MATH_CARDS = RAW.map((card) => ({ ...card, numeric: true }));

export const MATH_DECK = {
  id: "multidigit-add-sub",
  title: "Multi-Digit Add & Subtract",
  subject: "Math",
  kickerLabel: "Math",
  testDate: null,
  when: "Extra practice",
  area: "extra",
  storageKey: "g3-math-multidigit-v1",
  input: "number",
  tone: "red",
  art: "cards",
  mark: "MATH",
  prefix: "study",
  cardNoun: "Math Card",
  cards: MATH_CARDS,
};

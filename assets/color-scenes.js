// Original holiday color-by-number pictures. Shapes are drawn here.
// Background shards use the facts that are not part of the subject.

import {
  box,
  circleBand,
  crescent,
  ellipse,
  measure,
  pathFor,
  poly,
  rotBox,
  shardsAround,
  wedge,
} from "./color-draw.js";

const COPY = {
  nice: "Nice coloring!",
  brush: "Brush inside the shape.",
  idle: "Tap a shape, then pick its crayon.",
  tap: "Tap a shape",
  roar: "Yay!",
  meter: "Shapes colored",
  pick: "Tap a shape, then brush it.",
};

function range(id, min, max, name, color, ink, fade = false) {
  const open = max == null;
  return { id, min, max: open ? Infinity : max, label: open ? `${min}+` : `${min}-${max}`, name, color, ink, fade };
}

function factsOf(text) {
  return text.trim().split(/\s+/).map((item) => item.split("x").map(Number));
}

function levelFor(count) {
  if (count < 32) return "Easiest";
  if (count < 40) return "Easy";
  if (count < 48) return "Medium";
  if (count < 56) return "Harder";
  return "Hardest";
}

function makeRegion(pictureId, index, fact, shape, rangeId, character) {
  const [a, b] = fact;
  const metric = measure(shape);
  return {
    id: `${pictureId}-${index}`,
    a,
    b,
    product: a * b,
    rangeId,
    character,
    geom: shape,
    d: pathFor(shape),
    label: {
      x: metric.label[0],
      y: metric.box.y + Math.min(metric.box.h - 14, Math.max(16, metric.box.h * 0.72)),
      text: `${a}×${b}`,
    },
    stud: character && metric.box.w >= 50 && metric.box.h >= 40
      ? { cx: metric.label[0], cy: metric.box.y + Math.min(16, metric.box.h * 0.22), rx: Math.min(10, metric.box.w * 0.1), ry: 5 }
      : null,
  };
}

function build(spec) {
  const pools = Object.fromEntries(spec.ranges.map((item) => [item.id, []]));
  for (const pair of factsOf(spec.facts)) {
    const product = pair[0] * pair[1];
    const found = spec.ranges.find((item) => product >= item.min && product <= item.max);
    if (!found) throw new Error(`${spec.id} ${pair.join("x")}=${product} fits no crayon`);
    pools[found.id].push(pair);
  }
  const regions = [];
  const blockers = [...(spec.block || [])];
  for (const piece of spec.pieces) {
    const fact = pools[piece.rangeId].shift();
    if (!fact) throw new Error(`${spec.id} ran out of ${piece.rangeId}`);
    blockers.push(piece.shape);
    regions.push(makeRegion(spec.id, regions.length, fact, piece.shape, piece.rangeId, true));
  }
  const rest = [];
  for (const item of spec.ranges) {
    while (pools[item.id].length) rest.push({ fact: pools[item.id].shift(), rangeId: item.id });
  }
  let shapes = [];
  try {
    shapes = shardsAround(640, 800, blockers, rest.length);
  } catch (error) {
    throw new Error(`${spec.id} ${error.message}`);
  }
  rest.forEach((item, index) => {
    regions.push(makeRegion(spec.id, regions.length, item.fact, shapes[index], item.rangeId, false));
  });
  for (const region of regions) {
    const metric = measure(region.geom);
    if (!(metric.box.w >= 36 && metric.box.h >= 36 && metric.area >= 500)) {
      throw new Error(`${region.id} is ${metric.box.w.toFixed(0)}x${metric.box.h.toFixed(0)} area ${metric.area.toFixed(0)}`);
    }
    if (region.product < spec.ranges.find((item) => item.id === region.rangeId).min) {
      throw new Error(`${region.id} range`);
    }
  }
  const seen = new Set(regions.map((region) => region.id));
  if (seen.size !== regions.length) throw new Error(`${spec.id} duplicate ids`);
  return {
    id: spec.id,
    pack: spec.pack,
    name: spec.name,
    level: levelFor(regions.length),
    tease: spec.tease,
    order: spec.order,
    viewBox: "0 0 640 800",
    ranges: spec.ranges,
    regions,
    decor: spec.decor || [],
    ...COPY,
    awake: `${spec.name} is colored!`,
  };
}

function P(rangeId, shape) {
  return { rangeId, shape };
}

function eyes(x, y, gap = 18, r = 7) {
  return [
    { kind: "circle", cx: x - gap, cy: y, r, fill: "#fffef8", stroke: "#1d2433", sw: 2 },
    { kind: "circle", cx: x - gap + 1, cy: y, r: r * 0.4, fill: "#1d2433" },
    { kind: "circle", cx: x + gap, cy: y, r, fill: "#fffef8", stroke: "#1d2433", sw: 2 },
    { kind: "circle", cx: x + gap + 1, cy: y, r: r * 0.4, fill: "#1d2433" },
  ];
}

function smile(x, y, w = 16, dip = 12) {
  return { kind: "path", d: `M${x - w} ${y}Q${x} ${y + dip} ${x + w} ${y}`, fill: "none", stroke: "#1d2433", sw: 3 };
}

function trap(cx, y0, y1, w0, w1) {
  return poly([[cx - w0 / 2, y0], [cx + w0 / 2, y0], [cx + w1 / 2, y1], [cx - w1 / 2, y1]]);
}

function sideCap(cx, cy, r, sign) {
  const yTop = cy - r;
  const yBot = cy + r * 0.12;
  const steps = 10;
  const points = [[cx, yTop]];
  for (let i = 1; i <= steps; i += 1) {
    const y = yTop + ((yBot - yTop) * i) / steps;
    const half = Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
    points.push([cx + sign * half, y]);
  }
  points.push([cx, yBot]);
  return poly(points);
}

function pop(cx, cy, r, first, second) {
  const pieces = [];
  for (let i = 0; i < 8; i += 1) {
    const a0 = -Math.PI / 2 + (i * Math.PI) / 4;
    pieces.push(P(i % 2 === 0 ? first : second, wedge(cx, cy, r, a0, a0 + Math.PI / 4)));
  }
  return pieces;
}

function bow(cx, cy, first, second) {
  return [
    P(first, ellipse(cx - 50, cy, 34, 24)),
    P(second, ellipse(cx + 50, cy, 34, 24)),
    P(first, ellipse(cx, cy - 42, 24, 32)),
    P(second, ellipse(cx, cy + 54, 24, 28)),
  ];
}

const ORNAMENT = build({
  id: "decor-ornament",
  pack: "decor",
  name: "Ornament",
  tease: "A round bauble with trees",
  order: 1,
  ranges: [
    range("grey", 0, 20, "Grey", "#b7c0c9", "#1d2433"),
    range("green", 21, 40, "Green", "#2f9e52", "#06210f"),
    range("red", 41, 55, "Red", "#e23d3d", "#3f0b0b"),
    range("yellow", 56, 65, "Yellow", "#ffe14a", "#3d2c00"),
    range("brown", 66, 80, "Brown", "#8a5a32", "#2a1608"),
    range("lime", 81, null, "Lime", "#b6e34a", "#243000"),
  ],
  facts: "7x7 2x5 4x12 12x12 3x3 11x12 9x5 4x5 6x7 8x11 8x6 2x6 9x9 4x11 3x6 8x9 12x7 7x11 7x3 8x8 8x5 4x6 6x6 9x12 7x9 4x10",
  block: [ellipse(320, 470, 185, 185), box(250, 155, 140, 140, 8)],
  pieces: [
    ...[0, 1, 2].map((i) => P("red", circleBand(320, 470, 175, 300 + i * 113, 300 + (i + 1) * 113))),
    P("green", poly([[250, 450], [205, 575], [295, 575]])),
    P("green", poly([[320, 420], [270, 575], [370, 575]])),
    P("green", poly([[390, 450], [345, 575], [435, 575]])),
    P("green", ellipse(230, 275, 40, 26)),
    P("green", ellipse(410, 275, 40, 26)),
    P("yellow", ellipse(100, 160, 42, 42)),
    P("yellow", ellipse(540, 150, 42, 42)),
    P("brown", box(276, 248, 88, 54, 10)),
    P("brown", ellipse(320, 198, 26, 38)),
  ],
  decor: [
    { kind: "path", d: "M78 150l22-8 8 22-8 6-14-6-8 14-6-8 8-14-16-6z", fill: "#ffe14a", stroke: "#1d2433", sw: 2 },
    { kind: "path", d: "M518 140l22-8 8 22-8 6-14-6-8 14-6-8 8-14-16-6z", fill: "#ffe14a", stroke: "#1d2433", sw: 2 },
    { kind: "circle", cx: 320, cy: 470, r: 175, fill: "none", stroke: "#1d2433", sw: 5 },
  ],
});

const STOCKING = build({
  id: "decor-stocking",
  pack: "decor",
  name: "Stocking",
  tease: "A stocking with two cherries",
  order: 2,
  ranges: [
    range("brown", 0, 15, "Brown", "#8a5a32", "#2a1608"),
    range("pink", 16, 27, "Dark pink", "#c43b78", "#3f0b22"),
    range("red", 28, 39, "Red", "#e23d3d", "#3f0b0b"),
    range("yellow", 40, 52, "Yellow", "#ffe14a", "#3d2c00"),
    range("hot", 53, 70, "Pink", "#ff8ac4", "#4a1230"),
    range("grey", 71, null, "Grey", "#8d97a3", "#1d2433"),
  ],
  facts: "2x9 8x5 2x11 5x2 7x7 5x3 4x6 3x3 4x10 6x8 8x3 12x0 6x3 3x11 5x9 3x1 9x3 10x5 7x10 9x9 11x6 10x3 5x11 2x7 5x12 7x4 11x3 9x7 3x12 6x9 4x7 7x8 11x11 12x9 6x6",
  block: [box(150, 100, 470, 540, 8)],
  pieces: [
    P("yellow", box(230, 155, 190, 85, 12)),
    P("hot", box(235, 240, 165, 210, 12)),
    P("hot", box(235, 450, 270, 130, 16)),
    P("red", box(155, 470, 80, 120, 16)),
    P("red", box(505, 490, 100, 100, 20)),
    P("grey", ellipse(300, 360, 32, 32)),
    P("grey", ellipse(365, 400, 32, 32)),
    P("grey", ellipse(320, 112, 24, 34)),
  ],
  decor: [
    { kind: "path", d: "M300 328C300 300 365 300 365 368", fill: "none", stroke: "#2a6b32", sw: 6 },
    { kind: "circle", cx: 300, cy: 360, r: 8, fill: "#2a6b32" },
    { kind: "circle", cx: 365, cy: 400, r: 8, fill: "#2a6b32" },
  ],
});

const BELLS = build({
  id: "decor-bells",
  pack: "decor",
  name: "Bells",
  tease: "Two bells and a bow",
  order: 3,
  ranges: [
    range("black", 0, 20, "Black", "#1d2433", "#fffef8", true),
    range("green", 21, 40, "Green", "#2f9e52", "#06210f"),
    range("red", 41, 55, "Red", "#e23d3d", "#3f0b0b"),
    range("yellow", 56, 65, "Yellow", "#ffe14a", "#3d2c00"),
    range("orange", 66, 80, "Orange", "#ff8a1f", "#3a1600"),
    range("lime", 81, null, "Lime", "#c6ef55", "#243000"),
  ],
  facts: "9x9 9x4 8x11 5x5 12x12 3x8 11x11 8x4 9x10 7x3 10x10 4x10 11x12 11x2 9x12 3x12 5x11 9x9 6x7 11x8 7x7 5x9 7x9 5x4 6x11 5x12 12x1 7x11",
  block: [box(70, 90, 510, 520, 8)],
  pieces: [
    P("lime", trap(190, 250, 400, 76, 150)),
    P("lime", trap(190, 400, 570, 150, 210)),
    P("lime", trap(450, 250, 400, 76, 150)),
    P("lime", trap(450, 400, 570, 150, 210)),
    P("red", ellipse(250, 175, 52, 34)),
    P("red", ellipse(390, 175, 52, 34)),
    P("orange", box(120, 230, 52, 130, 12)),
    P("orange", box(468, 230, 52, 130, 12)),
    P("yellow", ellipse(320, 188, 20, 20)),
    P("yellow", box(292, 112, 56, 50, 12)),
    P("black", ellipse(190, 500, 24, 24)),
    P("black", ellipse(450, 500, 24, 24)),
  ],
  decor: [
    { kind: "path", d: "M292 160C292 120 348 120 348 160", fill: "none", stroke: "#1d2433", sw: 8 },
  ],
});

const GLOBE = build({
  id: "decor-globe",
  pack: "decor",
  name: "Snow Globe",
  tease: "A tree inside a glass ball",
  order: 4,
  ranges: [
    range("red", 0, 15, "Red", "#e23d3d", "#3f0b0b"),
    range("green", 16, 25, "Green", "#2f9e52", "#06210f"),
    range("brown", 26, 40, "Brown", "#8a5a32", "#2a1608"),
    range("turquoise", 41, 55, "Turquoise", "#2ec4b6", "#06302c"),
    range("blue", 56, 70, "Blue", "#2478e6", "#06243f"),
    range("grey", 71, null, "Grey", "#9aa3ad", "#1d2433"),
  ],
  facts: "4x2 4x4 3x3 10x2 2x12 10x1 0x9 9x2 3x7 2x2 6x4 5x2 5x4 3x4 2x10 7x2 3x6 6x2 2x8 3x5 11x2 12x0 5x5 3x2 1x1 12x10 7x11 5x5 9x3 8x8 9x6 9x8 11x11",
  block: [ellipse(320, 340, 200, 200), box(200, 520, 240, 170, 8)],
  pieces: [
    P("grey", sideCap(320, 340, 185, -1)),
    P("grey", sideCap(320, 340, 185, 1)),
    P("blue", ellipse(320, 450, 150, 55)),
    P("turquoise", poly([[320, 230], [230, 430], [410, 430]])),
    P("brown", box(296, 400, 48, 70, 8)),
    P("grey", box(210, 530, 220, 58, 12)),
    P("grey", box(255, 588, 130, 78, 12)),
  ],
  decor: [
    { kind: "circle", cx: 320, cy: 340, r: 190, fill: "none", stroke: "#1d2433", sw: 6 },
    { kind: "path", d: "M320 250l14 28h-28z", fill: "#ffe14a", stroke: "#1d2433", sw: 2 },
    { kind: "circle", cx: 250, cy: 300, r: 5, fill: "#fff" },
    { kind: "circle", cx: 380, cy: 280, r: 4, fill: "#fff" },
    { kind: "circle", cx: 300, cy: 330, r: 4, fill: "#fff" },
  ],
});

const TRAIN = build({
  id: "decor-train",
  pack: "decor",
  name: "Toy Train",
  tease: "An engine under a moon",
  order: 5,
  ranges: [
    range("red", 0, 15, "Red", "#e23d3d", "#3f0b0b"),
    range("blue", 16, 25, "Blue", "#2478e6", "#06243f"),
    range("turquoise", 26, 35, "Turquoise", "#2ec4b6", "#06302c"),
    range("yellow", 36, 50, "Yellow", "#ffe14a", "#3d2c00"),
    range("purple", 51, 70, "Purple", "#8a4fe0", "#2a1044"),
    range("grey", 71, null, "Grey", "#8d97a3", "#1d2433"),
  ],
  facts: "11x6 6x10 4x4 9x7 8x8 7x8 5x12 4x6 8x3 7x3 5x5 7x10 8x2 3x6 9x2 9x3 3x10 7x5 6x5 8x4 9x9 9x12 11x11 8x9 10x10 5x10 12x10 7x10 3x4 11x12 12x12 9x6 11x9 12x8 10x9 7x11 6x6 11x10 5x11 4x2 2x2 1x1 11x2 10x2 2x3 2x5 5x8 3x3 12x12 6x12 9x9",
  block: [box(40, 250, 560, 400, 8), ellipse(530, 130, 70, 70)],
  pieces: [
    P("yellow", crescent(530, 140, 62, 46, 24)),
    P("grey", ellipse(175, 430, 105, 58)),
    P("grey", box(250, 330, 140, 160, 14)),
    P("grey", box(145, 300, 48, 100, 8)),
    P("grey", box(390, 455, 200, 60, 10)),
    P("purple", poly([[430, 300], [400, 400], [520, 400]])),
    P("purple", box(430, 400, 80, 70, 8)),
    P("yellow", box(520, 390, 70, 70, 8)),
    P("red", ellipse(120, 500, 30, 30)),
    P("red", ellipse(190, 500, 30, 30)),
    P("red", ellipse(270, 510, 30, 30)),
    P("red", ellipse(430, 530, 28, 28)),
    P("red", ellipse(530, 530, 28, 28)),
    P("turquoise", box(30, 575, 580, 70, 8)),
    P("purple", box(300, 360, 50, 50, 6)),
  ],
  decor: [
    { kind: "circle", cx: 325, cy: 385, r: 8, fill: "#7ec8ff", stroke: "#1d2433", sw: 2 },
    { kind: "path", d: "M160 360c20-30 40-30 60 0", fill: "none", stroke: "#d0d5dc", sw: 6 },
  ],
});

const CROSS = build({
  id: "easter-cross",
  pack: "easter",
  name: "The Cross",
  tease: "An empty cross with a cloth",
  order: 1,
  ranges: [
    range("blue", 0, 20, "Blue", "#2478e6", "#06243f"),
    range("gray", 21, 35, "Gray", "#9aa3ad", "#1d2433"),
    range("green", 36, 50, "Green", "#3aaa55", "#06210f"),
    range("red", 51, 80, "Red", "#d64545", "#3f0b0b"),
    range("brown", 81, null, "Brown", "#8a5a32", "#2a1608"),
  ],
  facts: "2x2 3x5 4x4 2x4 3x3 10x2 3x2 7x2 1x7 7x3 7x3 11x3 11x2 8x4 7x5 9x3 6x6 9x4 5x8 4x9 5x10 6x7 5x9 4x11 4x12 7x7 12x12 11x9 9x8 9x9 5x12 10x10 8x8 2x11 12x2 3x10 9x3",
  block: [box(110, 100, 430, 580, 8)],
  pieces: [
    P("brown", box(270, 110, 100, 270, 8)),
    P("brown", box(120, 280, 150, 100, 8)),
    P("brown", box(370, 280, 150, 100, 8)),
    P("brown", box(270, 380, 100, 280, 8)),
    P("red", box(145, 380, 90, 160, 14)),
    P("red", box(405, 380, 90, 160, 14)),
    P("red", ellipse(320, 400, 78, 42)),
  ],
  decor: [],
});

const JESUS = build({
  id: "easter-jesus",
  pack: "easter",
  name: "Jesus",
  tease: "A smiling friend with open hands",
  order: 2,
  ranges: [
    range("purple", 0, 20, "Purple", "#8a4fe0", "#2a1044"),
    range("blue", 21, 35, "Blue", "#2478e6", "#06243f"),
    range("green", 36, 50, "Green", "#3aaa55", "#06210f"),
    range("tan", 51, 65, "Tan", "#f0c9a0", "#3a2412"),
    range("brown", 66, 80, "Brown", "#8a5a32", "#2a1608"),
    range("gray", 81, null, "Gray", "#c5ced6", "#1d2433"),
  ],
  facts: "2x2 3x5 4x4 2x4 3x3 10x2 3x2 7x2 1x7 10x0 7x3 11x2 3x11 9x3 4x11 7x7 4x12 5x10 4x9 6x6 5x8 8x4 4x5 5x5 3x4 5x9 10x10 3x3 8x9 11x12 10x12 10x6 10x8 10x2 3x3 11x5 7x10 11x6 14x5 3x7 9x9 11x9 3x4 1x1 4x4 2x1 6x3 5x2 11x11 12x12",
  block: [box(120, 90, 400, 620, 8)],
  pieces: [
    P("gray", ellipse(320, 168, 86, 46)),
    P("tan", ellipse(320, 230, 54, 58)),
    P("brown", ellipse(320, 292, 46, 32)),
    P("brown", ellipse(248, 230, 30, 52)),
    P("brown", ellipse(392, 230, 30, 52)),
    P("tan", box(286, 330, 68, 52, 10)),
    P("gray", box(210, 370, 220, 270, 18)),
    P("blue", box(145, 200, 70, 170, 16)),
    P("blue", box(425, 200, 70, 170, 16)),
    P("blue", ellipse(168, 188, 32, 32)),
    P("blue", ellipse(472, 188, 32, 32)),
    P("green", box(230, 470, 180, 48, 10)),
    P("green", box(250, 518, 44, 90, 10)),
    P("brown", ellipse(250, 660, 36, 24)),
    P("brown", ellipse(390, 660, 36, 24)),
    P("gray", box(145, 300, 70, 80, 12)),
    P("gray", box(425, 300, 70, 80, 12)),
  ],
  decor: [
    ...eyes(320, 220, 16, 6),
    smile(320, 248, 14, 10),
  ],
});

const BUNNY_BASKET = build({
  id: "easter-bunny",
  pack: "easter",
  name: "Basket Bunny",
  tease: "A bunny in a basket",
  order: 3,
  ranges: [
    range("white", 0, 20, "White", "#f7f4ee", "#1d2433"),
    range("red", 21, 35, "Red", "#e23d3d", "#3f0b0b"),
    range("pink", 36, 50, "Pink", "#ff8ac4", "#4a1230"),
    range("yellow", 51, 65, "Yellow", "#ffe14a", "#3d2c00"),
    range("brown", 66, 80, "Brown", "#8a5a32", "#2a1608"),
    range("tan", 81, null, "Tan", "#e6c39a", "#3a2412"),
  ],
  facts: "2x2 3x5 4x4 2x4 3x3 10x2 3x2 2x10 10x0 1x7 7x3 11x2 3x11 9x3 4x11 7x7 4x12 5x10 4x9 6x6 5x8 5x6 8x4 4x5 0x3 7x3 6x6 5x5 10x9 6x11 11x11 8x6 8x10 10x11 7x11 9x6 1x1 7x2 6x5 12x2 6x6 11x2 7x5 8x4 11x8 11x9 6x7 5x10 4x12 9x6 0x12 12x5 2x2 10x2 6x10 6x3 7x8 8x9 12x12",
  block: [box(140, 80, 360, 600, 8)],
  pieces: [
    P("brown", ellipse(320, 560, 180, 100)),
    P("tan", box(145, 470, 350, 48, 12)),
    P("tan", box(175, 250, 48, 230, 16)),
    P("tan", box(417, 250, 48, 230, 16)),
    P("tan", box(175, 210, 290, 48, 16)),
    P("white", ellipse(320, 300, 78, 68)),
    P("white", ellipse(275, 175, 34, 78)),
    P("white", ellipse(365, 175, 34, 78)),
    P("pink", ellipse(275, 185, 18, 48)),
    P("pink", ellipse(365, 185, 18, 48)),
    P("white", ellipse(250, 390, 36, 26)),
    P("white", ellipse(390, 390, 36, 26)),
    P("pink", ellipse(250, 210, 40, 28)),
    P("pink", ellipse(390, 210, 40, 28)),
    P("pink", ellipse(320, 230, 22, 20)),
    P("yellow", ellipse(230, 450, 40, 52)),
    P("yellow", ellipse(410, 450, 40, 52)),
  ],
  decor: [
    ...eyes(320, 290, 18, 7),
    smile(320, 318, 16, 10),
    { kind: "circle", cx: 320, cy: 308, r: 5, fill: "#e23d3d" },
  ],
});

const BUNNY_EGG = build({
  id: "easter-bunny-egg",
  pack: "easter",
  name: "Bunny Egg",
  tease: "A bunny whose body is an egg",
  order: 4,
  ranges: [
    range("pink", 0, 20, "Pink", "#ff8ac4", "#4a1230"),
    range("red", 21, 35, "Red", "#e23d3d", "#3f0b0b"),
    range("orange", 36, 50, "Orange", "#ff8a1f", "#3a1600"),
    range("yellow", 51, 65, "Yellow", "#ffe14a", "#3d2c00"),
    range("green", 66, 80, "Green", "#3aaa55", "#06210f"),
    range("brown", 81, null, "Brown", "#8a5a32", "#2a1608"),
  ],
  facts: "2x2 3x5 4x4 2x4 3x3 10x2 3x2 1x7 7x3 11x2 3x11 9x3 4x11 7x7 4x12 5x10 4x9 6x6 5x8 8x4 4x5 3x4 5x9 12x12 9x12 7x5 11x11 10x10 8x9 9x9 11x7 8x12 12x6 9x10 10x7 11x10 12x6 7x12 6x11 2x2 5x7 3x3 5x11 7x8 3x9 4x4 7x3 5x11 12x5 6x6 10x6 6x9",
  block: [box(120, 80, 420, 620, 8)],
  pieces: [
    P("brown", ellipse(330, 230, 70, 62)),
    P("brown", ellipse(400, 150, 36, 70)),
    P("brown", rotBox(230, 210, 52, 120, -50)),
    P("pink", box(230, 300, 180, 52, 10)),
    P("red", box(230, 352, 180, 52, 8)),
    P("orange", box(230, 404, 180, 52, 8)),
    P("pink", box(230, 456, 180, 52, 8)),
    P("red", box(230, 508, 180, 60, 14)),
    P("yellow", ellipse(150, 560, 22, 22)),
    P("yellow", ellipse(112, 545, 26, 20)),
    P("yellow", ellipse(188, 545, 26, 20)),
    P("yellow", ellipse(130, 520, 20, 24)),
    P("yellow", ellipse(170, 520, 20, 24)),
    P("green", ellipse(470, 600, 22, 22)),
    P("green", ellipse(432, 585, 26, 20)),
    P("green", ellipse(508, 585, 26, 20)),
    P("green", ellipse(450, 555, 20, 24)),
    P("yellow", ellipse(490, 555, 20, 24)),
  ],
  decor: [
    ...eyes(330, 220, 16, 6),
    smile(330, 248, 14, 8),
    { kind: "circle", cx: 330, cy: 238, r: 5, fill: "#e23d3d" },
  ],
});

const EGG_BASKET = build({
  id: "easter-eggs",
  pack: "easter",
  name: "Egg Basket",
  tease: "A basket full of eggs",
  order: 5,
  ranges: [
    range("blue", 0, 20, "Blue", "#2478e6", "#06243f"),
    range("sky", 21, 35, "Sky blue", "#7ec8ff", "#06243f"),
    range("green", 36, 50, "Green", "#3aaa55", "#06210f"),
    range("brown", 51, 65, "Brown", "#8a5a32", "#2a1608"),
    range("pink", 66, 80, "Pink", "#ff8ac4", "#4a1230"),
    range("purple", 81, null, "Purple", "#8a4fe0", "#2a1044"),
  ],
  facts: "2x2 3x5 3x2 4x5 8x4 6x6 4x9 3x3 10x2 1x7 7x3 11x2 9x3 4x11 7x7 4x4 1x1 2x4 7x2 10x0 3x7 11x5 12x7 3x2 8x10 9x11 10x6 7x10 11x11 6x9 11x7 9x10 8x7 10x7 8x8 10x10 3x4 12x12 4x4 2x2 7x11 11x10 8x9 5x11 9x9 6x9 12x7 7x8 10x12 8x8 8x9 10x6 11x6 11x5 12x11 11x11 5x12 12x8 9x6 6x10 11x6 8x7 7x10 8x8",
  block: [box(90, 140, 470, 560, 8)],
  pieces: [
    P("green", ellipse(200, 340, 36, 48)),
    P("pink", ellipse(280, 330, 36, 48)),
    P("purple", ellipse(360, 340, 36, 48)),
    P("pink", ellipse(440, 350, 36, 48)),
    P("green", ellipse(240, 430, 38, 50)),
    P("purple", ellipse(320, 440, 38, 50)),
    P("pink", ellipse(400, 430, 38, 50)),
    P("brown", box(150, 470, 340, 180, 20)),
    P("sky", box(130, 440, 380, 48, 12)),
    P("purple", box(155, 220, 52, 230, 16)),
    P("purple", box(433, 220, 52, 230, 16)),
    P("purple", box(155, 180, 330, 52, 16)),
  ],
  decor: [
    { kind: "path", d: "M170 510H470M170 555H470M170 600H470", fill: "none", stroke: "#6e4722", sw: 4 },
    { kind: "path", d: "M210 480V640M280 480V640M350 480V640M420 480V640", fill: "none", stroke: "#6e4722", sw: 3 },
  ],
});

const CAT = build({
  id: "animal-cat",
  pack: "animals",
  name: "Santa Cat",
  tease: "A cat in a Santa hat",
  order: 1,
  ranges: [
    range("green", 0, 20, "Green", "#2f9e52", "#06210f"),
    range("white", 21, 40, "White", "#f7f4ee", "#1d2433"),
    range("black", 41, 50, "Black", "#1d2433", "#fffef8", true),
    range("pink", 51, 60, "Pink", "#ff8ac4", "#4a1230"),
    range("red", 61, 70, "Red", "#e23d3d", "#3f0b0b"),
    range("brown", 71, 80, "Brown", "#8a5a32", "#2a1608"),
    range("sky", 81, 89, "Sky blue", "#7ec8ff", "#06243f"),
    range("blue", 90, null, "Blue", "#2478e6", "#06243f"),
  ],
  facts: "12x11 5x5 12x12 9x9 8x11 7x12 9x9 3x7 10x10 9x11 6x4 12x7 11x8 8x11 9x9 5x5 9x10 7x9 8x8 6x9 13x5 8x7 7x10 9x6 6x10 6x11 5x11 12x8 6x2 7x3 5x4 11x2 4x10 7x11 2x10 7x10 2x3 11x6 1x0 8x9 5x9 6x7 7x11 4x11 9x8 5x10 8x10",
  block: [box(120, 80, 430, 600, 8)],
  pieces: [
    P("brown", ellipse(340, 520, 120, 140)),
    P("brown", ellipse(300, 330, 86, 74)),
    P("brown", poly([[230, 280], [250, 180], [300, 270]])),
    P("brown", poly([[360, 270], [400, 170], [420, 290]])),
    P("pink", ellipse(262, 240, 20, 28)),
    P("pink", ellipse(392, 230, 20, 28)),
    P("white", ellipse(300, 355, 48, 36)),
    P("red", trap(300, 120, 230, 40, 150)),
    P("red", ellipse(250, 130, 28, 28)),
    P("white", box(210, 214, 180, 40, 10)),
    P("green", box(180, 390, 200, 46, 10)),
    P("green", box(200, 436, 48, 120, 10)),
    P("black", rotBox(470, 560, 46, 150, 40)),
    P("white", rotBox(500, 470, 44, 78, 40)),
  ],
  decor: [
    ...eyes(300, 325, 18, 7),
    { kind: "path", d: "M300 348l-8 10h16z", fill: "#e23d3d", stroke: "#1d2433", sw: 1 },
    smile(300, 372, 12, 6),
  ],
});

const REINDEER = build({
  id: "animal-reindeer",
  pack: "animals",
  name: "Reindeer",
  tease: "A reindeer with a red nose",
  order: 2,
  ranges: [
    range("blue", 0, 25, "Blue", "#2478e6", "#06243f"),
    range("purple", 26, 46, "Purple", "#8a4fe0", "#2a1044"),
    range("red", 47, 67, "Red", "#e23d3d", "#3f0b0b"),
    range("yellow", 68, 78, "Yellow", "#ffe14a", "#3d2c00"),
    range("brown", 79, 89, "Brown", "#8a5a32", "#2a1608"),
    range("grey", 90, null, "Grey", "#8d97a3", "#1d2433"),
  ],
  facts: "3x3 11x2 5x5 3x6 11x11 12x12 7x11 6x12 9x9 8x10 7x12 6x9 8x9 8x11 9x4 8x12 8x4 9x12 9x3 12x12 9x5 9x10 6x3 6x6 11x12 8x5 10x10",
  block: [box(80, 80, 500, 600, 8)],
  pieces: [
    P("grey", poly([[80, 520], [200, 360], [280, 520]])),
    P("grey", poly([[560, 520], [440, 340], [360, 520]])),
    P("grey", ellipse(320, 500, 140, 120)),
    P("brown", ellipse(320, 300, 96, 84)),
    P("brown", ellipse(230, 250, 36, 48)),
    P("brown", ellipse(410, 250, 36, 48)),
    P("grey", ellipse(320, 360, 50, 36)),
    P("red", ellipse(320, 330, 26, 22)),
    P("yellow", rotBox(230, 160, 40, 130, -35)),
    P("yellow", rotBox(420, 160, 40, 130, 35)),
    P("yellow", rotBox(200, 130, 36, 80, -80)),
    P("purple", box(180, 390, 280, 48, 12)),
    P("purple", box(200, 438, 52, 110, 10)),
    P("grey", box(230, 600, 56, 110, 10)),
    P("grey", box(360, 600, 56, 110, 10)),
  ],
  decor: [
    ...eyes(320, 285, 22, 7),
    smile(320, 360, 18, 8),
  ],
});

const BEAR = build({
  id: "animal-bear",
  pack: "animals",
  name: "Polar Bear",
  tease: "A bear in a pom-pom hat",
  order: 3,
  ranges: [
    range("red", 0, 15, "Red", "#e23d3d", "#3f0b0b"),
    range("purple", 16, 25, "Purple", "#8a4fe0", "#2a1044"),
    range("brown", 26, 40, "Brown", "#8a5a32", "#2a1608"),
    range("yellow", 41, 60, "Yellow", "#ffe14a", "#3d2c00"),
    range("pink", 61, null, "Pink", "#ff8ac4", "#4a1230"),
  ],
  facts: "8x2 6x2 5x4 3x2 12x2 3x3 2x2 2x11 6x3 7x1 10x2 4x2 7x3 3x0 2x12 3x2 3x6 4x4 4x4 9x2 6x4 2x9 6x3 3x3 10x1 7x2 2x10 0x1 9x9 3x4 11x11 1x9 2x2 9x4 5x11 8x4 1x2 6x12 3x9 4x10 5x2 3x4 6x9 6x6 4x5",
  block: [box(100, 70, 450, 640, 8)],
  pieces: [
    P("purple", ellipse(330, 500, 130, 150)),
    P("red", ellipse(320, 280, 96, 86)),
    P("red", ellipse(230, 210, 40, 40)),
    P("red", ellipse(410, 210, 40, 40)),
    P("brown", ellipse(320, 310, 48, 36)),
    P("purple", box(150, 340, 80, 180, 18)),
    P("red", box(430, 180, 70, 160, 16)),
    P("purple", ellipse(500, 170, 36, 36)),
    P("purple", box(250, 630, 60, 100, 12)),
    P("purple", box(360, 630, 60, 100, 12)),
    P("pink", trap(320, 130, 210, 36, 120)),
    P("pink", ellipse(300, 120, 26, 26)),
    P("pink", box(230, 200, 160, 40, 8)),
    P("yellow", box(200, 400, 200, 46, 10)),
    P("yellow", box(210, 446, 48, 100, 10)),
  ],
  decor: [
    ...eyes(320, 270, 20, 7),
    { kind: "ellipse", cx: 320, cy: 312, rx: 16, ry: 12, fill: "#1d2433" },
    smile(320, 336, 14, 8),
  ],
});

const PENGUIN = build({
  id: "animal-penguin",
  pack: "animals",
  name: "Penguin",
  tease: "A penguin in a scarf",
  order: 4,
  ranges: [
    range("brown", 0, 15, "Brown", "#8a5a32", "#2a1608"),
    range("turquoise", 16, 25, "Turquoise", "#2ec4b6", "#06302c"),
    range("blue", 26, 40, "Blue", "#2478e6", "#06243f"),
    range("orange", 41, 50, "Orange", "#ff8a1f", "#3a1600"),
    range("pink", 51, 70, "Pink", "#ff8ac4", "#4a1230"),
    range("grey", 71, null, "Grey", "#6e7582", "#fffef8"),
  ],
  facts: "7x10 6x3 8x8 0x11 7x9 9x2 5x2 8x7 5x10 5x5 2x2 5x12 4x4 9x7 9x6 2x12 7x2 4x3 6x11 11x5 2x8 5x5 5x3 7x3 11x5 6x2 8x8 10x2 3x12 11x11 9x9 5x11 7x10 6x8 9x5 8x9 7x8 11x6 8x4 9x4 12x12 9x3 7x7 5x10",
  block: [box(140, 80, 380, 620, 8)],
  pieces: [
    P("grey", ellipse(320, 470, 110, 160)),
    P("pink", ellipse(320, 500, 72, 120)),
    P("grey", ellipse(320, 250, 78, 70)),
    P("grey", ellipse(190, 430, 46, 90)),
    P("grey", ellipse(450, 430, 46, 90)),
    P("orange", ellipse(360, 270, 28, 18)),
    P("orange", ellipse(372, 294, 24, 18)),
    P("orange", ellipse(270, 650, 40, 26)),
    P("orange", ellipse(370, 650, 40, 26)),
    P("pink", box(230, 300, 180, 44, 10)),
    P("pink", box(250, 344, 48, 90, 10)),
    P("blue", ellipse(270, 265, 22, 18)),
    P("blue", ellipse(350, 255, 22, 18)),
  ],
  decor: [
    ...eyes(310, 245, 16, 6),
    smile(310, 275, 10, 6),
  ],
});

const COOKIE = build({
  id: "animal-cookie",
  pack: "animals",
  name: "Gingerbread",
  tease: "A cookie in a Santa hat",
  order: 5,
  ranges: [
    range("purple", 0, 20, "Purple", "#8a4fe0", "#2a1044"),
    range("yellow", 21, 40, "Yellow", "#ffe14a", "#3d2c00"),
    range("brown", 41, 50, "Brown", "#a56b3c", "#2a1608"),
    range("blue", 51, 69, "Blue", "#2478e6", "#06243f"),
    range("turquoise", 70, 90, "Turquoise", "#2ec4b6", "#06302c"),
    range("grey", 91, null, "Grey", "#8d97a3", "#1d2433"),
  ],
  facts: "6x9 10x11 11x8 10x6 11x11 11x12 12x5 10x9 9x9 9x6 5x12 8x9 8x9 11x10 11x6 10x11 10x10 9x12 7x8 6x12 6x10 9x11 10x8 12x5 8x12 9x9 12x10 5x4 12x12 6x7 7x2 3x3 4x6 5x2 5x3 8x2 4x4 2x10 7x2 6x3 5x3 1x12 0x4 9x5 10x8 7x7 8x4 9x3 4x7 3x7 4x10 3x12",
  block: [box(100, 70, 450, 640, 8)],
  pieces: [
    P("brown", ellipse(320, 250, 70, 64)),
    P("brown", box(230, 310, 180, 200, 24)),
    P("brown", box(250, 500, 70, 150, 16)),
    P("yellow", box(150, 330, 80, 50, 14)),
    P("yellow", box(410, 330, 80, 50, 14)),
    P("yellow", box(360, 500, 70, 150, 16)),
    P("grey", trap(320, 120, 200, 30, 110)),
    P("grey", ellipse(270, 115, 26, 26)),
    P("grey", box(250, 188, 140, 40, 8)),
    P("blue", box(210, 330, 200, 42, 10)),
    P("blue", box(230, 372, 46, 90, 10)),
    P("yellow", ellipse(290, 390, 20, 20)),
    P("yellow", ellipse(350, 430, 20, 20)),
  ],
  decor: [
    ...eyes(320, 240, 16, 6),
    smile(320, 270, 16, 8),
    { kind: "circle", cx: 250, cy: 360, r: 8, fill: "#fff" },
    { kind: "circle", cx: 390, cy: 360, r: 8, fill: "#fff" },
  ],
});

const CANDY = build({
  id: "santa-candy",
  pack: "santa",
  name: "Peppermints",
  tease: "Two swirl lollipops",
  order: 1,
  ranges: [
    range("purple", 0, 10, "Purple", "#8a4fe0", "#2a1044"),
    range("lime", 11, 20, "Lime", "#b6e34a", "#243000"),
    range("red", 21, 40, "Red", "#e23d3d", "#3f0b0b"),
    range("yellow", 41, 60, "Yellow", "#ffe14a", "#3d2c00"),
    range("pink", 61, 80, "Pink", "#ff8ac4", "#4a1230"),
    range("grey", 81, null, "Grey", "#8d97a3", "#1d2433"),
  ],
  facts: "6x10 4x1 11x11 12x0 5x6 8x8 3x7 8x9 2x5 6x4 4x2 10x8 12x12 3x3 5x5 9x9 2x2 12x6 8x10 6x6 8x11 6x11 3x2 10x1 10x10 9x12 5x5 10x12 5x7 8x12 8x5 11x12 6x7 7x7 5x12 5x3 8x10 7x2 8x8 3x4 7x9 6x3 6x7 9x6",
  block: [ellipse(200, 270, 120, 120), ellipse(450, 300, 120, 120)],
  pieces: [
    ...pop(200, 270, 110, "red", "purple"),
    ...pop(450, 300, 110, "pink", "yellow"),
    P("grey", rotBox(230, 470, 42, 200, 55)),
    P("grey", rotBox(420, 500, 42, 200, -50)),
  ],
  decor: [
    { kind: "circle", cx: 200, cy: 270, r: 110, fill: "none", stroke: "#1d2433", sw: 4 },
    { kind: "circle", cx: 450, cy: 300, r: 110, fill: "none", stroke: "#1d2433", sw: 4 },
    { kind: "ellipse", cx: 120, cy: 140, rx: 28, ry: 16, fill: "#ff8ac4", stroke: "#1d2433", sw: 2 },
    { kind: "ellipse", cx: 540, cy: 160, rx: 28, ry: 16, fill: "#ffe14a", stroke: "#1d2433", sw: 2 },
  ],
});

const HOUSE = build({
  id: "santa-house",
  pack: "santa",
  name: "Gingerbread House",
  tease: "A house with candy columns",
  order: 2,
  ranges: [
    range("brown", 0, 15, "Brown", "#8a5a32", "#2a1608"),
    range("lime", 16, 25, "Lime", "#b6e34a", "#243000"),
    range("red", 26, 45, "Red", "#e23d3d", "#3f0b0b"),
    range("yellow", 46, 65, "Yellow", "#ffe14a", "#3d2c00"),
    range("pink", 66, 75, "Pink", "#ff8ac4", "#4a1230"),
    range("grey", 76, null, "Grey", "#d5dbe3", "#1d2433"),
  ],
  facts: "12x12 7x11 3x9 6x6 8x10 4x7 12x9 7x6 9x9 4x8 6x8 11x11 3x5 10x10 10x9 9x9 8x11 7x12 7x8 8x8 9x5 6x11 4x4 7x10 2x8 8x9 3x6 11x6 9x2 6x12 6x12 2x12 9x8 5x5 7x10 2x10 11x6 5x4 7x10",
  block: [box(80, 120, 500, 560, 8)],
  pieces: [
    P("grey", poly([[110, 320], [320, 140], [530, 320]])),
    P("red", box(170, 320, 300, 230, 8)),
    P("brown", box(285, 400, 80, 150, 8)),
    P("yellow", box(210, 360, 52, 52, 8)),
    P("yellow", box(268, 360, 52, 52, 8)),
    P("yellow", box(210, 418, 110, 46, 8)),
    P("pink", box(112, 320, 52, 55, 8)),
    P("pink", box(112, 375, 52, 55, 8)),
    P("pink", box(112, 430, 52, 55, 8)),
    P("pink", box(112, 485, 52, 65, 8)),
    P("pink", box(476, 320, 52, 55, 8)),
    P("pink", box(476, 375, 52, 55, 8)),
    P("pink", box(476, 430, 52, 55, 8)),
    P("pink", box(476, 485, 52, 65, 8)),
    P("lime", box(80, 540, 480, 70, 10)),
    P("grey", ellipse(320, 150, 22, 22)),
  ],
  decor: [
    { kind: "path", d: "M236 360V464M294 360V412M210 412H320", fill: "none", stroke: "#1d2433", sw: 4 },
    { kind: "circle", cx: 325, cy: 470, r: 6, fill: "#ffe14a" },
  ],
});

const SANTA = build({
  id: "santa-stand",
  pack: "santa",
  name: "Santa",
  tease: "Santa with his arms up",
  order: 3,
  ranges: [
    range("red", 0, 20, "Red", "#e23d3d", "#3f0b0b"),
    range("green", 21, 40, "Green", "#2f9e52", "#06210f"),
    range("tan", 41, 45, "Tan", "#f0c9a0", "#3a2412"),
    range("yellow", 46, 55, "Yellow", "#ffe14a", "#3d2c00"),
    range("blue", 56, 69, "Blue", "#2478e6", "#06243f"),
    range("grey", 70, null, "Grey", "#d5dbe3", "#1d2433"),
  ],
  facts: "5x12 6x11 7x3 4x10 7x7 5x10 5x11 4x11 6x8 9x6 5x4 6x12 7x11 9x5 10x10 10x9 7x12 7x2 7x10 1x12 5x3 9x9 4x3 9x2 6x3 4x4 3x3 12x12 5x10 0x10 5x2 11x12 8x9",
  block: [box(150, 80, 340, 620, 8)],
  pieces: [
    P("red", ellipse(250, 130, 28, 28)),
    P("red", trap(320, 145, 230, 36, 130)),
    P("grey", box(230, 214, 180, 40, 10)),
    P("tan", ellipse(320, 290, 52, 48)),
    P("tan", ellipse(320, 320, 22, 18)),
    P("red", box(230, 400, 180, 150, 12)),
    P("grey", ellipse(320, 370, 80, 55)),
    P("red", box(145, 180, 70, 160, 14)),
    P("red", box(425, 180, 70, 160, 14)),
    P("blue", ellipse(165, 170, 32, 32)),
    P("green", ellipse(475, 170, 32, 32)),
    P("red", box(250, 550, 60, 120, 10)),
    P("red", box(340, 550, 60, 120, 10)),
    P("grey", box(240, 640, 80, 40, 8)),
    P("grey", box(330, 640, 80, 40, 8)),
    P("yellow", ellipse(80, 160, 28, 28)),
    P("yellow", ellipse(560, 180, 28, 28)),
    P("yellow", ellipse(70, 360, 26, 26)),
    P("yellow", ellipse(575, 400, 26, 26)),
    P("yellow", ellipse(100, 560, 24, 24)),
    P("yellow", ellipse(540, 580, 24, 24)),
  ],
  decor: [
    ...eyes(320, 280, 14, 5),
    smile(320, 305, 12, 6),
    { kind: "rect", x: 250, y: 530, width: 140, height: 28, fill: "#1d2433" },
    { kind: "rect", x: 300, y: 522, width: 40, height: 40, fill: "#ffe14a", stroke: "#1d2433", sw: 2 },
    { kind: "path", d: "M60 150l16-6 6 16-6 4-10-4-6 10-4-6 6-10-12-4z", fill: "#ffe14a", stroke: "#1d2433", sw: 1 },
    { kind: "path", d: "M540 170l16-6 6 16-6 4-10-4-6 10-4-6 6-10-12-4z", fill: "#ffe14a", stroke: "#1d2433", sw: 1 },
  ],
});

const GIFTS = build({
  id: "santa-gifts",
  pack: "santa",
  name: "Gifts",
  tease: "Two presents with big bows",
  order: 4,
  ranges: [
    range("grey", 0, 10, "Grey", "#c5ced6", "#1d2433"),
    range("blue", 11, 20, "Blue", "#2478e6", "#06243f"),
    range("sky", 21, 30, "Sky blue", "#7ec8ff", "#06243f"),
    range("yellow", 31, 40, "Yellow", "#ffe14a", "#3d2c00"),
    range("navy", 41, 50, "Dark blue", "#14509f", "#fffef8"),
    range("black", 51, 60, "Black", "#1d2433", "#fffef8", true),
  ],
  facts: "3x3 2x8 3x1 4x0 5x3 4x4 1x10 3x4 2x10 7x2 10x1 5x4 4x2 5x2 2x7 3x6 3x5 3x0 11x1 2x2 6x3 1x3 8x2 9x4 3x12 1x2 7x5 6x6 3x0 3x11 4x6 8x4 3x10 2x12 4x10 7x3 2x8 5x1 4x5 6x9 4x4 6x3 11x1 6x10 4x5 9x5 4x3 2x6 7x7 8x5 5x3 4x3 5x10 4x4",
  block: [box(60, 140, 540, 520, 8)],
  pieces: [
    ...bow(190, 250, "yellow", "blue"),
    ...bow(450, 270, "blue", "yellow"),
    P("sky", box(110, 360, 170, 50, 8)),
    P("sky", box(110, 410, 120, 150, 8)),
    P("sky", box(230, 390, 60, 170, 8)),
    P("black", box(155, 360, 40, 200, 6)),
    P("navy", box(360, 390, 150, 50, 8)),
    P("navy", box(360, 440, 110, 140, 8)),
    P("navy", box(470, 410, 55, 170, 8)),
    P("black", box(400, 390, 40, 190, 6)),
  ],
  decor: [],
});

const CHIMNEY = build({
  id: "santa-chimney",
  pack: "santa",
  name: "Chimney",
  tease: "Santa coming up a chimney",
  order: 5,
  ranges: [
    range("red", 0, 15, "Red", "#e23d3d", "#3f0b0b"),
    range("purple", 16, 25, "Purple", "#8a4fe0", "#2a1044"),
    range("blue", 26, 40, "Blue", "#2478e6", "#06243f"),
    range("brown", 41, 50, "Brown", "#c4895a", "#2a1608"),
    range("black", 51, 60, "Black", "#1d2433", "#fffef8", true),
    range("grey", 61, null, "Grey", "#d5dbe3", "#1d2433"),
  ],
  facts: "9x3 10x3 4x10 5x5 7x3 8x2 11x1 12x0 2x2 3x3 7x5 8x4 11x3 4x9 10x3 3x12 12x2 6x4 3x8 5x4 2x10 5x0 1x1 4x3 5x3 9x9 6x6 3x3 12x12 7x7 8x7 6x12 6x2 10x1 6x10 7x9 9x6 2x2 3x4 5x9 5x3 3x2 5x2 9x0 7x2",
  block: [box(160, 80, 340, 640, 8)],
  pieces: [
    P("red", box(190, 440, 200, 280, 8)),
    P("brown", box(390, 440, 70, 280, 8)),
    P("black", box(220, 500, 60, 50, 6)),
    P("black", box(300, 560, 60, 50, 6)),
    P("black", box(230, 640, 70, 48, 6)),
    P("grey", box(200, 390, 240, 50, 12)),
    P("grey", ellipse(320, 360, 90, 60)),
    P("brown", ellipse(320, 290, 58, 52)),
    P("red", trap(320, 165, 250, 40, 140)),
    P("grey", ellipse(300, 150, 28, 28)),
    P("grey", box(200, 230, 44, 40, 6)),
  ],
  decor: [
    ...eyes(320, 280, 14, 5),
    { kind: "ellipse", cx: 335, cy: 305, rx: 12, ry: 9, fill: "#e23d3d" },
    smile(315, 318, 10, 6),
    { kind: "path", d: "M210 490H370M210 560H370M210 630H370M250 450V700M310 450V700", fill: "none", stroke: "#a61d1a", sw: 4 },
  ],
});

export const COLOR_PICTURES = [
  ORNAMENT, STOCKING, BELLS, GLOBE, TRAIN,
  CANDY, HOUSE, SANTA, GIFTS, CHIMNEY,
  CAT, REINDEER, BEAR, PENGUIN, COOKIE,
  CROSS, JESUS, BUNNY_BASKET, BUNNY_EGG, EGG_BASKET,
];

export const COLOR_PACKS = [
  { id: "decor", name: "Christmas Decor", tease: "Ornaments, bells, and a train", tone: "red", order: 1 },
  { id: "santa", name: "Christmas Santa", tease: "Candy, a house, and Santa", tone: "yellow", order: 2 },
  { id: "animals", name: "Christmas Animals", tease: "Animals and a gingerbread friend", tone: "green", order: 3 },
  { id: "easter", name: "Easter", tease: "A cross, a friend, bunnies, and eggs", tone: "purple", order: 4 },
];

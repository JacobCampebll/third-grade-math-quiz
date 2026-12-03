// Dino Color-by-Number. Original brick dinosaurs: each closed region is one
// multiplication fact. The product picks a crayon. No outside art.

export const RANGES = [
  { id: "y", part: "Y", min: 0, max: 20, label: "0-20", name: "Sun", color: "#ffe14a", ink: "#3d2c00" },
  { id: "u", part: "U", min: 21, max: 35, label: "21-35", name: "Sky", color: "#4dabff", ink: "#06243f" },
  { id: "g", part: "G", min: 36, max: 50, label: "36-50", name: "Leaf", color: "#3ecf5a", ink: "#0d3316" },
  { id: "o", part: "O", min: 51, max: 65, label: "51-65", name: "Orange", color: "#ff8a1f", ink: "#3a1600" },
  { id: "p", part: "P", min: 66, max: 80, label: "66-80", name: "Grape", color: "#b07cff", ink: "#2a1044" },
  { id: "r", part: "R", min: 81, max: Infinity, label: "81+", name: "Berry", color: "#ff5d7a", ink: "#3f0b18" },
];

export const COVER_FRACTION = 0.6;
export const SHORT_DRAG = 42;
export const BRUSH_RADIUS = 16;
export const HELP_AFTER_MISSES = 2;
export const DINO_PROGRESS_KEY = "g3-dino-color-v1";
export const DINO_SETTINGS_KEY = "g3-dino-settings-v1";

const COL_W = 48;
const ROW_H = 46;
const GAP = 4;
const PAD = 8;
const MERGE = new Set(["H", "T"]);
const CHARACTER = new Set(["H", "T", "O", "P", "R", "A", "B"]);

export function rangeForProduct(product) {
  const value = Number(product);
  return RANGES.find((range) => value >= range.min && value <= range.max) || RANGES[RANGES.length - 1];
}

export function shouldSnapFill({ covered, total, distance }) {
  if (total > 0 && covered / total >= COVER_FRACTION) return true;
  return distance >= SHORT_DRAG;
}

export function needsHelp(misses) {
  return Math.floor(Number(misses) || 0) >= HELP_AFTER_MISSES;
}

// a groups of b. 10 × 0 is ten empty groups.
export function groupDots(a, b) {
  const groups = Math.max(0, Math.floor(Number(a)) || 0);
  const each = Math.max(0, Math.floor(Number(b)) || 0);
  return { groups, each, product: groups * each };
}

export function roundedRectPath(x, y, w, h, radius = 6) {
  const r = Math.min(radius, w / 2, h / 2);
  const right = x + w;
  const bottom = y + h;
  return `M${x + r} ${y}H${right - r}A${r} ${r} 0 0 1 ${right} ${y + r}V${bottom - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${x + r}A${r} ${r} 0 0 1 ${x} ${bottom - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

function parseFacts(text) {
  return text.trim().split(/\s+/).map((item) => {
    const [a, b] = item.split("x").map(Number);
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) {
      throw new Error(`bad fact ${item}`);
    }
    return [a, b];
  });
}

function byRange(text) {
  const pools = { Y: [], U: [], G: [], O: [], P: [], R: [] };
  for (const pair of parseFacts(text)) pools[rangeForProduct(pair[0] * pair[1]).part].push(pair);
  return pools;
}

function cellRect(col, row, span) {
  return {
    x: PAD + col * COL_W + GAP / 2,
    y: PAD + row * ROW_H + GAP / 2,
    w: span * COL_W - GAP,
    h: ROW_H - GAP,
    row,
    col,
    span,
  };
}

function parseLine(line) {
  let col = 0;
  const tokens = [];
  for (const token of line.trim().split(/\s+/)) {
    const match = /^([A-Z])(\d+)?$/.exec(token);
    if (!match) throw new Error(`bad brick ${token}`);
    const span = Number(match[2] || 1);
    tokens.push({ part: match[1], col, span });
    col += span;
  }
  return { tokens, width: col };
}

function platePath(x, y, w, h) {
  const peakX = x + w / 2;
  const shoulder = y + h * 0.36;
  const right = x + w - 2;
  const left = x + 2;
  const bottom = y + h;
  const r = 5;
  return `M${peakX} ${y + 1}L${right} ${shoulder}L${right} ${bottom - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${left + r}A${r} ${r} 0 0 1 ${left} ${bottom - r}L${left} ${shoulder}Z`;
}

function hornPath(x, y, w, h) {
  const mid = x + w / 2;
  return `M${mid} ${y + 1}L${x + w * 0.86} ${y + h - 1}L${x + w * 0.14} ${y + h - 1}Z`;
}

function shapePath(rect, shape) {
  if (shape === "plate") return platePath(rect.x, rect.y, rect.w, rect.h);
  if (shape === "horn") return hornPath(rect.x, rect.y, rect.w, rect.h);
  return roundedRectPath(rect.x, rect.y, rect.w, rect.h);
}

function makeRegion(pictureId, part, fact, rects, id, shape) {
  const [a, b] = fact;
  const product = a * b;
  const range = rangeForProduct(product);
  const largest = rects.reduce((best, rect) => (rect.w * rect.h > best.w * best.h ? rect : best), rects[0]);
  return {
    id,
    part,
    shape,
    a,
    b,
    product,
    rangeId: range.id,
    character: CHARACTER.has(part),
    rects,
    d: rects.map((rect) => shapePath(rect, shape)).join(""),
    label: { x: largest.x + largest.w / 2, y: largest.y + largest.h - 6, text: `${a}×${b}` },
  };
}

function buildPicture(spec) {
  const rows = spec.lines.map(parseLine);
  const cols = rows[0].width;
  if (rows.some((row) => row.width !== cols)) throw new Error(`${spec.id} rows differ`);
  const pools = {};
  for (const [part, list] of Object.entries(spec.pools)) pools[part] = list.slice();
  const regions = [];
  const groups = new Map();
  const shapeFor = (part) => {
    if (spec.plateParts?.includes(part)) return "plate";
    if (spec.hornParts?.includes(part)) return "horn";
    return "brick";
  };
  rows.forEach((row, rowIndex) => {
    for (const token of row.tokens) {
      if (!pools[token.part]) throw new Error(`${spec.id} has no ${token.part}`);
      const rect = cellRect(token.col, rowIndex, token.span);
      if (MERGE.has(token.part)) {
        if (!groups.has(token.part)) groups.set(token.part, []);
        groups.get(token.part).push(rect);
        continue;
      }
      const fact = pools[token.part].shift();
      if (!fact) throw new Error(`${spec.id} ran out of ${token.part}`);
      regions.push(makeRegion(spec.id, token.part, fact, [rect], `${spec.id}-${token.part}-${rowIndex}-${token.col}`, shapeFor(token.part)));
    }
  });
  for (const [part, rects] of groups) {
    const fact = pools[part].shift();
    if (!fact) throw new Error(`${spec.id} ran out of ${part}`);
    regions.push(makeRegion(spec.id, part, fact, rects, `${spec.id}-${part}`, shapeFor(part)));
  }
  for (const [part, left] of Object.entries(pools)) {
    if (left.length) throw new Error(`${spec.id} unused ${part} ${left.length}`);
  }
  const ids = new Set();
  for (const region of regions) {
    if (ids.has(region.id)) throw new Error(`duplicate ${region.id}`);
    ids.add(region.id);
    if (region.w < 40 || region.rects.some((rect) => rect.w < 40 || rect.h < 40)) {
      throw new Error(`${region.id} is too small`);
    }
  }
  for (const face of spec.faces) {
    const hit = regions.some((region) => region.rects.some((rect) => rect.row === face.row && rect.col === face.col));
    if (!hit) throw new Error(`${spec.id} face ${face.row},${face.col}`);
  }
  return {
    id: spec.id,
    name: spec.name,
    level: spec.level,
    tease: spec.tease,
    order: spec.order,
    cols,
    rows: rows.length,
    viewBox: `0 0 ${PAD * 2 + cols * COL_W} ${PAD * 2 + rows.length * ROW_H}`,
    regions,
    faces: spec.faces.map((face) => ({ ...face })),
  };
}

const HATCH_BG = "4x11 3x5 5x10 2x4 4x9 10x2 3x2 8x4 7x2 3x7 1x7 9x3 11x2 4x5 1x1 6x6 3x3 5x5 4x12 4x4 7x7 2x2 7x3";
const HATCH_DINO = "11x11 3x2 9x9 8x12 10x9 6x11 8x9 6x9 6x10 6x10 12x5 7x8 5x9 7x11 5x11 7x10 10x10 12x12 9x2 10x8 4x3 9x8 5x12";
const STEGO_BG = "2x2 3x5 4x4 2x4 3x3 10x2 3x2 1x1 1x7 10x0 4x5 3x4 3x7 8x4 5x5 6x6 5x8 4x9 5x10 4x12 7x7 4x11 5x9 9x3 11x2 7x2 3x11";
const STEGO_PLATES = "8x9 6x12 7x3 11x9 11x11 9x9 7x5 8x2 10x10 4x3 8x12 2x6 12x12";
const WAVE_BG = "2x2 3x5 4x4 2x4 3x3 10x2 7x2 10x0 1x7 3x2 3x4 7x3 11x2 9x3 4x5 8x4 6x6 5x8 4x9 5x10 4x12 7x7 4x11 1x1";
const WAVE_BODY = "11x12 10x10 9x9 5x11 10x6 7x12 8x9 7x11 7x10 8x10 5x5 8x10 6x11 7x5 3x11";
const TRI_BG = "2x2 3x5 4x4 2x4 3x3 10x2 3x2 7x2 10x0 1x7 3x4 4x5 8x4 6x6 5x8 4x9 5x10 4x12 7x7 4x11 7x3 11x2 9x3 5x5";
const TRI_BODY = "11x11 7x8 9x6 11x5 8x9 12x6 7x12 11x10 12x12 12x9 9x9 5x12 10x6 5x13";
const PLATE_BG = "2x2 3x5 4x4 2x4 3x3 10x2 3x2 7x2 10x0 1x7 7x3 11x2 4x5 8x4 6x6 5x8 4x9 5x10 4x12 7x7 4x11 9x3 5x9";
const PLATE_BODY = "12x12 11x9 11x5 13x5 9x6 10x8 11x6 7x8 6x10 10x7 11x8 11x7 9x9 8x12 1x1 8x10 12x11 9x11 11x10 6x12 7x12 7x10 8x11 10x10 7x5 12x7 11x11 13x6 12x9 9x8 10x9 12x6 12x10";

function refuse(pools, letters, label) {
  for (const letter of letters) {
    if (pools[letter].length) throw new Error(`${label} unexpected ${letter}`);
  }
}

function stegoPools() {
  const bg = byRange(STEGO_BG);
  const plates = byRange(STEGO_PLATES);
  refuse(bg, ["O", "P", "R"], "stego background");
  refuse(plates, ["O", "G"], "stego plates");
  const [face, torso] = parseFacts("7x8 5x12");
  return {
    Y: bg.Y.concat(plates.Y),
    U: bg.U.concat(plates.U),
    G: bg.G,
    R: plates.R,
    P: plates.P,
    H: [face],
    T: [torso],
  };
}

function platedPools() {
  const bg = byRange(PLATE_BG);
  const body = byRange(PLATE_BODY);
  refuse(bg, ["O", "P", "R"], "plated background");
  refuse(body, ["G"], "plated body");
  if (body.Y.length !== 1 || body.U.length !== 1) throw new Error("plated spots");
  return { Y: bg.Y, U: bg.U, G: bg.G, O: body.O, P: body.P, R: body.R, A: body.Y, B: body.U };
}

// Letters are crayon families. H and T are one region each (head and torso).
// Y2 is one brick two columns wide. A and B are body spots that still wiggle.
const HATCHLINGS = buildPicture({
  id: "hatchlings",
  name: "Hatchlings",
  level: "Easiest",
  tease: "Three babies in one egg",
  order: 1,
  pools: byRange(`${HATCH_BG} ${HATCH_DINO}`),
  lines: [
    "Y Y Y Y Y Y Y2",
    "Y U Y U Y U Y U",
    "R P G R P G R P",
    "R P O R P O R P",
    "O O G O O G O G",
    "Y2 U G G U Y Y",
  ],
  faces: [
    { row: 2, col: 1 },
    { row: 2, col: 4 },
    { row: 2, col: 7 },
  ],
});

const STEGO = buildPicture({
  id: "stego",
  name: "Stegosaurus",
  level: "Easy",
  tease: "Plates along its back",
  order: 2,
  pools: stegoPools(),
  plateParts: ["R", "P"],
  lines: [
    "Y Y Y R R R R R Y",
    "Y Y R H H P P U U",
    "Y U H H T T U U U",
    "Y Y T T T T T T G",
    "G T G G T G G G Y",
    "Y Y Y U U G Y Y Y",
  ],
  faces: [{ row: 2, col: 2, side: true }],
});

const WAVING = buildPicture({
  id: "waving",
  name: "Waving Dino",
  level: "Medium",
  tease: "A chubby hello",
  order: 3,
  pools: byRange(`${WAVE_BG} ${WAVE_BODY}`),
  lines: [
    "P Y R R R R Y P",
    "Y O O P P P P U",
    "Y Y U U Y Y G G",
    "Y Y Y U U U G G",
    "Y2 Y Y U G G G",
  ],
  faces: [{ row: 0, col: 3 }],
});

const TRICERATOPS = buildPicture({
  id: "triceratops",
  name: "Triceratops",
  level: "Harder",
  tease: "Three horns and a frill",
  order: 4,
  pools: byRange(`${TRI_BG} ${TRI_BODY}`),
  hornParts: ["R"],
  lines: [
    "Y2 R R R Y Y U",
    "P R R O O R P Y",
    "Y O O O O U G Y",
    "Y Y U U G G G G",
    "Y2 U G Y Y Y G",
  ],
  faces: [{ row: 2, col: 2 }],
});

const PLATED = buildPicture({
  id: "plated",
  name: "Plated Dino",
  level: "Hardest",
  tease: "Big dino, three-quarter view",
  order: 5,
  pools: platedPools(),
  plateParts: ["P"],
  lines: [
    "Y Y Y Y Y Y U Y",
    "P P P P P P P Y",
    "O O O P P P R R",
    "O O R R R R R R",
    "A R R R R R R B",
    "G G R R G G G G",
    "Y Y Y U U U G G",
  ],
  faces: [{ row: 2, col: 1, side: true }],
});

export const PICTURES = [HATCHLINGS, STEGO, WAVING, TRICERATOPS, PLATED];

export function pictureById(id) {
  return PICTURES.find((picture) => picture.id === id) || null;
}

export function blankProgress() {
  return { pictures: {} };
}

function knownIds() {
  return new Map(PICTURES.map((picture) => [picture.id, new Set(picture.regions.map((region) => region.id))]));
}

export function sanitizeProgress(raw) {
  const known = knownIds();
  const pictures = {};
  const source = raw && typeof raw === "object" ? raw.pictures : null;
  if (source && typeof source === "object") {
    for (const [id, row] of Object.entries(source)) {
      const ids = known.get(id);
      if (!ids || !row || typeof row !== "object") continue;
      const filled = [];
      if (Array.isArray(row.filled)) {
        for (const regionId of row.filled) {
          if (ids.has(regionId) && !filled.includes(regionId)) filled.push(regionId);
        }
      }
      const misses = {};
      if (row.misses && typeof row.misses === "object") {
        for (const [regionId, count] of Object.entries(row.misses)) {
          if (!ids.has(regionId) || filled.includes(regionId)) continue;
          const missesCount = Math.min(9, Math.floor(Number(count)) || 0);
          if (missesCount > 0) misses[regionId] = missesCount;
        }
      }
      pictures[id] = { filled, misses };
    }
  }
  return { pictures };
}

export function loadDino(storage) {
  try {
    return sanitizeProgress(JSON.parse(storage.getItem(DINO_PROGRESS_KEY) || "null"));
  } catch {
    return blankProgress();
  }
}

export function saveDino(storage, progress) {
  storage.setItem(DINO_PROGRESS_KEY, JSON.stringify(sanitizeProgress(progress)));
}

export function loadTapToFill(storage) {
  try {
    return JSON.parse(storage.getItem(DINO_SETTINGS_KEY) || "null")?.tapToFill === true;
  } catch {
    return false;
  }
}

export function saveTapToFill(storage, on) {
  storage.setItem(DINO_SETTINGS_KEY, JSON.stringify({ tapToFill: on === true }));
}

function rowFor(progress, pictureId) {
  return progress.pictures[pictureId] || { filled: [], misses: {} };
}

export function recordFill(progress, picture, regionId) {
  const row = rowFor(progress, picture.id);
  if (!picture.regions.some((region) => region.id === regionId)) return progress;
  const filled = row.filled.includes(regionId) ? row.filled.slice() : row.filled.concat(regionId);
  const misses = { ...row.misses };
  delete misses[regionId];
  return { pictures: { ...progress.pictures, [picture.id]: { filled, misses } } };
}

export function recordMiss(progress, picture, regionId) {
  const row = rowFor(progress, picture.id);
  if (row.filled.includes(regionId)) return progress;
  if (!picture.regions.some((region) => region.id === regionId)) return progress;
  const misses = { ...row.misses, [regionId]: Math.min(9, (row.misses[regionId] || 0) + 1) };
  return { pictures: { ...progress.pictures, [picture.id]: { filled: row.filled.slice(), misses } } };
}

export function isPictureComplete(progress, picture) {
  const filled = new Set(rowFor(progress, picture.id).filled);
  return picture.regions.every((region) => filled.has(region.id));
}

export function filledIds(progress, picture, doneIds = []) {
  if (doneIds.includes(picture.id)) return picture.regions.map((region) => region.id);
  return rowFor(progress, picture.id).filled.slice();
}

export function missCount(progress, picture, regionId) {
  return rowFor(progress, picture.id).misses[regionId] || 0;
}

// A restored backup can say a picture is done before this iPad has every brick.
export function reconcileDone(progress, doneIds) {
  let next = sanitizeProgress(progress);
  let changed = false;
  for (const picture of PICTURES) {
    if (!doneIds.includes(picture.id)) continue;
    const row = rowFor(next, picture.id);
    if (row.filled.length === picture.regions.length && Object.keys(row.misses).length === 0) continue;
    next = {
      pictures: {
        ...next.pictures,
        [picture.id]: { filled: picture.regions.map((region) => region.id), misses: {} },
      },
    };
    changed = true;
  }
  return { progress: next, changed };
}

export function withDinoDone(gym, pictureId) {
  const have = new Set([...(gym?.dinos?.done || []), pictureId]);
  return { ...gym, dinos: { done: PICTURES.map((picture) => picture.id).filter((id) => have.has(id)) } };
}

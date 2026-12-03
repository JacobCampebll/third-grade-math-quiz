import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { earnedIds } from "../assets/badges.js";
import {
  BRUSH_RADIUS,
  COVER_FRACTION,
  DINO_PROGRESS_KEY,
  HELP_AFTER_MISSES,
  PICTURES,
  RANGES,
  SHORT_DRAG,
  blankProgress,
  filledIds,
  groupDots,
  isPictureComplete,
  loadDino,
  loadTapToFill,
  missCount,
  needsHelp,
  rangeForProduct,
  reconcileDone,
  recordFill,
  recordMiss,
  saveDino,
  saveTapToFill,
  shouldSnapFill,
  withDinoDone,
} from "../assets/dino-color.js";
import { DINO_PICTURE_IDS, blankGym, loadGym, sanitizeGym, saveGym } from "../assets/gym.js";

function memory(data = {}) {
  return {
    data,
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = String(value); },
  };
}

function bag(text) {
  return text.trim().split(/\s+/).sort();
}

function regionBag(picture) {
  return picture.regions.map((region) => `${region.a}x${region.b}`).sort();
}

const LISTS = {
  hatchlings: `${bag("4x11 3x5 5x10 2x4 4x9 10x2 3x2 8x4 7x2 3x7 1x7 9x3 11x2 4x5 1x1 6x6 3x3 5x5 4x12 4x4 7x7 2x2 7x3 11x11 3x2 9x9 8x12 10x9 6x11 8x9 6x9 6x10 6x10 12x5 7x8 5x9 7x11 5x11 7x10 10x10 12x12 9x2 10x8 4x3 9x8 5x12").join(" ")}`,
  stego: bag("2x2 3x5 4x4 2x4 3x3 10x2 3x2 1x1 1x7 10x0 4x5 3x4 3x7 8x4 5x5 6x6 5x8 4x9 5x10 4x12 7x7 4x11 5x9 9x3 11x2 7x2 3x11 7x8 5x12 8x9 6x12 7x3 11x9 11x11 9x9 7x5 8x2 10x10 4x3 8x12 2x6 12x12").join(" "),
  waving: bag("2x2 3x5 4x4 2x4 3x3 10x2 7x2 10x0 1x7 3x2 3x4 7x3 11x2 9x3 4x5 8x4 6x6 5x8 4x9 5x10 4x12 7x7 4x11 1x1 11x12 10x10 9x9 5x11 10x6 7x12 8x9 7x11 7x10 8x10 5x5 8x10 6x11 7x5 3x11").join(" "),
  triceratops: bag("2x2 3x5 4x4 2x4 3x3 10x2 3x2 7x2 10x0 1x7 3x4 4x5 8x4 6x6 5x8 4x9 5x10 4x12 7x7 4x11 7x3 11x2 9x3 5x5 11x11 7x8 9x6 11x5 8x9 12x6 7x12 11x10 12x12 12x9 9x9 5x12 10x6 5x13").join(" "),
  plated: bag("2x2 3x5 4x4 2x4 3x3 10x2 3x2 7x2 10x0 1x7 7x3 11x2 4x5 8x4 6x6 5x8 4x9 5x10 4x12 7x7 4x11 9x3 5x9 12x12 11x9 11x5 13x5 9x6 10x8 11x6 7x8 6x10 10x7 11x8 11x7 9x9 8x12 1x1 8x10 12x11 9x11 11x10 6x12 7x12 7x10 8x11 10x10 7x5 12x7 11x11 13x6 12x9 9x8 10x9 12x6 12x10").join(" "),
};

test("products land in the six crayon ranges, including the edges", () => {
  assert.equal(RANGES.length, 6);
  assert.deepEqual(RANGES.map((range) => range.label), ["0-20", "21-35", "36-50", "51-65", "66-80", "81+"]);
  const edges = [
    [0, "y"], [20, "y"], [21, "u"], [35, "u"], [36, "g"], [50, "g"],
    [51, "o"], [65, "o"], [66, "p"], [80, "p"], [81, "r"], [144, "r"],
  ];
  for (const [product, id] of edges) {
    assert.equal(rangeForProduct(product).id, id, String(product));
    assert.ok(rangeForProduct(product).color.startsWith("#"));
  }
  assert.equal(new Set(RANGES.map((range) => range.color)).size, 6);
  assert.equal(COVER_FRACTION, 0.6);
  assert.ok(SHORT_DRAG > 0);
  assert.ok(BRUSH_RADIUS > 0);
  assert.equal(shouldSnapFill({ covered: 6, total: 10, distance: 0 }), true);
  assert.equal(shouldSnapFill({ covered: 5, total: 10, distance: 0 }), false);
  assert.equal(shouldSnapFill({ covered: 0, total: 0, distance: SHORT_DRAG }), true);
  assert.equal(shouldSnapFill({ covered: 0, total: 8, distance: SHORT_DRAG - 1 }), false);
  assert.equal(needsHelp(HELP_AFTER_MISSES - 1), false);
  assert.equal(needsHelp(HELP_AFTER_MISSES), true);
  assert.deepEqual(groupDots(7, 8), { groups: 7, each: 8, product: 56 });
  assert.deepEqual(groupDots(10, 0), { groups: 10, each: 0, product: 0 });
});

test("every picture region has one fact, a closed path, and room for a finger", () => {
  assert.deepEqual(PICTURES.map((picture) => picture.id), DINO_PICTURE_IDS);
  const ids = [];
  for (const picture of PICTURES) {
    assert.equal(regionBag(picture).join(" "), LISTS[picture.id], picture.id);
    const ranges = new Set();
    for (const region of picture.regions) {
      assert.ok(Number.isInteger(region.a) && region.a >= 0, region.id);
      assert.ok(Number.isInteger(region.b) && region.b >= 0, region.id);
      assert.equal(region.product, region.a * region.b, region.id);
      assert.equal(region.rangeId, rangeForProduct(region.product).id, region.id);
      assert.match(region.label.text, /^\d+×\d+$/, region.id);
      assert.match(region.d, /^M.+Z$/, region.id);
      assert.ok(region.rects.length >= 1, region.id);
      for (const rect of region.rects) assert.ok(rect.w >= 40 && rect.h >= 40, region.id);
      ranges.add(region.rangeId);
      ids.push(region.id);
    }
    assert.equal(ranges.size, RANGES.length, `${picture.id} should use every crayon`);
    for (const face of picture.faces) {
      const hit = picture.regions.some((region) => region.rects.some((rect) => rect.row === face.row && rect.col === face.col));
      assert.equal(hit, true, `${picture.id} face`);
    }
  }
  assert.equal(new Set(ids).size, ids.length);
});

test("body bricks share a crayon and the plates stay in the high ranges", () => {
  const stego = PICTURES.find((picture) => picture.id === "stego");
  const head = stego.regions.find((region) => region.part === "H");
  const torso = stego.regions.find((region) => region.part === "T");
  assert.equal(head.product, 56);
  assert.equal(torso.product, 60);
  assert.equal(head.rangeId, torso.rangeId);
  const plates = stego.regions.filter((region) => region.part === "R" || region.part === "P");
  assert.equal(plates.length, 8);
  for (const plate of plates) assert.ok(plate.rangeId === "p" || plate.rangeId === "r", plate.id);
});

test("brush progress, misses, and finished pictures save on this iPad", () => {
  const storage = memory();
  assert.equal(loadTapToFill(storage), false);
  saveTapToFill(storage, true);
  assert.equal(loadTapToFill(storage), true);
  saveTapToFill(storage, false);
  assert.equal(loadTapToFill(storage), false);

  const picture = PICTURES[0];
  let progress = blankProgress();
  const first = picture.regions[0];
  const second = picture.regions[1];
  progress = recordMiss(progress, picture, first.id);
  assert.equal(needsHelp(missCount(progress, picture, first.id)), false);
  progress = recordMiss(progress, picture, first.id);
  assert.equal(missCount(progress, picture, first.id), 2);
  assert.equal(needsHelp(missCount(progress, picture, first.id)), true);
  progress = recordFill(progress, picture, first.id);
  assert.equal(missCount(progress, picture, first.id), 0);
  assert.equal(isPictureComplete(progress, picture), false);
  progress = recordMiss(progress, picture, "nope");
  assert.deepEqual(progress.pictures[picture.id].misses, {});
  for (const region of picture.regions) progress = recordFill(progress, picture, region.id);
  assert.equal(isPictureComplete(progress, picture), true);
  progress = recordFill(progress, picture, second.id);
  assert.equal(progress.pictures[picture.id].filled.filter((id) => id === second.id).length, 1);
  saveDino(storage, progress);
  assert.equal(storage.getItem(DINO_PROGRESS_KEY) != null, true);
  assert.deepEqual(loadDino(storage), progress);
  storage.data[DINO_PROGRESS_KEY] = JSON.stringify({
    pictures: { hatchlings: { filled: [first.id, "ghost"], misses: { [second.id]: 4, ghost: 9 } }, nope: { filled: [first.id] } },
  });
  const cleaned = loadDino(storage);
  assert.deepEqual(cleaned.pictures.hatchlings.filled, [first.id]);
  assert.deepEqual(cleaned.pictures.hatchlings.misses, { [second.id]: 4 });
  assert.equal(cleaned.pictures.nope, undefined);
  const restored = reconcileDone(blankProgress(), [picture.id]);
  assert.equal(restored.changed, true);
  assert.equal(isPictureComplete(restored.progress, picture), true);
  assert.deepEqual(filledIds(blankProgress(), picture, [picture.id]).length, picture.regions.length);
});

test("finished dinos ride along in the gym backup and earn a badge each", () => {
  let gym = withDinoDone(blankGym(), "plated");
  gym = withDinoDone(gym, "hatchlings");
  gym = withDinoDone(gym, "nope");
  assert.deepEqual(gym.dinos.done, ["hatchlings", "plated"]);
  const storage = memory();
  saveGym(storage, gym);
  assert.deepEqual(loadGym(storage).dinos, { done: ["hatchlings", "plated"] });
  assert.deepEqual(sanitizeGym({ dinos: { done: ["stego", "stego", "dragon", 4] } }).dinos.done, ["stego"]);
  assert.deepEqual(sanitizeGym(null).dinos, { done: [] });
  assert.deepEqual(earnedIds({ dinoIds: ["waving"] }), ["dino-wave"]);
  assert.ok(earnedIds({}).includes("dino-hatch") === false);
});

test("the activity is on the math menu and in the offline shell", () => {
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const play = readFileSync(new URL("../assets/dino-play.js", import.meta.url), "utf8");
  const data = readFileSync(new URL("../assets/dino-color.js", import.meta.url), "utf8");
  assert.equal((quiz.match(/"data-dino": "menu"/g) || []).length, 2);
  assert.match(quiz, /Dino Color-by-Number/);
  assert.match(quiz, /Try that product again|dino-play\.js\?v=study17/);
  assert.match(play, /Try that product again/);
  assert.match(play, /data-tap-fill/);
  assert.match(worker, /g3-study-v19/);
  assert.ok(worker.includes('"./assets/dino-color.js?v=study16"'));
  assert.ok(worker.includes('"./assets/dino-play.js?v=study17"'));
  assert.match(html, /quiz\.js\?v=study19/);
  const blob = [play, data].join("\n").replaceAll("http://www.w3.org/2000/svg", "");
  assert.doesNotMatch(blob, /https?:\/\//);
  assert.doesNotMatch(blob, /\bLEGO\b/);
  assert.doesNotMatch(blob, /cdn\.|unpkg|fonts\.google/i);
});

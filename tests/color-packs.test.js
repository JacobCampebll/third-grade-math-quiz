import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { measure } from "../assets/color-draw.js";
import {
  COLOR_PICTURE_IDS,
  COLOR_PROGRESS_KEY,
  PACKS,
  blankColorProgress,
  colorComplete,
  loadColor,
  recordColorFill,
  recordColorMiss,
  saveColor,
  withColorDone,
} from "../assets/color-packs.js";
import { COLOR_PICTURE_IDS as GYM_IDS, blankGym, loadGym, sanitizeGym, saveGym } from "../assets/gym.js";

function memory(data = {}) {
  return {
    data,
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = String(value); },
  };
}

test("four packs load, Christmas first, five pictures each", () => {
  assert.deepEqual(PACKS.map((pack) => pack.id), ["decor", "santa", "animals", "easter"]);
  assert.equal(PACKS.length, 4);
  const ids = [];
  for (const pack of PACKS) {
    assert.equal(pack.pictures.length, 5, pack.id);
    for (const picture of pack.pictures) {
      assert.equal(picture.pack, pack.id);
      assert.ok(picture.regions.length > 8, picture.id);
      ids.push(picture.id);
    }
  }
  assert.deepEqual(ids, COLOR_PICTURE_IDS);
  assert.deepEqual(GYM_IDS, COLOR_PICTURE_IDS);
  assert.equal(new Set(ids).size, ids.length);
});

test("every region has a fact, a finger-sized shape, and its own picture's crayon", () => {
  const ids = [];
  for (const pack of PACKS) {
    for (const picture of pack.pictures) {
      assert.equal(new Set(picture.ranges.map((range) => range.color)).size, picture.ranges.length, picture.id);
      const used = new Set();
      for (const region of picture.regions) {
        assert.ok(Number.isInteger(region.a) && region.a >= 0, region.id);
        assert.ok(Number.isInteger(region.b) && region.b >= 0, region.id);
        assert.equal(region.product, region.a * region.b, region.id);
        const range = picture.ranges.find((item) => item.id === region.rangeId);
        assert.ok(range, `${region.id} range`);
        assert.ok(region.product >= range.min && region.product <= range.max, `${region.id} ${region.product} ${range.label}`);
        assert.equal(region.label.text, `${region.a}×${region.b}`);
        assert.match(region.d, /^M.+Z$/);
        const size = measure(region.geom);
        assert.ok(size.box.w >= 36 && size.box.h >= 36, `${region.id} ${size.box.w}x${size.box.h}`);
        assert.ok(size.area >= 500, `${region.id} area ${size.area}`);
        used.add(region.rangeId);
        ids.push(region.id);
      }
      assert.equal(used.size, picture.ranges.length, `${picture.id} should use every crayon`);
    }
  }
  assert.equal(new Set(ids).size, ids.length);
});

test("holiday progress saves on this iPad and finished pictures ride in the gym backup", () => {
  const picture = PACKS[0].pictures[0];
  const storage = memory({ "g3-gym-v1": "keep" });
  let progress = blankColorProgress();
  const first = picture.regions[0];
  progress = recordColorMiss(progress, picture, first.id);
  progress = recordColorMiss(progress, picture, first.id);
  assert.equal(progress.pictures[picture.id].misses[first.id], 2);
  progress = recordColorFill(progress, picture, first.id);
  assert.equal(progress.pictures[picture.id].misses[first.id], undefined);
  assert.equal(colorComplete(progress, picture), false);
  for (const region of picture.regions) progress = recordColorFill(progress, picture, region.id);
  assert.equal(colorComplete(progress, picture), true);
  saveColor(storage, progress);
  assert.equal(loadColor(storage).pictures[picture.id].filled.length, picture.regions.length);
  assert.equal(storage.getItem(COLOR_PROGRESS_KEY) != null, true);
  const gym = withColorDone(withColorDone(blankGym(), picture.id), "nope");
  assert.deepEqual(gym.colors.done, [picture.id]);
  saveGym(storage, gym);
  assert.deepEqual(loadGym(storage).colors.done, [picture.id]);
  assert.deepEqual(sanitizeGym({ colors: { done: [picture.id, picture.id, "dragon"] } }).colors.done, [picture.id]);
});

test("the packs are on the menus and in the offline shell", () => {
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const scenes = readFileSync(new URL("../assets/color-scenes.js", import.meta.url), "utf8");
  assert.equal((quiz.match(/"data-color": "menu"/g) || []).length, 2);
  assert.match(quiz, /Color by Number/);
  assert.match(scenes, /Christmas Decor/);
  assert.match(scenes, /name: "Easter"/);
  assert.match(worker, /g3-study-v18/);
  for (const file of ["color-packs.js?v=study17", "color-scenes.js", "color-draw.js", "device-role.js?v=study17"]) {
    assert.ok(worker.includes(`"./assets/${file}"`), file);
  }
  assert.doesNotMatch(scenes, /https?:\/\//);
  assert.doesNotMatch(scenes, /\bLEGO\b/);
  assert.doesNotMatch(scenes, /cdn\.|unpkg|fonts\.google/i);
});

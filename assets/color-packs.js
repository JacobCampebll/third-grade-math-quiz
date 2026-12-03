// Progress for the holiday color-by-number packs. Pictures stay in color-scenes.js.

import { COLOR_PACKS, COLOR_PICTURES } from "./color-scenes.js";

export const COLOR_PROGRESS_KEY = "g3-color-v1";

export const PACKS = COLOR_PACKS.map((pack) => ({
  ...pack,
  pictures: COLOR_PICTURES.filter((picture) => picture.pack === pack.id).sort((a, b) => a.order - b.order),
}));

export { COLOR_PICTURES };

export const COLOR_PICTURE_IDS = COLOR_PICTURES.map((picture) => picture.id);

export function pictureById(id) {
  return COLOR_PICTURES.find((picture) => picture.id === id) || null;
}

export function blankColorProgress() {
  return { pictures: {} };
}

function knownIds() {
  return new Map(COLOR_PICTURES.map((picture) => [picture.id, new Set(picture.regions.map((region) => region.id))]));
}

export function sanitizeColor(raw) {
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

export function loadColor(storage) {
  try {
    return sanitizeColor(JSON.parse(storage.getItem(COLOR_PROGRESS_KEY) || "null"));
  } catch {
    return blankColorProgress();
  }
}

export function saveColor(storage, progress) {
  storage.setItem(COLOR_PROGRESS_KEY, JSON.stringify(sanitizeColor(progress)));
}

function rowFor(progress, pictureId) {
  return progress.pictures[pictureId] || { filled: [], misses: {} };
}

export function recordColorFill(progress, picture, regionId) {
  const row = rowFor(progress, picture.id);
  if (!picture.regions.some((region) => region.id === regionId)) return progress;
  const filled = row.filled.includes(regionId) ? row.filled.slice() : row.filled.concat(regionId);
  const misses = { ...row.misses };
  delete misses[regionId];
  return { pictures: { ...progress.pictures, [picture.id]: { filled, misses } } };
}

export function recordColorMiss(progress, picture, regionId) {
  const row = rowFor(progress, picture.id);
  if (row.filled.includes(regionId)) return progress;
  if (!picture.regions.some((region) => region.id === regionId)) return progress;
  const misses = { ...row.misses, [regionId]: Math.min(9, (row.misses[regionId] || 0) + 1) };
  return { pictures: { ...progress.pictures, [picture.id]: { filled: row.filled.slice(), misses } } };
}

export function colorComplete(progress, picture) {
  const filled = new Set(rowFor(progress, picture.id).filled);
  return picture.regions.every((region) => filled.has(region.id));
}

export function colorMisses(progress, picture, regionId) {
  return rowFor(progress, picture.id).misses[regionId] || 0;
}

export function reconcileColor(progress, doneIds) {
  let next = sanitizeColor(progress);
  let changed = false;
  for (const picture of COLOR_PICTURES) {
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

export function withColorDone(gym, pictureId) {
  const have = new Set([...(gym?.colors?.done || []), pictureId]);
  return { ...gym, colors: { done: COLOR_PICTURE_IDS.filter((id) => have.has(id)) } };
}

// Screen for brushing one dinosaur. Plain DOM, no libraries.

import { playCue } from "./fun.js?v=study13";
import {
  BRUSH_RADIUS,
  PICTURES,
  RANGES,
  groupDots,
  isPictureComplete,
  loadDino,
  loadTapToFill,
  missCount,
  needsHelp,
  reconcileDone,
  recordFill,
  recordMiss,
  saveDino,
  saveTapToFill,
  shouldSnapFill,
} from "./dino-color.js?v=study16";

const SVG_NS = "http://www.w3.org/2000/svg";

let chosen = "";
let selectedId = "";
let openId = "";
let note = "";
let noteKind = "";
let burstId = "";
let wiggleId = "";
let popId = "";
let stroke = null;

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value != null) node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}

function svgEl(name, attrs = {}) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) {
    if (value != null) node.setAttribute(key, String(value));
  }
  return node;
}

export function dinoTapButton(on, onToggle) {
  return el("button", {
    type: "button",
    class: on ? "dino-tap is-on" : "dino-tap",
    "aria-pressed": on ? "true" : "false",
    "data-tap-fill": on ? "on" : "off",
    onClick: onToggle,
  }, on ? "Tap to fill: on" : "Tap to fill: off");
}

export function readDinoTapFill() {
  return loadTapToFill(localStorage);
}

export function writeDinoTapFill(on) {
  saveTapToFill(localStorage, on);
}

function rangesOf(picture) {
  return picture?.ranges || RANGES;
}

function rangeById(picture, id) {
  return rangesOf(picture).find((range) => range.id === id) || rangesOf(picture)[0];
}

function line(picture, key, fallback) {
  const value = picture?.[key];
  return typeof value === "string" && value ? value : fallback;
}

function dinoBook() {
  return {
    load: () => loadDino(localStorage),
    save: (progress) => saveDino(localStorage, progress),
    fill: recordFill,
    miss: recordMiss,
    complete: isPictureComplete,
    misses: missCount,
    reconcile: reconcileDone,
  };
}

function awakeLine(picture) {
  return line(picture, "awake", `${picture.name} is awake!`);
}

function localPoint(svg, event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const local = point.matrixTransform(matrix.inverse());
  return { x: local.x, y: local.y };
}

function samplesFor(path) {
  if (!path.getBBox || !path.isPointInFill) return [];
  let box;
  try {
    box = path.getBBox();
  } catch {
    return [];
  }
  const step = 12;
  const points = [];
  for (let y = box.y + step / 2; y < box.y + box.height; y += step) {
    for (let x = box.x + step / 2; x < box.x + box.width; x += step) {
      try {
        if (path.isPointInFill({ x, y })) points.push({ x, y, hit: false });
      } catch {
        return [];
      }
    }
  }
  return points;
}

function paintNote(root) {
  const node = root.querySelector("[data-dino-note]");
  if (!node) return;
  node.textContent = note;
  node.className = noteKind === "bad" ? "dino-note is-bad" : "dino-note";
}

function fillRegion(ctx, region) {
  if (ctx.filled.has(region.id)) return;
  const progress = ctx.book.fill(ctx.book.load(), ctx.picture, region.id);
  ctx.book.save(progress);
  popId = region.id;
  selectedId = region.id;
  const done = ctx.book.complete(progress, ctx.picture);
  if (done && !ctx.hooks.doneIds.includes(ctx.picture.id)) {
    burstId = ctx.picture.id;
    note = awakeLine(ctx.picture);
    noteKind = "good";
    playCue("party", localStorage);
    ctx.hooks.onDone(ctx.picture.id);
  } else {
    note = done ? awakeLine(ctx.picture) : line(ctx.picture, "nice", "Nice brush!");
    noteKind = "good";
    playCue("right", localStorage);
  }
  ctx.hooks.refresh();
}

function missRegion(ctx, region) {
  ctx.book.save(ctx.book.miss(ctx.book.load(), ctx.picture, region.id));
  wiggleId = region.id;
  selectedId = region.id;
  note = "Try that product again";
  noteKind = "bad";
  playCue("miss", localStorage);
  ctx.hooks.refresh();
}

function addDab(layer, point, color) {
  layer.append(svgEl("circle", {
    cx: point.x.toFixed(1),
    cy: point.y.toFixed(1),
    r: BRUSH_RADIUS,
    fill: color,
    "pointer-events": "none",
  }));
}

function cover(point) {
  const reach = BRUSH_RADIUS * BRUSH_RADIUS;
  for (const sample of stroke.samples) {
    if (sample.hit) continue;
    const dx = sample.x - point.x;
    const dy = sample.y - point.y;
    if (dx * dx + dy * dy <= reach) {
      sample.hit = true;
      stroke.covered += 1;
    }
  }
}

function clearStroke(ctx) {
  stroke = null;
  ctx.brushLayer.replaceChildren();
}

function endStroke(ctx) {
  if (!stroke) return;
  const region = stroke.region;
  const snap = shouldSnapFill({
    covered: stroke.covered,
    total: stroke.samples.length,
    distance: stroke.distance,
  });
  clearStroke(ctx);
  if (snap) fillRegion(ctx, region);
}

function moveStroke(ctx, point) {
  if (!stroke || !point) return;
  const dx = point.x - stroke.last.x;
  const dy = point.y - stroke.last.y;
  const step = Math.hypot(dx, dy);
  if (step < 1.5) return;
  stroke.distance += step;
  stroke.last = point;
  addDab(ctx.brushLayer, point, stroke.color);
  cover(point);
  if (shouldSnapFill({ covered: stroke.covered, total: stroke.samples.length, distance: stroke.distance })) {
    endStroke(ctx);
  }
}

function startStroke(ctx, region, path, event) {
  const range = rangeById(ctx.picture, region.rangeId);
  const point = localPoint(ctx.svg, event);
  if (!point) return;
  ctx.clipPath.setAttribute("d", region.d);
  stroke = {
    pointerId: event.pointerId,
    region,
    color: range.color,
    samples: samplesFor(path),
    covered: 0,
    distance: 0,
    last: point,
  };
  try {
    ctx.svg.setPointerCapture(event.pointerId);
  } catch {
    // The brush still follows moves on the picture.
  }
  note = line(ctx.picture, "brush", "Brush over the brick.");
  noteKind = "";
  paintNote(ctx.root);
}

function onPointerDown(event, ctx) {
  if (event.button != null && event.button !== 0) return;
  if (ctx.done) return;
  const path = event.target?.closest?.("[data-region]");
  if (!path || path.ownerSVGElement !== ctx.svg) return;
  event.preventDefault();
  const region = ctx.picture.regions.find((item) => item.id === path.getAttribute("data-region"));
  if (!region) return;
  selectedId = region.id;
  ctx.root.querySelectorAll(".dino-region.is-picked").forEach((node) => node.classList.remove("is-picked"));
  path.classList.add("is-picked");
  const fact = ctx.root.querySelector("[data-dino-fact]");
  if (fact) fact.textContent = `${region.a} × ${region.b}`;
  if (ctx.filled.has(region.id)) {
    note = "Already colored.";
    noteKind = "";
    paintNote(ctx.root);
    return;
  }
  const help = ctx.root.querySelector("[data-dino-help]");
  if (help && help.getAttribute("data-for") !== region.id) help.remove();
  if (!chosen) {
    note = "Pick a crayon for this fact.";
    noteKind = "";
    paintNote(ctx.root);
    return;
  }
  if (chosen !== region.rangeId) {
    missRegion(ctx, region);
    return;
  }
  if (ctx.hooks.tapToFill) {
    fillRegion(ctx, region);
    return;
  }
  startStroke(ctx, region, path, event);
}

function onPointerMove(event, ctx) {
  if (!stroke || event.pointerId !== stroke.pointerId) return;
  event.preventDefault();
  moveStroke(ctx, localPoint(ctx.svg, event));
}

function onPointerUp(event, ctx) {
  if (!stroke || event.pointerId !== stroke.pointerId) return;
  endStroke(ctx);
}

function addFace(parent, rect, side) {
  const eyeR = Math.min(6.4, rect.w * 0.15);
  const pupil = eyeR * 0.48;
  const y = rect.y + 14;
  const eye = (cx) => {
    parent.append(svgEl("circle", {
      cx, cy: y, r: eyeR, fill: "#fffef8", stroke: "#1d2433", "stroke-width": 1.5, "pointer-events": "none",
    }));
    parent.append(svgEl("circle", {
      cx, cy: y, r: pupil, fill: "#1d2433", class: "dino-pupil", "pointer-events": "none",
    }));
  };
  if (side) eye(rect.x + rect.w * 0.34);
  else {
    eye(rect.x + rect.w * 0.32);
    eye(rect.x + rect.w * 0.68);
  }
  const mouthY = rect.y + 23;
  parent.append(svgEl("path", {
    d: side
      ? `M${rect.x + 6} ${mouthY}Q${rect.x + rect.w * 0.4} ${mouthY + 5} ${rect.x + rect.w * 0.62} ${mouthY}`
      : `M${rect.x + rect.w * 0.28} ${mouthY}Q${rect.x + rect.w * 0.5} ${mouthY + 5} ${rect.x + rect.w * 0.72} ${mouthY}`,
    fill: "none",
    stroke: "#1d2433",
    "stroke-width": 1.7,
    "stroke-linecap": "round",
    "pointer-events": "none",
  }));
}

function brickDecor(parent, rect) {
  parent.append(svgEl("ellipse", {
    cx: rect.x + rect.w / 2,
    cy: rect.y + 8,
    rx: Math.min(9, rect.w * 0.16),
    ry: 5,
    fill: "#fff",
    "fill-opacity": 0.55,
    stroke: "#1d2433",
    "stroke-opacity": 0.2,
    "stroke-width": 1,
    "pointer-events": "none",
  }));
}

function helpBlock(picture, region) {
  const dots = groupDots(region.a, region.b);
  const range = rangeById(picture, region.rangeId);
  const rows = [];
  const dot = dots.each > 10 ? 8 : 11;
  for (let group = 0; group < dots.groups; group += 1) {
    const row = el("span", { class: "dino-dotrow" });
    for (let item = 0; item < dots.each; item += 1) {
      row.append(el("span", { class: "dino-dot", style: `width:${dot}px;height:${dot}px;background:${range.color}` }));
    }
    if (!dots.each) row.append(el("span", { class: "dino-empty" }, "empty"));
    rows.push(row);
  }
  return el("div", { class: "dino-help", "data-dino-help": "true", "data-for": region.id }, [
    el("p", { class: "dino-help-title" }, `${dots.groups} groups of ${dots.each}`),
    el("div", { class: "dino-dots" }, rows),
    el("p", { class: "dino-help-total" }, `${dots.product} is in ${range.label}`),
  ]);
}

function starBurst() {
  return el("span", { class: "star-burst", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map((n) => (
    el("span", { style: `--n:${n}` }, "★")
  )));
}

function drawDecor(parent, item) {
  const common = { "pointer-events": "none" };
  if (item.kind === "circle") {
    parent.append(svgEl("circle", { ...common, cx: item.cx, cy: item.cy, r: item.r, fill: item.fill || "none", stroke: item.stroke || "none", "stroke-width": item.sw || 0 }));
  } else if (item.kind === "ellipse") {
    parent.append(svgEl("ellipse", { ...common, cx: item.cx, cy: item.cy, rx: item.rx, ry: item.ry, fill: item.fill || "none", stroke: item.stroke || "none", "stroke-width": item.sw || 0 }));
  } else if (item.kind === "rect") {
    parent.append(svgEl("rect", { ...common, x: item.x, y: item.y, width: item.width, height: item.height, rx: 4, fill: item.fill || "none", stroke: item.stroke || "none", "stroke-width": item.sw || 0 }));
  } else if (item.d) {
    parent.append(svgEl("path", { ...common, d: item.d, fill: item.fill || "none", stroke: item.stroke || "#1d2433", "stroke-width": item.sw || 3, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  }
}

export function renderDinoStage(hooks) {
  stroke = null;
  const picture = hooks.picture || PICTURES.find((item) => item.id === hooks.pictureId);
  const book = hooks.book || dinoBook();
  if (!picture) return el("section", { class: "card", "data-screen": "dinoplay" }, [el("p", {}, "Pick a picture.")]);
  if (openId !== picture.id) {
    openId = picture.id;
    selectedId = "";
    note = "";
    noteKind = "";
  }
  let progress = book.load();
  const healed = book.reconcile(progress, hooks.doneIds);
  if (healed.changed) {
    progress = healed.progress;
    book.save(progress);
  }
  const done = hooks.doneIds.includes(picture.id) || book.complete(progress, picture);
  const filled = new Set(done ? picture.regions.map((region) => region.id) : (progress.pictures[picture.id]?.filled || []));
  const bursting = burstId === picture.id;
  if (bursting) burstId = "";
  const wiggle = wiggleId;
  wiggleId = "";
  const pop = popId;
  popId = "";
  const selected = picture.regions.find((region) => region.id === selectedId) || null;
  if (!note) {
    if (done) {
      note = awakeLine(picture);
      noteKind = "good";
    } else {
      note = line(picture, "idle", "Tap a brick, then pick its crayon.");
      noteKind = "";
    }
  }

  const sky = svgEl("g", { class: "dino-sky" });
  const actors = svgEl("g", { class: "dino-actors" });
  const labels = svgEl("g", { class: "dino-labels", "pointer-events": "none" });
  for (const region of picture.regions) {
    const colored = filled.has(region.id);
    const range = rangeById(picture, region.rangeId);
    const path = svgEl("path", {
      class: `dino-region${colored ? " is-colored" : ""}${region.id === selectedId ? " is-picked" : ""}${region.id === wiggle ? " is-wiggle" : ""}${region.id === pop ? " is-pop" : ""}`,
      d: region.d,
      fill: colored ? range.color : "#f3ecdf",
      stroke: region.id === selectedId ? "#14509f" : "#2a261f",
      "stroke-width": region.id === selectedId ? 4 : 2.4,
      "stroke-linejoin": "round",
      "data-region": region.id,
      "data-fact": `${region.a}x${region.b}`,
      "data-range": region.rangeId,
      role: "button",
      "aria-label": `${region.a} times ${region.b}`,
    });
    const group = svgEl("g", { class: region.character ? "dino-brick is-character" : "dino-brick" });
    group.append(path);
    if (region.stud) {
      group.append(svgEl("ellipse", {
        cx: region.stud.cx,
        cy: region.stud.cy,
        rx: region.stud.rx,
        ry: region.stud.ry,
        fill: "#fff",
        "fill-opacity": 0.55,
        stroke: "#1d2433",
        "stroke-opacity": 0.25,
        "stroke-width": 1,
        "pointer-events": "none",
      }));
    }
    if (region.shape === "brick") {
      for (const rect of region.rects) {
        const faced = (picture.faces || []).some((face) => face.row === rect.row && face.col === rect.col);
        if (!faced) brickDecor(group, rect);
      }
    }
    (region.character ? actors : sky).append(group);
    const hostW = region.rects?.[0]?.w ?? 84;
    const pillW = Math.min(hostW - (region.rects ? 6 : 0), Math.max(28, region.label.text.length * 7.2));
    const fade = colored && range.fade ? " is-filled" : "";
    labels.append(svgEl("rect", {
      class: `dino-label${fade}`,
      x: region.label.x - pillW / 2,
      y: region.label.y - 8,
      width: pillW,
      height: 14,
      rx: 4,
      fill: "#fffef8",
      "fill-opacity": 0.92,
    }));
    const text = svgEl("text", {
      class: `dino-label${fade}`,
      x: region.label.x,
      y: region.label.y,
      "text-anchor": "middle",
      "dominant-baseline": "middle",
      "font-size": region.label.text.length > 4 ? 9 : 11,
      "font-weight": 800,
      fill: "#1d2433",
      "font-family": "Avenir Next, Trebuchet MS, sans-serif",
    });
    text.textContent = region.label.text;
    labels.append(text);
  }
  const faces = svgEl("g", { class: "dino-faces", "pointer-events": "none" });
  for (const item of picture.decor || []) drawDecor(faces, item);
  for (const face of picture.faces || []) {
    const rect = picture.regions.flatMap((region) => region.rects).find((item) => item.row === face.row && item.col === face.col);
    if (rect) addFace(faces, rect, face.side);
  }
  actors.append(faces);

  const clipShape = svgEl("path", { d: "" });
  const clip = svgEl("clipPath", { id: `dino-clip-${picture.id}`, "clipPathUnits": "userSpaceOnUse" });
  clip.append(clipShape);
  const defs = svgEl("defs");
  defs.append(clip);
  const brushLayer = svgEl("g", { class: "dino-brush", "clip-path": `url(#dino-clip-${picture.id})` });
  const svg = svgEl("svg", {
    class: done ? "dino-sheet is-done is-awake" : "dino-sheet",
    viewBox: picture.viewBox,
    role: "img",
    "aria-label": picture.name,
  });
  svg.append(defs, sky, actors, brushLayer, labels);

  const fraction = picture.regions.length ? filled.size / picture.regions.length : 0;
  const help = selected && !filled.has(selected.id) && needsHelp(book.misses(progress, picture, selected.id))
    ? helpBlock(picture, selected)
    : "";
  const factText = selected ? `${selected.a} × ${selected.b}` : line(picture, "tap", "Tap a brick");
  const root = el("section", { class: "card", "data-screen": "dinoplay", "data-dino-picture": picture.id, "data-dino-done": done ? "true" : "false" }, [
    el("div", { class: "top" }, [
      el("p", { class: "count" }, picture.level),
      el("p", { class: "count" }, `${filled.size} of ${picture.regions.length}`),
    ]),
    el("h1", {}, picture.name),
    el("div", {
      class: "track dino-track",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": String(picture.regions.length),
      "aria-valuenow": String(filled.size),
      "aria-label": line(picture, "meter", "Bricks colored"),
    }, [el("span", { style: `width:${Math.round(fraction * 100)}%` })]),
    el("p", { class: "dino-fact", "data-dino-fact": "true" }, [
      factText,
      bursting ? starBurst() : "",
    ]),
    el("div", { class: "dino-frame" }, [
      svg,
      done ? el("p", { class: "dino-roar" }, line(picture, "roar", "RAWR!")) : "",
    ]),
    el("p", { class: noteKind === "bad" ? "dino-note is-bad" : "dino-note", "data-dino-note": "true", "aria-live": "polite" }, note),
    help,
    el("div", { class: "dino-crayons", role: "group", "aria-label": "Crayons" }, rangesOf(picture).map((range) => el("button", {
      type: "button",
      class: chosen === range.id ? "dino-crayon is-chosen" : "dino-crayon",
      style: `background:${range.color};color:${range.ink}`,
      "aria-pressed": chosen === range.id ? "true" : "false",
      "data-crayon": range.id,
      onClick: () => chooseCrayon(range.id),
    }, range.label))),
    dinoTapButton(hooks.tapToFill, hooks.onToggleTap),
    hooks.badgeNote && bursting ? hooks.badgeNote() : "",
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: hooks.onBack }, "All pictures"),
      el("button", { type: "button", class: "secondary", onClick: hooks.onHome }, "All subjects"),
    ]),
  ]);

  const ctx = { hooks, picture, book, svg, root, brushLayer, clipPath: clipShape, filled, done };
  svg.addEventListener("pointerdown", (event) => onPointerDown(event, ctx), { passive: false });
  svg.addEventListener("pointermove", (event) => onPointerMove(event, ctx), { passive: false });
  svg.addEventListener("pointerup", (event) => onPointerUp(event, ctx));
  svg.addEventListener("pointercancel", (event) => onPointerUp(event, ctx));

  function chooseCrayon(rangeId) {
    chosen = rangeId;
    const region = picture.regions.find((item) => item.id === selectedId);
    if (!region || filled.has(region.id) || done) {
      note = region && filled.has(region.id) ? "Already colored." : line(picture, "pick", "Tap a brick, then brush it.");
      noteKind = "";
      hooks.refresh();
      return;
    }
    if (region.rangeId !== rangeId) {
      missRegion(ctx, region);
      return;
    }
    if (hooks.tapToFill) {
      fillRegion(ctx, region);
      return;
    }
    note = line(picture, "brush", "Brush over the brick.");
    noteKind = "";
    hooks.refresh();
  }

  return root;
}

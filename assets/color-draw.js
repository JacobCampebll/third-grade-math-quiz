// Geometry for original color-by-number pictures. No outside art.

export function round(value) {
  return Math.round(value * 10) / 10;
}

export function poly(points) {
  return { kind: "poly", points: points.map(([x, y]) => [round(x), round(y)]) };
}

export function ellipse(cx, cy, rx, ry = rx) {
  return { kind: "ellipse", cx: round(cx), cy: round(cy), rx: round(rx), ry: round(ry) };
}

export function box(x, y, w, h, radius = 10) {
  return { kind: "box", x: round(x), y: round(y), w: round(w), h: round(h), radius: Math.min(radius, w / 2, h / 2) };
}

export function pathFor(shape) {
  if (shape.kind === "ellipse") {
    const { cx, cy, rx, ry } = shape;
    return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
  }
  if (shape.kind === "box") {
    const { x, y, w, h } = shape;
    const r = Math.min(shape.radius || 0, w / 2, h / 2);
    const right = round(x + w);
    const bottom = round(y + h);
    if (r <= 0) return `M${x} ${y}H${right}V${bottom}H${x}Z`;
    return `M${round(x + r)} ${y}H${round(right - r)}A${r} ${r} 0 0 1 ${right} ${round(y + r)}V${round(bottom - r)}A${r} ${r} 0 0 1 ${round(right - r)} ${bottom}H${round(x + r)}A${r} ${r} 0 0 1 ${x} ${round(bottom - r)}V${round(y + r)}A${r} ${r} 0 0 1 ${round(x + r)} ${y}Z`;
  }
  const [first, ...rest] = shape.points;
  return `M${first[0]} ${first[1]}${rest.map(([x, y]) => `L${x} ${y}`).join("")}Z`;
}

function boxOf(points) {
  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

function shoelace(points) {
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

export function measure(shape) {
  if (shape.kind === "ellipse") {
    return {
      box: { x: shape.cx - shape.rx, y: shape.cy - shape.ry, w: shape.rx * 2, h: shape.ry * 2 },
      area: Math.PI * shape.rx * shape.ry,
      label: [shape.cx, shape.cy],
    };
  }
  if (shape.kind === "box") {
    const r = shape.radius || 0;
    return {
      box: { x: shape.x, y: shape.y, w: shape.w, h: shape.h },
      area: shape.w * shape.h - Math.max(0, (4 - Math.PI) * r * r),
      label: [shape.x + shape.w / 2, shape.y + shape.h / 2],
    };
  }
  const box = boxOf(shape.points);
  const label = shape.points.reduce((sum, point) => [sum[0] + point[0], sum[1] + point[1]], [0, 0]);
  return { box, area: shoelace(shape.points), label: [label[0] / shape.points.length, label[1] / shape.points.length] };
}

function pointInPoly(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    const hit = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

export function contains(shape, x, y) {
  if (shape.kind === "ellipse") {
    const dx = (x - shape.cx) / shape.rx;
    const dy = (y - shape.cy) / shape.ry;
    return dx * dx + dy * dy <= 1;
  }
  if (shape.kind === "box") {
    return x >= shape.x && y >= shape.y && x <= shape.x + shape.w && y <= shape.y + shape.h;
  }
  return pointInPoly(x, y, shape.points);
}

export function circleBand(cx, cy, r, yTop, yBot) {
  const steps = 8;
  const half = (y) => Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const y = yTop + ((yBot - yTop) * i) / steps;
    points.push([cx + half(y), y]);
  }
  for (let i = steps; i >= 0; i -= 1) {
    const y = yTop + ((yBot - yTop) * i) / steps;
    points.push([cx - half(y), y]);
  }
  return poly(points);
}

export function wedge(cx, cy, r, a0, a1) {
  const steps = 8;
  const points = [[cx, cy]];
  for (let i = 0; i <= steps; i += 1) {
    const angle = a0 + ((a1 - a0) * i) / steps;
    points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  return poly(points);
}

export function rotBox(cx, cy, w, h, deg) {
  const angle = (deg * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [
    cx + x * cos - y * sin,
    cy + x * sin + y * cos,
  ]));
}

export function star(cx, cy, outer, inner, n = 5) {
  const points = [];
  for (let i = 0; i < n * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / n;
    points.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
  }
  return poly(points);
}

export function crescent(cx, cy, r, inner, shift) {
  const steps = 12;
  const a0 = -Math.PI * 0.62;
  const sweep = Math.PI * 1.24;
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const angle = a0 + (sweep * i) / steps;
    points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
  }
  for (let i = steps; i >= 0; i -= 1) {
    const angle = a0 + (sweep * i) / steps;
    points.push([cx + shift + inner * Math.cos(angle), cy + inner * Math.sin(angle)]);
  }
  return poly(points);
}

function rectUnion(a, b) {
  const touchH = Math.abs(a.y - b.y) < 0.2 && Math.abs(a.h - b.h) < 0.2 && (Math.abs(a.x + a.w - b.x) < 0.6 || Math.abs(b.x + b.w - a.x) < 0.6);
  const touchV = Math.abs(a.x - b.x) < 0.2 && Math.abs(a.w - b.w) < 0.2 && (Math.abs(a.y + a.h - b.y) < 0.6 || Math.abs(b.y + b.h - a.y) < 0.6);
  if (!touchH && !touchV) return null;
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  const right = Math.max(a.x + a.w, b.x + b.w);
  const bottom = Math.max(a.y + a.h, b.y + b.h);
  return { x, y, w: right - x, h: bottom - y };
}

function shardShape(cell, index) {
  if (cell.w < 52 || cell.h < 52) {
    return poly([[cell.x, cell.y], [cell.x + cell.w, cell.y], [cell.x + cell.w, cell.y + cell.h], [cell.x, cell.y + cell.h]]);
  }
  const inset = 4;
  const x = cell.x + inset;
  const y = cell.y + inset;
  const w = cell.w - inset * 2;
  const h = cell.h - inset * 2;
  const j = (n) => ((index * 13 + n * 7) % 7) - 3;
  return poly([
    [x + j(1), y + j(2)],
    [x + w + j(3), y + j(4)],
    [x + w + j(5), y + h + j(6)],
    [x + j(7), y + h + j(8)],
  ]);
}

export function shardsAround(width, height, blockers, count) {
  if (count <= 0) return [];
  let cols = Math.max(4, Math.round(Math.sqrt(count * (width / height)) * 1.35));
  let rows = Math.max(4, Math.round((count / cols) * 1.35));
  while (width / cols < 48 && cols > 2) cols -= 1;
  while (height / rows < 48 && rows > 2) rows -= 1;
  const cw = width / cols;
  const ch = height / rows;
  let cells = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = col * cw;
      const y = row * ch;
      const cx = x + cw / 2;
      const cy = y + ch / 2;
      if (blockers.some((shape) => contains(shape, cx, cy))) continue;
      cells.push({ x, y, w: cw, h: ch });
    }
  }
  const split = (cell) => {
    if (cell.w >= cell.h && cell.w / 2 >= 40) {
      const left = cell.w / 2;
      return [{ x: cell.x, y: cell.y, w: left, h: cell.h }, { x: cell.x + left, y: cell.y, w: cell.w - left, h: cell.h }];
    }
    if (cell.h / 2 >= 40) {
      const top = cell.h / 2;
      return [{ x: cell.x, y: cell.y, w: cell.w, h: top }, { x: cell.x, y: cell.y + top, w: cell.w, h: cell.h - top }];
    }
    return null;
  };
  let guard = 0;
  while (cells.length < count && guard < 400) {
    guard += 1;
    let index = -1;
    let best = 0;
    cells.forEach((cell, i) => {
      const size = Math.max(cell.w, cell.h);
      if (size > best && split(cell)) {
        best = size;
        index = i;
      }
    });
    if (index < 0) break;
    const [cell] = cells.splice(index, 1);
    cells.push(...split(cell));
  }
  guard = 0;
  while (cells.length > count && guard < 800) {
    guard += 1;
    let pair = null;
    let bestArea = Infinity;
    for (let i = 0; i < cells.length; i += 1) {
      for (let j = i + 1; j < cells.length; j += 1) {
        const merged = rectUnion(cells[i], cells[j]);
        if (!merged) continue;
        const area = cells[i].w * cells[i].h + cells[j].w * cells[j].h;
        if (area < bestArea) {
          bestArea = area;
          pair = { i, j, merged };
        }
      }
    }
    if (!pair) break;
    const next = cells.filter((_, index) => index !== pair.i && index !== pair.j);
    next.push(pair.merged);
    cells = next;
  }
  if (cells.length !== count) {
    throw new Error(`shards ${cells.length} vs ${count}`);
  }
  return cells.map(shardShape);
}

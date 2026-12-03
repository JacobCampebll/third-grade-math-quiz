// The kingdom on the home screen. Stars from the Brain Gym unlock one piece
// at a time. Each piece is a small picture made of bricks: every letter in a
// row is one brick, and a dot is an empty space.

export const KINGDOM_COLS = 60;
export const KINGDOM_ROWS = 22;

export const PIECES = [
  { id: "gate", name: "Castle Gate", stars: 10, x: 27, lift: 0, layer: 2, rows: ["s.ss.s", "ssssss", "sskkss", "sskkss", "sskkss"] },
  { id: "wall-left", name: "West Wall", stars: 30, x: 21, lift: 0, layer: 2, rows: ["s.s.s.", "ssssss", "ssssss", "ssssss"] },
  { id: "wall-right", name: "East Wall", stars: 60, x: 33, lift: 0, layer: 2, rows: [".s.s.s", "ssssss", "ssssss", "ssssss"] },
  { id: "tower-left", name: "West Tower", stars: 100, x: 17, lift: 0, layer: 3, rows: [".rr.", "rrrr", "ssss", "sbbs", "ssss", "ssss", "ssss", "ssss"] },
  { id: "tower-right", name: "East Tower", stars: 150, x: 39, lift: 0, layer: 3, rows: [".rr.", "rrrr", "ssss", "sbbs", "ssss", "ssss", "ssss", "ssss"] },
  { id: "keep", name: "Great Keep", stars: 220, x: 26, lift: 0, layer: 1, rows: ["s.s..s.s", "ssssssss", "ssyssyss", "ssyssyss", "ssssssss", "ssssssss", "ssssssss", "ssssssss", "ssssssss"] },
  { id: "flags", name: "Tower Flags", stars: 300, x: 18, lift: 8, layer: 3, rows: ["kyy..................kyy", "kyy..................kyy", "k....................k"] },
  { id: "tree", name: "Old Oak", stars: 400, x: 10, lift: 0, layer: 2, rows: [".gg.", "gggg", "gggg", ".nn.", ".nn."] },
  { id: "cottage", name: "Cottage", stars: 520, x: 46, lift: 0, layer: 2, rows: ["..rr..", ".rrrr.", "rrrrrr", "wwwwww", "wbwkkw", "wwwkkw"] },
  { id: "garden", name: "Flower Garden", stars: 650, x: 53, lift: 0, layer: 2, rows: ["r.y.p.", "g.g.g."] },
  { id: "dragon", name: "Friendly Dragon", stars: 800, x: 1, lift: 0, layer: 2, rows: [".....gg.", "....gggo", "g..ggg..", "gggggg..", ".g..g..."] },
  { id: "treasure", name: "Treasure Chest", stars: 1000, x: 43, lift: 0, layer: 2, rows: ["yy", "nn"] },
  { id: "crown", name: "Golden Crown", stars: 1250, x: 27, lift: 9, layer: 1, rows: ["y.yy.y", "yyyyyy"] },
  { id: "sun", name: "Golden Sun", stars: 1600, x: 52, lift: 17, layer: 0, rows: [".yy.", "yyyy", "yyyy", ".yy."] },
];

// Trophies for beating the weekly boss. wins is how many wins unlock each one.
export const TROPHIES = [
  { id: "banner", name: "Victory Banner", wins: 1, x: 14, lift: 0, layer: 2, rows: ["kpp", "kpp", "k..", "k..", "k..", "k.."] },
  { id: "balloon", name: "Hot-Air Balloon", wins: 2, x: 36, lift: 13, layer: 0, rows: [".rr.", "ryyr", "ryyr", ".rr.", "....", ".nn."] },
  { id: "rainbow", name: "Rainbow", wins: 3, x: 2, lift: 13, layer: 0, rows: ["..rrrr..", ".roooor.", "roy..yor", "ro....or"] },
  { id: "comet", name: "Comet", wins: 4, x: 20, lift: 17, layer: 0, rows: ["...yy", "yyyyy", "...yy"] },
  { id: "gold-dragon", name: "Golden Dragon", wins: 5, x: 42, lift: 12, layer: 0, rows: ["y....yy.", ".yy.yyyo", "..yyyy..", "...yy..."] },
];

export function kingdomFor(stars, wins = 0) {
  const count = Math.max(0, Math.floor(Number(stars)) || 0);
  const won = Math.max(0, Math.floor(Number(wins)) || 0);
  const built = [...PIECES.filter((piece) => count >= piece.stars), ...TROPHIES.filter((piece) => won >= piece.wins)];
  const next = PIECES.find((piece) => count < piece.stars) || null;
  return { built, next, toGo: next ? next.stars - count : 0, total: PIECES.length + TROPHIES.length };
}

// Pieces unlocked on the way from one star count (and boss win count) to a higher one.
export function newPieces(before, after, winsBefore = 0, winsAfter = 0) {
  return [
    ...PIECES.filter((piece) => before < piece.stars && after >= piece.stars),
    ...TROPHIES.filter((piece) => winsBefore < piece.wins && winsAfter >= piece.wins),
  ];
}

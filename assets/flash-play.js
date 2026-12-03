// One flash card at a time. Question side, then a flip to the answer.

import { playCue } from "./fun.js?v=study13";
import {
  arrayCells,
  choiceList,
  prettyMath,
  repeatedGroups,
} from "./flashcards.js?v=study18";

const SVG_NS = "http://www.w3.org/2000/svg";
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "x", "0", "=", "Delete"];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value != null && value !== false) node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  return node;
}

function svgEl(name, attrs = {}) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function starBurst() {
  return el("span", { class: "star-burst", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map((n) => (
    el("span", { style: `--n:${n}` }, "★")
  )));
}

function cellSize(card, small) {
  const maxW = small ? 240 : 560;
  const maxH = small ? 72 : 148;
  const gap = small ? 3 : 4;
  const byW = (maxW - Math.max(0, card.cols - 1) * gap) / card.cols;
  const byH = (maxH - Math.max(0, card.rows - 1) * gap) / card.rows;
  return Math.max(8, Math.floor(Math.min(small ? 16 : 36, byW, byH)));
}

export function arrayFigure(card, small) {
  const cells = arrayCells(card);
  const size = cellSize(card, small);
  const gap = small ? 3 : 4;
  const width = card.cols * size + Math.max(0, card.cols - 1) * gap;
  const height = card.rows * size + Math.max(0, card.rows - 1) * gap;
  const svg = svgEl("svg", {
    class: small ? "flash-array is-small" : "flash-array",
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": `${card.rows} rows of ${card.cols} squares`,
  });
  for (const cell of cells) {
    const x = cell.col * (size + gap);
    const y = cell.row * (size + gap);
    svg.append(svgEl("rect", {
      x, y, width: size, height: size, rx: 3,
      fill: "#fffdf8", stroke: "#1d2433", "stroke-width": small ? 1.4 : 2,
    }));
  }
  return el("div", { class: "flash-array-wrap", "data-array-cells": String(cells.length) }, [svg]);
}

function groupsFigure(card) {
  const groups = repeatedGroups(card);
  if (!groups) return "";
  const dot = Math.max(6, Math.min(11, Math.floor(70 / Math.max(1, groups.groups)) - 2));
  const rows = [];
  for (let group = 0; group < groups.groups; group += 1) {
    const row = el("span", { class: "dino-dotrow" });
    for (let item = 0; item < groups.each; item += 1) {
      row.append(el("span", { class: "dino-dot", style: `width:${dot}px;height:${dot}px;background:#2478e6` }));
    }
    rows.push(row);
  }
  return el("div", { class: "flash-groups", "data-groups": String(groups.groups), "data-each": String(groups.each) }, [
    el("p", { class: "flash-groups-title" }, `${groups.groups} groups of ${groups.each}`),
    el("div", { class: "dino-dots" }, rows),
  ]);
}

function splitPrompt(card, deck) {
  if (deck.kind === "array") return { small: card.q, big: "" };
  if (deck.kind === "equation" && card.addition) {
    return { small: "Write a multiplication equation. Then find the product.", big: `${card.addition.split("+").join(" + ")} =` };
  }
  if (deck.kind === "truefalse") return { small: "True or false?", big: prettyMath(card.statement) };
  const dot = card.q.indexOf(". ");
  if (dot > 0) return { small: card.q.slice(0, dot + 1), big: card.q.slice(dot + 2) };
  return { small: card.q, big: "" };
}

function bigAnswer(card) {
  const match = /^(\d+)x(\d+)=(\d+)$/.exec(card.a);
  return match ? match[3] : prettyMath(card.a);
}

function factLine(card) {
  if (String(card.a).includes("x") && String(card.a).includes("=")) return prettyMath(card.a);
  if (card.statement) return prettyMath(card.statement);
  const filled = card.q.replaceAll("___", card.a).replaceAll("__", card.a);
  const equation = filled.match(/[\d_]+\s*[×x]\s*[\d_]+\s*=\s*[\d_]+/);
  return equation ? equation[0].replaceAll("_", card.a) : filled;
}

function headerFor(deck, card, front) {
  if (!front) return ["ANSWER", "MULTIPLICATION"];
  if (deck.kind === "array") return ["FIND THE PRODUCT", "ARRAYS"];
  if (deck.kind === "equation") return ["FIND THE PRODUCT", "REPEATED ADDITION"];
  if (deck.kind === "truefalse") return ["TRUE OR FALSE", "MULTIPLICATION"];
  if (card.blank === "factor") return ["FIND THE FACTOR", "MULTIPLICATION"];
  if (card.blank === "product") return ["FIND THE MISSING NUMBER", "MULTIPLICATION"];
  return ["FIND THE PRODUCT", "MULTIPLICATION"];
}

function indexFace(card, deck, side, run, number, total) {
  const front = side === "front";
  const prompt = splitPrompt(card, deck);
  const [left, right] = headerFor(deck, card, front);
  const kids = [
    el("div", { class: "flash-tab" }, `Flash Card ${number} of ${total}`),
    el("div", { class: "flash-hdr" }, [el("span", {}, left), el("span", {}, right)]),
    el("div", { class: "flash-lines" }),
    el("div", { class: "flash-curl", "aria-hidden": "true" }),
  ];
  if (front) {
    const body = [el("p", { class: prompt.big.length > 22 ? "flash-ink is-long" : "flash-ink" }, prompt.small)];
    if (prompt.big) body.push(el("p", { class: prompt.big.length > 16 ? "flash-eq is-long" : "flash-eq" }, prompt.big));
    if (deck.kind === "array") body.push(arrayFigure(card, false));
    kids.push(el("div", { class: "flash-body" }, body));
  } else {
    const ok = run.result?.ok;
    const shown = bigAnswer(card);
    kids.push(el("p", { class: "flash-big" }, shown));
    kids.push(el("p", { class: "flash-fact" }, factLine(card)));
    kids.push(el("p", {
      class: ok ? "flash-stamp is-ok" : "flash-stamp is-no",
      "data-flash-verdict": ok ? "right" : "wrong",
    }, ok ? "Correct!" : `Not quite, it's ${shown}`));
    if (run.result?.kind === "product") {
      kids.push(el("p", { class: "flash-note" }, `${equationProduct(card)} is the product. The equation is ${prettyMath(card.a)}.`));
    }
    if (deck.kind === "truefalse" && card.a === "False") kids.push(el("p", { class: "flash-note" }, `A true value is ${card.why}.`));
    if (deck.kind === "equation") kids.push(groupsFigure(card));
    if (deck.kind === "array") kids.push(arrayFigure(card, true));
    if (run.done) kids.push(el("p", { class: "flash-note" }, ["Deck complete!", starBurst()]));
    kids.push(el("p", { class: "flash-next-hint" }, "Next card"));
  }
  return el("div", { class: `flash-face ${front ? "front" : "back"}`, "data-flash-side": front ? "question" : "answer" }, kids);
}

function starPop() {
  const spots = [[-70, -20], [70, -30], [-40, 50], [50, 46], [0, -60], [90, 10], [-90, 16], [20, 64]];
  return el("div", { class: "flash-stars", "aria-hidden": "true" }, spots.map(([x, y], index) => (
    el("span", { style: `--x:${x}px;--y:${y}px;--d:${index * 20}ms` })
  )));
}

function equationProduct(card) {
  const match = /^(\d+)x(\d+)=(\d+)$/.exec(card.a);
  return match ? match[3] : card.a;
}

function pad(run, onKey, onSubmit) {
  return el("div", { class: "flash-pad", "data-flash-pad": "true" }, [
    el("p", { class: "flash-draft", "data-flash-draft": "true", "aria-live": "polite" }, run.draft ? prettyMath(run.draft) : " "),
    el("div", { class: "flash-keys" }, KEYS.map((key) => el("button", {
      type: "button",
      class: "flash-key",
      "data-key": key,
      onClick: () => onKey(key),
    }, key))),
    el("button", { type: "button", class: "primary flash-check", "data-flash-submit": "true", onClick: onSubmit }, "Check"),
  ]);
}

function brickChoices(labels, picked, done, onChoice) {
  return el("div", { class: done ? "flash-bricks is-done" : "flash-bricks", "data-flash-choices": "true" }, labels.map((choice, index) => el("button", {
    type: "button",
    class: `flash-brick brick-${index % 4}${picked === choice ? " is-picked" : ""}`,
    "data-choice": choice,
    "data-bool": choice === "True" || choice === "False" ? choice : null,
    disabled: done ? "true" : null,
    onClick: () => onChoice(choice),
  }, prettyMath(choice))));
}

export function renderFlashDecks(hooks) {
  const tones = ["yellow", "blue", "green", "red", "purple"];
  return el("section", { class: "card", "data-screen": "flash" }, [
    el("p", { class: "eyebrow" }, "Flash Cards"),
    el("h1", {}, "Pick a deck"),
    el("p", {}, "One card at a time. Flip it to see the answer."),
    el("button", {
      type: "button",
      class: hooks.pick ? "dino-tap is-on" : "dino-tap",
      "aria-pressed": hooks.pick ? "true" : "false",
      "data-flash-pick": hooks.pick ? "on" : "off",
      onClick: hooks.onTogglePick,
    }, hooks.pick ? "Pick it: on" : "Pick it: off"),
    el("div", { class: "cards" }, hooks.decks.map((deck, index) => {
      const row = hooks.saved.decks[deck.id];
      const mastered = row?.mastered.length || 0;
      return el("button", {
        type: "button",
        class: `subject brick tone-${tones[index]}`,
        "data-flash-deck": deck.id,
        onClick: () => hooks.onOpen(deck.id),
      }, [
        el("span", { class: "tile-text" }, [
          el("span", { class: "subject-fun" }, mastered ? `${mastered} of ${deck.cards.length} mastered` : `${deck.cards.length} cards`),
          el("span", { class: "subject-name" }, deck.name),
          el("span", { class: "subject-note" }, row?.best ? `Best first try: ${row.best}` : deck.tease),
        ]),
      ]);
    })),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: hooks.onHome }, "All subjects"),
    ]),
  ]);
}

export function renderFlashCard(hooks) {
  const { deck, card, run } = hooks;
  if (!deck || !card) return el("section", { class: "card", "data-screen": "flashplay" }, [el("p", {}, "Pick a deck.")]);
  const total = deck.cards.length;
  const doneCount = run.cleared.length;
  const number = Math.max(1, deck.cards.findIndex((item) => item.id === card.id) + 1);
  const flipped = run.phase === "answer";
  const playFlip = flipped && !run.flipSeen;
  if (playFlip) run.flipSeen = true;
  const asking = !flipped;
  const showPad = (asking && deck.kind !== "truefalse" && !hooks.pick) || (asking && run.fixing);
  const showChoices = asking && !run.fixing && (deck.kind === "truefalse" || hooks.pick);
  const choiceLabels = deck.kind === "truefalse" ? ["True", "False"] : choiceList(card);
  let cardClass = "flash-card";
  if (run.fresh && asking) cardClass += " is-fresh";
  if (playFlip) cardClass += " is-animating";
  else if (flipped) cardClass += " is-settled";
  return el("section", { class: "card flash-play", "data-screen": "flashplay", "data-flash-deck": deck.id, "data-flash-card": card.id, "data-flash-phase": run.phase }, [
    el("div", { class: "top" }, [
      el("p", { class: "count" }, deck.name),
      el("p", { class: "count" }, `${doneCount} of ${total}`),
    ]),
    el("div", { class: "track flash-progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(total), "aria-valuenow": String(doneCount), "aria-label": "Cards cleared" }, [
      el("span", { style: `width:${doneCount ? Math.max(8, Math.round((doneCount / total) * 100)) : 0}%` }),
    ]),
    el("div", { class: "flash-scene" }, [
      el("div", { class: playFlip ? "flash-shadow is-lift" : "flash-shadow" }),
      el("div", { class: cardClass }, [
        indexFace(card, deck, "front", run, number, total),
        indexFace(card, deck, "back", run, number, total),
        playFlip && run.result?.ok ? starPop() : "",
      ]),
    ]),
    showChoices ? brickChoices(choiceLabels, run.picked, false, deck.kind === "truefalse" ? hooks.onBool : hooks.onChoice) : "",
    flipped && run.picked && (deck.kind === "truefalse" || hooks.pick) ? brickChoices(choiceLabels, run.picked, true, () => {}) : "",
    asking && run.fixing ? el("p", { class: "flash-note" }, "False is right. You can write a true equation, or just flip.") : "",
    showPad ? pad(run, hooks.onKey, run.fixing ? hooks.onFixCheck : hooks.onSubmit) : "",
    asking && run.fixing ? el("button", { type: "button", class: "secondary", "data-flash-skip": "true", onClick: hooks.onSkipFix }, "Just flip") : "",
    flipped ? el("div", { class: "stack" }, [
      el("button", { type: "button", class: "primary", "data-flash-next": "true", onClick: hooks.onNext }, run.done ? "All decks" : "Next card"),
    ]) : "",
    el("div", { class: "stack" }, [
      hooks.pickToggle && deck.kind !== "truefalse" ? el("button", {
        type: "button",
        class: hooks.pick ? "dino-tap is-on" : "dino-tap",
        "data-flash-pick": hooks.pick ? "on" : "off",
        onClick: hooks.onTogglePick,
      }, hooks.pick ? "Pick it: on" : "Pick it: off") : "",
      el("button", { type: "button", class: "secondary", onClick: hooks.onBack }, "All decks"),
      el("button", { type: "button", class: "secondary", onClick: hooks.onHome }, "All subjects"),
    ]),
  ]);
}

export function cueFor(result, done) {
  if (!result) return;
  if (done && result.ok) playCue("party", localStorage);
  else playCue(result.ok ? "right" : "miss", localStorage);
}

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

export function arrayFigure(card, small) {
  const cells = arrayCells(card);
  const size = small ? 18 : 28;
  const gap = small ? 4 : 6;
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
  const dot = groups.each > 8 ? 10 : 14;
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

function face(card, deck, side, run) {
  const front = side === "front";
  const answer = prettyMath(card.a);
  const kids = [
    el("p", { class: "flash-prompt" }, card.q),
    deck.kind === "array" ? arrayFigure(card, !front) : "",
  ];
  if (!front) {
    kids.push(el("p", { class: run.result?.ok ? "flash-verdict is-right" : "flash-verdict is-miss", "data-flash-verdict": run.result?.ok ? "right" : "wrong" }, run.result?.ok ? "Check" : "Not quite"));
    kids.push(el("p", { class: "flash-answer" }, answer));
    if (run.result?.kind === "product") {
      kids.push(el("p", { class: "flash-nudge" }, `${equationProduct(card)} is the product. The equation is ${answer}.`));
    }
    if (deck.kind === "truefalse" && card.a === "False") {
      kids.push(el("p", { class: "flash-nudge" }, `A true value is ${card.why}.`));
    }
    if (deck.kind === "equation") kids.push(groupsFigure(card));
    if (run.done) kids.push(el("p", { class: "flash-done" }, ["Deck complete!", starBurst()]));
  }
  return el("div", { class: `flash-side ${front ? "front" : "back"}`, "data-flash-side": front ? "question" : "answer" }, kids);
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

function choices(card, onChoice) {
  return el("div", { class: "stack", "data-flash-choices": "true" }, choiceList(card).map((choice) => el("button", {
    type: "button",
    class: "secondary flash-choice",
    "data-choice": choice,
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
  const flipped = run.phase === "answer";
  const asking = !flipped;
  const showPad = asking && deck.kind !== "truefalse" && !hooks.pick;
  const showChoices = asking && deck.kind !== "truefalse" && hooks.pick;
  const showFix = asking && run.fixing;
  return el("section", { class: "card", "data-screen": "flashplay", "data-flash-deck": deck.id, "data-flash-card": card.id, "data-flash-phase": run.phase }, [
    el("div", { class: "top" }, [
      el("p", { class: "count" }, deck.name),
      el("p", { class: "count" }, `${doneCount} of ${total}`),
    ]),
    el("div", { class: "track", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(total), "aria-valuenow": String(doneCount), "aria-label": "Cards cleared" }, [
      el("span", { style: `width:${Math.round((doneCount / total) * 100)}%` }),
    ]),
    el("div", { class: "flash-stage" }, [
      el("div", { class: flipped ? "flash-flip is-flipped" : "flash-flip" }, [
        face(card, deck, "front", run),
        face(card, deck, "back", run),
      ]),
    ]),
    asking && deck.kind === "truefalse" && !run.fixing ? el("div", { class: "flash-bool" }, [
      el("button", { type: "button", class: "primary flash-bool-btn", "data-bool": "True", onClick: () => hooks.onBool("True") }, "True"),
      el("button", { type: "button", class: "secondary flash-bool-btn", "data-bool": "False", onClick: () => hooks.onBool("False") }, "False"),
    ]) : "",
    showFix ? el("div", { "data-flash-fix": "true" }, [
      el("p", { class: "flash-nudge" }, "False is right. You can write a true equation, or just flip."),
      pad(run, hooks.onKey, hooks.onFixCheck),
      el("button", { type: "button", class: "secondary", "data-flash-skip": "true", onClick: hooks.onSkipFix }, "Just flip"),
    ]) : "",
    showPad ? pad(run, hooks.onKey, hooks.onSubmit) : "",
    showChoices ? choices(card, hooks.onChoice) : "",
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

// Bible study cards. Same index-card flip as Flash Cards, with Bible answers.

import { playCue } from "./fun.js?v=study13";
import { cardPlace } from "./bible.js?v=study22";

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

function starBurst() {
  return el("span", { class: "star-burst", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map((n) => (
    el("span", { style: `--n:${n}` }, "★")
  )));
}

function starPop() {
  const spots = [[-70, -20], [70, -30], [-40, 50], [50, 46], [0, -60], [90, 10], [-90, 16], [20, 64]];
  return el("div", { class: "flash-stars", "aria-hidden": "true" }, spots.map(([x, y], index) => (
    el("span", { style: `--x:${x}px;--y:${y}px;--d:${index * 20}ms` })
  )));
}

function studyCopy(hooks) {
  return {
    subject: hooks.subject || "Bible",
    mark: hooks.mark || "BIBLE",
    cardNoun: hooks.cardNoun || "Bible Card",
    doneLabel: hooks.doneLabel || "Bible",
    prefix: hooks.prefix || "bible",
    screen: hooks.screen || "bible",
    playScreen: hooks.playScreen || "bibleplay",
  };
}

function headerFor(card, front, mark) {
  if (!front) return ["ANSWER", mark];
  if (card.type === "true-false") return ["TRUE OR FALSE", mark];
  if (card.type === "order") return ["PUT IN ORDER", mark];
  if (card.mode === "pick") return ["PICK ONE", mark];
  if (card.type === "fill-in") return ["FILL IN THE BLANK", mark];
  return ["YOUR ANSWER", mark];
}

function indexFace(card, side, run, number, total, copy) {
  const front = side === "front";
  const [left, right] = headerFor(card, front, copy.mark);
  const kids = [
    el("div", { class: "flash-tab" }, `${copy.cardNoun} ${number} of ${total}`),
    el("div", { class: "flash-hdr" }, [el("span", {}, left), el("span", {}, right)]),
    el("div", { class: "flash-lines" }),
    el("div", { class: "flash-curl", "aria-hidden": "true" }),
  ];
  if (front) {
    const body = [
      el("p", { class: card.q.length > 90 ? "flash-ink is-long" : "flash-ink" }, card.q),
    ];
    if (card.hint) body.push(el("p", { class: "study-hint", "data-study-hint": "true" }, card.hint));
    kids.push(el("div", { class: "flash-body bible-body" }, body));
  } else if (run.phase === "answer") {
    const ok = run.result?.ok;
    const shown = String(card.a);
    const verdict = ok ? "Correct!" : (shown.length > 160 ? "Not quite" : `Not quite, it's ${shown}`);
    const typed = String(run.picked ?? "").replace(/\s+/g, " ").trim();
    const short = typed.length > 40 ? `${typed.slice(0, 40)}...` : typed;
    const body = [
      el("p", { class: shown.length > 160 ? "bible-answer is-long" : "bible-answer" }, shown),
    ];
    if (!ok && short) body.push(el("p", { class: "study-yours", "data-study-yours": "true" }, `You put ${short}`));
    body.push(el("p", {
      class: ok ? "flash-stamp bible-stamp is-ok" : "flash-stamp bible-stamp is-no",
      [`data-${copy.prefix}-verdict`]: ok ? "right" : "wrong",
      "data-bible-verdict": copy.prefix === "bible" ? (ok ? "right" : "wrong") : null,
    }, verdict));
    if (card.explain) body.push(el("p", { class: "study-explain", "data-study-explain": "true" }, card.explain));
    kids.push(el("div", { class: "flash-body bible-body" }, body));
    if (run.done) kids.push(el("p", { class: "flash-note" }, ["Deck complete!", starBurst()]));
  }
  return el("div", { class: `flash-face ${front ? "front" : "back"}`, [`data-${copy.prefix}-side`]: front ? "question" : "answer" }, kids);
}

function brickChoices(labels, picked, done, onChoice, prefix) {
  const stacked = labels.some((choice) => String(choice).length > 80);
  const classes = `${done ? "flash-bricks is-done" : "flash-bricks"}${stacked ? " is-stack" : ""}`;
  return el("div", { class: classes, [`data-${prefix}-choices`]: "true", "data-bible-choices": prefix === "bible" ? "true" : null }, labels.map((choice, index) => el("button", {
    type: "button",
    class: `flash-brick brick-${index % 4}${picked === choice ? " is-picked" : ""}`,
    "data-choice": choice,
    "data-bool": choice === "True" || choice === "False" ? choice : null,
    disabled: done ? "true" : null,
    onClick: () => onChoice(choice),
  }, choice)));
}

function movePart(run, from, index, to) {
  const source = from === "bank" ? run.bank : run.built;
  const text = source[index];
  if (text == null) return;
  source.splice(index, 1);
  (to === "bank" ? run.bank : run.built).push(text);
}

function wireDrag(node, payload, onDrop, prefix) {
  node.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const startX = event.clientX;
    const startY = event.clientY;
    let moved = false;
    node.setPointerCapture?.(event.pointerId);
    const move = (ev) => {
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 10) moved = true;
    };
    const up = (ev) => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
      if (!moved) return;
      node.dataset.suppress = "1";
      const hit = document.elementFromPoint(ev.clientX, ev.clientY);
      const zone = hit?.closest?.(`[data-${prefix}-drop]`);
      if (zone) onDrop(payload, zone.getAttribute(`data-${prefix}-drop`));
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
  });
}

function orderBoard(run, onChange, onSubmit, prefix) {
  const ready = run.built.length === (run.built.length + run.bank.length) && run.built.length > 0;
  const built = el("div", { class: "bible-slots", [`data-${prefix}-drop`]: "built", [`data-${prefix}-order`]: "true" }, [
    el("p", { class: "bible-order-label" }, "Your order"),
    run.built.length
      ? ""
      : el("p", { class: "bible-order-hint" }, "Tap the parts in order. You can also drag them here."),
    ...run.built.map((part, index) => {
      const button = el("button", {
        type: "button",
        class: "bible-part is-placed",
        [`data-${prefix}-placed`]: String(index),
        onClick: () => {
          if (button.dataset.suppress === "1") {
            delete button.dataset.suppress;
            return;
          }
          movePart(run, "built", index, "bank");
          onChange();
        },
      }, `${index + 1}. ${part}`);
      wireDrag(button, { from: "built", index }, (payload, zone) => {
        if (zone === "bank") {
          movePart(run, payload.from, payload.index, "bank");
          onChange();
        }
      }, prefix);
      return button;
    }),
  ]);
  const bank = el("div", { class: "bible-bank", [`data-${prefix}-drop`]: "bank", [`data-${prefix}-bank`]: "true" }, [
    el("p", { class: "bible-order-label" }, "Parts"),
    ...run.bank.map((part, index) => {
      const button = el("button", {
        type: "button",
        class: "bible-part",
        [`data-${prefix}-part`]: part,
        onClick: () => {
          if (button.dataset.suppress === "1") {
            delete button.dataset.suppress;
            return;
          }
          movePart(run, "bank", index, "built");
          onChange();
        },
      }, part);
      wireDrag(button, { from: "bank", index }, (payload, zone) => {
        if (zone === "built") {
          movePart(run, payload.from, payload.index, "built");
          onChange();
        }
      }, prefix);
      return button;
    }),
  ]);
  return el("div", { class: "bible-order" }, [
    built,
    bank,
    el("button", {
      type: "button",
      class: "primary",
      [`data-${prefix}-submit`]: "order",
      disabled: ready ? null : "true",
      onClick: onSubmit,
    }, "Check order"),
  ]);
}

function typeField(run, card, onSubmit, prefix) {
  const inputId = `${prefix}-answer`;
  const long = card?.long === true;
  const shared = {
    id: inputId,
    class: long ? "bible-type is-long" : "bible-type",
    value: run.draft || "",
    autocapitalize: "off",
    autocomplete: "off",
    autocorrect: "off",
    spellcheck: "false",
    enterkeyhint: "done",
    inputmode: "text",
    "aria-label": "Type your answer",
    "data-study-input": "true",
    "data-bible-input": prefix === "bible" ? "true" : null,
    [`data-${prefix}-input`]: "true",
    onInput: (event) => { run.draft = event.target.value; },
    onKeydown: (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        onSubmit();
      }
    },
  };
  const field = long
    ? el("textarea", { ...shared, value: null, rows: "5" }, [run.draft || ""])
    : el("input", { ...shared, type: "text" });
  return el("div", { class: "bible-typebox" }, [
    el("label", { class: "bible-order-label", for: inputId }, "Type your answer"),
    field,
    el("button", { type: "button", class: "primary", [`data-${prefix}-submit`]: "type", onClick: onSubmit }, "Check"),
  ]);
}

function studyPad(run, onKey, onSubmit) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "spacer", "0", "delete"];
  return el("div", { class: "study-pad", "data-study-pad": "true" }, [
    el("p", { class: "flash-draft", "data-study-draft": "true", "aria-live": "polite" }, run.draft || " "),
    el("div", { class: "keypad" }, keys.map((key) => (
      key === "spacer"
        ? el("span", { "aria-hidden": "true" })
        : el("button", {
          type: "button",
          class: key === "delete" ? "key ghost" : "key",
          "data-study-key": key,
          "aria-label": key === "delete" ? "Delete" : null,
          onClick: () => onKey(key),
        }, key === "delete" ? "Delete" : key)
    ))),
    el("button", { type: "button", class: "primary", "data-study-submit": "type", onClick: onSubmit }, "Check"),
  ]);
}

export function renderBibleMenu(hooks) {
  const copy = studyCopy(hooks);
  const deck = hooks.deck;
  const row = hooks.saved.decks[deck.id];
  const mastered = row?.mastered.length || 0;
  return el("section", { class: "card", "data-screen": copy.screen }, [
    el("p", { class: "eyebrow" }, copy.subject),
    el("h1", { class: "bible-title" }, deck.title),
    el("p", { class: "lede", "data-date-placeholder": hooks.datePlaceholder ? "true" : null }, deck.when),
    el("p", {}, "One card at a time. These are original practice questions."),
    el("button", {
      type: "button",
      class: hooks.pick ? "dino-tap is-on" : "dino-tap",
      "aria-pressed": hooks.pick ? "true" : "false",
      [`data-${copy.prefix}-pick`]: hooks.pick ? "on" : "off",
      onClick: hooks.onTogglePick,
    }, hooks.pick ? "Pick it: on" : "Pick it: off"),
    el("div", { class: "cards" }, [
      el("button", {
        type: "button",
        class: `subject brick tone-${hooks.tone || "purple"} bible-deck study-deck`,
        [`data-${copy.prefix}-deck`]: deck.id,
        onClick: hooks.onOpen,
      }, [
        el("span", { class: "tile-text" }, [
          el("span", { class: "subject-fun" }, mastered ? `${mastered} of ${deck.cards.length} mastered` : `${deck.cards.length} cards`),
          el("span", { class: "subject-name" }, deck.title),
          el("span", { class: "subject-note" }, row?.best ? `Best first try: ${row.best}` : deck.when),
        ]),
      ]),
    ]),
    el("div", { class: "stack" }, [
      el("button", { type: "button", class: "secondary", onClick: hooks.onHome }, "All subjects"),
    ]),
  ]);
}

export function renderBibleCard(hooks) {
  const copy = studyCopy(hooks);
  const { deck, card, run } = hooks;
  if (!deck || !card) return el("section", { class: "card", "data-screen": copy.playScreen }, [el("p", {}, "Pick the deck.")]);
  const { number, total } = cardPlace(deck, card.id);
  const flipped = run.phase === "answer";
  const playFlip = flipped && !run.flipSeen;
  if (playFlip) run.flipSeen = true;
  const asking = !flipped;
  const showChoices = asking && (run.mode === "bool" || run.mode === "pick");
  const showType = asking && run.mode === "type" && hooks.pad !== "number";
  const showPad = asking && run.mode === "type" && hooks.pad === "number";
  const showOrder = asking && run.mode === "order";
  let cardClass = "flash-card";
  if (run.fresh && asking) cardClass += " is-fresh";
  if (playFlip) cardClass += " is-animating";
  else if (flipped) cardClass += " is-settled";
  return el("section", {
    class: "card flash-play bible-play study-play",
    "data-screen": copy.playScreen,
    [`data-${copy.prefix}-deck`]: deck.id,
    [`data-${copy.prefix}-card`]: String(card.id),
    [`data-${copy.prefix}-phase`]: run.phase,
    [`data-${copy.prefix}-mode`]: run.mode,
  }, [
    el("div", { class: "top" }, [
      el("p", { class: "count" }, deck.title),
      el("p", { class: "count", [`data-${copy.prefix}-count`]: "true" }, `${number} of ${total}`),
    ]),
    el("div", {
      class: "track flash-progress",
      role: "progressbar",
      "aria-valuemin": "1",
      "aria-valuemax": String(total),
      "aria-valuenow": String(number),
      "aria-label": `${copy.cardNoun} ${number} of ${total}`,
    }, [
      el("span", { style: `width:${Math.round((number / total) * 100)}%` }),
    ]),
    el("div", { class: "flash-scene bible-scene" }, [
      el("div", { class: playFlip ? "flash-shadow is-lift" : "flash-shadow" }),
      el("div", { class: cardClass }, [
        indexFace(card, "front", run, number, total, copy),
        indexFace(card, "back", run, number, total, copy),
        playFlip && run.result?.ok ? starPop() : "",
      ]),
    ]),
    showChoices ? brickChoices(run.choices, run.picked, false, run.mode === "bool" ? hooks.onBool : hooks.onChoice, copy.prefix) : "",
    flipped && run.picked && (run.mode === "bool" || run.mode === "pick") ? brickChoices(run.choices, run.picked, true, () => {}, copy.prefix) : "",
    showType ? typeField(run, card, hooks.onSubmit, copy.prefix) : "",
    showPad ? studyPad(run, hooks.onKey, hooks.onSubmit) : "",
    showOrder ? orderBoard(run, hooks.onOrderChange, hooks.onOrderSubmit, copy.prefix) : "",
    flipped ? el("div", { class: "stack" }, [
      el("button", { type: "button", class: "primary", [`data-${copy.prefix}-next`]: "true", onClick: hooks.onNext }, run.done ? copy.doneLabel : "Next card"),
    ]) : "",
    el("div", { class: "stack" }, [
      card.type !== "true-false" ? el("button", {
        type: "button",
        class: hooks.pick ? "dino-tap is-on" : "dino-tap",
        [`data-${copy.prefix}-pick`]: hooks.pick ? "on" : "off",
        onClick: hooks.onTogglePick,
      }, hooks.pick ? "Pick it: on" : "Pick it: off") : "",
      el("button", { type: "button", class: "secondary", onClick: hooks.onBack }, copy.doneLabel),
      el("button", { type: "button", class: "secondary", onClick: hooks.onHome }, "All subjects"),
    ]),
  ]);
}

export function cueBible(result, done) {
  if (!result) return;
  if (done && result.ok) playCue("party", localStorage);
  else playCue(result.ok ? "right" : "miss", localStorage);
}

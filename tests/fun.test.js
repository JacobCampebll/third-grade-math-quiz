import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { playCue, SOUND_PREF_KEY, soundsEnabled, writeSoundPref } from "../assets/fun.js";

function memory(data = {}) {
  return {
    data,
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = value; },
  };
}

test("sounds default on and the off switch is remembered", () => {
  const storage = memory();
  assert.equal(soundsEnabled(storage), true);
  assert.equal(storage.getItem(SOUND_PREF_KEY), null);
  writeSoundPref(storage, false);
  assert.equal(storage.getItem(SOUND_PREF_KEY), "off");
  assert.equal(soundsEnabled(storage), false);
  writeSoundPref(storage, true);
  assert.equal(soundsEnabled(storage), true);
  assert.equal(playCue("right", storage, {}), false);
});

test("the brick sound file is in the offline shell", () => {
  const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const quiz = readFileSync(new URL("../assets/quiz.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8");
  assert.equal(existsSync(new URL("../assets/fun.js", import.meta.url)), true);
  assert.match(worker, /g3-study-v20/);
  assert.match(worker, /"\.\/assets\/fun\.js\?v=study13"/);
  assert.match(html, /assets\/quiz\.js\?v=study20/);
  assert.match(html, /assets\/styles\.css\?v=study20/);
  assert.match(quiz, /fun\.js\?v=study13/);
  assert.equal(SOUND_PREF_KEY, "g3-sound-v1");
  const blob = [worker, html, quiz, css, readFileSync(new URL("../assets/fun.js", import.meta.url), "utf8")].join("\n");
  assert.doesNotMatch(blob, /\bLEGO\b/i);
  assert.doesNotMatch(blob, /fonts\.google|cdn\.|unpkg/i);
});

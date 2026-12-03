import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";

const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8"));
const workerSource = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function resolved(base) {
  const manifestUrl = new URL("manifest.json", base);
  return {
    start: new URL(manifest.start_url, manifestUrl).href,
    scope: new URL(manifest.scope, manifestUrl).href,
    icons: manifest.icons.map((icon) => new URL(icon.src, manifestUrl).href),
    worker: new URL("sw.js", base).href,
    workerScope: new URL("./", base).href,
    appleTouch: new URL("assets/apple-touch-icon.png", base).href,
    favicon: new URL("assets/favicon.svg?v=study1", base).href,
  };
}

function loadWorker(scopeHref) {
  const listeners = {};
  const sandbox = {
    URL,
    listeners,
    self: {
      registration: { scope: scopeHref },
      location: { href: new URL("sw.js", scopeHref).href, origin: new URL(scopeHref).origin },
      addEventListener(type, fn) {
        (listeners[type] ||= []).push(fn);
      },
      skipWaiting() {},
      clients: { claim() { return Promise.resolve(); } },
    },
    caches: {
      open() {
        return Promise.resolve({ addAll() { return Promise.resolve(); }, put() {} });
      },
      keys() { return Promise.resolve([]); },
      match() { return Promise.resolve(undefined); },
      delete() { return Promise.resolve(true); },
    },
  };
  runInContext(workerSource, createContext(sandbox));
  return sandbox;
}

test("manifest scope, start URL, and icons resolve at the site root", () => {
  const urls = resolved("https://jackson-study.netlify.app/");
  assert.equal(manifest.id, "./");
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.display, "standalone");
  assert.equal(urls.start, "https://jackson-study.netlify.app/");
  assert.equal(urls.scope, "https://jackson-study.netlify.app/");
  assert.ok(urls.start.startsWith(urls.scope));
  assert.deepEqual(urls.icons, [
    "https://jackson-study.netlify.app/assets/icon-192.png",
    "https://jackson-study.netlify.app/assets/icon-512.png",
  ]);
  assert.equal(urls.worker, "https://jackson-study.netlify.app/sw.js");
  assert.equal(urls.workerScope, "https://jackson-study.netlify.app/");
  assert.equal(urls.appleTouch, "https://jackson-study.netlify.app/assets/apple-touch-icon.png");
  assert.equal(urls.favicon, "https://jackson-study.netlify.app/assets/favicon.svg?v=study1");
  assert.match(html, /href="manifest.json"/);
  assert.match(html, /href="assets\/apple-touch-icon.png"/);
  assert.match(html, /serviceWorker\.register\("sw\.js", \{ scope: "\.\/" \}\)/);
});

test("the same relative manifest still resolves under the Pages subpath", () => {
  const base = "https://jacobcampebll.github.io/third-grade-math-quiz/";
  const urls = resolved(base);
  assert.equal(urls.start, base);
  assert.equal(urls.scope, base);
  assert.deepEqual(urls.icons, [
    `${base}assets/icon-192.png`,
    `${base}assets/icon-512.png`,
  ]);
  assert.equal(urls.worker, `${base}sw.js`);
  assert.equal(urls.workerScope, base);
  assert.equal(new URL("sw.js", `${base}index.html`).href, `${base}sw.js`);
});

test("home-screen icons are committed PNGs at the sizes installers expect", () => {
  const icons = [
    ["assets/icon-192.png", 192, 192],
    ["assets/icon-512.png", 512, 512],
    ["assets/apple-touch-icon.png", 180, 180],
  ];
  for (const [file, width, height] of icons) {
    const bytes = readFileSync(new URL(`../${file}`, import.meta.url));
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", file);
    assert.equal(bytes.readUInt32BE(16), width, file);
    assert.equal(bytes.readUInt32BE(20), height, file);
  }
  const before = icons.map(([file]) => readFileSync(new URL(`../${file}`, import.meta.url)));
  execFileSync("python3", ["scripts/write-icons.py"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
  });
  icons.forEach(([file], index) => {
    assert.deepEqual(readFileSync(new URL(`../${file}`, import.meta.url)), before[index], file);
  });
});

test("service worker treats the root and a subpath directory as the app document", () => {
  assert.match(workerSource, /g3-study-v19/);
  assert.match(workerSource, /"\.\/assets\/supabase\.js\?v=study6"/);
  assert.match(workerSource, /"\.\/assets\/account\.js\?v=study7"/);
  assert.match(workerSource, /"\.\/assets\/supabase-config\.js\?v=study7"/);
  assert.match(workerSource, /"\.\/assets\/quiz\.js\?v=study19"/);
  assert.match(workerSource, /"\.\/assets\/fun\.js\?v=study13"/);
  assert.match(workerSource, /"\.\/assets\/lessons\.js\?v=study13"/);
  assert.match(workerSource, /"\.\/assets\/styles\.css\?v=study19"/);
  for (const match of workerSource.matchAll(/"(\.\/[^"]+)"/g)) {
    const file = match[1].replace(/^\.\//, "").split("?")[0];
    if (!file) continue;
    assert.equal(existsSync(new URL(`../${file}`, import.meta.url)), true, match[1]);
  }
  assert.match(workerSource, /"\.\/assets\/icon-192\.png"/);
  assert.match(workerSource, /"\.\/assets\/icon-512\.png"/);
  assert.match(workerSource, /"\.\/assets\/apple-touch-icon\.png"/);
  assert.doesNotMatch(workerSource, /third-grade-math-quiz/);

  const root = loadWorker("https://jackson-study.netlify.app/");
  assert.equal(root.isAppDocument("/", root.self.registration.scope), true);
  assert.equal(root.isAppDocument("/index.html", root.self.registration.scope), true);
  assert.equal(root.isAppDocument("/assets/icon-192.png", root.self.registration.scope), false);

  const pages = loadWorker("https://jacobcampebll.github.io/third-grade-math-quiz/");
  const scope = pages.self.registration.scope;
  assert.equal(pages.isAppDocument("/third-grade-math-quiz/", scope), true);
  assert.equal(pages.isAppDocument("/third-grade-math-quiz", scope), true);
  assert.equal(pages.isAppDocument("/third-grade-math-quiz/index.html", scope), true);
  assert.equal(pages.isAppDocument("/", scope), false);
  assert.equal(pages.isAppDocument("/assets/icon-192.png", scope), false);
});

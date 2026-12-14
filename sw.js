const CACHE_NAME = "g3-study-v23";

// A document is this worker's own directory (with or without a trailing
// slash) or any HTML file. The directory is "/" at the site root and the
// folder that contains these files when the site is served from a subpath.
function isAppDocument(pathname, scopeHref) {
  if (pathname.endsWith(".html")) return true;
  const scopePath = new URL(scopeHref).pathname;
  if (pathname === scopePath) return true;
  if (scopePath.length > 1 && scopePath.endsWith("/") && pathname === scopePath.slice(0, -1)) {
    return true;
  }
  return false;
}
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/styles.css?v=study22",
  "./assets/quiz.js?v=study22",
  "./assets/fun.js?v=study13",
  "./assets/lessons.js?v=study13",
  "./assets/account.js?v=study7",
  "./assets/supabase-config.js?v=study7",
  "./assets/supabase.js?v=study6",
  "./assets/questions.js?v=study5",
  "./assets/questions-r1.js?v=study5",
  "./assets/questions-r3.js?v=study5",
  "./assets/questions-r4.js?v=study5",
  "./assets/reading.js?v=study5",
  "./assets/vocabulary.js?v=study5",
  "./assets/written-check.js?v=study5",
  "./assets/grade.js?v=study5",
  "./assets/grade.js?v=study13",
  "./assets/grade.js",
  "./assets/written-check.js",
  "./assets/gym-math.js?v=study13",
  "./assets/gym.js?v=study22",
  "./assets/gym.js",
  "./assets/dino-color.js?v=study16",
  "./assets/dino-play.js?v=study17",
  "./assets/color-packs.js?v=study17",
  "./assets/color-scenes.js",
  "./assets/color-draw.js",
  "./assets/device-role.js?v=study17",
  "./assets/flashcards.js?v=study18",
  "./assets/flashcards-data.js",
  "./assets/flash-play.js?v=study19",
  "./assets/bible-quiz-data.js",
  "./assets/bible.js?v=study22",
  "./assets/bible-play.js?v=study22",
  "./assets/science-plants-data.js",
  "./assets/science.js?v=study21",
  "./assets/verse-psalm-data.js",
  "./assets/science-cold-data.js",
  "./assets/math-multidigit-data.js",
  "./assets/math-unit3-data.js",
  "./assets/lesson-week.js",
  "./assets/study-home.js?v=study22",
  "./assets/words.js?v=study13",
  "./assets/kingdom.js?v=study13",
  "./assets/badges.js?v=study17",
  "./assets/reading-gym.js?v=study13",
  "./assets/sprint.js?v=study13",
  "./assets/passages.js?v=study13",
  "./assets/parent-progress.js?v=study5",
  "./assets/streak.js?v=study5",
  "./assets/favicon.svg?v=study1",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const isHtml = request.mode === "navigate" || isAppDocument(url.pathname, self.registration.scope);
  if (isHtml) {
    event.respondWith(
      fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      }).catch(() => caches.match(request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    })
  );
});

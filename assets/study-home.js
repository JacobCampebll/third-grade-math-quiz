// Home sections for study decks and the weekly lesson.
// Kickers and dates come from deck metadata plus today's local date.
// quiz.js only prints what this module returns.

import { BIBLE_DECK } from "./bible-quiz-data.js";
import { SCIENCE_DECK } from "./science-plants-data.js";
import { VERSE_DECK } from "./verse-psalm-data.js";
import { COLD_DECK } from "./science-cold-data.js";
import { MATH_DECK } from "./math-multidigit-data.js";
import { UNIT3_DECK } from "./math-unit3-data.js";
import { LESSONS, activityById, buildChoice } from "./lesson-week.js";

export { LESSONS, activityById, buildChoice };

export const STUDY_DECKS = [BIBLE_DECK, SCIENCE_DECK, VERSE_DECK, COLD_DECK, MATH_DECK, UNIT3_DECK];

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function deckById(id) {
  return STUDY_DECKS.find((deck) => deck.id === id) || null;
}

function shiftDay(iso, delta) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + delta);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shortTestLabel(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return `${WEEKDAYS[date.getDay()]} ${month}/${day}`;
}

export function deckKicker(deck, today) {
  if (!deck?.testDate) return deck?.kickerLabel || "";
  if (deck.testDate === shiftDay(today, 1)) return "Tomorrow's test";
  if (deck.testDate === today) return "Test today";
  if (deck.testDate > today) {
    const label = deck.kickerLabel ? `${deck.kickerLabel} ` : "";
    return `${label}${shortTestLabel(deck.testDate)}`.trim();
  }
  return deck.kickerLabel || "";
}

export function deckArea(deck, today, lessons = LESSONS) {
  const duringWeek = lessons.some((lesson) => lessonPhase(lesson, today) === "this");
  if (deck?.area === "week" && duringWeek) return "week";
  if (deck?.area === "extra" || !deck?.testDate) return "extra";
  if (deck.testDate < today) return "past";
  return "upcoming";
}

export function lessonPhase(lesson, today) {
  if (today < lesson.start) return "next";
  if (today <= lesson.end) return "this";
  return "done";
}

export function lessonHeading(phase) {
  if (phase === "next") return "Next week";
  if (phase === "this") return "This Week";
  return "";
}

export function featuredLesson(lessons, today) {
  const current = lessons.find((lesson) => lessonPhase(lesson, today) === "this");
  if (current) return current;
  return lessons
    .filter((lesson) => lessonPhase(lesson, today) === "next")
    .sort((left, right) => (left.start < right.start ? -1 : 1))[0] || null;
}

function activityTile(lesson, activity) {
  return {
    id: `${lesson.id}-${activity.id}`,
    kind: "activity",
    lessonId: lesson.id,
    activityId: activity.id,
    kicker: activity.kicker,
    name: activity.name,
    note: activity.note,
    tone: activity.tone,
    art: activity.art || "",
    symbol: activity.symbol || "",
  };
}

function deckTile(deck, today) {
  return {
    id: deck.id,
    kind: "deck",
    deckId: deck.id,
    kicker: deckKicker(deck, today),
    name: deck.title,
    note: deck.when,
    tone: deck.tone,
    art: deck.art || "star",
    symbol: deck.symbol || "",
    dated: Boolean(deck.testDate),
  };
}

export function arrangeHome(today, lessons = LESSONS, decks = STUDY_DECKS) {
  const areas = [];
  const upcoming = decks.filter((deck) => deckArea(deck, today, lessons) === "upcoming");
  if (upcoming.length) {
    areas.push({
      id: "upcoming",
      title: "Coming up",
      note: "The date on each card comes from that deck.",
      tiles: upcoming.map((deck) => deckTile(deck, today)),
    });
  }
  const lesson = featuredLesson(lessons, today);
  if (lesson) {
    const phase = lessonPhase(lesson, today);
    const tiles = lesson.activities.map((activity) => activityTile(lesson, activity));
    if (phase === "this") {
      const weekDecks = decks.filter((deck) => deckArea(deck, today, lessons) === "week");
      tiles.unshift(...weekDecks.map((deck) => deckTile(deck, today)));
    }
    areas.push({
      id: "week",
      title: lessonHeading(phase),
      note: lesson.note,
      tiles,
    });
  }
  const extraTiles = decks.filter((deck) => deckArea(deck, today, lessons) === "extra").map((deck) => deckTile(deck, today));
  for (const item of lessons) {
    if (lessonPhase(item, today) !== "done") continue;
    for (const activity of item.activities) extraTiles.push(activityTile(item, activity));
  }
  if (extraTiles.length) {
    areas.push({
      id: "extra",
      title: "Extra practice",
      note: "Practice anytime. These are not tied to one test day.",
      tiles: extraTiles,
    });
  }
  const past = decks.filter((deck) => deckArea(deck, today, lessons) === "past");
  if (past.length) {
    areas.push({
      id: "past",
      title: "Past tests",
      note: "The test day has passed. You can still review.",
      tiles: past.map((deck) => deckTile(deck, today)),
    });
  }
  return areas;
}

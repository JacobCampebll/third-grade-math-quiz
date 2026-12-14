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
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

function spokenTestLabel(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[month - 1]} ${day}`;
}

function dateKicker(testDate, today, kickerLabel, format) {
  if (!testDate) return kickerLabel || "";
  if (testDate === shiftDay(today, 1)) return "Tomorrow's test";
  if (testDate === today) return "Test today";
  if (testDate > today) {
    const label = kickerLabel ? `${kickerLabel} ` : "";
    return `${label}${format(testDate)}`.trim();
  }
  return kickerLabel || "";
}

export function deckKicker(deck, today) {
  if (!deck?.testDate) return deck?.kickerLabel || "";
  return dateKicker(deck.testDate, today, deck.kickerLabel || "", shortTestLabel);
}

function lessonTestPassed(lesson, today) {
  return Boolean(lesson?.testDate) && lesson.testDate < today;
}

export function activityKicker(lesson, activity, today) {
  if (!lesson?.testDate || lessonTestPassed(lesson, today)) return activity?.kicker || "";
  return dateKicker(lesson.testDate, today, lesson.kickerLabel || "Test", spokenTestLabel);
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

function activityTile(lesson, activity, today) {
  return {
    id: `${lesson.id}-${activity.id}`,
    kind: "activity",
    lessonId: lesson.id,
    activityId: activity.id,
    kicker: activityKicker(lesson, activity, today),
    name: activity.name,
    note: activity.note,
    tone: activity.tone,
    art: activity.art || "",
    symbol: activity.symbol || "",
  };
}

function lessonActivityTiles(lesson, today) {
  return lesson.activities.map((activity) => activityTile(lesson, activity, today));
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
    const tiles = [];
    if (phase === "this") {
      const weekDecks = decks.filter((deck) => deckArea(deck, today, lessons) === "week");
      tiles.push(...weekDecks.map((deck) => deckTile(deck, today)));
    }
    if (!lessonTestPassed(lesson, today)) tiles.push(...lessonActivityTiles(lesson, today));
    if (tiles.length) {
      areas.push({
        id: "week",
        title: lessonHeading(phase),
        note: lesson.note,
        tiles,
      });
    }
  }
  const extraTiles = decks.filter((deck) => deckArea(deck, today, lessons) === "extra").map((deck) => deckTile(deck, today));
  for (const item of lessons) {
    if (lessonPhase(item, today) !== "done" || lessonTestPassed(item, today)) continue;
    extraTiles.push(...lessonActivityTiles(item, today));
  }
  if (extraTiles.length) {
    areas.push({
      id: "extra",
      title: "Extra practice",
      note: "Practice anytime. These are not tied to one test day.",
      tiles: extraTiles,
    });
  }
  const pastTiles = decks
    .filter((deck) => deckArea(deck, today, lessons) === "past")
    .map((deck) => deckTile(deck, today));
  for (const item of lessons) {
    if (!lessonTestPassed(item, today)) continue;
    pastTiles.push(...lessonActivityTiles(item, today));
  }
  if (pastTiles.length) {
    areas.push({
      id: "past",
      title: "Past tests",
      note: "The test day has passed. You can still review.",
      tiles: pastTiles,
    });
  }
  return areas;
}

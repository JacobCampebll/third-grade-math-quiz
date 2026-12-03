// Badges for milestones. art names a brick picture, tone is the color of the
// badge brick (o, s, y, p stand for bronze, silver, gold, and purple tiers),
// and label is the short text on the plate under the picture.
// Nothing is stored: each badge is worked out from
// numbers the app already keeps, so a badge can never be lost or out of step.

import { COLOR_PICTURES } from "./color-packs.js";

const COLOR_ART = { decor: "holly", santa: "hat", animals: "paw", easter: "egg" };
const COLOR_TONE = { decor: "r", santa: "y", animals: "g", easter: "p" };

function colorBadges() {
  return COLOR_PICTURES.map((picture) => ({
    id: `color-${picture.id}`,
    art: COLOR_ART[picture.pack],
    tone: COLOR_TONE[picture.pack],
    label: "",
    name: `${picture.name} Painter`,
    how: `Color the ${picture.name} picture.`,
    earned: (context) => Array.isArray(context.colorIds) && context.colorIds.includes(picture.id),
  }));
}

export const BADGES = [
  { id: "first-steps", art: "shoe", tone: "b", label: "", name: "First Steps", how: "Finish your first Brain Gym session.", earned: (c) => c.sessions + c.sprintPlays >= 1 },
  { id: "daily-hero", art: "rocket", tone: "t", label: "", name: "Daily Hero", how: "Finish a Daily Challenge.", earned: (c) => c.dailyDone },
  { id: "streak-3", art: "flame", tone: "o", label: "3", name: "On Fire", how: "Practice 3 days in a row.", earned: (c) => c.bestStreak >= 3 },
  { id: "streak-7", art: "flame", tone: "s", label: "7", name: "Full Week", how: "Practice 7 days in a row.", earned: (c) => c.bestStreak >= 7 },
  { id: "streak-14", art: "flame", tone: "y", label: "14", name: "Two-Week Knight", how: "Practice 14 days in a row.", earned: (c) => c.bestStreak >= 14 },
  { id: "streak-30", art: "flame", tone: "p", label: "30", name: "Month of Might", how: "Practice 30 days in a row.", earned: (c) => c.bestStreak >= 30 },
  { id: "stars-100", art: "star", tone: "o", label: "100", name: "Star Collector", how: "Earn 100 stars.", earned: (c) => c.stars >= 100 },
  { id: "stars-500", art: "star", tone: "s", label: "500", name: "Star Hoard", how: "Earn 500 stars.", earned: (c) => c.stars >= 500 },
  { id: "stars-1000", art: "star", tone: "p", label: "1,000", name: "Thousand Stars", how: "Earn 1,000 stars.", earned: (c) => c.stars >= 1000 },
  { id: "level-4", art: "stairs", tone: "g", label: "L4", name: "Climber", how: "Reach level 4 in any math skill.", earned: (c) => c.topLevel >= 4 },
  { id: "level-6", art: "mountain", tone: "b", label: "L6", name: "Summit", how: "Reach level 6 in any math skill.", earned: (c) => c.topLevel >= 6 },
  { id: "all-round", art: "shield", tone: "r", label: "", name: "All-Rounder", how: "Get every math skill to level 3 or higher.", earned: (c) => c.lowLevel >= 3 },
  { id: "words-10", art: "book", tone: "o", label: "10", name: "Word Squire", how: "Master 10 words.", earned: (c) => c.wordsMastered >= 10 },
  { id: "words-25", art: "book", tone: "s", label: "25", name: "Word Knight", how: "Master 25 words.", earned: (c) => c.wordsMastered >= 25 },
  { id: "words-50", art: "book", tone: "y", label: "50", name: "Word Wizard", how: "Master 50 words.", earned: (c) => c.wordsMastered >= 50 },
  { id: "words-all", art: "book", tone: "p", label: "ALL", name: "Word Master", how: "Master every word in the Word Gym.", earned: (c) => c.wordsTotal > 0 && c.wordsMastered >= c.wordsTotal },
  { id: "sprint-15", art: "bolt", tone: "o", label: "15", name: "Quick Feet", how: "Get 15 right in one Fact Sprint.", earned: (c) => c.sprintBest >= 15 },
  { id: "sprint-25", art: "bolt", tone: "s", label: "25", name: "Lightning", how: "Get 25 right in one Fact Sprint.", earned: (c) => c.sprintBest >= 25 },
  { id: "sprint-35", art: "bolt", tone: "r", label: "35", name: "Comet", how: "Get 35 right in one Fact Sprint.", earned: (c) => c.sprintBest >= 35 },
  { id: "reader-5", art: "book", tone: "b", label: "5", name: "Bookworm", how: "Finish 5 Reading Gym passages.", earned: (c) => c.passagesRead >= 5 },
  { id: "reader-all", art: "book", tone: "t", label: "ALL", name: "Librarian", how: "Finish every Reading Gym passage.", earned: (c) => c.passagesTotal > 0 && c.passagesRead >= c.passagesTotal },
  { id: "boss-1", art: "shield", tone: "g", label: "", name: "Dragon Tamer", how: "Beat the weekly Dragon Boss.", earned: (c) => c.bossWins >= 1 },
  { id: "boss-5", art: "shield", tone: "p", label: "5", name: "Dragon Master", how: "Beat the Dragon Boss 5 times.", earned: (c) => c.bossWins >= 5 },
  { id: "kingdom", art: "crown", tone: "p", label: "", name: "Ruler of the Realm", how: "Build every piece of your kingdom.", earned: (c) => c.kingdomDone },
  { id: "dino-hatch", art: "egg", tone: "y", label: "", name: "Hatchling Painter", how: "Color the Hatchlings picture.", earned: (c) => hasDino(c, "hatchlings") },
  { id: "dino-stego", art: "plate", tone: "o", label: "", name: "Stego Painter", how: "Color the Stegosaurus picture.", earned: (c) => hasDino(c, "stego") },
  { id: "dino-wave", art: "wave", tone: "g", label: "", name: "Waving Painter", how: "Color the waving dinosaur.", earned: (c) => hasDino(c, "waving") },
  { id: "dino-tri", art: "horn", tone: "r", label: "", name: "Frill Painter", how: "Color the Triceratops picture.", earned: (c) => hasDino(c, "triceratops") },
  { id: "dino-plated", art: "armor", tone: "p", label: "", name: "Armor Painter", how: "Color the plated dinosaur.", earned: (c) => hasDino(c, "plated") },
  ...colorBadges(),
];

function hasDino(context, id) {
  return Array.isArray(context.dinoIds) && context.dinoIds.includes(id);
}

const BLANK = { stars: 0, sessions: 0, sprintPlays: 0, dailyDone: false, bestStreak: 0, topLevel: 0, lowLevel: 0, wordsMastered: 0, wordsTotal: 0, sprintBest: 0, kingdomDone: false, passagesRead: 0, passagesTotal: 0, bossWins: 0, dinoIds: [], colorIds: [] };

export function badgesFor(context) {
  const c = { ...BLANK, ...context };
  return BADGES.map((badge) => ({ id: badge.id, art: badge.art, tone: badge.tone, label: badge.label, name: badge.name, how: badge.how, earned: Boolean(badge.earned(c)) }));
}

export function earnedIds(context) {
  return badgesFor(context).filter((badge) => badge.earned).map((badge) => badge.id);
}

// Badges earned now that were not in the earlier list of ids.
export function newBadges(beforeIds, context) {
  return badgesFor(context).filter((badge) => badge.earned && !beforeIds.includes(badge.id));
}

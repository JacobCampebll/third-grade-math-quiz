// Badges for milestones. Nothing is stored: each badge is worked out from
// numbers the app already keeps, so a badge can never be lost or out of step.

export const BADGES = [
  { id: "first-steps", icon: "👟", name: "First Steps", how: "Finish your first Brain Gym session.", earned: (c) => c.sessions + c.sprintPlays >= 1 },
  { id: "daily-hero", icon: "🚀", name: "Daily Hero", how: "Finish a Daily Challenge.", earned: (c) => c.dailyDone },
  { id: "streak-3", icon: "🔥", name: "On Fire", how: "Practice 3 days in a row.", earned: (c) => c.bestStreak >= 3 },
  { id: "streak-7", icon: "📅", name: "Full Week", how: "Practice 7 days in a row.", earned: (c) => c.bestStreak >= 7 },
  { id: "streak-14", icon: "⚔️", name: "Two-Week Knight", how: "Practice 14 days in a row.", earned: (c) => c.bestStreak >= 14 },
  { id: "streak-30", icon: "🏰", name: "Month of Might", how: "Practice 30 days in a row.", earned: (c) => c.bestStreak >= 30 },
  { id: "stars-100", icon: "⭐", name: "Star Collector", how: "Earn 100 stars.", earned: (c) => c.stars >= 100 },
  { id: "stars-500", icon: "🌟", name: "Star Hoard", how: "Earn 500 stars.", earned: (c) => c.stars >= 500 },
  { id: "stars-1000", icon: "💫", name: "Thousand Stars", how: "Earn 1,000 stars.", earned: (c) => c.stars >= 1000 },
  { id: "level-4", icon: "🧗", name: "Climber", how: "Reach level 4 in any math skill.", earned: (c) => c.topLevel >= 4 },
  { id: "level-6", icon: "🏔️", name: "Summit", how: "Reach level 6 in any math skill.", earned: (c) => c.topLevel >= 6 },
  { id: "all-round", icon: "🛡️", name: "All-Rounder", how: "Get every math skill to level 3 or higher.", earned: (c) => c.lowLevel >= 3 },
  { id: "words-10", icon: "📗", name: "Word Squire", how: "Master 10 words.", earned: (c) => c.wordsMastered >= 10 },
  { id: "words-25", icon: "📘", name: "Word Knight", how: "Master 25 words.", earned: (c) => c.wordsMastered >= 25 },
  { id: "words-50", icon: "📙", name: "Word Wizard", how: "Master 50 words.", earned: (c) => c.wordsMastered >= 50 },
  { id: "words-all", icon: "📚", name: "Word Master", how: "Master every word in the Word Gym.", earned: (c) => c.wordsTotal > 0 && c.wordsMastered >= c.wordsTotal },
  { id: "sprint-15", icon: "🏃", name: "Quick Feet", how: "Get 15 right in one Fact Sprint.", earned: (c) => c.sprintBest >= 15 },
  { id: "sprint-25", icon: "⚡", name: "Lightning", how: "Get 25 right in one Fact Sprint.", earned: (c) => c.sprintBest >= 25 },
  { id: "sprint-35", icon: "☄️", name: "Comet", how: "Get 35 right in one Fact Sprint.", earned: (c) => c.sprintBest >= 35 },
  { id: "kingdom", icon: "👑", name: "Ruler of the Realm", how: "Build every piece of your kingdom.", earned: (c) => c.kingdomDone },
];

const BLANK = { stars: 0, sessions: 0, sprintPlays: 0, dailyDone: false, bestStreak: 0, topLevel: 0, lowLevel: 0, wordsMastered: 0, wordsTotal: 0, sprintBest: 0, kingdomDone: false };

export function badgesFor(context) {
  const c = { ...BLANK, ...context };
  return BADGES.map((badge) => ({ id: badge.id, icon: badge.icon, name: badge.name, how: badge.how, earned: Boolean(badge.earned(c)) }));
}

export function earnedIds(context) {
  return badgesFor(context).filter((badge) => badge.earned).map((badge) => badge.id);
}

// Badges earned now that were not in the earlier list of ids.
export function newBadges(beforeIds, context) {
  return badgesFor(context).filter((badge) => badge.earned && !beforeIds.includes(badge.id));
}

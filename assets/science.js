// Science plants deck. Same grading, order, and local progress as the Bible deck.
// Answers stay in localStorage. Gym stars are awarded by the quiz shell.
// A parent phone never uploads this deck.

import { SCIENCE_CARDS, SCIENCE_DECK } from "./science-plants-data.js";
import {
  bibleCardById,
  bibleMode,
  dealBibleRun,
  gradeBibleCard,
  gradeBibleOrder,
  loadStudy,
  normalizeBibleAnswer,
  rememberStudy,
  requeueBible,
  saveStudy,
  saveStudyPick,
  shuffledParts,
  startBibleRun,
  studyMasteredCount,
} from "./bible.js";

export { SCIENCE_CARDS, SCIENCE_DECK };

export const SCIENCE_KEY = "g3-science-plants-v1";

export const normalizeScienceAnswer = normalizeBibleAnswer;
export const gradeScienceCard = gradeBibleCard;
export const gradeScienceOrder = gradeBibleOrder;
export const scienceMode = bibleMode;
export const scienceCardById = bibleCardById;
export const requeueScience = requeueBible;
export const startScienceRun = startBibleRun;
export const dealScienceRun = dealBibleRun;
export { shuffledParts };

export function loadScience(storage) {
  return loadStudy(storage, SCIENCE_KEY, SCIENCE_DECK);
}

export function saveScience(storage, progress) {
  saveStudy(storage, SCIENCE_KEY, SCIENCE_DECK, progress);
}

export function scienceMasteredCount(progress) {
  return studyMasteredCount(progress, SCIENCE_DECK.id);
}

export function rememberScience(progress, cardId, firstTry) {
  return rememberStudy(progress, SCIENCE_DECK, cardId, firstTry);
}

export function saveSciencePick(progress, on) {
  return saveStudyPick(progress, SCIENCE_DECK, on);
}

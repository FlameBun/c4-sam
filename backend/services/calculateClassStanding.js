import { calculateCreditsEarned } from "./calculateCreditsEarned.js";

/**
 * Calculates class standing based on the list of classes provided.
 *
 * @param classes Type: [{ grade: gradeEnum, credits: Number }]
 */
export function calculateClassStanding(classes) {
  const totalCreditsEarned = calculateCreditsEarned(classes);

  if (totalCreditsEarned <= 23) {
    return "U1";
  } else if (totalCreditsEarned <= 56) {
    return "U2";
  } else if (totalCreditsEarned <= 84) {
    return "U3";
  } else {
    return "U4";
  }
}

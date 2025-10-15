import { gradeToPointValueMap } from "./gradeToPointValueMap.js";

/**
 * Calculates number of credits earned based on the list of classes provided.
 *
 * @param classes Type: [{ grade: gradeEnum, credits: Number }]
 */
export function calculateCreditsEarned(classes) {
  let totalCreditsEarned = 0;

  for (const { grade, credits } of classes) {
    if (!(grade in gradeToPointValueMap)) {
      continue;
    }

    // Earned credit for class if grade is higher than D
    if (gradeToPointValueMap[grade] >= gradeToPointValueMap["D"]) {
      totalCreditsEarned += credits;
    }
  }

  return totalCreditsEarned;
}

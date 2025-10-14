import { gradeToPointValueMap } from "./gradeToPointValueMap.js";

/**
 * Calculates GPA based on the list of classes provided.
 *
 * @param classes Type: [{ grade: gradeEnum, credits: Number }]
 */
export function calculateGpa(classes) {
  let totalCredits = 0;
  let totalQualityPoints = 0;
  for (const { grade, credits } of classes) {
    if (!(grade in gradeToPointValueMap)) {
      continue;
    }
    totalCredits += credits;
    totalQualityPoints += credits * gradeToPointValueMap[grade];
  }

  if (totalCredits !== 0) {
    return totalQualityPoints / totalCredits;
  }
  return 0;
}

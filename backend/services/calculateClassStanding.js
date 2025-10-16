import { calculateCumCredits } from "./calculateCreditsEarned.js";

/**
 * Calculates class standing based on the SBU classes and transfer courses provided.
 *
 * @param classes Type: [{
 *    subject: String,
 *    courseNum: Number,
 *    grade: gradeEnum | null,
 *    credits: Number
 * }]
 * @param transferCourses Type: [{
 *    grade: gradeEnum | null,
 *    credits: Number
 * }]
 */
export function calculateClassStanding(classes, transferCourses) {
  const cumCredits = calculateCumCredits(classes, transferCourses);

  if (cumCredits <= 23) {
    return "U1";
  } else if (cumCredits <= 56) {
    return "U2";
  } else if (cumCredits <= 84) {
    return "U3";
  } else {
    return "U4";
  }
}

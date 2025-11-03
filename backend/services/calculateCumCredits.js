import { gradeToPointValueMap } from "./gradeToPointValueMap.js";

/**
 * Calculates cumulative credits based on the list of classes and transfer courses provided.
 *
 * EDGE CASE: For now, this does not account for classes that are allowed to be repeated more than
 * once for applicable credit.
 *
 * @param {[{
 *    course: {
 *      subject: String,
 *      courseNum: Number,
 *    },
 *    grade: String | null,
 *    credits: Number
 * }]} classes
 * @param {[{
 *    grade: String | null,
 *    credits: Number
 * }]} transferCourses
 * @returns {Number} The number of cumulative credits.
 */
export function calculateCumCredits(classes, transferCourses) {
  let cumCredits = 0;

  // Map to track credit earned for a class
  const courseToCreditEarnedMap = {}; // Map: String => Number

  /**
   * Determine credits that count toward cumulative credits for each course; do not count credits
   * for retaken courses more than once. Between passed repeated courses, choose the one with the
   * most credit.
   */
  for (const sbuClass of classes) {
    const {
      course: { subject, courseNum },
      grade,
      credits: creditsA,
    } = sbuClass;
    const key = `${subject} ${courseNum}`;

    // Ensure grade is "P", "S", or applicable to GPA
    if (grade !== "P" && grade !== "S" && !(grade in gradeToPointValueMap)) {
      continue;
    }

    // Credit is earned if grade is "P", "S", or at least a "D"
    if (
      grade === "P" ||
      grade === "S" ||
      gradeToPointValueMap[grade] >= gradeToPointValueMap["D"]
    ) {
      if (key in courseToCreditEarnedMap) {
        const creditsB = courseToCreditEarnedMap[key];
        courseToCreditEarnedMap[key] = creditsA > creditsB ? creditsA : creditsB;
      } else {
        courseToCreditEarnedMap[key] = creditsA;
      }
    }
  }

  // Calculate cumulative credits among SBU courses
  const classCreditsArr = Object.values(courseToCreditEarnedMap);
  for (const credits of classCreditsArr) {
    cumCredits += credits;
  }

  // Calculate cumulative credits among transfer courses, regardless of repeats.
  for (const transferCourse of transferCourses) {
    const { grade, credits } = transferCourse;

    // If a grade is null, simply count the credit.
    if (grade === null) {
      cumCredits += credits;
    }

    // Ensure grade is "P", "S", or applicable to GPA
    if (grade !== "P" && grade !== "S" && !(grade in gradeToPointValueMap)) {
      continue;
    }

    // Credit is earned if grade is "P", "S", or at least a "D"
    if (
      grade === "P" ||
      grade === "S" ||
      gradeToPointValueMap[grade] >= gradeToPointValueMap["D"]
    ) {
      cumCredits += credits;
    }
  }

  return cumCredits;
}

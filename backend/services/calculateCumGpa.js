import { gradeToPointValueMap } from "./gradeToPointValueMap.js";

/**
 * Calculates cumulative GPA based on the list of classes and transfer courses provided.
 *
 * EDGE CASE: For now, this does not account for classes that are allowed to be repeated more than
 * once for applicable credit.
 *
 * @param {[{
 *    subject: String,
 *    courseNum: Number,
 *    grade: String | null,
 *    credits: Number
 * }]} classes
 * @param {[{
 *    class: String
 *    university: String,
 *    subject: String | null,
 *    courseNum: Number | null,
 *    grade: String | null,
 *    credits: Number
 * }]} transferCourses
 * @returns {Number} Cumulative GPA
 */
export function calculateCumGpa(classes, transferCourses) {
  const courseToGradeCreditMap = {}; // Map: String => { grade: String, credits: Number }

  // For both SBU classes and transfer courses, make sure to take the highest grade of each course
  // (in case there are retaken courses).
  for (const sbuClass of classes) {
    const { subject, courseNum, grade: gradeA, credits: creditsA } = sbuClass;

    // Ensure grade is applicable to GPA
    if (!(gradeA in gradeToPointValueMap)) {
      continue;
    }

    const key = `${subject} ${courseNum}`;
    if (key in courseToGradeCreditMap) {
      const { grade: gradeB } = courseToGradeCreditMap[key];
      if (gradeToPointValueMap[gradeA] > gradeToPointValueMap[gradeB]) {
        courseToGradeCreditMap[key] = { grade: gradeA, credits: creditsA };
      }
    } else {
      courseToGradeCreditMap[key] = { grade: gradeA, credits: creditsA };
    }
  }

  for (const transferCourse of transferCourses) {
    const {
      class: transferClass,
      university,
      subject,
      courseNum,
      grade: gradeA,
      credits: creditsA,
    } = transferCourse;

    // Ensure grade is applicable to GPA; transfer courses may not have associated grades
    if (!(gradeA in gradeToPointValueMap)) {
      continue;
    }

    // Transfer courses may not be associated with an equivalent SBU course
    const key =
      subject === null || courseNum === null
        ? `${university} ${transferClass}`
        : `${subject} ${courseNum}`;

    if (key in courseToGradeCreditMap) {
      const { grade: gradeB } = courseToGradeCreditMap[key];
      if (gradeToPointValueMap[gradeA] > gradeToPointValueMap[gradeB]) {
        courseToGradeCreditMap[key] = { grade: gradeA, credits: creditsA };
      }
    } else {
      courseToGradeCreditMap[key] = { grade: gradeA, credits: creditsA };
    }
  }

  // Extract all gradeCreditObjects from courseToGradeCreditMap
  const gradeCreditObjects = Object.values(courseToGradeCreditMap);

  // Calculate GPA
  let totalCredits = 0;
  let totalQualityPoints = 0;
  for (const { grade, credits } of gradeCreditObjects) {
    totalCredits += credits;
    totalQualityPoints += credits * gradeToPointValueMap[grade];
  }

  if (totalCredits !== 0) {
    return totalQualityPoints / totalCredits;
  }
  return 0;
}

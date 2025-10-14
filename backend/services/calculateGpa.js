const gradeToPointValueMap = {
  A: 4.0,
  "A-": 3.67,
  "B+": 3.33,
  B: 3.0,
  "B-": 2.67,
  "C+": 2.33,
  C: 2.0,
  "C-": 1.67,
  "D+": 1.33,
  D: 1.0,
  F: 0,
  "I/F": 0,
};

/**
 * Calculates GPA based on the list of classes provided.
 *
 * @param classes Type: [{ grade: gradeEnum, credits: Number }]
 */
function calculateGpa(classes) {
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

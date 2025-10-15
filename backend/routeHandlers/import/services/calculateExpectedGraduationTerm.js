import { semesterToOrderMap } from "../../../models/shared/termSchema.js";

/**
 * Calculates the expected graduation term based on the university entry term. The expected
 * graduation term is considered three years and two semesters after the university entry term.
 *
 * @param universityEntryTerm Type: { semester: String, year: Number }
 * @returns Type: { semester: String, year: Number }
 */
export function calculateExpectedGraduationTerm(universityEntryTerm) {
  const { semester, year } = universityEntryTerm;

  let expectedGraduationYear = year + 3;
  if (semesterToOrderMap[semester] + 2 > 5) {
    expectedGraduationYear++;
  }

  const semesterOrderNumber = (semesterToOrderMap[semester] + 2) % 5;

  let expectedGraduationSemester;
  for (const [semester, order] of Object.entries(semesterToOrderMap)) {
    if (semesterOrderNumber === order) {
      expectedGraduationSemester = semester;
      break;
    }
  }

  return {
    semester: expectedGraduationSemester,
    year: expectedGraduationYear,
  };
}

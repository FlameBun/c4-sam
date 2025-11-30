import ProgramRequirementsChecker from "./programRequirementsChecker.js";

class MultiProgramRequirementsChecker {
  constructor(programCheckers) {
    this.programCheckers = programCheckers;
  }

  static async create(programs) {
    // If student has NO declared majors/minors
    if (!Array.isArray(programs) || programs.length === 0) {
      return new MultiProgramRequirementsChecker([]);
    }

    const programCheckers = await Promise.all(
      programs.map(async (program) => {
        const checker = await ProgramRequirementsChecker.create(program);
        return { program, checker };
      })
    );

    return new MultiProgramRequirementsChecker(programCheckers);
  }

  /**
   * Check a single course.
   *
   * Returns:
   * {
   *   requiredValue: 1 | 0 | -1,
   *   requiredBy: [{ majorName, isMajor }]
   * }
   *
   * Logic:
   *   - If no programs: requiredValue = 0
   *   - If required by ANY program: requiredValue = 1
   *   - Else: requiredValue = -1
   */
  checkCourse(subject, courseNum) {
    // Case 1: student has no declared major/minor
    if (this.programCheckers.length === 0) {
      return {
        requiredValue: 0,
        requiredBy: []
      };
    }

    const requiredBy = [];

    this.programCheckers.forEach(({ program, checker }) => {
      if (checker.isCourseRequired(subject, courseNum)) {
        requiredBy.push(program);
      }
    });

    return {
      requiredValue: requiredBy.length > 0 ? 1 : -1,
      requiredBy
    };
  }

  /**
   * Annotate an entire plan structure.
   * For each plannedCourse, attach:
   *
   *   requiredValue: -1 | 0 | 1
   *   requiredBy: [ { majorName, isMajor } ]
   */
  annotatePlan(plan) {
    if (!plan || !Array.isArray(plan.plannedTerms)) {
      return plan;
    }

    const annotatedPlan = {
      ...plan,
      plannedTerms: plan.plannedTerms.map((term) => {
        const annotatedCourses = (term.plannedCourses || []).map((course) => {
          const courseNum = course.courseNum ?? course.number;

          const { requiredValue, requiredBy } = this.checkCourse(
            course.subject,
            courseNum
          );

          return {
            ...course,
            courseNum,
            requiredValue,
            requiredBy
          };
        });

        return {
          ...term,
          plannedCourses: annotatedCourses
        };
      })
    };
		
    return annotatedPlan;
  }
}

export default MultiProgramRequirementsChecker;

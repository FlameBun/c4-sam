import { connectDb } from "./config/connectDb.js";
import { logger } from "./config/logger.js";
import ClassModel from "./models/classModel.js";
import {
  applicableMinGrades,
  MajorDegreeRequirements,
  MinorDegreeRequirements,
} from "./models/degreeRequirementsModel.js";
import { Student } from "./models/userModel.js";
import { gradeToPointValueMap } from "./services/gradeToPointValueMap.js";
import { calculateCumGpa } from "./services/calculateCumGpa.js";
import Course from "./models/courseModel.js";
import { universityGraduationRequirements } from "./memoryStore/universityGraduationRequirements.js";
import { getTermValue } from "./services/termUtils.js";
import { calculateCumCredits } from "./services/calculateCumCredits.js";

await connectDb();

const studentId = "690a99a9c97308d7a23ba419";

const student = await Student.findById(studentId)
  .select(
    "collegeAcronym cumGpa cumCredits majors plannedMajors minors plannedMinors unknownClasses transferCourses"
  )
  .lean();
const { majors, plannedMajors, minors, plannedMinors, unknownClasses, transferCourses } = student;

// Create query object for student's known classes
const knownClassesQuery = ClassModel.find(
  { "enrolledStudents.student": studentId },
  {
    _id: -1,
    "course.subject": 1,
    "course.courseNum": 1,
    "term.semester": 1,
    "term.year": 1,
    // Include only one matching subdocument, not the whole array
    enrolledStudents: { $elemMatch: { student: studentId } },
  }
).lean();

// Create query object for major degree requirements
const allMajors = [...majors, ...plannedMajors];
const majorDegreeRequirementsFilters = allMajors.map((major) => ({
  "major.majorName": major.majorName,
  "major.degree": major.degree,
  "version.semester": major.degreeRequirementsVersion.semester,
  "version.year": major.degreeRequirementsVersion.year,
}));
const majorDegreeRequirementsQuery = MajorDegreeRequirements.find({
  $or: majorDegreeRequirementsFilters,
}).lean();

// Create query object for minor degree requirements
const allMinors = [...minors, ...plannedMinors];
const minorDegreeRequirementsFilters = allMinors.map((minor) => ({
  "minor.minorName": minor.minorName,
  "version.semester": minor.degreeRequirementsVersion.semester,
  "version.year": minor.degreeRequirementsVersion.year,
}));
const minorDegreeRequirementsQuery = MinorDegreeRequirements.find({
  $or: minorDegreeRequirementsFilters,
}).lean();

// Execute queries
const [knownClasses, majorDegreeRequirements, minorDegreeRequirements] = await Promise.all([
  knownClassesQuery,
  majorDegreeRequirementsQuery,
  minorDegreeRequirementsQuery,
]);

// Build list of classes to use for degree requirement evaluation
const classes = knownClasses.map((knownClass) => ({
  type: "sbuClass",
  course: knownClass.course,
  grade: knownClass.enrolledStudents[0].grade,
  credits: knownClass.enrolledStudents[0].credits,
  term: {
    semester: knownClass.term.semester,
    year: knownClass.term.year,
  },
}));
classes.push(
  ...unknownClasses.map((unknownClass) => ({
    type: "sbuClass",
    course: unknownClass.course,
    grade: unknownClass.grade,
    credits: unknownClass.credits,
    term: {
      semester: unknownClass.term.semester,
      year: unknownClass.term.year,
    },
  }))
);
classes.push(
  ...transferCourses
    .filter((transferCourse) => transferCourse.equivalentCourse !== null)
    .map((transferCourse) => ({
      type: "transferCourse",
      university: transferCourse.university,
      universityClass: transferCourse.class,
      course: transferCourse.equivalentCourse, // Equivalent SBU course
      grade: transferCourse.grade,
      credits: transferCourse.credits,
    }))
);

// Query for Courses affiliated with student's classes
const courseFilters = classes.map((cls) => ({
  subject: cls.course.subject,
  courseNum: cls.course.courseNum,
}));
const courses = await Course.find({ $or: courseFilters })
  .select("-_id title subject courseNum version sbcsSatisfied")
  .lean();

/**
 * A map of subject-course number pairs to different versions of the course.
 * `${subject} ${courseNum}` => [Course]
 */
const courseToCourseVersionsMap = {};
for (const course of courses) {
  const key = `${course.subject} ${course.courseNum}`;
  if (!(key in courseToCourseVersionsMap)) {
    courseToCourseVersionsMap[key] = [];
  }
  courseToCourseVersionsMap[key].push(course);
}

// Associate each class with the appropriate course
for (const cls of classes) {
  const key = `${cls.course.subject} ${cls.course.courseNum}`;
  const courses = courseToCourseVersionsMap[key];

  // Ensure there are courses in SAM associated with the class
  if (courses === undefined) {
    cls.course = {
      ...cls.course,
      title: null,
      version: null,
      sbcsSatisfied: [],
    };
    continue;
  }

  if (cls.type === "sbuClass") {
    const classTermValue = getTermValue(cls.term);

    // Get the course from the nearest term associated with the class
    const nearestCourse = courses.reduce((nearestCourse, course) => {
      const diff = Math.abs(getTermValue(course.version) - classTermValue);
      const nearestDiff = Math.abs(getTermValue(nearestCourse.version) - classTermValue);

      if (diff < nearestDiff) return course;
      if (diff > nearestDiff) return nearestCourse;

      // Prefer course from past term if there is a tie-breaker in closeness to the current term
      if (getTermValue(course.version) < classTermValue) {
        return course;
      } else {
        return nearestCourse;
      }
    });

    cls.course = nearestCourse;
  } else if (cls.type === "transferCourse") {
    // Get the version of the course from the latest term
    const latestCourse = courses.reduce((latestCourse, course) => {
      if (getTermValue(latestCourse.version) > getTermValue(course.version)) {
        return latestCourse;
      } else {
        return course;
      }
    });

    cls.course = latestCourse;
  }
}

// logger.debug(courseToCourseVersionsMap);
// logger.debug(classes);

const generalRequirements = evaluateUniversityGraduationRequirements(
  classes,
  student.collegeAcronym,
  student.cumGpa,
  student.cumCredits
);
// logger.debug(generalRequirements);

evaluateProgramRequirementsStatus(majorDegreeRequirements[0].requirements, classes);
// logger.debug(majorDegreeRequirements[0]);

// logger.debug(majorDegreeRequirements);
// logger.debug(minorDegreeRequirements);

process.exit(0);

/**
 * Evaluates university-level graduation requirements based on the student's provided information.
 *
 * @param {[*]} classes
 * @param {String} collegeAcronym
 * @param {Number} cumGpa
 * @param {Number} cumCredits
 */
function evaluateUniversityGraduationRequirements(classes, collegeAcronym, cumGpa, cumCredits) {
  const {
    minimum_gpa: minGpa,
    minimum_credits: minCredits,
    minimum_upper_division_credits: minUpperDivisionCredits,
    SBCs,
    LANG_exemptions: langExemptions,
  } = universityGraduationRequirements.graduation_requirements;

  // Evaluate overall minimum GPA requirement
  const gpaRequirement = {
    status: cumGpa >= minGpa ? "satisfied" : "unsatisfied",
    minGpa,
    cumGpa,
  };

  // Evaluate overall minimum credit requirement
  const creditRequirement = {
    status: cumCredits >= minCredits ? "satisfied" : "unsatisfied",
    minCredits,
    cumCredits,
  };

  // Evaluate minimum upper-division credit requirement
  const upperDivisionClasses = classes.filter((cls) => cls.course.courseNum >= 300);
  const upperDivisionCredits = calculateCumCredits(upperDivisionClasses, []);
  const upperDivisionCreditRequirement = {
    status: upperDivisionCredits >= minUpperDivisionCredits ? "satisfied" : "unsatisfied",
    minUpperDivisionCredits,
    upperDivisionCredits,
  };

  const regularSbcRequirements = []; // Regular SBCs that do not end with "+"
  const sbcPlusRequirements = [];

  // Evaluate the status of every SBC requirement (including SBC+)
  for (const sbc of SBCs) {
    // Students in CEAS do not need to fulfill the LANG requirement
    if (sbc === "LANG" && langExemptions.includes(collegeAcronym)) {
      continue;
    }

    const requirements = sbc[sbc.length - 1] === "+" ? sbcPlusRequirements : regularSbcRequirements;

    // Find in-progress or passed classes associated with the specified SPC
    const associatedClasses = classes.filter((cls) => {
      // Ensure the class is associated with the specified SBC
      const sbcSatisfied = cls.course.sbcsSatisfied.some(
        (sbcSatisfied) => sbcSatisfied.sbc === sbc
      );
      if (!sbcSatisfied) {
        return false;
      }

      if (cls.grade === null) {
        return true;
      }

      /**
       * If the SBC is LANG, WRT, or QPS, the class must be passed with at least a C. Otherwise,
       * the class must be passed with either S or with a letter grade of at least a D.
       */
      if (["LANG", "WRT", "QPS"].includes(sbc)) {
        if ((gradeToPointValueMap[cls.grade] ?? 0) >= gradeToPointValueMap["C"]) {
          return true;
        }
      } else {
        if (
          cls.grade === "S" ||
          (gradeToPointValueMap[cls.grade] ?? 0) >= gradeToPointValueMap["D"]
        ) {
          return true;
        }
      }

      return false;
    });

    // Classes that fully fulfill the specified SBC
    const completedFullFulfillmentClasses = [];
    const inProgressFullFulfillmentClasses = [];

    // Classes that partially fulfill the specified SBC
    const completedPartialFulfillmentClasses = [];
    const inProgressPartialFulfillmentClasses = [];

    // Populate the four declared arrays
    for (const cls of associatedClasses) {
      const sbcSatisfied = cls.course.sbcsSatisfied.find(
        (sbcSatisfied) => sbcSatisfied.sbc === sbc
      );

      if (cls.grade === null) {
        if (sbcSatisfied.partialFulfillment === true) {
          inProgressPartialFulfillmentClasses.push(cls);
        } else {
          inProgressFullFulfillmentClasses.push(cls);
        }
      } else {
        if (sbcSatisfied.partialFulfillment === true) {
          completedPartialFulfillmentClasses.push(cls);
        } else {
          completedFullFulfillmentClasses.push(cls);
        }
      }
    }

    const type = sbc[sbc.length - 1] === "+" ? "sbcPlus" : "sbc";

    /**
     * An SBC requirement is "satisfied" if there are any passed classes that completely fulfill it.
     *
     * An SBC requirement is "pending" if the completion of the in-progress classes pertaining to
     * the SBC causes the requirement to become "satisfied".
     *
     * An SBC requirement is "unsatisfied" if it is neither "satisfied" nor "pending".
     */
    if (completedFullFulfillmentClasses.length >= 1) {
      requirements.push({
        type,
        sbc,
        status: "satisfied",
        satisfiedClasses: completedFullFulfillmentClasses.slice(0, 1),
        inProgressClasses: [],
      });
    } else if (completedPartialFulfillmentClasses.length >= 2) {
      requirements.push({
        type,
        sbc,
        status: "satisfied",
        satisfiedClasses: completedPartialFulfillmentClasses.slice(0, 2),
        inProgressClasses: [],
      });
    } else if (inProgressFullFulfillmentClasses.length >= 1) {
      requirements.push({
        type,
        sbc,
        status: "pending",
        satisfiedClasses: [],
        inProgressClasses: inProgressFullFulfillmentClasses.slice(0, 1),
      });
    } else if (
      completedPartialFulfillmentClasses.length + inProgressPartialFulfillmentClasses.length >=
      2
    ) {
      requirements.push({
        type,
        sbc,
        status: "pending",
        satisfiedClasses: completedPartialFulfillmentClasses,
        inProgressClasses: inProgressPartialFulfillmentClasses.slice(
          0,
          2 - completedPartialFulfillmentClasses.length
        ),
      });
    } else {
      requirements.push({
        type,
        sbc,
        status: "unsatisfied",
        satisfiedClasses: completedPartialFulfillmentClasses,
        inProgressClasses: inProgressPartialFulfillmentClasses,
      });
    }
  }

  const satisfiedSbcPlusRequirements = sbcPlusRequirements.filter(
    (requirement) => requirement.status === "satisfied"
  );
  const inProgressSbcPlusRequirements = sbcPlusRequirements.filter(
    (requirement) => requirement.status === "pending"
  );

  let sbcPlusSetRequirement;

  /**
   * The sbcPlusSet requirement is "satisfied" if there are at least three sbcPlus requirements
   * satisfied.
   *
   * The sbcPlusSet requirement is "pending" if the completion of the in-progress sbcPlus
   * requirements causes the sbcPlusSet to become "satisfied".
   *
   * The sbcPlusSet requirement is "unsatisfied" if it is neither "satisfied" nor "pending".
   */
  if (satisfiedSbcPlusRequirements.length >= 3) {
    sbcPlusSetRequirement = {
      type: "sbcPlusSet",
      status: "satisfied",
      sbcPlusRequirements,
      satisfiedRequirements: satisfiedSbcPlusRequirements.slice(0, 3),
      inProgressRequirements: [],
    };
  } else if (satisfiedSbcPlusRequirements.length + inProgressSbcPlusRequirements >= 3) {
    sbcPlusSetRequirement = {
      type: "sbcPlusSet",
      status: "pending",
      sbcPlusRequirements,
      satisfiedRequirements: satisfiedSbcPlusRequirements,
      inProgressRequirements: inProgressSbcPlusRequirements.slice(
        0,
        3 - satisfiedSbcPlusRequirements.length
      ),
    };
  } else {
    sbcPlusSetRequirement = {
      type: "sbcPlusSet",
      status: "unsatisfied",
      sbcPlusRequirements,
      satisfiedRequirements: satisfiedSbcPlusRequirements,
      inProgressRequirements: inProgressSbcPlusRequirements,
    };
  }

  // All top-level requirements are "sbc" requirements and one "sbcPlusSet" requirement
  const allSbcRequirements = [...regularSbcRequirements, sbcPlusSetRequirement];

  const satisfiedSbcRequirements = allSbcRequirements.filter(
    (requirement) => requirement.status === "satisfied"
  );
  const inProgressSbcRequirements = allSbcRequirements.filter(
    (requirement) => requirement.status === "pending"
  );

  // Evaluate status based on all top-level SBC requirements
  let overallSbcRequirementsStatus;
  if (satisfiedSbcRequirements.length === allSbcRequirements.length) {
    overallSbcRequirementsStatus = "satisfied";
  } else if (
    satisfiedSbcRequirements.length + inProgressSbcRequirements.length ===
    allSbcRequirements.length
  ) {
    overallSbcRequirementsStatus = "pending";
  } else {
    overallSbcRequirementsStatus = "unsatisfied";
  }

  return {
    gpaRequirement,
    creditRequirement,
    upperDivisionCreditRequirement,
    sbcRequirements: {
      status: overallSbcRequirementsStatus,
      requirements: allSbcRequirements,
    },
  };
}

/**
 * Evaluates the status of a program's requirements based on the student's classes provided.
 *
 * @param {[*]} requirements
 * @param {[*]} classes
 */
function evaluateProgramRequirementsStatus(requirements, classes) {
  let classPool = [...classes];

  for (const requirement of requirements) {
    // If the `courseReuseEnabled` flag is set, use all of the student's classes in evaluating the
    // requirement. Otherwise, only use the current classes remaining in `classPool`.
    let selectedClasses = requirement.courseReuseEnabled ? classes : classPool;

    if (requirement.type === "courseSet") {
      evaluateCourseSetStatus(requirement, selectedClasses);

      // Remove all classes that are associated with the same courses as the classes used for this
      // courseSet requirement from the `classPool`.
      classPool = filterClassPool(classPool, requirement);
    } else if (requirement.type === "courseSetCreditFulfillment") {
      evaluateCourseSetCreditFulfillmentStatus(requirement, selectedClasses);

      // Remove all classes that are associated with the same courses as the classes used for this
      // courseSetCreditFulfillment requirement from the `classPool`.
      classPool = filterClassPool(classPool, requirement);
    } else if (requirement.type === "courseSetGpaFulfillment") {
      evaluateCourseSetGpaFulfillmentStatus(requirement, selectedClasses);
    } else if (requirement.type === "courseSetCollection") {
      evaluateCourseSetCollectionFulfillmentStatus(requirement, selectedClasses);

      // Remove all classes that are associated with the same courses as the classes used for this
      // courseSetCollection requirement from the class pool.
      for (const courseSet of [
        ...requirement.satisfiedCourseSets,
        ...requirement.inProgressCourseSets,
      ]) {
        // courseSetGpaFulfillment will not affect the class pool
        if (courseSet.type === "courseSetGpaFulfillment") {
          continue;
        }

        classPool = filterClassPool(classPool, courseSet);
      }
    } else if (requirement.type === "courseSetCollectionGroup") {
      evaluateCourseSetCollectionGroupFulfillmentStatus(requirement, selectedClasses);

      // Remove all classes that are associated with the same courses as the classes used for this
      // courseSetCollectionGroup requirement from the class pool.
      for (const courseSetCollection of [
        ...requirement.satisfiedCourseSetCollections,
        ...requirement.inProgressSetCollections,
      ]) {
        for (const courseSet of [
          ...courseSetCollection.satisfiedCourseSets,
          ...courseSetCollection.inProgressCourseSets,
        ]) {
          // courseSetGpaFulfillment will not affect the class pool
          if (courseSet.type === "courseSetGpaFulfillment") {
            continue;
          }

          classPool = filterClassPool(classPool, courseSet);
        }
      }
    }
  }
}

/**
 * Evaluates the status of the specified courseSet requirement.
 *
 * @param {*} requirement Requirement of type courseSet
 * @param {[*]} classes
 */
function evaluateCourseSetStatus(requirement, classes) {
  const { satisfiedClasses, inProgressClasses } = getSatisfiedAndInProgressClasses(
    requirement,
    classes
  );

  /**
   * `requirement.numCoursesRequired` === -1 means that all the courses in `requirement.courses`
   * are required (courseRanges and excludedCourses should be empty in this case).
   */
  if (requirement.numCoursesRequired === -1) {
    requirement.numCoursesRequired = requirement.courses.length;
  }

  /**
   * A courseSet requirement is "satisfied" if there are at least numCoursesRequired
   * satisfiedClasses.
   *
   * A courseSet requirement is "pending" if the completion of the in-progress classes results in
   * the courseSet requirement being "satisfied".
   *
   * A courseSet requirement is "unsatisfied" if it's not "satisfied" nor "pending".
   */
  if (satisfiedClasses.length >= requirement.numCoursesRequired) {
    requirement.status = "satisfied";

    // Only retain the minimum satisfied classes necessary to satisfy the courseSet
    requirement.satisfiedClasses = satisfiedClasses.slice(0, requirement.numCoursesRequired);

    requirement.inProgressClasses = [];
  } else if (satisfiedClasses.length + inProgressClasses.length >= requirement.numCoursesRequired) {
    requirement.status = "pending";
    requirement.satisfiedClasses = satisfiedClasses;

    // Only retain the minimum in-progress classes necessary to make the courseSet "pending"
    requirement.inProgressClasses = inProgressClasses.slice(
      0,
      requirement.numCoursesRequired - satisfiedClasses.length
    );
  } else {
    requirement.status = "unsatisfied";
    requirement.satisfiedClasses = satisfiedClasses;
    requirement.inProgressClasses = inProgressClasses;
  }
}

/**
 * Evaluates the status of the specified courseSetCreditFulfillment requirement.
 *
 * @param {*} requirement Requirement of type courseSetCreditFulfillment
 * @param {[*]} classes
 */
function evaluateCourseSetCreditFulfillmentStatus(requirement, classes) {
  const { satisfiedClasses, inProgressClasses, classExceptions } = getSatisfiedAndInProgressClasses(
    requirement,
    classes
  );

  // Sort `satisfiedClasses` and `inProgressClasses` by credits in descending order
  satisfiedClasses.sort((classA, classB) => classB.credits - classA.credits);
  inProgressClasses.sort((classA, classB) => classB.credits - classA.credits);

  requirement.satisfiedClasses = [];
  requirement.inProgressClasses = [];

  let totalCredits = 0;

  // Get minimum number of classes in `satisfiedClasses` that satisfy the courseSetCreditFulfillment
  for (const satisfiedClass of satisfiedClasses) {
    if (totalCredits >= requirement.numCreditsRequired) {
      break;
    }
    totalCredits += satisfiedClass.credits;
    requirement.satisfiedClasses.push(satisfiedClass);
  }

  /**
   * A courseSetCreditFulfillment requirement is "satisfied" if the sum of the credits of required
   * classes taken is greater than numCreditsRequired.
   */
  if (totalCredits >= requirement.numCreditsRequired) {
    requirement.status = "satisfied";
    return;
  }

  /**
   * Get minimum number of classes in `inProgressClasses` that be used to satisfy the
   * courseSetCreditFulfillment in addition to `satisfiedClasses`.
   */
  for (const inProgressClass of inProgressClasses) {
    if (totalCredits >= requirement.numCreditsRequired) {
      break;
    }
    totalCredits += inProgressClass.credits;
    requirement.inProgressClasses.push(inProgressClass);
  }

  /**
   * A courseSetCreditFulfillment requirement is "pending" if the sum of the credits of required
   * classes taken and in-progress is greater than numCreditsRequired.
   */
  if (totalCredits >= requirement.numCreditsRequired) {
    requirement.status = "pending";
    return;
  }

  requirement.status = "unsatisfied";
}

/**
 * Evaluates the status of the specified courseSetGpaFulfillment requirement.
 *
 * @param {*} requirement Requirement of type courseSetGpaFulfillment
 * @param {[*]} classes
 */
function evaluateCourseSetGpaFulfillmentStatus(requirement, classes) {
  // Exclude any classes associated with `excludedCourses` from consideration
  const applicableClasses = classes.filter(
    (cls) =>
      !requirement.excludedCourses.some(
        (excludedCourse) =>
          excludedCourse.subject === cls.course.subject &&
          excludedCourse.courseNum === cls.course.courseNum
      )
  );

  // Get graded classes in `courses` and `courseRanges`
  requirement.satisfiedClasses = applicableClasses.filter((cls) => {
    if (cls.grade === null) {
      return false;
    }

    return (
      requirement.courses.some(
        (course) =>
          cls.course.subject === course.subject && cls.course.courseNum === course.courseNum
      ) ||
      requirement.courseRanges.some(
        (courseRange) =>
          cls.course.subject === courseRange.subject &&
          cls.course.courseNum >= courseRange.courseNumRange[0] &&
          cls.course.courseNum <= courseRange.courseNumRange[1]
      )
    );
  });

  requirement.calculatedGpa = calculateCumGpa(requirement.satisfiedClasses, []);

  /**
   * Unlike courseSet or courseSetCreditFulfillment, courseSetGpaFulfillment does not have a
   * "pending" status.
   */
  if (requirement.calculatedGpa >= requirement.minGpaRequired) {
    requirement.status = "satisfied";
  } else {
    requirement.status = "unsatisfied";
  }
}

/**
 * Evaluates the status of the specified courseSetCollection requirement.
 *
 * @param {*} requirement Requirement of type courseSetCollection
 * @param {[*]} classes
 */
function evaluateCourseSetCollectionFulfillmentStatus(requirement, classes) {
  for (const courseSet of requirement.courseSets) {
    if (courseSet.type === "courseSet") {
      evaluateCourseSetStatus(courseSet, classes);
    } else if (courseSet.type === "courseSetCreditFulfillment") {
      evaluateCourseSetCreditFulfillmentStatus(courseSet, classes);
    } else if (courseSet.type === "courseSetGpaFulfillment") {
      evaluateCourseSetGpaFulfillmentStatus(courseSet, classes);
    } else {
      logger.warn(`Course set found with an unrecognized type: "${courseSet.type}"`);
    }
  }

  const satisfiedCourseSets = requirement.courseSets.filter(
    (courseSet) => courseSet.status === "satisfied"
  );
  const inProgressCourseSets = requirement.courseSets.filter(
    (courseSet) => courseSet.status === "pending"
  );

  // requirement.numCourseSetsRequired === -1 means that all the courseSets in
  // requirement.courseSets are required
  if (requirement.numCourseSetsRequired === -1) {
    requirement.numCourseSetsRequired = requirement.courseSets.length;
  }

  /**
   * A courseSetCollection requirement is "satisfied" if there are at least
   * numCourseSetsRequired satisfiedCourseSets.
   *
   * A courseSetCollection requirement is "pending" if the completion of the in-progress
   * courseSets results in the courseSetCollection requirement being "satisfied".
   *
   * A courseSetCollection requirement is "unsatisfied" if it's not "satisfied" nor "pending".
   */
  if (satisfiedCourseSets.length >= requirement.numCourseSetsRequired) {
    requirement.status = "satisfied";

    // Only retain the minimum satisfied courseSets necessary to satisfy the courseSetCollection
    requirement.satisfiedCourseSets = satisfiedCourseSets.slice(
      0,
      requirement.numCourseSetsRequired
    );

    requirement.inProgressCourseSets = [];
  } else if (
    satisfiedCourseSets.length + inProgressCourseSets.length >=
    requirement.numCourseSetsRequired
  ) {
    requirement.status = "pending";
    requirement.satisfiedCourseSets = satisfiedCourseSets;

    // Only retain the minimum in-progress courseSets necessary to make the courseSetCollection "pending"
    requirement.inProgressCourseSets = inProgressCourseSets.slice(
      0,
      requirement.numCourseSetsRequired - satisfiedCourseSets.length
    );
  } else {
    requirement.status = "unsatisfied";
    requirement.satisfiedCourseSets = satisfiedCourseSets;
    requirement.inProgressCourseSets = inProgressCourseSets;
  }
}

function evaluateCourseSetCollectionGroupFulfillmentStatus(requirement, classes) {
  for (const courseSetCollection of requirement.courseSetCollections) {
    evaluateCourseSetCollectionFulfillmentStatus(courseSetCollection, classes);
  }

  const satisfiedCourseSetCollections = requirement.courseSetCollections.filter(
    (courseSetCollection) => courseSetCollection.status === "satisfied"
  );
  const inProgressCourseSetCollections = requirement.courseSets.filter(
    (courseSetCollection) => courseSetCollection.status === "pending"
  );

  // requirement.numCourseSetCollectionsRequired === -1 means that all the courseSetCollections in
  // requirement.courseSetCollections are required
  if (requirement.numCourseSetCollectionsRequired === -1) {
    requirement.numCourseSetCollectionsRequired = requirement.courseSetCollections.length;
  }

  /**
   * A courseSetCollectionGroup requirement is "satisfied" if there are at least
   * numCourseSetCollectionsRequired satisfiedCourseSetCollections.
   *
   * A courseSetCollectionGroup requirement is "pending" if the completion of the in-progress
   * courseSetCollections results in the courseSetCollectionGroup requirement being "satisfied".
   *
   * A courseSetCollectionGroup requirement is "unsatisfied" if it's not "satisfied" nor "pending".
   */
  if (satisfiedCourseSetCollections.length >= requirement.numCourseSetCollectionsRequired) {
    requirement.status = "satisfied";

    // Only retain the minimum satisfied courseSetCollections necessary to satisfy the
    // courseSetCollectionGroup
    requirement.satisfiedCourseSetCollections = satisfiedCourseSetCollections.slice(
      0,
      requirement.numCourseSetCollectionsRequired
    );

    requirement.inProgressCourseSetCollections = [];
  } else if (
    satisfiedCourseSetCollections.length + inProgressCourseSetCollections.length >=
    requirement.numCourseSetCollectionsRequired
  ) {
    requirement.status = "pending";
    requirement.satisfiedCourseSetCollections = satisfiedCourseSetCollections;

    // Only retain the minimum in-progress courseSetCollections necessary to make the
    // courseSetCollectionGroup "pending"
    requirement.inProgressCourseSetCollections = inProgressCourseSetCollections.slice(
      0,
      requirement.numCourseSetCollectionsRequired - satisfiedCourseSetCollections.length
    );
  } else {
    requirement.status = "unsatisfied";
    requirement.satisfiedCourseSetCollections = satisfiedCourseSetCollections;
    requirement.inProgressCourseSetCollections = inProgressCourseSetCollections;
  }
}

/**
 * From `classes`, get classes that can satisfy `requirement`, classes that are in-progress with
 * respect to `requirement`, and classes that are exceptions with respect to `requirement`.
 *
 * @param {*} requirement Requirement of type courseSet or courseSetCreditFulfillment
 * @param {[*]} classes
 * @returns {{
 *  satisfiedClasses: [*];
 *  inProgressClasses: [*];
 *  classExceptions: [*];
 * }}
 */
function getSatisfiedAndInProgressClasses(requirement, classes) {
  // Exclude any classes associated with `excludedCourses` from consideration
  const applicableClasses = classes.filter(
    (cls) =>
      !requirement.excludedCourses.some(
        (excludedCourse) =>
          excludedCourse.subject === cls.course.subject &&
          excludedCourse.courseNum === cls.course.courseNum
      )
  );

  /**
   * Classes that can satisfy this requirement.
   *
   * Caveats:
   * - Classes pertaining to course exceptions are excluded in this list.
   * - Limits on the number of transfer courses or S/U courses that can be applied to the major are
   * not considered. Postprocessing must be done outside of this function to account for that.
   */
  let satisfiedClasses = applicableClasses.filter((cls) => {
    // Ensure the class is graded with a letter grade or "S"
    if (cls.grade === null || !applicableMinGrades.includes(cls.grade)) {
      return false;
    }

    // Ensure the class is not associated with a course exception
    if (requirement.type === "courseSetCreditFulfillment") {
      const isCourseException = requirement.courseExceptionSets.some((courseExceptionSet) =>
        courseExceptionSet.courses.some(
          (course) =>
            cls.course.subject === course.subject && cls.course.courseNum === course.courseNum
        )
      );
      if (isCourseException) {
        return false;
      }
    }

    /**
     * Check that the class is associated with a course in `courses` or `courseRanges` and that the
     * class satisfies that course.
     */
    return (
      requirement.courses.some((course) => {
        // Ensure the class matches the course
        if (cls.course.subject !== course.subject || cls.course.courseNum !== course.courseNum) {
          return false;
        }

        /**
         * Ensure the class' grade satisfies the course's minimum grade required.
         *
         * If the specified minimum grade required is "S", assume the course can only be satisfied
         * with a grade of "S".
         */
        if (cls.grade === "S" && course.minGradeRequired === "S") {
          return true;
        } else if (
          cls.grade !== "S" &&
          course.minGradeRequired !== "S" &&
          gradeToPointValueMap[cls.grade] >= gradeToPointValueMap[course.minGradeRequired]
        ) {
          return true;
        } else {
          return false;
        }
      }) ||
      requirement.courseRanges.some(
        (courseRange) =>
          cls.course.subject === courseRange.subject &&
          cls.course.courseNum >= courseRange.courseNumRange[0] &&
          cls.course.courseNum <= courseRange.courseNumRange[1] &&
          cls.grade !== "S" &&
          gradeToPointValueMap[cls.grade] > gradeToPointValueMap["C"]
      )
    );
  });

  // If there are two satisfied classes associated with the same course, choose the class with
  // the highest grade. If the course can only be satisfied with a grade of "S", just choose any
  // one of the classes.
  satisfiedClasses = Object.values(
    satisfiedClasses.reduce((uniqueClassMap, cls) => {
      const key = `${cls.course.subject} ${cls.course.courseNum}`;

      if (key in uniqueClassMap) {
        const existingClass = uniqueClassMap[key];
        if (
          cls.grade !== "S" &&
          gradeToPointValueMap[cls.grade] > gradeToPointValueMap[existingClass.grade]
        ) {
          uniqueClassMap[key] = cls;
        }
      } else {
        uniqueClassMap[key] = cls;
      }

      return uniqueClassMap;
    }, {})
  );

  /**
   * Classes that are in-progress but can satisfy this requirement if the adequate grade is met.
   *
   * Caveats:
   * - Classes pertaining to course exceptions are excluded in this list.
   * - Limits on the number of transfer courses or S/U courses that can be applied to the major are
   * not considered. Postprocessing must be done outside of this function to account for that.
   */
  let inProgressClasses = applicableClasses.filter((cls) => {
    // Ensure the class is in-progress
    if (cls.grade !== null) {
      return false;
    }

    /**
     * `inProgressClasses` and `satisfiedClasses` should be disjoint.
     *
     * Ensure the in-progress class is not associated with any of the same courses as the
     * `satisfiedClasses` (in case a student is just retaking a course).
     */
    if (
      satisfiedClasses.some(
        (satisfiedClass) =>
          cls.course.subject === satisfiedClass.course.subject &&
          cls.course.courseNum === satisfiedClass.course.courseNum
      )
    ) {
      return false;
    }

    // Ensure the class is not associated with a course exception
    if (requirement.type === "courseSetCreditFulfillment") {
      const isCourseException = requirement.courseExceptionSets.some((courseExceptionSet) =>
        courseExceptionSet.courses.some(
          (course) =>
            cls.course.subject === course.subject && cls.course.courseNum === course.courseNum
        )
      );
      if (isCourseException) {
        return false;
      }
    }

    // Check that the class is associated with a course in `courses` or `courseRanges`.
    return (
      requirement.courses.some(
        (course) =>
          cls.course.subject === course.subject && cls.course.courseNum === course.courseNum
      ) ||
      requirement.courseRanges.some(
        (courseRange) =>
          cls.course.subject === courseRange.subject &&
          cls.course.courseNum >= courseRange.courseNumRange[0] &&
          cls.course.courseNum <= courseRange.courseNumRange[1]
      )
    );
  });

  /**
   * If there are somehow two in-progress classes associated with the same course, choose the
   * class from the latest term.
   */
  inProgressClasses = Object.values(
    inProgressClasses.reduce((uniqueClassMap, cls) => {
      const key = `${cls.course.subject} ${cls.course.courseNum}`;

      if (key in uniqueClassMap) {
        const existingClass = uniqueClassMap[key];
        if (getTermValue(cls.term) > getTermValue(existingClass.term)) {
          uniqueClassMap[key] = cls;
        }
      } else {
        uniqueClassMap[key] = cls;
      }

      return uniqueClassMap;
    }, {})
  );

  /**
   * Classes that pertain to the courses in `courseExceptionSets`.
   *
   * TO BE WORKED ON LATER.
   */
  const classExceptions = [];

  return { satisfiedClasses, inProgressClasses, classExceptions };
}

/**
 * Filters `classPool` by classes that are not in `satisfiedClasses` nor `inProgressClasses` of
 * `requirement` and returns the filtered results in a new array.
 *
 * @param {[*]} classPool
 * @param {*} requirement Requirement of type courseSet or courseSetCreditFulfillment.
 * @returns The new array of classes as a result of filtration.
 */
function filterClassPool(classPool, requirement) {
  return classPool.filter(
    (cls) =>
      !requirement.satisfiedClasses.some(
        (satisfiedClass) =>
          satisfiedClass.course.subject === cls.course.subject &&
          satisfiedClass.course.courseNum === cls.course.courseNum
      ) &&
      !requirement.inProgressClasses.some(
        (inProgressClass) =>
          inProgressClass.course.subject === cls.course.subject &&
          inProgressClass.course.courseNum === cls.course.courseNum
      )
  );
}

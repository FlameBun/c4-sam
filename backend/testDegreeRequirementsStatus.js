import { connectDb } from "./config/connectDb.js";
import { logger } from "./config/logger.js";
import ClassModel from "./models/classModel.js";
import {
  MajorDegreeRequirements,
  MinorDegreeRequirements,
} from "./models/degreeRequirementsModel.js";
import { Student } from "./models/userModel.js";
import { gradeToPointValueMap } from "./services/gradeToPointValueMap.js";
import { semesterToOrderMap } from "./models/shared/termSchema.js";

await connectDb();

const studentId = "6902ae46d8fa8bdabceb7651";

const student = await Student.findById(studentId)
  .select("majors plannedMajors minors plannedMinors unknownClasses transferCourses")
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

evaluateRequirementsStatus(majorDegreeRequirements[0].requirements, classes);
logger.debug(majorDegreeRequirements[0]);

// logger.debug(classes);
// logger.debug(majorDegreeRequirements);
// logger.debug(minorDegreeRequirements);

process.exit(0);

function evaluateRequirementsStatus(requirements, classes) {
  let classPool = [...classes];

  for (const requirement of requirements) {
    if (requirement.type === "courseSet") {
      evaluateCourseSetStatus(requirement, classPool);

      // Remove all classes that are associated with the same courses as the classes used for this
      // courseSet requirement from the class pool
      classPool = classPool.filter(
        (cls) =>
          !requirement.passedClasses.some(
            (passedClass) =>
              passedClass.course.subject === cls.course.subject &&
              passedClass.course.courseNum === cls.course.courseNum
          ) &&
          !requirement.inProgressClasses.some(
            (inProgressClass) =>
              inProgressClass.course.subject === cls.course.subject &&
              inProgressClass.course.courseNum === cls.course.courseNum
          )
      );
    } else if (requirement.type === "courseSetCollection") {
      for (const courseSet of requirement.courseSets) {
        evaluateCourseSetStatus(courseSet, classPool);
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
       * A courseSetCollection requirement is "unsatisfied" if it's not "satisfied" or "pending".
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

      // Remove all classes that are associated with the same courses as the classes used for this
      // courseSetCollection requirement from the class pool
      for (const courseSet of [
        ...requirement.satisfiedCourseSets,
        ...requirement.inProgressCourseSets,
      ]) {
        classPool = classPool.filter(
          (cls) =>
            !courseSet.passedClasses.some(
              (passedClass) =>
                passedClass.course.subject === cls.course.subject &&
                passedClass.course.courseNum === cls.course.courseNum
            ) &&
            !courseSet.inProgressClasses.some(
              (inProgressClass) =>
                inProgressClass.course.subject === cls.course.subject &&
                inProgressClass.course.courseNum === cls.course.courseNum
            )
        );
      }
    }
  }
}

function evaluateCourseSetStatus(requirement, classes) {
  // Filter the current class pool by classes in "courses" and classes in any "courseRange"
  let applicableClasses = classes.filter(
    (cls) =>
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

  // Filter applicable classes by classes that are NOT in excludedCourses
  applicableClasses = applicableClasses.filter(
    (cls) =>
      !requirement.excludedCourses.some(
        (excludedCourse) =>
          excludedCourse.subject === cls.course.subject &&
          excludedCourse.courseNum === cls.course.courseNum
      )
  );

  const passedClasses = Object.values(
    applicableClasses
      // Filter by classes the student has passed (at least a C)
      .filter(
        (cls) => cls.grade !== null && gradeToPointValueMap[cls.grade] >= gradeToPointValueMap["C"]
      )
      // If there are two passed classes associated with the same course, choose the class with
      // the highest grade.
      .reduce((uniqueClassMap, cls) => {
        const key = `${cls.course.subject} ${cls.course.courseNum}`;

        if (key in uniqueClassMap) {
          const existingClass = uniqueClassMap[key];
          if (gradeToPointValueMap[cls.grade] > gradeToPointValueMap[existingClass.grade]) {
            uniqueClassMap[key] = cls;
          }
        } else {
          uniqueClassMap[key] = cls;
        }

        return uniqueClassMap;
      }, {})
  );

  let inProgressClasses = Object.values(
    applicableClasses
      // Filter by in-progress classes that are not associated with any of the same courses as
      // the passedClasses (in case a student is just retaking a course)
      .filter(
        (applicableClass) =>
          applicableClass.grade === null &&
          !passedClasses.some(
            (passedClass) =>
              applicableClass.course.subject === passedClass.course.subject &&
              applicableClass.course.courseNum === passedClass.course.courseNum
          )
      )
      // If there are somehow two in-progress classes associated with the same course, choose the
      // class from the latest term
      .reduce((uniqueClassMap, cls) => {
        const key = `${cls.course.subject} ${cls.course.courseNum}`;

        if (key in uniqueClassMap) {
          const existingClass = uniqueClassMap[key];
          if (
            cls.term.year > existingClass.term.year ||
            (cls.term.year === existingClass.term.year &&
              semesterToOrderMap[cls.term.semester] >
                semesterToOrderMap[existingClass.term.semester])
          ) {
            uniqueClassMap[key] = cls;
          }
        } else {
          uniqueClassMap[key] = cls;
        }

        return uniqueClassMap;
      }, {})
  );

  // requirement.numCoursesRequired === -1 means that all the courses in requirement.courses
  // are required (courseRanges and excludedCourses are empty in this case).
  if (requirement.numCoursesRequired === -1) {
    requirement.numCoursesRequired = requirement.courses.length;
  }

  /**
   * A courseSet requirement is "satisfied" if there are at least numCoursesRequired
   * passedClasses.
   *
   * A courseSet requirement is "pending" if the completion of the in-progress classes results in
   * the courseSet requirement being "satisfied".
   *
   * A courseSet requirement is "unsatisfied" if it's not "satisfied" or "pending".
   */
  if (passedClasses.length >= requirement.numCoursesRequired) {
    requirement.status = "satisfied";

    // Only retain the minimum passed classes necessary to satisfy the courseSet
    requirement.passedClasses = passedClasses.slice(0, requirement.numCoursesRequired);

    requirement.inProgressClasses = [];
  } else if (passedClasses.length + inProgressClasses.length >= requirement.numCoursesRequired) {
    requirement.status = "pending";
    requirement.passedClasses = passedClasses;

    // Only retain the minimum in-progress classes necessary to make the courseSet "pending"
    requirement.inProgressClasses = inProgressClasses.slice(
      0,
      requirement.numCoursesRequired - passedClasses.length
    );
  } else {
    requirement.status = "unsatisfied";
    requirement.passedClasses = passedClasses;
    requirement.inProgressClasses = inProgressClasses;
  }
}

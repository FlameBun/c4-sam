import { StatusCodes } from "http-status-codes";
import { Student } from "../../models/userModel.js";
import ClassModel from "../../models/classModel.js";
import { calculateCumGpa } from "../../services/calculateCumGpa.js";
import { calculateCumCredits } from "../../services/calculateCumCredits.js";
import { logger } from "../../config/logger.js";
import Result from "../../models/result.js";
import { semesterToOrderMap } from "../../models/shared/termSchema.js";
import Course from "../../models/courseModel.js";
import { getTermValue } from "../../services/termUtils.js";

export async function getStudentAcademicHistory(req, res) {
  try {
    // authUser is the requesting student user
    const { authUser } = req;

    // Query for student's known/unknown classes and transfer courses
    const knownClassesQuery = ClassModel.find(
      { "enrolledStudents.student": authUser._id },
      {
        _id: 1,
        "course.subject": 1,
        "course.courseNum": 1,
        "term.semester": 1,
        "term.year": 1,
        // Include only one matching subdocument, not the whole array
        enrolledStudents: { $elemMatch: { student: authUser._id } },
      }
    ).lean();
    const studentQuery = Student.findById(authUser._id)
      .select(
        `
          -_id -role unknownClasses._id unknownClasses.term unknownClasses.course
          unknownClasses.credits unknownClasses.gpnc unknownClasses.grade transferCourses
        `
      )
      .lean();
    const [knownClasses, student] = await Promise.all([knownClassesQuery, studentQuery]);
    const unknownClasses = student?.unknownClasses ?? [];
    const transferCourses = student?.transferCourses ?? [];

    // Query for the courses corresponding to the student's classes
    const subjectCourseNumPairs = [...knownClasses, ...unknownClasses].map((sbuClass) => ({
      subject: sbuClass.course.subject,
      courseNum: sbuClass.course.courseNum,
    }));
    const courses = await Course.find({ $or: subjectCourseNumPairs })
      .select("_id title subject courseNum version")
      .lean();

    // Populate each class with its appropriate course title, or null if the appropriate course
    // info does not exist in SAM
    for (const sbuClass of [...knownClasses, ...unknownClasses]) {
      const classTermValue = getTermValue(sbuClass.term);

      // Filter by courses that correspond to the current class
      const matchingCourses = courses.filter(
        (course) =>
          course.subject === sbuClass.course.subject &&
          course.courseNum === sbuClass.course.courseNum
      );

      if (matchingCourses.length === 0) {
        sbuClass.course.title = null;
        continue;
      }

      // Get the course from the nearest term
      const nearestCourse = matchingCourses.reduce((nearestCourse, course) => {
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

      sbuClass.course.title = nearestCourse.title;
    }

    const termToClassesMap = {};

    // Group known and unknown classes together by term
    for (const knownClass of knownClasses) {
      const key = `${knownClass.term.semester} ${knownClass.term.year}`;
      const metrics = knownClass.enrolledStudents[0]; // Grade, credits

      if (!termToClassesMap[key]) {
        termToClassesMap[key] = [];
      }

      termToClassesMap[key].push({
        _id: knownClass._id,
        course: knownClass.course,
        grade: metrics.grade,
        credits: metrics.credits,
      });
    }
    for (const unknownClass of unknownClasses) {
      const key = `${unknownClass.term.semester} ${unknownClass.term.year}`;
      if (!termToClassesMap[key]) {
        termToClassesMap[key] = [];
      }
      termToClassesMap[key].push({
        _id: unknownClass._id,
        course: unknownClass.course,
        grade: unknownClass.grade,
        credits: unknownClass.credits,
      });
    }

    const termGroups = [];

    // Insert classes grouped by term into termGroups
    for (const [key, classes] of Object.entries(termToClassesMap)) {
      const [semester, year] = key.split(" ");

      termGroups.push({
        term: {
          semester,
          year: Number(year),
        },
        classes,
      });
    }

    // Sort termGroups by term in ascending order; sort by year first, then semester second
    termGroups.sort((groupA, groupB) => {
      const { semester: semesterA, year: yearA } = groupA.term;
      const { semester: semesterB, year: yearB } = groupB.term;

      if (yearA < yearB) {
        return -1;
      } else if (yearA > yearB) {
        return 1;
      }

      if (semesterToOrderMap[semesterA] < semesterToOrderMap[semesterB]) {
        return -1;
      } else if (semesterToOrderMap[semesterA] > semesterToOrderMap[semesterB]) {
        return 1;
      }

      // Should never reach here; each termGroup is identified by a unique term
      return 0;
    });

    const allClasses = [];

    // Calculate term GPA, cumulative GPA, and cumulative credits at the end of each completed term
    for (const termGroup of termGroups) {
      allClasses.push(...termGroup.classes);

      termGroup.termGpa = calculateCumGpa(termGroup.classes, []);
      termGroup.cumGpa = calculateCumGpa(allClasses, []);
      termGroup.termCredits = calculateCumCredits(termGroup.classes, []);
      termGroup.cumCredits = calculateCumCredits(allClasses, []);
    }

    // Lastly, calculate total cumulative GPA/credits and factor in transfer GPA/credits
    const cumGpa = calculateCumGpa(allClasses, transferCourses);
    const cumCredits = calculateCumCredits(allClasses, transferCourses);
    const transferCourseData = {
      transferCourses,
      transferGpa: calculateCumGpa([], transferCourses),
      cumGpa,
      transferCredits: calculateCumCredits([], transferCourses),
      cumCredits,
    };

    // logger.debug("------- knownClasses -------");
    // logger.debug(knownClasses);
    // logger.debug("------- unknownClasses -------");
    // logger.debug(unknownClasses);
    // logger.debug("------- termGroups -------");
    // logger.debug(termGroups);
    // logger.debug("------- transferCourseData -------");
    // logger.debug(transferCourseData);

    Result.success(res, StatusCodes.OK, "Success", {
      termGroups,
      transferCourseData,
      cumGpa,
      cumCredits,
    });
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Could not fetch student academic history."
    );
  }
}

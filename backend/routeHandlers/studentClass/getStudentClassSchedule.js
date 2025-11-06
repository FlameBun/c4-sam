import { StatusCodes } from "http-status-codes";
import Result from "../../models/result.js";
import { logger } from "../../config/logger.js";
import ClassModel from "../../models/classModel.js";
import { getTermValue } from "../../services/termUtils.js";
import Course from "../../models/courseModel.js";

export async function getStudentClassSchedule(req, res) {
  try {
    // authUser is the requesting student user
    const { authUser } = req;

    // TEMPORARY: GET CURRENT TERM DIFFERENTLY LATER
    const currentTerm = { semester: "Fall", year: 2025 };

    // enrolled classes
    const enrolledClassQuery = await ClassModel.find(
      {
        "enrolledStudents.student": authUser._id,
        "term.semester": currentTerm.semester,
        "term.year": currentTerm.year,
      },
      { enrolledStudents: { $elemMatch: { student: authUser._id } } }
    )
      .select(
        "_id course.subject course.courseNum section classNum instructors days startTime endTime location component"
      )
      .lean();

    // query for the courses corresponding to the student's classses
    const subjectEnrolledCourseNumPairs = enrolledClassQuery.map((sbuClass) => ({
      subject: sbuClass.course.subject,
      courseNum: sbuClass.course.courseNum,
    }));

    const enrolledCourses = await Course.find({ $or: subjectEnrolledCourseNumPairs })
      .select("_id title subject courseNum")
      .lean();

    // Populate each class with its appropriate course title, or null if the appropriate course
    // info does not exist in SAM
    const currentTermValue = getTermValue(currentTerm);
    for (const sbuClass of enrolledClassQuery) {
      // Filter by courses that correspond to the current class
      const matchingCourses = enrolledCourses.filter(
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
        const diff = Math.abs(getTermValue(course.term) - currentTermValue);
        const nearestDiff = Math.abs(getTermValue(nearestCourse.term) - currentTermValue);

        if (diff < nearestDiff) return course;
        if (diff > nearestDiff) return nearestCourse;

        // Prefer course from past term if there is a tie-breaker in closeness to the current term
        if (getTermValue(course.term) < currentTermValue) {
          return course;
        } else {
          return nearestCourse;
        }
      });

      sbuClass.course.title = nearestCourse.title;
    }

    // waitlisted classes
    const waitlistClassQuery = await ClassModel.find({
      waitlist: authUser._id,
      "term.semester": currentTerm.semester,
      "term.year": currentTerm.year,
    })
      .select(
        "_id course.subject course.courseNum section classNum instructors days startTime endTime location waitlistCapacity waitlist component"
      )
      .lean();

    // query for the courses corresponding to the student's classses
    const subjectWaitlistCourseNumPairs = waitlistClassQuery.map((sbuClass) => ({
      subject: sbuClass.course.subject,
      courseNum: sbuClass.course.courseNum,
    }));

    const waitlistCourses = await Course.find({ $or: subjectWaitlistCourseNumPairs })
      .select("_id title subject courseNum")
      .lean();

    // Populate each class with its appropriate course title, or null if the appropriate course
    // info does not exist in SAM
    for (const sbuClass of waitlistClassQuery) {
      // Filter by courses that correspond to the current class
      const matchingCourses = waitlistCourses.filter(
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
        const diff = Math.abs(getTermValue(course.term) - currentTermValue);
        const nearestDiff = Math.abs(getTermValue(nearestCourse.term) - currentTermValue);

        if (diff < nearestDiff) return course;
        if (diff > nearestDiff) return nearestCourse;

        // Prefer course from past term if there is a tie-breaker in closeness to the current term
        if (getTermValue(course.term) < currentTermValue) {
          return course;
        } else {
          return nearestCourse;
        }
      });

      sbuClass.course.title = nearestCourse.title;

      const index = sbuClass.waitlist.findIndex(
        (entry) => entry?.toString?.() === authUser._id?.toString?.()
      );

      sbuClass.waitlistPosition = index >= 0 ? index + 1 : null;
    }

    Result.success(res, StatusCodes.OK, "Success", {
      term: currentTerm,
      enrolledClassQuery,
      waitlistClassQuery,
    });
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Could not fetch student dashboard info."
    );
  }
}

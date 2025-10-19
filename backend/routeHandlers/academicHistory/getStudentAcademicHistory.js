import { StatusCodes } from "http-status-codes";
import { Student } from "../../models/userModel.js";
import ClassModel from "../../models/classModel.js";
import { calculateCumGpa } from "../../services/calculateCumGpa.js";
import { calculateCumCredits } from "../../services/calculateCumCredits.js";
import { logger } from "../../config/logger.js";
import Result from "../../models/result.js";

export async function getStudentAcademicHistory(req, res) {
  try {
    // authUser is the requesting student user
    const { authUser } = req;

    // query for all classes the student has taken
    const classesQuery = await ClassModel.find({ "enrolledStudents.student": authUser._id })
      .select("course.subject course.courseNum enrolledStudents term")
      .lean();

    const studentClasses = classesQuery.map((cls) => {
      const studentRecord = cls.enrolledStudents.find(
        (enr) => enr.student.toString() === authUser._id.toString()
      );

      return {
        subject: cls.course.subject,
        courseNum: cls.course.courseNum,
        term: cls.term,
        grade: studentRecord?.grade,
        credits: studentRecord?.creditsRewarded ?? 0,
      };
    });

    // group classes by semester
    const semestersMap = {};
    for (const cls of studentClasses) {
      const key = `${cls.term.semester} ${cls.term.year}`;
      if (!semestersMap[key]) semestersMap[key] = [];
      semestersMap[key].push(cls);
    }

    const semesters = Object.entries(semestersMap).map(([semesterName, semesterClasses]) => ({
      semester: semesterName,
      classes: semesterClasses,
      termGpa: calculateCumGpa(semesterClasses, []),
      termCredits: calculateCumCredits(semesterClasses, []),
    }));

    const cumulativeGpa = calculateCumGpa(studentClasses, []);
    const cumulativeCredits = calculateCumCredits(studentClasses, []);

    Result.success(res, StatusCodes.OK, "Success", {
      semesters,
      cumulativeGpa,
      cumulativeCredits,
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

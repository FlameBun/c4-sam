import { StatusCodes } from "http-status-codes";
import ClassModel from "../../models/classModel.js";
import Course from "../../models/courseModel.js";
import Result from "../../models/result.js";
import { logger } from "../../config/logger.js";

export async function getClassRoster(req, res) {
  try {
    const classId = req.params.classId;

    // TEMPORARY: GET CURRENT TERM DIFFERENTLY LATER
    const currentTerm = { semester: "Fall", year: 2025 };

    // query for class roster
    const classQuery = await ClassModel.findOne({
      _id: classId,
      "term.year": currentTerm.year,
      "term.semester": currentTerm.semester,
    })
      .select("_id course.subject course.courseNum section enrolledStudents")
      .populate({
        path: "enrolledStudents.student",
        select: "name.first name.last sbuId email majors",
      })
      .lean();

    // fetch the related course to add title info
    const course = await Course.findOne({
      subject: classQuery.course.subject,
      courseNum: classQuery.course.courseNum,
    })
      .select("_id title subject courseNum")
      .lean();

    if (course) {
      classQuery.course.title = course.title;
    } else {
      classQuery.course.title = null;
    }

    Result.success(res, StatusCodes.OK, "Success", {
      term: currentTerm,
      classQuery,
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

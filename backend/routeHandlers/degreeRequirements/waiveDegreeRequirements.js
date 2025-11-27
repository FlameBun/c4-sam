import { DegreeRequirementWaiver } from "../../models/degreeRequirementWaiverModel.js";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";
import { StatusCodes } from "http-status-codes";
import { Student } from "../../models/userModel.js";
import { logger } from "../../config/logger.js";
import { getCurrentTerm } from "../../services/termUtils.js";

export async function waiveDegreeRequirements(req, res) {
  try {
    const { studentId, course } = req.body;

    const studentExists = await Student.exists({ _id: studentId });

    if (!studentExists) {
      return Result.failure(res, StatusCodes.BAD_REQUEST, "Student not found.");
    }

    const currentTerm = await getCurrentTerm();

    await DegreeRequirementWaiver.create({
      student: studentId,
      registrar: {
        ref: req.authUser._id,
        name: req.authUser.name,
      },
      waivedCourse: course,
      term: currentTerm,
    });

    Result.success(res, StatusCodes.NO_CONTENT, ShareMessages.SUCCESS);
  } catch (error) {
    logger.error(error);

    // Check if the error is due to a duplicate DegreeRequirementWaiver
    if (error.code === 11000) {
      return Result.failure(
        res,
        StatusCodes.CONFLICT,
        `The student has already been waived for ${course.subject} ${course.courseNum}.`
      );
    }

    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Failed to create degree requirement waiver for student."
    );
  }
}

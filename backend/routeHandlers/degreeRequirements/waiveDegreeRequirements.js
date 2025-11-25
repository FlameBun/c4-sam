import { DegreeRequirementWaiver } from "../../models/degreeRequirementWaiverModel.js";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";
import { StatusCodes } from "http-status-codes";
import { logger } from "../../config/logger.js";

export async function waiveDegreeRequirements(req, res) {
  try {
    const { studentId, course } = req.body;

    await DegreeRequirementWaiver.create({
      student: studentId,
      registrar: {
        ref: req.authUser._id,
        name: req.authUser.name,
      },
      waivedCourse: course,
    });

    Result.success(res, StatusCodes.NO_CONTENT, ShareMessages.SUCCESS);
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Failed to create degree requirement waiver for student."
    );
  }
}

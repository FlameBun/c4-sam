import { StatusCodes } from "http-status-codes";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";
import { Student } from "../../models/userModel.js";
import { Types } from "mongoose";

export async function getDegreeRequirementsStatus(req, res) {
  try {
    Result.success(res, StatusCodes.OK, ShareMessages.SUCCESS, {});
  } catch (error) {
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Failed to retrieve student's degree requirements status."
    );
  }
}

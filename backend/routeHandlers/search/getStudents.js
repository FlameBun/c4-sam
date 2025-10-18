import { StatusCodes } from "http-status-codes";
import { Student } from "../../models/userModel.js";
import { logger } from "../../config/logger.js";
import Result from "../../models/result.js";
import Joi from "joi";

const studentQuerySchema = Joi.object({
  sbuId: Joi.string().trim().allow(""),
  firstName: Joi.string().trim().allow(""),
  lastName: Joi.string().trim().allow(""),
  college: Joi.string().trim().allow(""),
  aoi: Joi.string().trim().allow(""),
  major: Joi.string().trim().allow(""),
  minor: Joi.string().trim().allow(""),
  actualGraduationTerm: Joi.alternatives().try(
    // If provided
    Joi.object({
      semester: Joi.string().trim(),
      year: Joi.number(),
    }),
    // If not provided
    Joi.string().allow("")
  ),
  page: Joi.number().integer().min(1),
});

export async function getStudents(req, res) {
  try {
    // Validate query parameters in request; error if invalid
    const { error, value } = studentQuerySchema.validate(req.query, {
      stripUnknown: true,
      convert: true, // Convert types
    });
    if (error) {
      logger.error(error);
      Result.failure(res, StatusCodes.BAD_REQUEST, error.details[0].message);
      return;
    }

    const { sbuId, firstName, lastName, college, aoi, major, minor, actualGraduationTerm, page } =
      value;

    // Construct filter object
    const filters = {};
    if (sbuId) {
      const sbuIdNumber = Number(sbuId);
      filters.sbuId = isNaN(sbuIdNumber) ? null : sbuIdNumber;
    }
    if (firstName) filters["name.first"] = { $regex: `^${firstName}`, $options: "i" };
    if (lastName) filters["name.last"] = { $regex: `^${lastName}`, $options: "i" };
    if (college) filters.collegeAcronym = college;
    if (aoi) filters.aoi = aoi;
    if (major) filters["majors.majorName"] = major;
    if (minor) filters["minors.minorName"] = minor;
    if (actualGraduationTerm) {
      filters["actualGraduationTerm.semester"] = actualGraduationTerm.semester;
      filters["actualGraduationTerm.year"] = actualGraduationTerm.year;
    }

    const limit = 20; // Max students entries to send back in response
    const skip = (page - 1) * limit; // # of entries to skip in database

    // Query for both students and their count for pagination
    const [students, totalEntries] = await Promise.all([
      Student.find(filters)
        .select(
          `
            _id sbuId email name.first name.last collegeAcronym aoi majors.majorName majors.degree
            minors.minorName actualGraduationTerm classStanding
          `
        )
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments(filters),
    ]);

    Result.success(res, StatusCodes.OK, "Success", {
      students,
      totalEntries,
      totalPages: Math.ceil(totalEntries / limit),
    });
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Could not fetch students."
    );
  }
}

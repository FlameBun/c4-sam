import { StatusCodes } from "http-status-codes";
import Result from "../../models/result.js";
import { logger } from "../../config/logger.js";
import yaml from "js-yaml";
import Program from "../../models/programModel.js";
import {
  MajorDegreeRequirements,
  MinorDegreeRequirements,
} from "../../models/degreeRequirementsModel.js";
import {
  MajorAdmissionRequirements,
  MinorAdmissionRequirements,
} from "../../models/admissionRequirementsModel.js";

export async function importDegreeRequirements(req, res) {
  try {
    // Parse YAML file
    const yamlString = req.file.buffer.toString();
    const {
      majorDegreeRequirements,
      minorDegreeRequirements,
      majorAdmissionRequirements,
      minorAdmissionRequirements,
    } = yaml.load(yamlString);

    const degreeReqImportErrorLogs = [];
    const admissionReqImportErrorLogs = [];

    const allPromiseResults = [];
    const importDegreeReqPromises = []; // Promises for degree requirement creation
    const importAdmissionReqPromises = []; // Promises for admission requirement creation

    if (majorDegreeRequirements) {
      importDegreeReqPromises.push(
        importMajorDegreeRequirements(majorDegreeRequirements, degreeReqImportErrorLogs)
      );
    }

    if (minorDegreeRequirements) {
      importDegreeReqPromises.push(
        importMinorDegreeRequirements(minorDegreeRequirements, degreeReqImportErrorLogs)
      );
    }

    const importDegreeResults = await Promise.allSettled(importDegreeReqPromises);
    allPromiseResults.push(importDegreeResults);

    if (majorAdmissionRequirements) {
      importAdmissionReqPromises.push(
        importMajorAdmissionRequirements(majorAdmissionRequirements, admissionReqImportErrorLogs)
      );
    }

    if (minorAdmissionRequirements) {
      importAdmissionReqPromises.push(
        importMinorAdmissionRequirements(minorAdmissionRequirements, admissionReqImportErrorLogs)
      );
    }

    const importAdmissionResults = await Promise.allSettled(importAdmissionReqPromises);
    allPromiseResults.push(importAdmissionResults);

    // Evaluate if any creation queries had unexpected error
    for (const result of allPromiseResults) {
      if (result.status === "rejected") {
        throw new Error(result.reason);
      }
    }

    Result.success(res, StatusCodes.OK, "Success", {
      degreeReqImportErrorLogs,
      admissionReqImportErrorLogs,
    });
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Unexpected error importing degree/admission requirements."
    );
  }
}

async function importMajorDegreeRequirements(majorDegreeRequirements, errorLogs) {
  for (const majorReqData of majorDegreeRequirements) {
    // Create major Program if it does not already exist
    const majorProgramId = await createProgram({
      name: majorReqData.major,
      type: "major",
      degree: majorReqData.degree,
      restricted: majorReqData.restricted,
      collegeAcronym: majorReqData.associatedCollege,
    });

    try {
      // Associate MajorDegreeRequirements with major Program
      await MajorDegreeRequirements.create({
        major: {
          majorName: majorReqData.major,
          degree: majorReqData.degree,
          majorRef: majorProgramId,
        },
        minorRequired: majorReqData.minorRequired,
        minorCollege: majorReqData.minorCollege,
        version: majorReqData.version,
        minCredits: majorReqData.minCredits,
        maxSUCredits: majorReqData.maxSUCredits,
        maxTransferCourses: majorReqData.maxTransferCourses,
        requirements: majorReqData.requirements,
      });
    } catch (error) {
      let errorType;

      // Duplicate key error code = 11000
      if (error.code === 11000) {
        errorType = "duplicate";
      } else {
        errorType = "unknown";
      }

      errorLogs.push({
        errorType,
        programType: "major",
        major: majorReqData.major,
        degree: majorReqData.degree,
        version: majorReqData.version,
      });
    }
  }
}

async function importMinorDegreeRequirements(minorDegreeRequirements, errorLogs) {
  for (const minorReqData of minorDegreeRequirements) {
    // Create minor Program if it does not already exist
    const minorProgramId = await createProgram({
      name: minorReqData.minor,
      type: "minor",
      degree: undefined,
      restricted: minorReqData.restricted,
      collegeAcronym: minorReqData.associatedCollege,
    });

    try {
      // Associate MinorDegreeRequirements with minor Program
      await MinorDegreeRequirements.create({
        minor: {
          minorName: minorReqData.minor,
          minorRef: minorProgramId,
        },
        version: minorReqData.version,
        minCredits: minorReqData.minCredits,
        maxSUCredits: minorReqData.maxSUCredits,
        maxTransferCourses: minorReqData.maxTransferCourses,
        requirements: minorReqData.requirements,
      });
    } catch (error) {
      let errorType;

      // Duplicate key error code = 11000
      if (error.code === 11000) {
        errorType = "duplicate";
      } else {
        errorType = "unknown";
      }

      errorLogs.push({
        errorType,
        programType: "minor",
        minor: minorReqData.minor,
        version: minorReqData.version,
      });
    }
  }
}

async function importMajorAdmissionRequirements(majorAdmissionRequirements, errorLogs) {
  for (const majorAdmissionData of majorAdmissionRequirements) {
    // Create major Program if it does not already exist
    const majorProgramId = await createProgram({
      name: majorAdmissionData.major,
      type: "major",
      degree: majorAdmissionData.degree,
      restricted: majorAdmissionData.restricted,
      collegeAcronym: majorAdmissionData.associatedCollege,
    });

    try {
      // Associate MajorAdmissionRequirements with major Program
      await MajorAdmissionRequirements.create({
        major: {
          majorName: majorAdmissionData.major,
          degree: majorAdmissionData.degree,
          majorRef: majorProgramId,
        },
        version: majorAdmissionData.version,
        minCumGpa: majorAdmissionData.minCumGpa,
        requirements: majorAdmissionData.requirements,
      });
    } catch (error) {
      logger.error(error);
      let errorType;

      // Duplicate key error code = 11000
      if (error.code === 11000) {
        errorType = "duplicate";
      } else {
        errorType = "unknown";
      }

      errorLogs.push({
        errorType,
        programType: "major",
        major: majorAdmissionData.major,
        degree: majorAdmissionData.degree,
        version: majorAdmissionData.version,
      });
    }
  }
}

async function importMinorAdmissionRequirements(minorAdmissionRequirements, errorLogs) {
  for (const minorAdmissionData of minorAdmissionRequirements) {
    // Create minor Program if it does not already exist
    const minorProgramId = await createProgram({
      name: minorAdmissionData.minor,
      type: "minor",
      degree: undefined,
      restricted: minorAdmissionData.restricted,
      collegeAcronym: minorAdmissionData.associatedCollege,
    });

    try {
      // Associate MinorAdmissionRequirements with minor Program
      await MinorAdmissionRequirements.create({
        minor: {
          minorName: minorAdmissionData.minor,
          minorRef: minorProgramId,
        },
        version: minorAdmissionData.version,
        minCumGpa: minorAdmissionData.minCumGpa,
        requirements: minorAdmissionData.requirements,
      });
    } catch (error) {
      logger.error(error);
      let errorType;

      // Duplicate key error code = 11000
      if (error.code === 11000) {
        errorType = "duplicate";
      } else {
        errorType = "unknown";
      }

      errorLogs.push({
        errorType,
        programType: "minor",
        minor: minorAdmissionData.minor,
        version: minorAdmissionData.version,
      });
    }
  }
}

/**
 * Creates the specified Program if it does not already exist and returns the _id of it.
 */
async function createProgram({ name, type, degree, restricted, collegeAcronym }) {
  const program = await Program.findOneAndUpdate(
    { name, type, degree },
    {
      $setOnInsert: {
        restricted,
        collegeAcronym,
      },
    },
    { upsert: true, new: true }
  );

  return program._id;
}

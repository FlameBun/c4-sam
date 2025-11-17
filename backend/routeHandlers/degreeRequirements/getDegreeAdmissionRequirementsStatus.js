import { StatusCodes } from "http-status-codes";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";
import { logger } from "../../config/logger.js";
import { evaluateUniversityGraduationRequirementsStatus } from "./services/evaluateUniversityGraduationRequirementsStatus.js";
import { evaluateProgramRequirementsStatus } from "./services/evaluateProgramRequirementsStatus.js";
import { getProgramName } from "../../memoryStore/subjectToProgramNameMap.js";
import { getCollegeName } from "../../memoryStore/collegeAcronymToNameMap.js";
import { Student } from "../../models/userModel.js";
import ClassModel from "../../models/classModel.js";
import {
  MajorDegreeRequirements,
  MinorDegreeRequirements,
} from "../../models/degreeRequirementsModel.js";
import {
  MajorAdmissionRequirements,
  MinorAdmissionRequirements,
} from "../../models/admissionRequirementsModel.js";
import { evaluateAdmissionRequirementsStatus } from "./services/evaluateAdmissionRequirementsStatus.js";
import { buildClasses } from "./services/buildClasses.js";

export async function getDegreeAdmissionRequirementsStatus(req, res) {
  try {
    const studentId = req.authUser._id; // ObjectId of student

    const student = await Student.findById(studentId)
      .select(
        "collegeAcronym cumGpa cumCredits majors plannedMajors minors plannedMinors unknownClasses transferCourses"
      )
      .lean();
    const { majors, plannedMajors, minors, plannedMinors, unknownClasses, transferCourses } =
      student;

    // Create query object for student's known classes
    const knownClassesQuery = ClassModel.find(
      { "enrolledStudents.student": studentId },
      {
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

    // Create query object for admission requirements for student's planned majors
    const plannedMajorAdmissionRequirementsFilters = plannedMajors.map((major) => ({
      "major.majorName": major.majorName,
      "major.degree": major.degree,
      "version.semester": major.degreeRequirementsVersion.semester,
      "version.year": major.degreeRequirementsVersion.year,
    }));
    const plannedMajorAdmissionRequirementsQuery = MajorAdmissionRequirements.find({
      $or: plannedMajorAdmissionRequirementsFilters,
    }).lean();

    // Create query object for admission requirements for student's planned minors
    const plannedMinorAdmissionRequirementsFilters = plannedMinors.map((minor) => ({
      "minor.minorName": minor.minorName,
      "version.semester": minor.degreeRequirementsVersion.semester,
      "version.year": minor.degreeRequirementsVersion.year,
    }));
    const plannedMinorAdmissionRequirementsQuery = MinorAdmissionRequirements.find({
      $or: plannedMinorAdmissionRequirementsFilters,
    }).lean();

    // Execute queries
    const [
      knownClasses,
      majorDegreeRequirements,
      minorDegreeRequirements,
      plannedMajorAdmissionRequirements,
      plannedMinorAdmissionRequirements,
    ] = await Promise.all([
      knownClassesQuery,
      majorDegreeRequirementsQuery,
      minorDegreeRequirementsQuery,
      plannedMajorAdmissionRequirementsQuery,
      plannedMinorAdmissionRequirementsQuery,
    ]);

    // Build list of classes to use for degree requirement evaluation
    const classes = await buildClasses(knownClasses, unknownClasses, transferCourses);

    // Evaluate the student's university-level graduation requirements
    const generalRequirements = evaluateUniversityGraduationRequirementsStatus(
      classes,
      student.collegeAcronym,
      student.cumGpa,
      student.cumCredits
    );

    // Evaluate the `requirements` field of each minor degree requirements
    for (const degreeRequirements of minorDegreeRequirements) {
      evaluateProgramRequirementsStatus(degreeRequirements.requirements, classes);
    }

    // Evaluate the `requirements` field of each major degree requirements
    for (const degreeRequirements of majorDegreeRequirements) {
      evaluateProgramRequirementsStatus(degreeRequirements.requirements, classes);

      if (degreeRequirements.minorRequired) {
        logger.debug("Minor Required");
        logger.debug(degreeRequirements.major);
      }
    }

    // Evaluate the admission requirements
    for (const admissionRequirements of [
      ...plannedMajorAdmissionRequirements,
      ...plannedMinorAdmissionRequirements,
    ]) {
      evaluateAdmissionRequirementsStatus(admissionRequirements, classes, student.cumGpa);
    }

    Result.success(res, StatusCodes.OK, ShareMessages.SUCCESS, {
      collegeAcronym: getCollegeName(student.collegeAcronym) ?? student.collegeAcronym,
      majors: majors.map(
        (major) => `${getProgramName(major.majorName) ?? major} (${major.degree})`
      ),
      plannedMajors: plannedMajors.map(
        (major) => `${getProgramName(major.majorName) ?? major} (${major.degree})`
      ),
      minors: minors.map((minor) => `${getProgramName(minor.minorName) ?? minor}`),
      plannedMinors: plannedMinors.map((minor) => `${getProgramName(minor.minorName) ?? minor}`),
      declaredPrograms: {
        generalRequirements,
        majorDegreeRequirements: majorsToMajorDegreeRequirements(majors, majorDegreeRequirements),
        minorDegreeRequirements: minorsToMinorDegreeRequirements(minors, minorDegreeRequirements),
      },
      plannedPrograms: {
        majorDegreeRequirements: majorsToMajorDegreeRequirements(
          plannedMajors,
          majorDegreeRequirements
        ),
        minorDegreeRequirements: minorsToMinorDegreeRequirements(
          plannedMinors,
          minorDegreeRequirements
        ),
        majorAdmissionRequirements: majorsToMajorAdmissionRequirements(
          plannedMajors,
          plannedMajorAdmissionRequirements
        ),
        minorAdmissionRequirements: minorsToMinorAdmissionRequirements(
          plannedMinors,
          plannedMinorAdmissionRequirements
        ),
      },
    });
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Failed to retrieve student's degree and admission requirements status."
    );
  }
}

/**
 * Returns a new array populated with the degree requirements of the corresponding majors in
 * `majors`.
 *
 * @param {[*]} majors
 * @param {[*]} majorDegreeRequirements
 */
function majorsToMajorDegreeRequirements(majors, majorDegreeRequirements) {
  return majors.map((major) => {
    const degreeRequirements = majorDegreeRequirements.find(
      (degreeRequirements) =>
        major.majorName === degreeRequirements.major.majorName &&
        major.degree === degreeRequirements.major.degree &&
        major.degreeRequirementsVersion.semester === degreeRequirements.version.semester &&
        major.degreeRequirementsVersion.year === degreeRequirements.version.year
    );

    if (degreeRequirements) {
      degreeRequirements.major.majorName =
        getProgramName(degreeRequirements.major.majorName) ?? degreeRequirements.major.majorName;
      return degreeRequirements;
    }

    /**
     * Indicate the major degree requirements are unknown if it could not be found for the
     * specified major.
     */
    return {
      _id: `${major.majorName} ${major.degree} (Degree)`,
      type: "unknownMajorDegreeRequirements",
      major: {
        majorName: getProgramName(major.majorName) ?? major.majorName,
        degree: major.degree,
      },
    };
  });
}

/**
 * Returns a new array populated with the admission requirements of the corresponding majors in
 * `majors`.
 *
 * @param {[*]} majors
 * @param {[*]} majorAdmissionRequirements
 */
function majorsToMajorAdmissionRequirements(majors, majorAdmissionRequirements) {
  return majors.map((major) => {
    const admissionRequirements = majorAdmissionRequirements.find(
      (admissionRequirements) =>
        major.majorName === admissionRequirements.major.majorName &&
        major.degree === admissionRequirements.major.degree &&
        major.degreeRequirementsVersion.semester === admissionRequirements.version.semester &&
        major.degreeRequirementsVersion.year === admissionRequirements.version.year
    );

    if (admissionRequirements) {
      admissionRequirements.major.majorName =
        getProgramName(admissionRequirements.major.majorName) ??
        admissionRequirements.major.majorName;
      return admissionRequirements;
    }

    /**
     * Indicate the major admission requirements are unknown if it could not be found for the
     * specified major.
     */
    return {
      type: "unknownMajorAdmissionRequirements",
      major: {
        _id: `${major.majorName} ${major.degree} (Admission)`,
        majorName: getProgramName(major.majorName) ?? major.majorName,
        degree: major.degree,
      },
    };
  });
}

/**
 * Returns a new array populated with the degree requirements of the corresponding minors in
 * `minors`.
 *
 * @param {[*]} minors
 * @param {[*]} minorDegreeRequirements
 */
function minorsToMinorDegreeRequirements(minors, minorDegreeRequirements) {
  return minors.map((minor) => {
    const degreeRequirements = minorDegreeRequirements.find(
      (degreeRequirements) =>
        minor.minorName === degreeRequirements.minor.minorName &&
        minor.degreeRequirementsVersion.semester === degreeRequirements.version.semester &&
        minor.degreeRequirementsVersion.year === degreeRequirements.version.year
    );

    if (degreeRequirements) {
      degreeRequirements.minor.minorName =
        getProgramName(degreeRequirements.minor.minorName) ?? degreeRequirements.minor.minorName;
      return degreeRequirements;
    }

    // Indicate the minor requirements are unknown if it could not be found for the specified minor.
    return {
      _id: `${minor.minorName} (Degree)`,
      type: "unknownMinorDegreeRequirements",
      minor: {
        minorName: getProgramName(minor.minorName) ?? minor.minorName,
      },
    };
  });
}

/**
 * Returns a new array populated with the admission requirements of the corresponding minors in
 * `minors`.
 *
 * @param {[*]} minors
 * @param {[*]} minorAdmissionRequirements
 */
function minorsToMinorAdmissionRequirements(minors, minorAdmissionRequirements) {
  return minors.map((minor) => {
    const admissionRequirements = minorAdmissionRequirements.find(
      (admissionRequirements) =>
        minor.minorName === admissionRequirements.minor.minorName &&
        minor.degreeRequirementsVersion.semester === admissionRequirements.version.semester &&
        minor.degreeRequirementsVersion.year === admissionRequirements.version.year
    );

    if (admissionRequirements) {
      admissionRequirements.minor.minorName =
        getProgramName(admissionRequirements.minor.minorName) ??
        admissionRequirements.minor.minorName;
      return admissionRequirements;
    }

    /**
     * Indicate the minor admission requirements are unknown if it could not be found for the
     * specified minor.
     */
    return {
      _id: `${minor.minorName} (Admission)`,
      type: "unknownMinorAdmissionRequirements",
      minor: {
        minorName: getProgramName(minor.minorName) ?? minor.minorName,
      },
    };
  });
}

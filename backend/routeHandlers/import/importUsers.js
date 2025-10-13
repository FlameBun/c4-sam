import yaml from "js-yaml";
import { StatusCodes } from "http-status-codes";
import { AcademicAdvisor, Instructor, Registrar, Student } from "../../models/userModel.js";
import Program from "../../models/programModel.js";
import AreaOfInterest from "../../models/areaOfInterestModel.js";
import PlannedSchedule from "../../models/plannedScheduleModel.js";
import { logger } from "../../config/logger.js";

export async function importUsers(req, res) {
  try {
    // Parse YAML file
    const yamlString = req.file.buffer.toString();
    const { registrars, academic_advisors, instructors, students } = yaml.load(yamlString);

    const importWarningLogs = [];
    let errorFlag = 0;

    if (registrars) {
      errorFlag = await importRegistrars(registrars, importWarningLogs);
    }

    if (instructors) {
      errorFlag = await importInstructors(instructors, importWarningLogs);
    }

    if (academic_advisors) {
      errorFlag = await importAcademicAdvisors(academic_advisors, importWarningLogs);
    }

    if (students) {
      errorFlag = await importStudents(students, importWarningLogs);
    }

    logger.info(importWarningLogs);

    // Check if some unknown error occurred while importing
    if (importWarningLogs.length === 0 && errorFlag === 1) {
      throw new Error("Unknown import error. Aborting.");
    }

    res.status(StatusCodes.OK).json({ importWarningLogs });
  } catch (error) {
    logger.error(error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Internal server error. Unexpected unknown failure in importing users." });
  }
}

async function importRegistrars(registrars, importWarningLogs) {
  try {
    const registrarDocs = registrars.map((registrar) => {
      const { SBU_ID, first_name, last_name, email } = registrar;
      return {
        sbuId: SBU_ID,
        name: {
          first: first_name,
          last: last_name,
        },
        email,
      };
    });

    await Registrar.insertMany(registrarDocs, { ordered: false });
    return 0;
  } catch (error) {
    handleInsertManyError(error, importWarningLogs);
    return 1;
  }
}

async function importInstructors(instructors, importWarningLogs) {
  try {
    const instructorDocs = instructors.map((instructor) => {
      const { SBU_ID, first_name, last_name, email } = instructor;
      return {
        sbuId: SBU_ID,
        name: {
          first: first_name,
          last: last_name,
        },
        email,
      };
    });

    await Instructor.insertMany(instructorDocs, { ordered: false });
    return 0;
  } catch (error) {
    handleInsertManyError(error, importWarningLogs);
    return 1;
  }
}

async function importAcademicAdvisors(advisors, importWarningLogs) {
  try {
    const advisorDocs = advisors.map((advisor) => {
      const { SBU_ID, first_name, last_name, email, level, academic_unit } = advisor;
      return {
        sbuId: SBU_ID,
        name: {
          first: first_name,
          last: last_name,
        },
        email,
        level,
        collegeAcronym: level === "college" ? academic_unit : undefined,
        subject: level === "department" ? academic_unit : undefined,
      };
    });

    await AcademicAdvisor.insertMany(advisorDocs, { ordered: false });
    return 0;
  } catch (error) {
    handleInsertManyError(error, importWarningLogs);
    return 1;
  }
}

async function importStudents(students, importWarningLogs) {
  // Gather unique list of all imported students' majors/minors as subjects (e.g., CSE, AMS, etc.)
  const programSubjectSet = new Set();
  for (const student of students) {
    const { majors, minors } = student;
    const programSubjects = [...majors, ...minors];

    for (const programSubject of programSubjects) {
      programSubjectSet.add(programSubject);
    }
  }
  const programSubjects = [...programSubjectSet];

  // Query for Programs and group by majors and minors
  const programGroups = await Program.aggregate([
    { $match: { subject: { $in: programSubjects } } },
    { $project: { _id: 1, name: 1, subject: 1 } },
    {
      $group: {
        _id: "$type",
        programs: { $push: "$$ROOT" },
      },
    },
  ]);

  // Create majorSubject/minorSubject to Program name/ObjectId map
  let majorSubjectToProgramMap = new Map();
  const majorObjectIds = []; // Going to be used for querying DegreeRequirements
  let minorSubjectToProgramMap = new Map();
  for (const programGroup of programGroups) {
    const { _id, programs } = programGroup;
    if (_id === "major") {
      majorSubjectToProgramMap = new Map(
        programs.map((major) => [major.subject, { _id: major._id, name: major.name }])
      );
      majorObjectIds = programs.map((major) => major._id);
    }
    if (_id === "minor") {
      minorSubjectToProgramMap = new Map(
        programs.map((minor) => [minor.subject, { _id: minor._id, name: minor.name }])
      );
    }
  }

  // Gather unique list of all imported students' AOIs as subjects (e.g., CSE, AMS, etc.)
  const aoiSubjectSet = new Set();
  for (const student of students) {
    const { AOI } = student;
    if (AOI) {
      aoiSubjectSet.add(AOI);
    }
  }
  const aoiSubjects = [...aoiSubjectSet];

  // Query for AreaOfInterests
  const areaOfInterests = await AreaOfInterest.find({ subject: { $in: aoiSubjects } })
    .select("_id name subject")
    .lean();

  // Create aoiSubject to AreaOfInterest name/ObjectId map
  const aoiSubjectToAoiMap = new Map(
    areaOfInterests.map((aoi) => [aoi.subject, { _id: aoi._id, name: aoi.name }])
  );

  /* LATER ADD LOGIC FOR QUERYING DegreeRequirements */

  // Attempt to import one student at a time
  let errorFlag = 0;
  for (const student of students) {
    const {
      SBU_ID,
      first_name,
      last_name,
      email,
      university_entry,
      direct_admit,
      AOI,
      college,
      majors,
      major_requirement_versions,
      minors,
      minor_requirement_versions,
      graduation,
      transfer_courses,
      classes,
      course_plan,
    } = student;

    let studentDoc;
    try {
      studentDoc = await Student.create({
        sbuId: SBU_ID,
        name: {
          first: first_name,
          last: last_name,
        },
        email,
        universityEntry: {
          semester: university_entry.semester.toLowerCase(),
          year: university_entry.year,
        },
        directAdmit: direct_admit
          ? {
              majorName: majorSubjectToProgramMap.get(direct_admit)?.name ?? direct_admit,
              major: majorSubjectToProgramMap.get(direct_admit)?._id ?? null,
            }
          : null,
        aoi: AOI
          ? {
              aoiName: aoiSubjectToAoiMap.get(AOI)?.name ?? AOI,
              aoiRef: aoiSubjectToAoiMap.get(AOI)?._id ?? null,
            }
          : null,
        collegeAcronym: college,
        majors: majors.map((majorSubject, i) => ({
          majorName: majorSubjectToProgramMap.get(majorSubject)?.name ?? majorSubject,
          subject: majorSubject,
          major: majorSubjectToProgramMap.get(majorSubject)?._id ?? null,
          degreeRequirements: {
            version: {
              semester: major_requirement_versions[i].semester.toLowerCase(),
              year: major_requirement_versions[i].year,
            },
          },
        })),
        minors: minors.map((minorSubject, i) => ({
          minorName: minorSubjectToProgramMap.get(minorSubject)?.name ?? minorSubject,
          subject: minorSubject,
          minor: minorSubjectToProgramMap.get(minorSubject)?._id ?? null,
          degreeRequirements: {
            version: {
              semester: minor_requirement_versions[i].semester.toLowerCase(),
              year: minor_requirement_versions[i].year,
            },
          },
        })),
        actualGraduationTerm: graduation,
      });
    } catch (error) {
      handleCreateError(error, importWarningLogs, { first_name, last_name, SBU_ID, email });
      errorFlag = 1;
      continue;
    }

    // Build an object map of Term => [PlannedCourses]
    const termToPlannedCourseMap = {};
    for (const plannedCourse of course_plan) {
      const { semester, year, department, course_num, credits } = plannedCourse;

      const key = `${semester} ${year}`;
      if (key in termToPlannedCourseMap) {
        termToPlannedCourseMap[key] = [];
      }
      termToPlannedCourseMap[key].push({
        subject: department,
        courseNum: course_num,
        workload: credits,
      });
    }

    // Create list of PlannedTerms based on termToPlannedCourseMap
    const plannedTerms = [];
    for (const [term, plannedCourses] of Object.entries(termToPlannedCourseMap)) {
      const [semester, year] = term.split(" ");

      plannedTerms.push({
        term: {
          semester: semester.toLowerCase(),
          year,
        },
        plannedCourses,
      });
    }

    // Create PlannedSchedule associated with this student
    await PlannedSchedule.create({
      student: studentDoc._id,
      plannedTerms,
    });
  }

  return errorFlag;
}

/**
 * Evaluates the error for functions that call .insertMany() and adds to the importWarningLogs, if
 * applicable.
 */
function handleInsertManyError(error, importWarningLogs) {
  const logs = error.writeErrors?.map((writeError) => {
    // Evaluate if there was a unique key violation
    if (writeError.err?.code === 11000) {
      return {
        type: "duplicate",
        name: writeError.err?.op?.name ?? "UNKNOWN_NAME",
        sbuId: writeError.err?.op?.sbuId ?? "UNKNOWN_SBU_ID",
        email: writeError.err?.op?.email ?? "UNKNOWN_EMAIL",
        reason: null,
      };
    }

    return {
      type: "unknown",
      name: writeError.err?.op?.name ?? "UNKNOWN_NAME",
      sbuId: writeError.err?.op?.sbuId ?? "UNKNOWN_SBU_ID",
      email: writeError.err?.op?.email ?? "UNKNOWN_EMAIL",
      reason: writeError.errmsg || "Unknown error.",
    };
  });

  if (logs) {
    importWarningLogs.push(...logs);
  }
}

/**
 * Evaluates the error for functions that call .create() and adds to the importWarningLogs, if
 * applicable.
 */
function handleCreateError(error, importWarningLogs, user) {
  const { first_name, last_name, SBU_ID, email } = user;

  if (error.code === 11000) {
    // Duplicate key error code
    importWarningLogs.push({
      type: "duplicate",
      name: {
        first: first_name,
        last: last_name,
      },
      sbuId: SBU_ID,
      email,
      reason: null,
    });

    return;
  }

  importWarningLogs.push({
    type: "unknown",
    name: {
      first: first_name,
      last: last_name,
    },
    sbuId: SBU_ID,
    email,
    reason: null,
  });
}

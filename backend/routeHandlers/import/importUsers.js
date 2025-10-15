import yaml from "js-yaml";
import { StatusCodes } from "http-status-codes";
import { AcademicAdvisor, Instructor, Registrar, Student } from "../../models/userModel.js";
import PlannedSchedule from "../../models/plannedScheduleModel.js";
import { logger } from "../../config/logger.js";
import { calculateGpa } from "../../services/calculateGPA.js";
import { calculateCreditsEarned } from "../../services/calculateCreditsEarned.js";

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

    console.log(importWarningLogs);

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
      degrees,
      major_requirement_versions,
      minors,
      minor_requirement_versions,
      graduation,
      transfer_courses,
      classes, // NEED TO ADD LATER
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
        universityEntry: university_entry,
        directAdmit: direct_admit
          ? {
              majorName: direct_admit,
              degree: "BS", // PLACEHOLDER; currently, there is no degree associated with direct_admit major
            }
          : null,
        aoi: AOI,
        collegeAcronym: college,
        majors: majors.map((majorName, i) => ({
          majorName,
          degree: degrees[i],
          degreeRequirementsVersion: major_requirement_versions[i],
        })),
        minors: minors.map((minorName, i) => ({
          minorName,
          degreeRequirementsVersion: minor_requirement_versions[i],
        })),
        actualGraduationTerm: graduation,
        transferCourses: transfer_courses.map((transferCourse) => ({
          class: transferCourse.class,
          university: transferCourse.university,
          credits: transferCourse.credits,
          subject: transferCourse.department,
          courseNum: transferCourse.course_num,
          grade: transferCourse.grade,
        })),
        expectedGraduationTerm: {
          semester: university_entry.semester,
          year: university_entry.year + 4,
        },
        classStanding: "U1",
        cumGpa: calculateGpa(classes),
        cumCredits: calculateCreditsEarned(classes),
      });

      /* NOTE: If each student is limited to possessing only one planned schedule, just embed the
      PlannedSchedule in the User/Student document instead of having a separate collection for it. */

      // Build an object map of Term => [PlannedCourses]
      const termToPlannedCourseMap = {};
      for (const plannedCourse of course_plan) {
        const { semester, year, department, course_num, credits } = plannedCourse;

        const key = `${semester} ${year}`;
        if (!(key in termToPlannedCourseMap)) {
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
            semester,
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
    } catch (error) {
      console.log(error);
      handleCreateError(error, importWarningLogs, { first_name, last_name, SBU_ID, email });
      errorFlag = 1;
      continue;
    }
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

import yaml from "js-yaml";
import { StatusCodes } from "http-status-codes";
import { AcademicAdvisor, Instructor, Registrar, Student } from "../../models/userModel.js";
import { logger } from "../../config/logger.js";
import { calculateCumGpa } from "../../services/calculateCumGpa.js";
import { calculateCumCredits } from "../../services/calculateCumCredits.js";
import { calculateClassStanding } from "../../services/calculateClassStanding.js";
import ClassModel from "../../models/classModel.js";
import mongoose from "mongoose";
import Result from "../../models/result.js";

export async function importUsers(req, res) {
  try {
    // Parse YAML file
    const yamlString = req.file.buffer.toString();
    const { registrars, academic_advisors, instructors, students } = yaml.load(yamlString);

    // Reports on users failed to be imported
    const importUserWarningLogs = [];

    // Reports on inconsistencies between imported students' class schedules and those in SAM
    const classScheduleWarningLogs = [];

    const insertionPromises = [];

    if (registrars) {
      insertionPromises.push(importRegistrars(registrars, importUserWarningLogs));
    }

    if (instructors) {
      insertionPromises.push(importInstructors(instructors, importUserWarningLogs));
    }

    if (academic_advisors) {
      insertionPromises.push(importAcademicAdvisors(academic_advisors, importUserWarningLogs));
    }

    if (students) {
      insertionPromises.push(
        importStudents(students, importUserWarningLogs, classScheduleWarningLogs)
      );
    }

    // Wait for all insertions to finish (errorFlag of 0 indicates success, 1 indicates some failure)
    const errorFlags = await Promise.allSettled(insertionPromises);

    // Check if some unknown error occurred while importing users
    if (importUserWarningLogs.length === 0 && errorFlags.includes(1)) {
      throw new Error("Unknown import error.");
    }

    Result.success(res, StatusCodes.OK, "Success", {
      importUserWarningLogs,
      classScheduleWarningLogs,
    });
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Unexpected unknown failure in importing users."
    );
  }
}

async function importRegistrars(registrars, importUserWarningLogs) {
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
    handleInsertManyError(error, importUserWarningLogs, "registrar");
    return 1;
  }
}

async function importInstructors(instructors, importUserWarningLogs) {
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
    handleInsertManyError(error, importUserWarningLogs, "instructor");
    return 1;
  }
}

async function importAcademicAdvisors(advisors, importUserWarningLogs) {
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
    handleInsertManyError(error, importUserWarningLogs, "academic_advisor");
    return 1;
  }
}

async function importStudents(students, importUserWarningLogs, classScheduleWarningLogs) {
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
      planned_majors,
      planned_major_requirement_versions,
      planned_degrees,
      planned_minors,
      planned_minor_requirement_versions,
      graduation,
      transfer_courses,
      classes,
      course_plan,
    } = student;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const unknownClasses = []; // The imported student's classes that are not found in the database
      const newClassScheduleWarningLogs = [];

      const classQueryObjects = []; // Queries for imported student's classes
      const studentClassMap = {}; // Map: `${class_id} ${semester} ${year}` => Imported student's class
      const classDocMap = {}; // Map: `${class_id} ${semester} ${year}` => Mongoose Class document

      // Build Class queries and studentClassMap
      for (const sbuClass of classes) {
        const { class_id, department, course_num, section, semester, year } = sbuClass;

        classQueryObjects.push({
          classNum: class_id,
          "term.year": year,
          "term.semester": semester,
          "course.subject": department,
          "course.courseNum": course_num,
          section,
        });

        const key = `${class_id} ${semester} ${year}`;
        studentClassMap[key] = sbuClass;
      }

      // Find the Classes in MongoDB associated with the imported student's classes
      const classDocs = await ClassModel.find({ $or: classQueryObjects })
        .select("_id classNum term.year term.semester")
        .lean();

      // Build classDocMap
      for (const classDoc of classDocs) {
        const { classNum, term } = classDoc;

        const key = `${classNum} ${term.semester} ${term.year}`;
        classDocMap[key] = classDoc;
      }

      // Collect the imported student's classes that are unknown
      for (const sbuClass of classes) {
        const { class_id, department, course_num, section, semester, year } = sbuClass;

        const key = `${class_id} ${semester} ${year}`;
        if (!(key in classDocMap)) {
          unknownClasses.push(sbuClass);

          // Log the class inconsistency
          newClassScheduleWarningLogs.push(
            `[${first_name} ${last_name} (ID: ${SBU_ID}) (${email})]: { class_id:${class_id}, department:${department}, course_num:${course_num}, section:${section}, semester:${semester}, year:${year} }`
          );
        }
      }

      // Build an object map of Term => [PlannedCourses]
      const termToPlannedCoursesMap = {};
      for (const plannedCourse of course_plan) {
        const { semester, year, department, course_num, credits } = plannedCourse;

        const key = `${semester} ${year}`;
        if (!(key in termToPlannedCoursesMap)) {
          termToPlannedCoursesMap[key] = [];
        }
        termToPlannedCoursesMap[key].push({
          subject: department,
          courseNum: course_num,
          workload: credits,
        });
      }

      // Create list of PlannedTerms based on termToPlannedCoursesMap
      const plannedTerms = [];
      for (const [term, plannedCourses] of Object.entries(termToPlannedCoursesMap)) {
        const [semester, year] = term.split(" ");

        plannedTerms.push({
          term: {
            semester,
            year,
          },
          plannedCourses,
        });
      }

      // Create appropriate Student document in MongoDB
      const [studentDoc] = await Student.create(
        [
          {
            sbuId: SBU_ID,
            name: {
              first: first_name,
              last: last_name,
            },
            email,
            universityEntry: university_entry,
            directAdmit: direct_admit,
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
            plannedMajors: planned_majors.map((majorName, i) => ({
              majorName,
              degree: planned_degrees[i],
              degreeRequirementsVersion: planned_major_requirement_versions[i],
            })),
            plannedMinors: planned_minors.map((minorName, i) => ({
              minorName,
              degreeRequirementsVersion: planned_minor_requirement_versions[i],
            })),
            actualGraduationTerm: graduation,
            transferCourses: transfer_courses.map((transferCourse) => ({
              class: transferCourse.class,
              university: transferCourse.university,
              credits: transferCourse.credits,
              equivalentCourse:
                transferCourse.department !== null && transferCourse.course_num !== null
                  ? {
                      subject: transferCourse.department,
                      courseNum: transferCourse.course_num,
                    }
                  : null,
              grade: transferCourse.grade,
            })),
            unknownClasses: unknownClasses.map((unknownClass) => ({
              classNum: unknownClass.class_id,
              course: {
                subject: unknownClass.department,
                courseNum: unknownClass.course_num,
              },
              section: unknownClass.section,
              term: {
                semester: unknownClass.semester,
                year: unknownClass.year,
              },
              credits: unknownClass.credits,
              gpnc: unknownClass.GPNC,
              grade: unknownClass.grade,
            })),
            classStanding: calculateClassStanding(
              classes.map((sbuClass) => ({
                course: {
                  subject: sbuClass.department,
                  courseNum: sbuClass.course_num,
                },
                grade: sbuClass.grade,
                credits: sbuClass.credits,
              })),
              transfer_courses.map((transferCourse) => ({
                grade: transferCourse.grade,
                credits: transferCourse.credits,
              }))
            ),
            cumGpa: calculateCumGpa(
              classes.map((sbuClass) => ({
                course: {
                  subject: sbuClass.department,
                  courseNum: sbuClass.course_num,
                },
                grade: sbuClass.grade,
                credits: sbuClass.credits,
              })),
              transfer_courses.map((transferCourse) => ({
                class: transferCourse.class,
                university: transferCourse.university,
                equivalentCourse:
                  transferCourse.department !== null && transferCourse.course_num !== null
                    ? {
                        subject: transferCourse.department,
                        courseNum: transferCourse.course_num,
                      }
                    : null,
                grade: transferCourse.grade,
                credits: transferCourse.credits,
              }))
            ),
            cumCredits: calculateCumCredits(
              classes.map((sbuClass) => ({
                course: {
                  subject: sbuClass.department,
                  courseNum: sbuClass.course_num,
                },
                grade: sbuClass.grade,
                credits: sbuClass.credits,
              })),
              transfer_courses.map((transferCourse) => ({
                grade: transferCourse.grade,
                credits: transferCourse.credits,
              }))
            ),
            plannedSchedule: {
              plannedGraduationTerm: null,
              plannedTerms,
            },
          },
        ],
        { session }
      );

      // Create update queries to add the imported student to the appropriate Class documents in MongoDB
      const updateQueryObjects = [];
      for (const classDoc of classDocs) {
        const { _id, classNum, term } = classDoc;

        const key = `${classNum} ${term.semester} ${term.year}`;
        const importStudentClass = studentClassMap[key];

        updateQueryObjects.push(
          ClassModel.updateOne(
            { _id },
            {
              $push: {
                enrolledStudents: {
                  student: studentDoc._id,
                  gpnc: importStudentClass.GPNC,
                  grade: importStudentClass.grade,
                  credits: importStudentClass.credits,
                },
              },
            },
            { session }
          )
        );
      }

      // Wait until all updates are completely processed
      await Promise.all(updateQueryObjects);

      await session.commitTransaction();

      // Confirm class schedule inconsistencies after successful Student import
      classScheduleWarningLogs.push(...newClassScheduleWarningLogs);
    } catch (error) {
      logger.error(error);
      await session.abortTransaction();
      handleCreateError(error, importUserWarningLogs, {
        first_name,
        last_name,
        SBU_ID,
        email,
        role: "student",
      });
      errorFlag = 1;
    } finally {
      session.endSession();
    }
  }

  return errorFlag;
}

/**
 * Evaluates the error for functions that call .insertMany() and adds to the importUserWarningLogs,
 * if applicable.
 */
function handleInsertManyError(error, importUserWarningLogs, role) {
  const logs = error.writeErrors?.map((writeError) => {
    // Evaluate if there was a unique key violation
    if (writeError.err?.code === 11000) {
      return {
        type: "duplicate",
        name: writeError.err?.op?.name ?? {
          first: "UNKNOWN_FIRST_NAME",
          last: "UNKNOWN_LAST_NAME",
        },
        sbuId: writeError.err?.op?.sbuId ?? "UNKNOWN_SBU_ID",
        email: writeError.err?.op?.email ?? "UNKNOWN_EMAIL",
        role,
      };
    }

    return {
      type: "unknown",
      name: writeError.err?.op?.name ?? {
        first: "UNKNOWN_FIRST_NAME",
        last: "UNKNOWN_LAST_NAME",
      },
      sbuId: writeError.err?.op?.sbuId ?? "UNKNOWN_SBU_ID",
      email: writeError.err?.op?.email ?? "UNKNOWN_EMAIL",
      role,
    };
  });

  if (logs) {
    importUserWarningLogs.push(...logs);
  }
}

/**
 * Evaluates the error for functions that call .create() and adds to the importUserWarningLogs, if
 * applicable.
 */
function handleCreateError(error, importUserWarningLogs, user) {
  const { first_name, last_name, SBU_ID, email, role } = user;

  if (error.code === 11000) {
    // Duplicate key error code
    importUserWarningLogs.push({
      type: "duplicate",
      name: {
        first: first_name,
        last: last_name,
      },
      sbuId: SBU_ID,
      email,
      role,
    });

    return;
  }

  importUserWarningLogs.push({
    type: "unknown",
    name: {
      first: first_name,
      last: last_name,
    },
    sbuId: SBU_ID,
    email,
    role,
  });
}

import { StatusCodes } from "http-status-codes";
import { Student } from "../../models/userModel.js";
import ClassModel from "../../models/classModel.js";
import { calculateCumGpa } from "../../services/calculateCumGpa.js";
import { calculateCumCredits } from "../../services/calculateCumCredits.js";
import { logger } from "../../config/logger.js";
import Result from "../../models/result.js";
import { Types } from "mongoose";

export async function getStudentAcademicHistory(req, res) {
  try {
    // authUser is the requesting student user
    const { authUser } = req;

    // *** DIFFERENT IMPLEMENTATION (TO BE IMPLEMENTED LATER) ***
    // const authUserId = new Types.ObjectId(authUser._id);

    // // (TP: ChatGPT) Query for all the known classes the student has taken, grouped by semester
    // const knownClassGroups = await ClassModel.aggregate([
    //   // Only include classes the student is enrolled in
    //   { $match: { "enrolledStudents.student": authUserId } },

    //   // Retain only the relevant student inside the enrolledStudents array
    //   {
    //     $project: {
    //       _id: 1,
    //       "course.subject": 1,
    //       "course.courseNum": 1,
    //       term: 1,
    //       enrolledStudents: {
    //         $filter: {
    //           input: "$enrolledStudents",
    //           as: "enrolledStudent",
    //           cond: { $eq: ["$$enrolledStudent.student", authUserId] },
    //         },
    //       },
    //     },
    //   },

    //   // Deconstruct and flatten enrolledStudents; since a student cannot be enrolled twice in the
    //   // same course, only one new document is outputted.
    //   { $unwind: "$enrolledStudents" },

    //   // Group by term
    //   {
    //     $group: {
    //       _id: {
    //         year: "$term.year",
    //         semester: "$term.semester",
    //         semesterOrder: "$term.semesterOrder",
    //       },
    //       classes: {
    //         $push: {
    //           subject: "$course.subject",
    //           courseNum: "$course.courseNum",
    //           enrollment: "$enrolledStudents",
    //         },
    //       },
    //     },
    //   },

    //   // Sort groups by term in ascending order
    //   {
    //     $sort: {
    //       "_id.year": 1,
    //       "_id.semesterOrder": 1,
    //     },
    //   },

    //   { $unset: "_id.semesterOrder" },
    //   { $unset: "classes.enrollment.student" },

    //   // Rename "_id" to "term"
    //   {
    //     $project: {
    //       _id: 0,
    //       term: "$_id",
    //       classes: 1,
    //     },
    //   },
    // ]);

    // const student = await Student.findById(authUserId).select(
    //   `
    //     -_id unknownClasses._id unknownClasses.term.semester unknownClasses.term.year
    //     unknownClasses.subject unknownClasses.courseNum unknownClasses.credits unknownClasses.gpnc
    //     unknownClasses.grade transferCourses transferCourses
    //   `
    // );

    // // LATER, FACTOR IN UNKNOWN CLASSES AND TRANSFER COURSES INTO CUMULATIVE/TERM GPAs
    // for (const knownClassGroup of knownClassGroups) {
    //   knownClassGroup.classes.concat(
    //     student.unknownClasses
    //       .filter(
    //         (unknownClass) =>
    //           unknownClass.term.semester === knownClassGroup.term.semester &&
    //           unknownClass.term.year === knownClassGroup.term.year
    //       )
    //       .map((unknownClass) => ({
    //         subject: unknownClass.subject,
    //         courseNum: unknownClass.courseNum,
    //         enrollment: {
    //           gpnc: unknownClass.gpnc,
    //           grade: unknownClass.grade,
    //           creditsRewarded: unknownClass.credits,
    //         },
    //       }))
    //   );
    // }

    // query for all classes the student has taken
    const classesQuery = await ClassModel.find({ "enrolledStudents.student": authUser._id })
      .select("course.subject course.courseNum enrolledStudents term")
      .lean();

    const studentClasses = classesQuery.map((cls) => {
      const studentRecord = cls.enrolledStudents.find(
        (enr) => enr.student.toString() === authUser._id.toString()
      );

      return {
        subject: cls.course.subject,
        courseNum: cls.course.courseNum,
        term: cls.term,
        grade: studentRecord?.grade,
        credits: studentRecord?.creditsRewarded ?? 0,
      };
    });

    // group classes by semester
    const semestersMap = {};
    for (const cls of studentClasses) {
      const key = `${cls.term.semester} ${cls.term.year}`;
      if (!semestersMap[key]) semestersMap[key] = [];
      semestersMap[key].push(cls);
    }

    const semesters = Object.entries(semestersMap).map(([semesterName, semesterClasses]) => ({
      semester: semesterName,
      classes: semesterClasses,
      termGpa: calculateCumGpa(semesterClasses, []),
      termCredits: calculateCumCredits(semesterClasses, []),
    }));

    const cumulativeGpa = calculateCumGpa(studentClasses, []);
    const cumulativeCredits = calculateCumCredits(studentClasses, []);

    Result.success(res, StatusCodes.OK, "Success", {
      semesters,
      cumulativeGpa,
      cumulativeCredits,
    });
  } catch (error) {
    logger.error(error);
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Could not fetch student academic history."
    );
  }
}

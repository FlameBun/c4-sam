import mongoose from "mongoose";
import ClassModel from "../models/classModel.js";
import CourseModel from "../models/courseModel.js";
import { CourseDao } from "./courseDao.js";
import ShareMessages from "../models/shareMessages.js";

export class ClassDao {
  /**
   * Import class schedule from an external source.
   * @param {Array<Object>} classes List of classes to import
   * @returns {Promise<Object>} Result of the import operation
   */
  static async importClassSchedule(classes) {
    // No class to import
    if (classes.length === 0) {
      return {
        success: true,
        code: 200,
        message: "No classes to import",
      };
    }

    // 1. Delete existing classes for the term before importing new schedule
    const deletedResult = await this.deleteClassSchedule(classes[0].term);
    if (!deletedResult.success) return deletedResult;

    // 2. Insert or update classes into the database using upsert for efficiency
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const buffer = [];
        const MAX_BATCH_SIZE = 500;

        // 3. Prepare bulk write operations
        for (const cls of classes) {
          buffer.push({
            insertOne: {
              document: cls,
            },
          });

          // 4. Execute bulk write operations in batches
          if (buffer.length >= MAX_BATCH_SIZE) {
            const batch = buffer.splice(0, MAX_BATCH_SIZE);
            await ClassModel.bulkWrite(batch, { session });
          }
        }

        // 5. Execute remaining bulk write operations
        while (buffer.length > 0) {
          const batch = buffer.splice(0, MAX_BATCH_SIZE);
          await ClassModel.bulkWrite(batch, { session });
        }
      });

      return {
        success: true,
        code: 200,
        message: ShareMessages.SUCCESS,
      };
    } catch (error) {
      console.error("Error importing class schedule:", error);
      return {
        success: false,
        code: 500,
        message: ShareMessages.DATABASE_ERROR,
      };
    } finally {
      session.endSession();
    }
  }

  /**
   * Deletes the class schedule for a specific term.
   * @param {Object} term The term object containing semester, semesterOrder, and year
   * @returns {Promise<Object>} Result of the delete operation
   */
  static async deleteClassSchedule(term) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await ClassModel.deleteMany({
          "term.semester": term.semester,
          "term.semesterOrder": term.semesterOrder,
          "term.year": term.year,
        }).exec();
      });
      return {
        success: true,
        code: 200,
        message: ShareMessages.SUCCESS,
      };
    } catch (error) {
      console.error("Error deleting class schedule:", error);
      return {
        success: false,
        code: 500,
        message: ShareMessages.DATABASE_ERROR,
      };
    } finally {
      session.endSession();
    }
  }

  /**
   * Searches for classes based on the provided filters and pagination options.
   * @param {Object} filters - The filters to apply to the search.
   * @param {number} page - The page number to retrieve (default is 1).
   * @param {number} pageSize - The number of results per page (default is 10).
   * @returns {Promise<Object>} The search results, including the classes and total count.
   */
  static async searchClasses(filters, page = 1, pageSize = 10) {
    const { conditions = {}, keyword, sbcs, sbcMatch = "all", requireFull = false } = filters || {};

    const session = await mongoose.startSession();
    const skip = (page - 1) * pageSize;

    try {
      const baseFilters = { ...conditions };

      // ---- 1) Collect candidate (subject, courseNum) pairs from KEYWORD ----
      let keywordPairs = null;
      if (typeof keyword === "string" && keyword.trim()) {
        const courseSearchResult = await CourseDao.searchCoursesByKeyword(keyword.trim());
        if (!courseSearchResult.success) {
          return { success: false, code: courseSearchResult.code, message: courseSearchResult.message };
        }
        const set = new Set();
        keywordPairs = [];
        for (const c of courseSearchResult.data || []) {
          const subj = (c.subject || "").toString();
          const num = Number(c.courseNum);
          const k = `${subj.toUpperCase()}#${num}`;
          if (!set.has(k)) {
            set.add(k);
            keywordPairs.push({ subject: subj, courseNum: num });
          }
        }
        if (keywordPairs.length === 0) {
          // Nothing matches the keyword → overall empty result
          return { success: true, code: 200, message: ShareMessages.SUCCESS, data: [] };
        }
      }

      // ---- 2) Collect candidate pairs from SBCs ----
      let sbcPairs = null;
      const sbcList = Array.isArray(sbcs) ? sbcs.filter(Boolean) : [];
      if (sbcList.length > 0) {
        // Build a course query that matches sbcsSatisfied
        // "all": require presence of EACH sbc; "any": presence of at least one
        const elem = (sbc) => requireFull
          ? { sbc, partialFulfillment: false }
          : { sbc };

        const courseSbcQuery =
          sbcMatch === "any"
            ? { sbcsSatisfied: { $elemMatch: { $or: sbcList.map(elem) } } }
            : {
                sbcsSatisfied: {
                  $all: sbcList.map((s) => ({ $elemMatch: elem(s) })),
                },
              };

        // Pull minimal fields
        const coursesBySbc = await CourseModel.find(
          courseSbcQuery,
          { subject: 1, courseNum: 1, _id: 0 }
        ).lean();

        const set = new Set();
        sbcPairs = [];
        for (const c of coursesBySbc) {
          const subj = (c.subject || "").toString();
          const num = Number(c.courseNum);
          const k = `${subj.toUpperCase()}#${num}`;
          if (!set.has(k)) {
            set.add(k);
            sbcPairs.push({ subject: subj, courseNum: num });
          }
        }
        if (sbcPairs.length === 0) {
          // No courses satisfy the sbc filter → overall empty result
          return { success: true, code: 200, message: ShareMessages.SUCCESS, data: [] };
        }
      }

      // ---- 3) Combine course sets (intersection if both provided, else whichever exists) ----
      let finalPairs = null;
      if (keywordPairs && sbcPairs) {
        const bset = new Set(sbcPairs.map(p => `${p.subject.toUpperCase()}#${p.courseNum}`));
        finalPairs = keywordPairs.filter(p => bset.has(`${p.subject.toUpperCase()}#${p.courseNum}`));
      } else {
        finalPairs = keywordPairs || sbcPairs; // may be null if neither filter provided
      }

      // If both filters were present but intersection is empty → no results
      if ((keywordPairs || sbcPairs) && finalPairs.length === 0) {
        return { success: true, code: 200, message: ShareMessages.SUCCESS, data: [] };
      }

      // Convert to a single $or for Class match
      let courseOr = null;
      if (finalPairs && finalPairs.length > 0) {
        courseOr = finalPairs.map(p => ({
          "course.subject": p.subject,
          "course.courseNum": Number(p.courseNum),
        }));
      }

      const finalMatch = courseOr ? { $and: [baseFilters, { $or: courseOr }] } : baseFilters;

      // ---- 4) Your original aggregation, unchanged except the dynamic $match ----
      const groupsPipeline = [
        { $match: finalMatch },

        {
          $sort: {
            "course.subject": 1,
            "course.courseNum": 1,
            "term.year": -1,
            "term.semesterOrder": -1,
            component: 1,
            section: 1,
          },
        },

        {
          $group: {
            _id: { subject: "$course.subject", courseNum: "$course.courseNum" },
            sectionsAll: { $push: "$$ROOT" },
          },
        },

        { $sort: { "_id.subject": 1, "_id.courseNum": 1 } },

        { $skip: skip },
        { $limit: pageSize },

        {
          $project: {
            _id: 0,
            subject: "$_id.subject",
            courseNum: "$_id.courseNum",
            sectionsAll: 1,
            lectures: {
              $filter: {
                input: "$sectionsAll",
                as: "s",
                cond: {
                  $or: [
                    { $eq: ["$$s.parentClassSection", null] },
                    { $eq: ["$$s.parentClassSection", ""] },
                  ],
                },
              },
            },
            labs: {
              $filter: {
                input: "$sectionsAll",
                as: "s",
                cond: {
                  $and: [
                    { $ne: ["$$s.parentClassSection", null] },
                    { $ne: ["$$s.parentClassSection", ""] },
                  ],
                },
              },
            },
          },
        },

        {
          $project: {
            subject: 1,
            courseNum: 1,
            sections: {
              $map: {
                input: "$lectures",
                as: "lec",
                in: {
                  classNum: "$$lec.classNum",
                  component: "$$lec.component",
                  section: "$$lec.section",
                  parentClassSection: "$$lec.parentClassSection",
                  hasLab: "$$lec.hasLab",
                  days: "$$lec.days",
                  startTime: "$$lec.startTime",
                  endTime: "$$lec.endTime",
                  startDate: "$$lec.startDate",
                  endDate: "$$lec.endDate",
                  location: "$$lec.location",
                  instructors: "$$lec.instructors",
                  enrolledStudents: "$$lec.enrolledStudents",
                  enrolledCapacity: "$$lec.enrolledCapacity",
                  waitlist: "$$lec.waitlist",
                  waitlistCapacity: "$$lec.waitlistCapacity",
                  _id: "$$lec._id",
                  associatedSections: {
                    $filter: {
                      input: "$labs",
                      as: "lab",
                      cond: { $eq: ["$$lab.parentClassSection", "$$lec.section"] },
                    },
                  },
                },
              },
            },
          },
        },
      ];

      const classesGrouped = await ClassModel.aggregate(groupsPipeline, { session }).exec();
      return { success: true, code: 200, message: ShareMessages.SUCCESS, data: classesGrouped };
    } catch (error) {
      console.error("Error getting classes grouped:", error);
      return { success: false, code: 500, message: ShareMessages.DATABASE_ERROR };
    } finally {
      await session.endSession();
    }
  }


  /**
   * Gets a class by its class number for a specific term.
   * @param {Object} term The term object containing semester, semesterOrder, and year
   * @param {number} classNum Class number
   * @returns A Promise resolving to the class data
   */
  static async getClassByClassNum(term, classNum) {
    try {
      const classData = await ClassModel.findOne({
        classNum: classNum,
        "term.semester": term.semester,
        "term.semesterOrder": term.semesterOrder,
        "term.year": term.year,
      })
        .lean()
        .exec();

      if (!classData) {
        return {
          success: true,
          code: 200,
          message: "No class found",
          data: [],
        };
      }

      // If the class has a parentClassSection, fetch the parent class details
      if (classData.parentClassSection) {
        const parentClass = await ClassModel.findOne({
          "course.subject": classData.course.subject,
          "course.courseNum": classData.course.courseNum,
          "term.semester": term.semester,
          "term.semesterOrder": term.semesterOrder,
          "term.year": term.year,
          section: classData.parentClassSection,
        })
          .lean()
          .exec();
        if (parentClass) {
          parentClass.associatedSections = [classData];
          return {
            success: true,
            code: 200,
            message: "Success",
            data: [parentClass],
          };
        }
      }

      return {
        success: true,
        code: 200,
        message: "Success",
        data: [classData],
      };
    } catch (error) {
      console.error("Error getting class by classNum:", error);
      return {
        success: false,
        code: 500,
        message: ShareMessages.DATABASE_ERROR,
      };
    }
  }

  /**
   * Edits the capacity of a class.
   * @param {string} classId Class ID
   * @param {number} newCapacity New capacity for enrolled students
   * @returns {Promise<Object>} Result of the edit operation
   */
  static async editClassCapacity(classId, newCapacity) {
    if (!mongoose.Types.ObjectId.isValid(classId)) {
      return {
        success: false,
        code: 400,
        message: "Invalid class ID",
      };
    }

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const result = await ClassModel.findByIdAndUpdate(
          classId,
          {
            enrolledCapacity: newCapacity,
            waitlistCapacity: Math.floor(newCapacity / 5),
          },
          { new: false, session }
        )
          .lean()
          .exec();

        if (!result) {
          return {
            success: false,
            code: 404,
            message: "Class not found",
          };
        }

        return {
          success: true,
          code: 200,
          message: "Success",
          data: result,
        };
      });
    } catch (error) {
      console.error("Error editing class capacity:", error);
      return {
        success: false,
        code: 500,
        message: ShareMessages.DATABASE_ERROR,
      };
    } finally {
      session.endSession();
    }
  }
}

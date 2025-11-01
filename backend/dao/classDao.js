import mongoose from "mongoose";
import ClassModel from "../models/classModel.js";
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
    const { conditions = {}, keyword } = filters || {};
    const session = await mongoose.startSession();

    try {
      // 1) Build base class filters (clone to avoid mutating caller's object)
      const baseFilters = { ...conditions };

      // 2) If keyword is present, fetch matching courses -> build OR pairs
      let courseOr = [];
      if (typeof keyword === "string" && keyword.trim().length) {
        const courseSearchResult = await CourseDao.searchCoursesByKeyword(keyword.trim());
        if (!courseSearchResult.success) 
          return { success: false, code: courseSearchResult.code, message: courseSearchResult.message };
        const dedup = new Set();
        for (const c of courseSearchResult.data || []) {
          const subj = (c.subject || "").toString();
          const num = Number(c.courseNum);
          const k = `${subj.toUpperCase()}#${num}`;
          if (!dedup.has(k)) {
            dedup.add(k);
            courseOr.push({ "course.subject": subj, "course.courseNum": num });
          }
        }

        // If no courses matched the keyword, short-circuit with empty result
        if (courseOr.length === 0) {
          return { success: true, code: 200, message: ShareMessages.SUCCESS, data: [] };
        }
      }

      // 3) Compose final $match:
      //    - if courseOr exists, require BOTH (baseFilters) AND (ANY of course pairs)
      //    - else just baseFilters
      const finalMatch =
        courseOr.length > 0
          ? { $and: [baseFilters, { $or: courseOr }] }
          : baseFilters;

      const skip = (page - 1) * pageSize;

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

      return {
        success: true,
        code: 200,
        message: ShareMessages.SUCCESS,
        data: classesGrouped,
      };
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

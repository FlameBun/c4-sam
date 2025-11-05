import mongoose from "mongoose";
import { User } from "../models/userModel.js";
import Course from "../models/courseModel.js";
import { logger } from "../config/logger.js";
import ShareMessages from "../models/shareMessages.js";

export default class UserDao {
  static async getStudentById(_id) {
    logger.info(`Fetching student by ID: ${_id}`);

    const exists = await User.exists({ _id, role: "student" });
    if (!exists) {
      logger.warn(`Student with ID ${_id} not found.`);
      return {
        success: false,
        code: 404,
        message: "Student not found.",
      };
    }

    const student = await User.findById(_id).lean();

    if (!student?.plannedSchedule?.plannedTerms?.length) {
      logger.info(
        `Student ${_id} has no planned schedule or planned terms. Returning basic data.`
      );
      return {
        success: true,
        code: 200,
        message: ShareMessages.SUCCESS,
        data: student,
      };
    }

    const key = (s, n) => `${s}__${n}`;
    const pairs = new Map();

    for (const term of student.plannedSchedule.plannedTerms) {
      for (const pc of term.plannedCourses || []) {
        if (pc?.subject && pc?.courseNum) {
          pairs.set(key(pc.subject, pc.courseNum), {
            subject: pc.subject,
            courseNum: pc.courseNum,
          });
        }
      }
    }

    let unitsByKey = new Map();
    if (pairs.size) {
      const foundCourses = await Course.find({ $or: Array.from(pairs.values()) })
        .select({ subject: 1, courseNum: 1, credits: 1 })
        .lean();

      for (const c of foundCourses) {
        const k = key(c.subject, c.courseNum);
        const credits = Array.isArray(c.credits) ? c.credits : [];
        const units = credits.length ? credits[credits.length - 1] : 0;
        unitsByKey.set(k, units);
      }
    }

    for (const term of student.plannedSchedule.plannedTerms) {
      for (const pc of term.plannedCourses || []) {
        const k = key(pc.subject, pc.courseNum);
        pc.units = unitsByKey.get(k) ?? 0;
      }
    }

    return {
      success: true,
      code: 200,
      message: ShareMessages.SUCCESS,
      data: student,
    };
  }

  static async saveSchedulePlan(_id, plan) {
    try {
      // remove units
      if (plan?.plannedTerms?.length) {
        for (const term of plan.plannedTerms) {
          if (term?.plannedCourses?.length) {
            for (const pc of term.plannedCourses) {
              delete pc.units;
            }
          }
        }
      }

      const session = await mongoose.startSession();
      try {
        await session.withTransaction(async () => {
          const updateResult = await User.updateOne(
            { _id, role: "student" },
            { $set: { plannedSchedule: plan } },
            { session }
          );

          if (
            updateResult.modifiedCount === 0 &&
            !(await User.exists({ _id, role: "student" }))
          ) {
            logger.warn(`No schedule plan updated for student with ID: ${_id}`);
            return {
              success: false,
              code: 404,
              message: "Student not found or no changes made.",
            };
          }

          logger.info(`Schedule plan saved for student with ID: ${_id}`);
          return {
            success: true,
            code: 200,
            message: ShareMessages.SUCCESS,
          };
        });
      } catch (error) {
        logger.error("Error saving schedule plan:", error);
        return {
          success: false,
          code: 500,
          message: ShareMessages.DATABASE_ERROR,
        };
      } finally {
        session.endSession();
      }
    } catch (outerError) {
      logger.error("Unexpected error in saveSchedulePlan:", outerError);
      return {
        success: false,
        code: 500,
        message: ShareMessages.DATABASE_ERROR,
      };
    }
  }
}

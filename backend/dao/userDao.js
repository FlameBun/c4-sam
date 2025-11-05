import mongoose from "mongoose";
import { User } from "../models/userModel.js";
import { logger } from '../config/logger.js';
import ShareMessages from "../models/shareMessages.js";

export default class UserDao {
  static async getStudentById(_id) {
    if (!await User.exists({ _id, role: "student" })) 
      return { 
        success: false, 
        code: 404,
        message: "Student not found." 
      };
    const student = await User.findById(_id).lean();
    return {
      success: true,
      code: 200,
      message: ShareMessages.SUCCESS,
      data: student
    };
  }

  static async saveSchedulePlan(_id, plan) {
    // const session = await mongoose.startSession();
    // try {
    //   await session.withTransaction(async () => {
    //     const updateResult = await User.updateOne(
    //       { _id, role: "student" },
    //       { $set: { plannedSchedule: plan } }
    //     );
    //     if (updateResult.modifiedCount === 0) {
    //       logger.warn(`No schedule plan updated for student with ID: ${_id}`);
    //       return {
    //         success: false, 
    //         code: 404,
    //         message: "Student not found or no changes made."
    //       }
    //     }
    //     logger.info(`Schedule plan saved for student with ID: ${_id}`);
    //     return {
    //       success: true,
    //       code: 200,
    //       message: ShareMessages.SUCCESS
    //     };
    //   });
    // } catch (error) {
    //   logger.error("Error saving schedule plan:", error);
    //   return { 
    //     success: false, 
    //     code: 500,
    //     message: ShareMessages.DATABASE_ERROR 
    //   };
    // }
    const updateResult = await User.updateOne(
      { _id, role: "student" },
      { $set: { plannedSchedule: plan } }
    );
    if (updateResult.modifiedCount === 0 && !await User.exists({ _id, role: "student" })) {
      logger.warn(`No schedule plan updated for student with ID: ${_id}`);
      return {
        success: false,
        code: 404,
        message: "Student not found or no changes made."
      };
    }
    logger.info(`Schedule plan saved for student with ID: ${_id}`);
    return {
      success: true,
      code: 200,
      message: ShareMessages.SUCCESS,
      data: updateResult
    };
  }
}

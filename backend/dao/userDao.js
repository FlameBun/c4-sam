import { User } from "../models/userModel.js";

export default class UserDao {
  static async getStudentById(_id) {
    if (!await User.exists({ _id, role: "student" })) 
      return { 
        success: false, 
        code: 404,
        message: "Student not found." 
      };
    const student = await User.findById(_id).lean();
    return { success: true, data: student };
  }
}

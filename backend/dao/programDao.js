import Program from "../models/programModel.js";
import ShareMessages from "../models/shareMessages.js";

export default class ProgramDao {
  static async getAllPrograms(requestType) {
    let data = null;
    if (requestType === "major") 
      data = await Program.find({ type: "major" });
    else if (requestType === "minor") 
      data = await Program.find({ type: "minor" });
    if (data) {
      return { 
        success: true,
        code: 200,
        message: ShareMessages.SUCCESS,
        data: data 
      };
    } else {
      return { 
        success: false,
        code: 500,
        message: ShareMessages.DATABASE_ERROR 
      };
    }
  }
}

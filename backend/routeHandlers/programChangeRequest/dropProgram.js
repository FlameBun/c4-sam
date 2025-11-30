import { ProgramDropRequest } from "../../models/programChangeRequestModel.js";
import { Student } from "../../models/userModel.js";
import Program from "../../models/programModel.js";
import AcademicCalendarDao from "../../dao/academicCalendarDao.js";
import getCurrentDate from "../currentDate/getCurrentDate.js";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";
import { logger } from "../../config/logger.js";

class TempRes {
  constructor() {
    this.code = 200;
    this.message = "";
    this.data = null;
  }

  status(code) {
    this.code = code;
    return this;
  }

  json(data) {
    this.data = data;
    return data;
  }
}

export async function dropProgram(req, res) {
  try {
    const studentId = req.authUser._id;
    const { programName, type, degree, effectiveTerm } = req.body;

    // 1. Validate request body
    if (!programName || !type || !effectiveTerm) {
      return Result.failure(res, 400, ShareMessages.INVALID_REQUEST);
    }

    if (type !== "major" && type !== "minor") {
      return Result.failure(res, 400, "Invalid program type. Must be 'major' or 'minor'");
    }

    if (type === "major" && !degree) {
      return Result.failure(res, 400, "Degree is required for major drop requests");
    }

    // 2. Get student
    const student = await Student.findById(studentId);
    if (!student) {
      return Result.failure(res, 404, ShareMessages.NOT_FOUND);
    }

    // 3. Check if program exists
    const programQuery = type === "major" 
      ? { name: programName, type: "major", degree }
      : { name: programName, type: "minor" };
    
    const program = await Program.findOne(programQuery);
    if (!program) {
      return Result.failure(res, 404, "Program not found");
    }

    // 4. Check if student already has this program (required for drop)
    if (type === "major") {
      const hasMajor = student.majors.some(
        m => m.majorName === programName && m.degree === degree
      );
      if (!hasMajor) {
        return Result.failure(res, 400, "Student does not have this major to drop");
      }
    } else {
      const hasMinor = student.minors.some(m => m.minorName === programName);
      if (!hasMinor) {
        return Result.failure(res, 400, "Student does not have this minor to drop");
      }
    }

    // 5. Check if there's already a pending drop request for this program
    const existingRequest = await ProgramDropRequest.findOne({
      "requestingStudent.studentRef": studentId,
      "requestedProgram.programName": programName,
      "requestedProgram.type": type,
      ...(type === "major" && { "requestedProgram.degree": degree }),
      accepted: null
    });

    if (existingRequest) {
      return Result.failure(res, 400, "A pending drop request for this program already exists");
    }

    // 6. Validate effective term and check if request is within allowed dates
    const currentDateResult = await getCurrentDate(null, new TempRes());
    if (!currentDateResult || currentDateResult.message !== ShareMessages.SUCCESS || !currentDateResult.data) {
      return Result.failure(res, 500, ShareMessages.SERVER_ERROR);
    }
    const currentDate = currentDateResult.data;

    // Get academic calendar for effective term
    const effectiveTermObj = {
      semester: effectiveTerm.semester,
      year: effectiveTerm.year
    };
    const calendarResult = await AcademicCalendarDao.getAcademicCalendar(effectiveTermObj);
    
    if (!calendarResult.success) {
      return Result.failure(res, 404, "Academic calendar not found for the specified term");
    }

    const calendar = calendarResult.data.calendar;
    
    // Check if current date is within the allowed window
    if (currentDate < calendar.major_and_minor_changes_begin || 
        currentDate > calendar.major_and_minor_changes_end) {
      return Result.failure(
        res, 
        400, 
        `Requests can only be submitted between ${calendar.major_and_minor_changes_begin.toISOString()} and ${calendar.major_and_minor_changes_end.toISOString()}`
      );
    }

    // 7. Create the drop request
    const programDropRequest = new ProgramDropRequest({
      requestType: "drop",
      requestingStudent: {
        studentRef: studentId,
        sbuId: student.sbuId,
        email: student.email,
        name: student.name
      },
      requestedProgram: {
        programRef: program._id,
        type: type,
        programName: programName,
        degree: type === "major" ? degree : null
      },
      accepted: null,
      evaluatedBy: null
    });

    await programDropRequest.save();

    return Result.success(res, 201, "Program drop request created successfully", {
      requestId: programDropRequest._id
    });
  } catch (error) {
    logger.error(`Error creating program drop request: ${error.message}`);
    return Result.failure(res, 500, ShareMessages.SERVER_ERROR);
  }
}


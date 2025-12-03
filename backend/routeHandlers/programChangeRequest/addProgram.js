import { ProgramAddRequest } from "../../models/programChangeRequestModel.js";
import { Student } from "../../models/userModel.js";
import Program from "../../models/programModel.js";
import AreaOfInterest from "../../models/areaOfInterestModel.js";
import AcademicCalendarDao from "../../dao/academicCalendarDao.js";
import getCurrentDate from "../currentDate/getCurrentDate.js";
import { getCurrentTerm } from "../../services/termUtils.js";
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

export async function addProgram(req, res) {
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
      return Result.failure(res, 400, "Degree is required for major declarations");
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

    // 4. Check if student already has this program
    if (type === "major") {
      const hasMajor = student.majors.some(
        m => m.majorName === programName && m.degree === degree
      );
      if (hasMajor) {
        return Result.failure(res, 400, "Student already has this major");
      }
      
      const hasMinor = student.minors.some(
        m => m.majorName === programName && m.degree === degree
      );
      if (hasMinor) {
        return Result.failure(res, 400, "Student already has this minor");
      }

      // Check planned majors
      // const hasPlannedMajor = student.plannedMajors.some(
      //   m => m.majorName === programName && m.degree === degree
      // );
      // if (hasPlannedMajor) {
      //   return Result.failure(res, 400, "Student already has a pending request for this major");
      // }
    } else {
      const hasMinor = student.minors.some(m => m.minorName === programName);
      if (hasMinor) {
        return Result.failure(res, 400, "Student already has this minor");
      }
      const hasMajor = student.majors.some(m => m.minorName === programName);
      if (hasMajor) {
        return Result.failure(res, 400, "Student already has this major");
      }
      // Check planned minors
      // const hasPlannedMinor = student.plannedMinors.some(m => m.minorName === programName);
      // if (hasPlannedMinor) {
      //   return Result.failure(res, 400, "Student already has a pending request for this minor");
      // }
    }

    // 5. Check limits (2 majors, 3 minors)
    if (type === "major") {
      //const totalMajors = student.majors.length + student.plannedMajors.length;
      const totalMajors = student.majors.length;
      if (totalMajors >= 2) {
        return Result.failure(res, 400, "Students cannot have more than 2 majors");
      }
    } else {
      // const totalMinors = student.minors.length + student.plannedMinors.length;
      const totalMinors = student.minors.length;
      if (totalMinors >= 3) {
        return Result.failure(res, 400, "Students cannot have more than 3 minors");
      }
    }

    // 6. Check if there's already a pending request for this program
    const existingRequest = await ProgramAddRequest.findOne({
      "requestingStudent.studentRef": studentId,
      "requestedProgram.programName": programName,
      "requestedProgram.type": type,
      ...(type === "major" && { "requestedProgram.degree": degree }),
      accepted: null
    });

    if (existingRequest) {
      return Result.failure(res, 400, "A pending request for this program already exists");
    }

    // 7. Validate effective term and check if request is within allowed dates
    const currentDateResult = await getCurrentDate(null, new TempRes());
    if (!currentDateResult || currentDateResult.message !== ShareMessages.SUCCESS || !currentDateResult.data) {
      return Result.failure(res, 500, ShareMessages.SERVER_ERROR);
    }
    const currentDate = currentDateResult.data;
    console.log(currentDate)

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
    
    // Validate that begin date is before end date
    if (calendar.major_and_minor_changes_begin >= calendar.major_and_minor_changes_end) {
      logger.error(`Invalid academic calendar dates: begin (${calendar.major_and_minor_changes_begin.toISOString()}) is not before end (${calendar.major_and_minor_changes_end.toISOString()})`);
      return Result.failure(
        res, 
        500, 
        "Academic calendar has invalid date configuration. Please contact the administrator."
      );
    }
    
    // Check if current date is within the allowed window
    if (currentDate < calendar.major_and_minor_changes_begin || 
        currentDate > calendar.major_and_minor_changes_end) {
      return Result.failure(
        res, 
        400, 
        `Requests can only be submitted between ${calendar.major_and_minor_changes_begin.toISOString()} and ${calendar.major_and_minor_changes_end.toISOString()}`
      );
    }

    // 8. Determine if this is a CEAS transfer request
    // requestToTransferIntoCeas is true if:
    // 1. It's a major declaration
    // 2. Student is not currently an AOI or major in CEAS
    // 3. The requested major is in CEAS
    let requestToTransferIntoCeas = false;
    
    if (type === "major" && program.collegeAcronym === "CEAS") {
      // Check if student's college is CEAS
      const isCollegeCeas = student.collegeAcronym === "CEAS";
      
      // Check AOI
      let aoiInCeas = false;
      if (student.aoi) {
        const aoi = await AreaOfInterest.findOne({ name: student.aoi });
        if (aoi && aoi.collegeAcronym === "CEAS") {
          aoiInCeas = true;
        }
      }

      // Check if any current major is in CEAS
      let majorInCeas = false;
      for (const major of student.majors) {
        const majorProgram = await Program.findOne({ 
          name: major.majorName, 
          type: "major",
          degree: major.degree 
        });
        if (majorProgram && majorProgram.collegeAcronym === "CEAS") {
          majorInCeas = true;
          break;
        }
      }

      // Student is transferring into CEAS if they're not already in CEAS via college, AOI, or major
      requestToTransferIntoCeas = !isCollegeCeas && !aoiInCeas && !majorInCeas;
    }

    // 9. Create the request
    const programAddRequest = new ProgramAddRequest({
      requestType: "add",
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
      evaluatedBy: null,
      requestToTransferIntoCeas: requestToTransferIntoCeas
    });

    await programAddRequest.save();

    //10. Remove major or minor from planned majors or minors



    return Result.success(res, 201, "Program declaration request created successfully", {
      requestId: programAddRequest._id
    });
  } catch (error) {
    logger.error(`Error creating program declaration request: ${error.message}`, error.stack);
    return Result.failure(res, 500, ShareMessages.SERVER_ERROR);
  }
}

import { ProgramAddRequest, ProgramDropRequest } from "../../models/programChangeRequestModel.js";
import { Student, AcademicAdvisor } from "../../models/userModel.js";
import Program from "../../models/programModel.js";
import Result from "../../models/result.js";
import ShareMessages from "../../models/shareMessages.js";
import { logger } from "../../config/logger.js";
import { getCurrentTerm } from "../../services/termUtils.js";

export async function evaluateProgramChangeRequest(req, res) {
  try {
    const advisorId = req.authUser._id;
    const { requestId } = req.params;
    const { accepted, note } = req.body;

    // Validate request body
    if (typeof accepted !== "boolean") {
      return Result.failure(res, 400, "accepted field must be a boolean");
    }

    // Get advisor
    const advisor = await AcademicAdvisor.findById(advisorId);
    if (!advisor) {
      return Result.failure(res, 404, ShareMessages.NOT_FOUND);
    }

    // Find the request (try both add and drop)
    let request = await ProgramAddRequest.findById(requestId)
      .populate("requestingStudent.studentRef")
      .populate("requestedProgram.programRef");
    
    if (!request) {
      request = await ProgramDropRequest.findById(requestId)
        .populate("requestingStudent.studentRef")
        .populate("requestedProgram.programRef");
    }

    if (!request) {
      return Result.failure(res, 404, "Request not found");
    }

    // Check if request is already evaluated
    if (request.accepted !== null) {
      return Result.failure(res, 400, "Request has already been evaluated");
    }

    // Verify advisor has permission to evaluate this request
    const program = request.requestedProgram.programRef;
    let hasPermission = false;

    if (advisor.level === "university") {
      hasPermission = true;
    } else if (advisor.level === "college") {
      // CEAS advisors can evaluate CEAS transfer requests
      if (request.requestType === "add" && request.requestToTransferIntoCeas) {
        hasPermission = advisor.collegeAcronyms && advisor.collegeAcronyms.includes("CEAS");
      } else if (program && program.collegeAcronym) {
        hasPermission = advisor.collegeAcronyms && advisor.collegeAcronyms.includes(program.collegeAcronym);
      }
    } else if (advisor.level === "department") {
      if (program && program.name) {
        hasPermission = advisor.subjects && advisor.subjects.includes(program.name);
      }
    }

    if (!hasPermission) {
      return Result.failure(res, 403, "You do not have permission to evaluate this request");
    }

    // Update request
    request.accepted = accepted;
    request.evaluatedBy = advisorId;
    await request.save();

    // If accepted, update student's majors/minors
    if (accepted) {
      const student = await Student.findById(request.requestingStudent.studentRef);
      if (!student) {
        return Result.failure(res, 404, "Student not found");
      }

      const currentTerm = await getCurrentTerm();
      const programType = request.requestedProgram.type;
      const programName = request.requestedProgram.programName;

      if (request.requestType === "add") {
        if (programType === "major") {
          // Add to majors
          student.majors.push({
            majorName: programName,
            degree: request.requestedProgram.degree,
            degreeRequirementsVersion: currentTerm
          });

          // Remove from plannedMajors if exists
          student.plannedMajors = student.plannedMajors.filter(
            m => !(m.majorName === programName && m.degree === request.requestedProgram.degree)
          );

          // Update collegeAcronym if transferring to CEAS
          if (request.requestToTransferIntoCeas && program.collegeAcronym === "CEAS") {
            student.collegeAcronym = "CEAS";
          }
        } else {
          // Add to minors
          student.minors.push({
            minorName: programName,
            degreeRequirementsVersion: currentTerm
          });

          // Remove from plannedMinors if exists
          student.plannedMinors = student.plannedMinors.filter(
            m => m.minorName !== programName
          );
        }
      } else {
        // Drop request
        if (programType === "major") {
          student.majors = student.majors.filter(
            m => !(m.majorName === programName && m.degree === request.requestedProgram.degree)
          );
        } else {
          student.minors = student.minors.filter(
            m => m.minorName !== programName
          );
        }
      }

      await student.save();
    }

    return Result.success(res, 200, "Request evaluated successfully", {
      requestId: request._id,
      accepted: accepted
    });
  } catch (error) {
    logger.error(`Error evaluating program change request: ${error.message}`);
    return Result.failure(res, 500, ShareMessages.SERVER_ERROR);
  }
}


import express from "express";
import { authorize } from "../middleware/authorize.js";
import { addProgram } from "../routeHandlers/programChangeRequest/addProgram.js";
import { dropProgram } from "../routeHandlers/programChangeRequest/dropProgram.js";
import { getProgramChangeRequests } from "../routeHandlers/programChangeRequest/getProgramChangeRequests.js";
import { evaluateProgramChangeRequest } from "../routeHandlers/programChangeRequest/evaluateProgramChangeRequest.js";
import { getStudentProgramChangeRequests } from "../routeHandlers/programChangeRequest/getStudentProgramChangeRequests.js";

const programChangeRequestRouter = express.Router();

// Students: Request to add/declare a major/minor
programChangeRequestRouter.post("/add/program", authorize(["student"]), addProgram);

// Students: Request to drop a major/minor
programChangeRequestRouter.post("/drop/program", authorize(["student"]), dropProgram);

// Students: Get their own program change requests
programChangeRequestRouter.get("/student", authorize(["student"]), getStudentProgramChangeRequests);

// Advisors: Fetch program change requests they can view
programChangeRequestRouter.get("/", authorize(["academic_advisor"]), getProgramChangeRequests);

// Advisors: Evaluate (accept/reject) a program change request
programChangeRequestRouter.put("/:requestId/evaluate", authorize(["academic_advisor"]), evaluateProgramChangeRequest);

export default programChangeRequestRouter;

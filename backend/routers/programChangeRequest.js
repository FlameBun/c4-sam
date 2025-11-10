import express from "express";
import { authorize } from "../middleware/authorize.js";
import { addProgram } from "../routeHandlers/programChangeRequest/addProgram.js";
import { getProgramChangeRequests } from "../routeHandlers/programChangeRequest/getProgramChangeRequests.js";

const programChangeRequestRouter = express.Router();

// Fetch all unevaluated program change requests the academic advisor is allowed to view
programChangeRequestRouter.get("/", authorize(["academic_advisor"]), getProgramChangeRequests);

// Request to add/declare a major/minor
programChangeRequestRouter.post("/add/program", authorize(["student"]), addProgram);

export default programChangeRequestRouter;

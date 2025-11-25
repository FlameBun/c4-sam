import express from "express";
import { authorize } from "../middleware/authorize.js";
import { getDegreeAdmissionRequirementsStatus } from "../routeHandlers/degreeRequirements/getDegreeAdmissionRequirementsStatus.js";
import { waiveDegreeRequirements } from "../routeHandlers/degreeRequirements/waiveDegreeRequirements.js";

/**
 * Router that involves endpoints relating to both degree and admission requirements.
 */
const degreeRequirementsRouter = express.Router();

// Fetches student's degree requirements statuses for their declared and planned majors and minors
degreeRequirementsRouter.get(
  "/status",
  authorize(["student", "registrar", "academic_advisor"]),
  getDegreeAdmissionRequirementsStatus
);

// Waives student's degree requirements
degreeRequirementsRouter.post("/waive/degree", authorize(["registrar"]), waiveDegreeRequirements);

export default degreeRequirementsRouter;

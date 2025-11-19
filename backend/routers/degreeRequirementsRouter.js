import express from "express";
import { authorize } from "../middleware/authorize.js";
import { getDegreeAdmissionRequirementsStatus } from "../routeHandlers/degreeRequirements/getDegreeAdmissionRequirementsStatus.js";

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

export default degreeRequirementsRouter;

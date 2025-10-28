import express from "express";
import { authorize } from "../middleware/authorize.js";
import { getDegreeRequirementsStatus } from "../routeHandlers/degreeRequirements/getDegreeRequirementsStatus.js";

const degreeRequirementsRouter = express.Router();

degreeRequirementsRouter.get("status", authorize(["student"]), getDegreeRequirementsStatus);

export default degreeRequirementsRouter;

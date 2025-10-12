import express from "express";
import { scrapeCourseCatalog } from "../routeHandlers/import/scrapeCourseCatalog";
import { importUsers } from "../routeHandlers/import/importUsers";
import { importDegreeRequirements } from "../routeHandlers/import/importDegreeRequirements";
import { importClassSchedule } from "../routeHandlers/import/importClassSchedule";
import { importAdmissionRequirements } from "../routeHandlers/import/importAdmissionRequirements";

const importRouter = express.Router();

importRouter.post("/users", importUsers);
importRouter.post("/course-catalog", scrapeCourseCatalog);
importRouter.post("/class-schedule", importClassSchedule);
importRouter.post("/degree-requirements", importDegreeRequirements);
importRouter.post("/admission-requirements", importAdmissionRequirements);

export default importRouter;

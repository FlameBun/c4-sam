import express from "express";
import multer from "multer";
import { scrapeCourseCatalog } from "../routeHandlers/import/scrapeCourseCatalog.js";
import { importUsers } from "../routeHandlers/import/importUsers.js";
import { importDegreeRequirements } from "../routeHandlers/import/importDegreeRequirements.js";
import { importClassSchedule } from "../routeHandlers/import/importClassSchedule.js";
import { importAdmissionRequirements } from "../routeHandlers/import/importAdmissionRequirements.js";

const importRouter = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

importRouter.post("/user-data", upload.single("file"), importUsers);
importRouter.post("/course-catalog", scrapeCourseCatalog);
importRouter.post("/class-schedule", upload.single("file"), importClassSchedule);
importRouter.post("/degree-requirements", upload.single("file"), importDegreeRequirements);
importRouter.post("/admission-requirements", upload.single("file"), importAdmissionRequirements);

export default importRouter;

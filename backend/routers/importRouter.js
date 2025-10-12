import express from "express";
import multer from "multer";
import { scrapeCourseCatalog } from "../routeHandlers/import/scrapeCourseCatalog";
import { importUsers } from "../routeHandlers/import/importUsers";
import { importDegreeRequirements } from "../routeHandlers/import/importDegreeRequirements";
import { importClassSchedule } from "../routeHandlers/import/importClassSchedule";
import { importAdmissionRequirements } from "../routeHandlers/import/importAdmissionRequirements";

const importRouter = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage });

importRouter.post("/users", upload.single("file"), importUsers);
importRouter.post("/course-catalog", scrapeCourseCatalog);
importRouter.post("/class-schedule", upload.single("file"), importClassSchedule);
importRouter.post("/degree-requirements", upload.single("file"), importDegreeRequirements);
importRouter.post("/admission-requirements", upload.single("file"), importAdmissionRequirements);

export default importRouter;

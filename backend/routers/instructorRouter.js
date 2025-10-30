import express from "express";
import { getInstructorClasses } from "../routeHandlers/instructor/getInstructorClasses.js";
import { authorize } from "../middleware/authorize.js";

const instructorRouter = express.Router();

instructorRouter.get("/classes", authorize(["instructor"]), getInstructorClasses);

export default instructorRouter;

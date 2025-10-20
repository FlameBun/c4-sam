import express from "express";
import { getStudentAcademicHistory } from "../routeHandlers/academicHistory/getStudentAcademicHistory.js";
import { authorize } from "../middleware/authorize.js";

const academicHistoryRouter = express.Router();

academicHistoryRouter.get("/", authorize(["student"]), getStudentAcademicHistory);

export default academicHistoryRouter;

import express from "express";
import { getStudentSearchCriteria } from "../routeHandlers/search/getStudentSearchCriteria.js";
import { getAcademicAdvisorSearchCriteria } from "../routeHandlers/search/getAcademicAdvisorSearchCriteria.js";
import { getClasses } from "../routeHandlers/search/getClasses.js";

const searchRouter = express.Router();

searchRouter.get("/criteria/students", getStudentSearchCriteria);
searchRouter.get("/criteria/academic-advisors", getAcademicAdvisorSearchCriteria);

searchRouter.get("/classes", getClasses);

export default searchRouter;

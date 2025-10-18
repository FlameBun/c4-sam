import express from "express";
import { getStudentSearchCriteria } from "../routeHandlers/search/getStudentSearchCriteria.js";
import { getAcademicAdvisorSearchCriteria } from "../routeHandlers/search/getAcademicAdvisorSearchCriteria.js";
import { getClasses } from "../routeHandlers/search/getClasses.js";
import { getStudents } from "../routeHandlers/search/getStudents.js";
import { getRegistrars } from "../routeHandlers/search/getRegistrars.js";
import { getAcademicAdvisors } from "../routeHandlers/search/getAcademicAdvisors.js";
import { getInstructors } from "../routeHandlers/search/getInstructors.js";

const searchRouter = express.Router();

// Fetching search criteria for user search
searchRouter.get("/criteria/students", getStudentSearchCriteria);
searchRouter.get("/criteria/academic-advisors", getAcademicAdvisorSearchCriteria);

// Fetching different types of users for user search
searchRouter.get("/students", getStudents);
searchRouter.get("/instructors", getInstructors);
searchRouter.get("/academic-advisors", getAcademicAdvisors);
searchRouter.get("/registrars", getRegistrars);

// Fetching classes for class search
searchRouter.get("/classes", getClasses);

export default searchRouter;

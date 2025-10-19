import express from "express";
import { getStudentSearchCriteria } from "../routeHandlers/search/getStudentSearchCriteria.js";
import { getAcademicAdvisorSearchCriteria } from "../routeHandlers/search/getAcademicAdvisorSearchCriteria.js";
import { getClasses } from "../routeHandlers/search/getClasses.js";
import { getStudents } from "../routeHandlers/search/getStudents.js";
import { getRegistrars } from "../routeHandlers/search/getRegistrars.js";
import { getAcademicAdvisors } from "../routeHandlers/search/getAcademicAdvisors.js";
import { getInstructors } from "../routeHandlers/search/getInstructors.js";
import getCurrentDate from "../routeHandlers/search/getCurrentDate.js";
import { authorize } from "../middleware/authorize.js";

const searchRouter = express.Router();

// Fetching search criteria for user search
searchRouter.get(
  "/criteria/students",
  authorize(["registrar", "academic_advisor"]),
  getStudentSearchCriteria
);
searchRouter.get(
  "/criteria/academic-advisors",
  authorize(["registrar"]),
  getAcademicAdvisorSearchCriteria
);

// Fetching different types of users for user search
searchRouter.get("/students", authorize(["registrar", "academic_advisor"]), getStudents);
searchRouter.get("/instructors", authorize(["registrar"]), getInstructors);
searchRouter.get("/academic-advisors", authorize(["registrar"]), getAcademicAdvisors);
searchRouter.get("/registrars", authorize(["registrar"]), getRegistrars);

// Fetching classes for class search
searchRouter.get("/classes", getClasses);

// Fetching current date with offset
searchRouter.get("/currentDate", getCurrentDate);

export default searchRouter;

import express from "express";
import { getStudentSearchCriteria } from "../routeHandlers/search/getStudentSearchCriteria.js";

const searchRouter = express.Router();

searchRouter.get("/criteria/students", getStudentSearchCriteria);
searchRouter.get("/criteria/instructors", () => {});
searchRouter.get("/criteria/academic-advisors", () => {});
searchRouter.get("/criteria/registrars", () => {});

export default searchRouter;

import express from "express";
import { getStudentDashboard } from "../routeHandlers/dashboard/getStudentDashboard.js";
import { authorize } from "../middleware/authorize.js";

const dashboardRouter = express.Router();

// Making a dashboard only for student for now, but may potentially have dashboards for other roles
dashboardRouter.get("/student", authorize(["student"]), getStudentDashboard);

export default dashboardRouter;

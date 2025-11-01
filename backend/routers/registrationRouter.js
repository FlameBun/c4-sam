import express from "express";
import { authorize } from "../middleware/authorize.js";
import { registerClasses } from "../routeHandlers/registration/registerClasses.js";

const registrationRouter = express.Router();

// Attempt to register for all classes in student's shopping cart
registrationRouter.post("/register-classes", authorize(["student"]), registerClasses);

export default registrationRouter;

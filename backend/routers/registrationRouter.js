import express from "express";
import { authorize } from "../middleware/authorize.js";
import { registerClasses } from "../routeHandlers/registration/registerClasses.js";
import { placeRegistrationHold } from "../routeHandlers/registration/placeRegistrationHold.js";
import { getRegistrationHolds } from "../routeHandlers/registration/getRegistrationHolds.js";
import { removeRegistrationHold } from "../routeHandlers/registration/removeRegistrationHold.js";

const registrationRouter = express.Router();

// Attempt to register for all classes in student's shopping cart
registrationRouter.post("/register-classes", authorize(["student"]), registerClasses);

// Fetch student's registration holds
registrationRouter.get("/holds", authorize(["student"]), getRegistrationHolds);

// Add financial/advising hold to the specified student
registrationRouter.post(
  "/place-hold",
  authorize(["registrar", "academic_advisor"]),
  placeRegistrationHold
);

// Remove financial/advising hold from specified student
registrationRouter.post(
  "/remove-hold",
  authorize(["registrar", "academic_advisor"]),
  removeRegistrationHold
);

export default registrationRouter;

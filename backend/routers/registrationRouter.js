import express from "express";
import { authorize } from "../middleware/authorize.js";
import { registerClasses } from "../routeHandlers/registration/registerClasses.js";
import { addToShoppingCart } from "../routeHandlers/registration/addToShoppingCart.js";
import { removeFromShoppingCart } from "../routeHandlers/registration/removeFromShoppingCart.js";
import { removeFromWaitlist } from "../routeHandlers/registration/removeFromWaitlist.js";
import { dropEnrolledClass } from "../routeHandlers/registration/dropEnrolledClass.js";
import { getStudentShoppingCart } from "../routeHandlers/registration/getStudentShoppingCart.js";

const registrationRouter = express.Router();

// Attempt to register for all classes in student's shopping cart
registrationRouter.post("/register-classes", authorize(["student"]), registerClasses);

// Add courses to shopping cart
registrationRouter.post("/shopping-cart/add", authorize(["student"]), addToShoppingCart);

// Remove courses from shopping cart
registrationRouter.post("/shopping-cart/remove", authorize(["student"]), removeFromShoppingCart);

// Fetch courses in shopping cart
registrationRouter.get("/shopping-cart", authorize(["student"]), getStudentShoppingCart);

// Remove student from class waitlist
registrationRouter.post("/classes/waitlist/remove", authorize(["student"]), removeFromWaitlist);

// Drop enrolled class for student
registrationRouter.post("/classes/drop", authorize(["student"]), dropEnrolledClass);

export default registrationRouter;

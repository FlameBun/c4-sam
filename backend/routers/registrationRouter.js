import express from "express";
import { authorize } from "../middleware/authorize.js";
import { registerClasses } from "../routeHandlers/registration/registerClasses.js";
import { addToShoppingCart } from "../routeHandlers/registration/addToShoppingCart.js";
import { removeFromShoppingCart } from "../routeHandlers/registration/removeFromShoppingCart.js";
import { dropEnrolledClass } from "../routeHandlers/registration/dropEnrolledClass.js";
import { addCoursesByPrefix } from "../routeHandlers/registration/addCoursesByPrefix.js";

const registrationRouter = express.Router();

// Attempt to register for all classes in student's shopping cart
registrationRouter.post("/register-classes",authorize(["student"]), registerClasses);

// Add courses to shopping cart
registrationRouter.post("/shopping-cart/add", authorize(["student"]), addToShoppingCart);

// Remove courses from shopping cart
registrationRouter.post("/shopping-cart/remove", authorize(["student"]), removeFromShoppingCart);

// Drop enrolled class for student
registrationRouter.post("/classes/drop", authorize(["student"]), dropEnrolledClass);

// Add courses by prefix (scrape and insert into database)
//authorize(["registrar"])
registrationRouter.post("/courses/add-by-prefix", addCoursesByPrefix);

export default registrationRouter;

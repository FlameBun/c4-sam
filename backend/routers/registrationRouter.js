import express from "express";
import { authorize } from "../middleware/authorize.js";
import { registerClasses } from "../routeHandlers/registration/registerClasses.js";
import { addToShoppingCart } from "../routeHandlers/registration/addToShoppingCart.js";
import { removeFromShoppingCart } from "../routeHandlers/registration/removeFromShoppingCart.js";

const registrationRouter = express.Router();

// Attempt to register for all classes in student's shopping cart
registrationRouter.post("/register-classes",authorize(["student"]), registerClasses);

// Add courses to shopping cart
registrationRouter.post("/shopping-cart/add", authorize(["student"]), addToShoppingCart);

// Drop courses from shopping cart
registrationRouter.post("/shopping-cart/drop", authorize(["student"]), removeFromShoppingCart);

export default registrationRouter;

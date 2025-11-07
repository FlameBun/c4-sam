import express from "express";
import { getStudentShoppingCart } from "../routeHandlers/shoppingCart/getStudentShoppingCart.js";
import { authorize } from "../middleware/authorize.js";

const shoppingCartRouter = express.Router();

shoppingCartRouter.get("/", authorize(["student"]), getStudentShoppingCart);

export default shoppingCartRouter;

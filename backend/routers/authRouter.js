import express from "express";
import { googleLogin } from "../routeHandlers/auth/googleLogin.js";

const authRouter = express.Router();

authRouter.post("/google/login", googleLogin);

export default authRouter;

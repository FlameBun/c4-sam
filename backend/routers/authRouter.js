import express from "express";
import { googleLogin } from "../routeHandlers/auth/googleLogin.js";
import { logout } from "../routeHandlers/auth/logout.js";

const authRouter = express.Router();

authRouter.post("/google/login", googleLogin);
authRouter.post("/logout", logout);

export default authRouter;

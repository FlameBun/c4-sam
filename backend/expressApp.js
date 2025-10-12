import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routers/authRouter.js";
import { env } from "./config/env.js";

export const app = express();

// Middleware
app.use(
  cors({
    origin: [env.CLIENT_URL], // Allowed origins
    credentials: true, // Allow cookies in request
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE", // Allowed HTTP methods
  })
);
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authRouter);

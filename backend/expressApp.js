import express from "express";
import cors from "cors";
import authRouter from "./routers/authRouter.js";
import { env } from "./env.js";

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

const router = express.Router();

// Routes
router.use("/api/auth", authRouter);

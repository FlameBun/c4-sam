import express from "express";
import cors from "cors";
import qs from "qs";
import { env } from "./config/env.js";
import cookieParser from "cookie-parser";
import authRouter from "./routers/authRouter.js";
import importRouter from "./routers/importRouter.js";
import searchRouter from "./routers/searchRouter.js";
import editRouter from "./routers/editRouter.js";
import multer from "multer";
import Result from "./models/result.js";
import ShareMessages from "./models/shareMessages.js";
import courseCatalogRouter from "./routers/courseRouter.js";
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
// (TP: Claude) Parses nested objects in URL query parameters
app.set("query parser", (str) =>
  qs.parse(str, {
    allowDots: true, // Allows dot notation
    depth: 5, // Limits nesting depth for security
  })
);

// Routes
app.use("/api/auth", authRouter);
app.use("/api/import", importRouter);
app.use("/api/search", searchRouter);
app.use("/api/edit", editRouter);
app.use("/api/courses", courseCatalogRouter);

// Global error handling
// Must be defined after all other app.use() and routes
app.use((err, req, res, next) => {
  console.error(err.stack);

  const code = err.status || 500;
  const message = err.message || ShareMessages.SERVER_ERROR;

  // Handle Multer-specific errors (e.g., file upload issues)
  if (err instanceof multer.MulterError) {
    return Result.failure(res, 400, err.message);
  }

  return Result.failure(res, code, message);
});

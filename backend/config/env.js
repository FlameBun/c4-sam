import dotenv from "dotenv";
import { logger } from "./logger.js";

dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  SERVER_PORT: process.env.PORT || 8000,
  MONGO_URI: process.env.MONGO_URI,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  JWT_SECRET: process.env.JWT_SECRET,
};

// Exit on absence of key environment variables
let envVariablesSet = true;
if (!env.NODE_ENV || (env.NODE_ENV !== "development" && env.NODE_ENV !== "production")) {
  logger.error(
    `NODE_ENV is required in .env. It must be set to either "development" or "production".`
  );
  envVariablesSet = false;
}

if (!env.MONGO_URI) {
  logger.error("MONGO_URI is required in .env.");
  envVariablesSet = false;
}

if (!envVariablesSet) {
  process.exit(1);
}

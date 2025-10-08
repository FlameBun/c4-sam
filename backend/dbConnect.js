import { env } from "./env.js";
import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log(`Connected to database at ${env.MONGO_URI}`);
  } catch (error) {
    console.error("Failed to connect to database. ", error.message);
    process.exit(1);
  }
};

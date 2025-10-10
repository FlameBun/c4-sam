import { env } from "../env.js";
import mongoose from "mongoose";

export const connectDb = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    console.log(`Connected to database at ${env.MONGO_URI}`);

    // Sync indexes for all models in case they are changed
    for (const modelName of Object.keys(mongoose.models)) {
      const model = mongoose.models[modelName];
      await model.syncIndexes();
    }
  } catch (error) {
    console.error("Failed to connect to database. ", error.message);
    process.exit(1);
  }
};

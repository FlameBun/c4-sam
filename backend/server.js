import { app } from "./expressApp.js";
import { connectDb } from "./config/connectDb.js";
import { env } from "./config/env.js";

// Connect to MongoDB database
await connectDb();

// Open server for listening
app.listen(env.SERVER_PORT, () => console.log(`Server listening on port ${env.SERVER_PORT}...`));

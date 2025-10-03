import { app } from "./expressApp.js";
import { connectDB } from "./dbConnect.js";
import { env } from "./env.js";

// Connect to MongoDB database
await connectDB();

// Open server for listening
app.listen(env.SERVER_PORT, () => console.log(`Server listening on port ${env.SERVER_PORT}...`));

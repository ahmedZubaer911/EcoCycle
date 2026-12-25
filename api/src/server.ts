import app from "./app.js";
import connectDB from "./config/db.js";
import { connectAuthDB } from "./config/auth-db.js";
import { env } from "./config/env.js";

const startServer = async (): Promise<void> => {
  await connectDB();
  await connectAuthDB();

  app.listen(env.PORT, () => {
    console.log(`EcoCycle API running on port ${env.PORT}`);
  });
};

startServer();

import { MongoClient } from "mongodb";
import { env } from "./env.js";

export const authMongoClient = new MongoClient(env.MONGODB_URI);

export const authDatabase = authMongoClient.db(env.DB_NAME);

export const connectAuthDB = async (): Promise<void> => {
  await authMongoClient.connect();
  console.log(`Better Auth database connected: ${env.DB_NAME}`);
};

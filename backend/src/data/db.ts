import mongoose from "mongoose";
import config from "../config";

let connectionPromise: Promise<typeof mongoose> | null = null;

export const connectDb = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      return;
    }
    if (!connectionPromise) {
      connectionPromise = mongoose.connect(config.mongodbUri, {
        autoIndex: true,
        maxPoolSize: 10,
      });
    }
    await connectionPromise;
    console.log("MongoDB connected");
  } catch (error) {
    connectionPromise = null;
    console.error("MongoDB connection error:", error);
    throw error;
  }
};

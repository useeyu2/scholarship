import app from "../src/app";
import { connectDb } from "../src/data/db";

let dbReady: Promise<void> | null = null;

const ensureDb = async () => {
  if (!dbReady) {
    dbReady = connectDb();
  }
  await dbReady;
};

export default async function handler(req: any, res: any) {
  await ensureDb();
  return app(req, res);
}

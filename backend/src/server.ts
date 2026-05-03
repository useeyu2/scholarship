import app from "./app";
import config from "./config";
import { connectDb } from "./data/db";

const start = async () => {
  await connectDb();
  app.listen(config.port, () => {
    console.log(`Backend listening on http://localhost:${config.port}`);
  });
};

start().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});

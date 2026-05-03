import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import healthRouter from "./routes/health";
import authRouter from "./routes/auth";
import opportunitiesRouter from "./routes/opportunities";
import applicationsRouter from "./routes/applications";
import bookmarksRouter from "./routes/bookmarks";
import notificationsRouter from "./routes/notifications";
import uploadsRouter from "./routes/uploads";

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("tiny"));

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/opportunities", opportunitiesRouter);
app.use("/api/applications", applicationsRouter);
app.use("/api/bookmarks", bookmarksRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/uploads", uploadsRouter);

app.get("/api", (_req, res) => {
  res.json({ message: "Scholarship & Opportunity API v1" });
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

export default app;

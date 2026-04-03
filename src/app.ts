import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import recordRoutes from "./routes/recordRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { requireAuth } from "./middleware/auth";

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", requireAuth, userRoutes);
app.use("/api/records", requireAuth, recordRoutes);
app.use("/api/dashboard", requireAuth, dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

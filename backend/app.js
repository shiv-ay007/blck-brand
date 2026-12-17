import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { fileURLToPath } from "url";
import path from "path";
import indexRoutes from "./routes/index.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const serverStartedAt = new Date().toISOString();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:51745",
  "https://blckofficial.com",
  "https://blck-admin-pannel.onrender.com",
  "https://blck-brand-97gg.onrender.com",
  "https://admin.blckofficial.com",

];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));

app.use("/api/webhooks", express.raw({ type: "*/*", limit: "1mb" }), webhookRoutes);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Local uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
  return res.status(200).render("api-status", {
    environment: process.env.NODE_ENV || "development",
    port: process.env.PORT || 5000,
    startedAt: serverStartedAt,
    healthUrl: "/api/health",
    nodeVersion: process.version,
  });
});

app.use("/api", indexRoutes);

// Health Check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "E-commerce API is running",
    environment: process.env.NODE_ENV,
  });
});

export default app;
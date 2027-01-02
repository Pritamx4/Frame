import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import postRoutes from "./routes/post.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import shareRoutes from "./routes/share.routes.js";
import { apiLimiter } from "./middleware/rateLimit.middleware.js";

const app = express();

// Trust the first reverse proxy (Render/Vercel) so rate-limiters read the real client IP.
app.set("trust proxy", 1);

// Set secure HTTP headers while allowing cross-origin media/API usage.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// Allow the configured frontend origin(s) and local development.
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
  allowedOrigins.push("http://localhost:5173");
}

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin (e.g. Postman)
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  })
);

// Body and cookie parsers
app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  const origin = req.get("origin");
  const isUnsafeMethod = ["POST", "PUT", "PATCH", "DELETE"].includes(req.method);

  if (origin && isUnsafeMethod && !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      message: "Origin not allowed.",
    });
  }

  return next();
});

/**
 * Service endpoints:
 * GET / and GET /health - health checks.
 *
 * API groups:
 * /api/auth     - authentication and token sessions
 * /api/users    - user account management
 * /api/profiles - profile and profile-post resources
 * /api/posts    - post creation and individual post resources
 */
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Post API is running",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

// Global rate limit & API routes
app.use("/share", shareRoutes);
app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/notifications", notificationRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Global Error Handler:", err.stack || err);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.status || err.statusCode || 500;

  return res.status(statusCode).json({
    message: statusCode >= 500 ? "Internal Server Error" : err.message || "Request failed",
  });
});

export default app;

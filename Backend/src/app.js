import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import postRoutes from "./routes/post.routes.js";
import profileRoutes from "./routes/profile.routes.js";

const app = express();

// Allowed frontend origins
const allowedOrigins = ["http://localhost:5173"];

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
    }),
);

// Body and cookie parsers
app.use(express.json());
app.use(cookieParser());

// Health checks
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

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/profile", profileRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Global Error Handler:", err.stack || err);

    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.status || err.statusCode || 500;

    return res.status(statusCode).json({
        message:
            statusCode >= 500
                ? "Internal Server Error"
                : err.message || "Request failed",
    });
});

export default app;

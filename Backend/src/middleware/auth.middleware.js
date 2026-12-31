import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import userModel from "../models/user.model.js";

async function resolveUserIdFromRequest(req) {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  const tokens = [bearerToken, req.cookies?.accessToken].filter(Boolean);

  if (tokens.length === 0) {
    return { userId: null, error: "missing" };
  }

  if (!process.env.JWT_SECRET) {
    return { userId: null, error: "config" };
  }

  for (const token of tokens) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      });

      if (
        decoded.type !== "access" ||
        typeof decoded.userId !== "string" ||
        !mongoose.Types.ObjectId.isValid(decoded.userId)
      ) {
        continue;
      }

      const user = await userModel.findById(decoded.userId).select("tokenVersion").lean();
      if (!user) {
        return { userId: null, error: "user_not_found" };
      }

      if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
        return { userId: null, error: "expired" };
      }

      return { userId: decoded.userId, error: null };
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError)) {
        throw error;
      }
    }
  }

  return { userId: null, error: "invalid" };
}

async function verifyJWT(req, res, next) {
  try {
    const { userId, error } = await resolveUserIdFromRequest(req);

    if (error === "missing") {
      return res.status(401).json({ message: "Access token required." });
    }
    if (error === "config") {
      return res.status(500).json({ message: "Authentication configuration error." });
    }
    if (error === "user_not_found") {
      return res.status(401).json({ message: "User not found." });
    }
    if (error === "expired") {
      return res.status(401).json({ message: "Session expired. Please sign in again." });
    }
    if (!userId) {
      return res.status(401).json({ message: "Invalid or expired access token." });
    }

    req.userId = userId;
    return next();
  } catch (error) {
    return next(error);
  }
}

// Attach req.userId if a valid token is present; otherwise let guests through.
async function optionalJWT(req, res, next) {
  try {
    const { userId } = await resolveUserIdFromRequest(req);
    req.userId = userId || null;
  } catch {
    req.userId = null;
  }
  return next();
}

export default {
  verifyJWT,
  optionalJWT,
};

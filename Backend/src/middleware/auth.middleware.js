import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import userModel from "../models/user.model.js";

async function verifyJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  const tokens = [bearerToken, req.cookies?.accessToken].filter(Boolean);

  if (tokens.length === 0) {
    return res.status(401).json({
      message: "Access token required.",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Authentication configuration error.",
    });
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
        return res.status(401).json({
          message: "User not found.",
        });
      }

      if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
        return res.status(401).json({
          message: "Session expired. Please sign in again.",
        });
      }

      req.userId = decoded.userId;
      return next();
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError)) {
        return next(error);
      }
    }
  }

  return res.status(401).json({
    message: "Invalid or expired access token.",
  });
}

export default {
  verifyJWT,
};

import jwt from "jsonwebtoken";
import mongoose from "mongoose";

function verifyJWT(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access token required.",
        });
    }

    const token = authHeader.slice(7).trim();

    if (!token || token.includes(" ")) {
        return res.status(401).json({
            message: "Invalid authorization header.",
        });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            message: "Authentication configuration error.",
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"],
        });

        // Only access tokens are allowed
        if (decoded.type !== "access" || typeof decoded.userId !== "string") {
            return res.status(401).json({
                message: "Invalid access token.",
            });
        }

        // Validate user ID
        if (!mongoose.Types.ObjectId.isValid(decoded.userId)) {
            return res.status(401).json({
                message: "Invalid token payload.",
            });
        }

        req.userId = decoded.userId;

        return next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired access token.",
        });
    }
}

export default {
    verifyJWT,
};

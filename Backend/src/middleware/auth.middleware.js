import jwt from "jsonwebtoken";
import mongoose from "mongoose";

function verifyJWT(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access token required.",
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access token required.",
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Only access tokens are allowed
        if (decoded.type !== "access") {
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
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired access token.",
        });
    }
}

export default {
    verifyJWT,
};

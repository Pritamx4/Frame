import express from "express";
import shareController from "../controllers/share.controller.js";
import { apiLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

/**
 * Share Preview Routes (/share)
 * GET /post/:postId - Open Graph HTML preview for a single post
 * GET /:username    - Open Graph HTML preview for a user profile
 */
router.get("/post/:postId", apiLimiter, shareController.sharePost);
router.get("/:username", apiLimiter, shareController.shareProfile);

export default router;

import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import notificationController from "../controllers/notification.controller.js";

const router = express.Router();

/**
 * Notifications API (/api/notifications)
 * GET    /          - pending follow requests + activity notifications
 * PATCH  /read-all  - mark all activity notifications as read
 * DELETE /          - clear all activity notifications
 */
router.get("/", authMiddleware.verifyJWT, notificationController.getNotifications);
router.patch("/read-all", authMiddleware.verifyJWT, notificationController.markAllAsRead);
router.delete("/", authMiddleware.verifyJWT, notificationController.clearNotifications);

export default router;

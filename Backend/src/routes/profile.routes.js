import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import profileController from "../controllers/profile.controller.js";
import uploadMiddleware from "../middleware/upload.middleware.js";

const router = express.Router();

/**
 * Profile API (/api/profiles)
 * GET    /me                 - get the authenticated user's profile
 * PATCH  /me                 - update profile fields
 * PUT    /me/avatar          - replace the avatar image
 * PUT    /me/banner          - replace the banner image
 * DELETE /me/avatar          - restore the default avatar
 * DELETE /me/banner          - restore the default banner
 * GET    /me/posts           - list the authenticated user's posts (?page=&limit=)
 * GET    /:username          - get a public profile
 * GET    /:username/posts    - list a user's public posts (?page=&limit=)
 */
router.get("/me", authMiddleware.verifyJWT, profileController.getMyProfile);

router.patch("/me", authMiddleware.verifyJWT, profileController.updateMyProfile);

router.put(
  "/me/avatar",
  authMiddleware.verifyJWT,
  uploadMiddleware.uploadSingleImage("avatar"),
  profileController.updateAvatar
);

router.put(
  "/me/banner",
  authMiddleware.verifyJWT,
  uploadMiddleware.uploadSingleImage("banner"),
  profileController.updateBanner
);

router.delete("/me/avatar", authMiddleware.verifyJWT, profileController.removeAvatar);
router.delete("/me/banner", authMiddleware.verifyJWT, profileController.removeBanner);

router.get("/me/posts", authMiddleware.verifyJWT, profileController.getMyPosts);
router.get("/:username", profileController.getPublicProfile);
router.get("/:username/posts", profileController.getUserPosts);

export default router;

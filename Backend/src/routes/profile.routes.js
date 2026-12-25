import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import profileController from "../controllers/profile.controller.js";
import uploadMiddleware from "../middleware/upload.middleware.js";

const router = express.Router();

// get my profile

router.get("/me", authMiddleware.verifyJWT, profileController.getMyProfile);

// update my profile
router.patch("/me", authMiddleware.verifyJWT, profileController.updateMyProfile);

// update Avatar
router.patch(
  "/me/avatar",
  authMiddleware.verifyJWT,
  uploadMiddleware.uploadSingleImage("avatar"),
  profileController.updateAvatar
);

// update Banner
router.patch(
  "/me/banner",
  authMiddleware.verifyJWT,
  uploadMiddleware.uploadSingleImage("banner"),
  profileController.updateBanner
);

// remove Avatar
router.delete("/me/avatar", authMiddleware.verifyJWT, profileController.removeAvatar);

// remove Banner
router.delete("/me/banner", authMiddleware.verifyJWT, profileController.removeBanner);

// get user profile by username
router.get("/:username", profileController.getPublicProfile); //dont user jwt middleware here because we want to allow public access to user profiles

// get user posts by username
router.get("/:username/posts", profileController.getUserPosts); //dont user jwt middleware here because we want to allow public access to user posts

export default router;

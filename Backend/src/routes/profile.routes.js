import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import profileController from "../controllers/profile.controller.js";
import privacyController from "../controllers/privacy.controller.js";
import uploadMiddleware from "../middleware/upload.middleware.js";
import searchController from "../controllers/search.controller.js";
import followController from "../controllers/follow.controller.js";
import engagementController from "../controllers/engagement.controller.js";
import { searchLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

/**
 * Profile API (/api/profiles)
 * GET    /me                 - get the authenticated user's profile
 * PATCH  /me                 - update profile fields
 * PATCH  /me/privacy         - update privacy preferences
 * PUT    /me/avatar          - replace the avatar image
 * PUT    /me/banner          - replace the banner image
 * DELETE /me/avatar          - restore the default avatar
 * DELETE /me/banner          - restore the default banner
 * GET    /search             - search for users by username or nickname (?q=&limit=)
 * GET    /me/posts           - list the authenticated user's posts (?page=&limit=)
 * GET    /me/saved           - list the authenticated user's saved posts (?page=&limit=)
 * GET    /me/likes           - list the authenticated user's liked posts (?page=&limit=)
 * GET    /:username          - get a public profile
 * GET    /:username/posts    - list a user's public posts (?page=&limit=)
 */
router.get("/me", authMiddleware.verifyJWT, profileController.getMyProfile);

router.patch("/me", authMiddleware.verifyJWT, profileController.updateMyProfile);

router.patch("/me/privacy", authMiddleware.verifyJWT, privacyController.updateMyPrivacy);

router.put(
  "/me/avatar",
  authMiddleware.verifyJWT,
  uploadMiddleware.uploadSingleImage("avatar"),
  profileController.updateProfileImage("avatar")
);

router.put(
  "/me/banner",
  authMiddleware.verifyJWT,
  uploadMiddleware.uploadSingleImage("banner"),
  profileController.updateProfileImage("banner")
);

router.delete(
  "/me/avatar",
  authMiddleware.verifyJWT,
  profileController.removeProfileImage("avatar")
);
router.delete(
  "/me/banner",
  authMiddleware.verifyJWT,
  profileController.removeProfileImage("banner")
);

router.get("/search", searchLimiter, authMiddleware.optionalJWT, searchController.searchProfiles);
router.get("/me/posts", authMiddleware.verifyJWT, profileController.getMyPosts);
router.get("/me/saved", authMiddleware.verifyJWT, engagementController.getSavedPosts);
router.get("/me/likes", authMiddleware.verifyJWT, engagementController.getLikedPosts);
router.get("/me/follow-requests", authMiddleware.verifyJWT, followController.getFollowRequests);
router.patch(
  "/me/follow-requests/:username",
  authMiddleware.verifyJWT,
  followController.respondToFollowRequest
);
router.delete("/me/followers/:username", authMiddleware.verifyJWT, followController.removeFollower);
router.get("/:username", authMiddleware.optionalJWT, profileController.getPublicProfile);
router.get("/:username/posts", authMiddleware.optionalJWT, profileController.getUserPosts);
router.post("/:username/follow", authMiddleware.verifyJWT, followController.toggleFollow);
router.get(
  "/:username/followers",
  authMiddleware.optionalJWT,
  followController.getFollowList("followers")
);
router.get(
  "/:username/following",
  authMiddleware.optionalJWT,
  followController.getFollowList("following")
);
export default router;

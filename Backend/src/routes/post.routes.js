import express from "express";
import postController from "../controllers/post.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import uploadMiddleware from "../middleware/upload.middleware.js";

const router = express.Router();

/**
 * Post API (/api/posts)
 * POST   /            - create a post
 * GET    /            - list the feed (supports ?page=&limit=)
 * GET    /:postId     - get one post
 * PATCH  /:postId     - update a post caption
 * DELETE /:postId     - delete a post
 *
 * User post collections:
 * GET /api/profiles/me/posts
 * GET /api/profiles/:username/posts
 */
router.post(
  "/",
  authMiddleware.verifyJWT,
  uploadMiddleware.uploadSingleImage("image"),
  postController.createPost
);

router.get("/", postController.getAllPosts);

router.get("/:postId", authMiddleware.optionalJWT, postController.getPostById);
router.patch("/:postId", authMiddleware.verifyJWT, postController.updatePost);
router.delete("/:postId", authMiddleware.verifyJWT, postController.deletePost);

export default router;

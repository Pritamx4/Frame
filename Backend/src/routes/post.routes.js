import express from "express";
import postController from "../controllers/post.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";
import uploadMiddleware from "../middleware/upload.middleware.js";

const router = express.Router();

/** these are the routes for post related operations
 * post /posts
 * get /posts
 * get /posts/:id
 * patch /posts/:id
 * delete /posts/:id
 * **user related routes**
 * get /users/me/posts
 * get /users/username/:username/posts
 * **for future**
 *posts/:id/users/username/likes
 *
 */

router.post(
    "/",
    authMiddleware.verifyJWT,
    uploadMiddleware.uploadSingleImage("image"),
    postController.createPost,
);

// Get all posts
router.get("/", postController.getAllPosts);

// Get logged-in user's posts
router.get("/me", authMiddleware.verifyJWT, postController.getPostsByUser);

// Get posts by username
router.get("/user/:username", postController.getPostsByUsername);

// Get post by ID
router.get("/:id", postController.getPostById);

// Update post
router.patch("/:id", authMiddleware.verifyJWT, postController.updatePost);

// Delete post
router.delete("/:id", authMiddleware.verifyJWT, postController.deletePost);

export default router;

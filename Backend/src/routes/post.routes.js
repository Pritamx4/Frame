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

router.post("/", authMiddleware.verifyJWT, uploadMiddleware.upload.single("image"), postController.createPost);
router.get("/", postController.getAllPosts); //currently i add middleware,in future i will remove it
router.get("/me/",authMiddleware.verifyJWT,postController.getPostsByUser,);
router.get("/user/:username/",postController.getPostsByUsername,);
router.get("/:id", postController.getPostById); //currently i add middleware,in future i will remove it
router.patch("/:id", authMiddleware.verifyJWT, postController.updatePost);
router.delete("/:id", authMiddleware.verifyJWT, postController.deletePost);


export default router;
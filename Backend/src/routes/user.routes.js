import express from "express";
import userController from "../controllers/user.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

/** these are the routes for user related operations
 * get /users/me
 * patch /users/me
 * patch /users/me/password
 * delete /users/me
 *
 * or ye jo apis hai in sab me hame ek prefix lagana pdega
 * /api/users
 * /api/users/me
 * /api/users/me/password
 * /api/users/me
 * /api/users/:id
 */

// update username and email
router.patch("/me", authMiddleware.verifyJWT, userController.updateUserAccount);

// Update password
router.patch("/me/password", authMiddleware.verifyJWT, userController.updateUserPassword);

// Delete account
router.delete("/me", authMiddleware.verifyJWT, userController.deleteUserAccount);

export default router;

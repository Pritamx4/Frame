import express from "express";
import userController from "../controllers/user.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

/**
 * User account API (/api/users)
 * PATCH /me          - update username/email
 * PATCH /me/password - update the password
 * DELETE /me         - delete the account and its owned data
 */
router.patch("/me", authMiddleware.verifyJWT, userController.updateUserAccount);

// Update password
router.patch("/me/password", authMiddleware.verifyJWT, userController.updateUserPassword);

// Delete account
router.delete("/me", authMiddleware.verifyJWT, userController.deleteUserAccount);

export default router;

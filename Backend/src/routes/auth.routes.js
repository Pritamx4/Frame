import express from "express";
import authController from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

/**
 * Authentication API (/api/auth)
 * POST /register - create an account
 * POST /login    - authenticate
 * POST /refresh  - rotate the refresh session and issue an access token
 * POST /logout   - revoke the current refresh session
 */
router.post("/refresh", authController.refreshAccessToken);

router.post("/register", authController.registerUser);

router.post("/login", authController.loginUser);

router.post("/logout", authController.logoutUser);

router.post("/logout-all", authMiddleware.verifyJWT, authController.logoutAllOtherDevices);

export default router;

/**
 * ye jo apis hai in sab me hame ek prefix lagana pdega
 * "/api/auth" naam ka tabhi ham inhe access kr paenge wrna nhi
 * "/api/auth/register"
 */

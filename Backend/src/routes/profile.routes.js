import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import profileController from "../controllers/profile.controller.js";

const router = express.Router();

// get my profile

router.get("/me", authMiddleware.verifyJWT, profileController.getMyProfile);

// update my profile 
router.patch("/me", authMiddleware.verifyJWT, profileController.updateMyProfile);


export default router;
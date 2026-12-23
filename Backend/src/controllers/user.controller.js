import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import postModel from "../models/post.model.js";
import profileModel from "../models/profile.model.js";
import { deleteFile } from "../services/storage.service.js";
import bcrypt from "bcrypt";

// ========================================
// GET LOGGED-IN USER PROFILE
// ========================================

async function getUserProfile(req, res) {
    try {
        const userId = req.userId;

        const profile = await profileModel
            .findOne({ user: userId })
            .populate("user", "username email");

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found",
            });
        }

        if (!profile.user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const postCount = await postModel.countDocuments({
            author: userId,
        });

        const { user: populatedUser, ...profileData } = profile.toObject();

        return res.status(200).json({
            message: "User profile retrieved successfully",
            user: populatedUser,
            profile: {
                ...profileData,
                posts: postCount,
            },
        });
    } catch (error) {
        console.error("getUserProfile error:", error);

        return res.status(500).json({
            message: "Failed to retrieve user profile",
        });
    }
}

// ========================================
// UPDATE USER PROFILE
// ========================================

async function updateUserProfile(req, res) {
    try {
        const userId = req.userId;

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const { username, email } = req.body;

        if (username !== undefined && typeof username !== "string") {
            return res.status(400).json({
                message: "Username must be a string",
            });
        }

        if (email !== undefined && typeof email !== "string") {
            return res.status(400).json({
                message: "Email must be a string",
            });
        }

        const normalizedUsername = username?.trim().toLowerCase();
        const normalizedEmail = email?.trim().toLowerCase();

        if (!normalizedUsername && !normalizedEmail) {
            return res.status(400).json({
                message: "At least one field is required",
            });
        }

        if (normalizedUsername && normalizedUsername !== user.username) {
            const isUsernameTaken = await userModel.findOne({
                username: normalizedUsername,
                _id: { $ne: userId },
            });

            if (isUsernameTaken) {
                return res.status(409).json({
                    message: "Username already taken",
                });
            }

            user.username = normalizedUsername;
        }

        if (normalizedEmail && normalizedEmail !== user.email) {
            const isEmailTaken = await userModel.findOne({
                email: normalizedEmail,
                _id: { $ne: userId },
            });

            if (isEmailTaken) {
                return res.status(409).json({
                    message: "Email already taken",
                });
            }

            user.email = normalizedEmail;
        }

        await user.save();

        return res.status(200).json({
            message: "Profile updated successfully",
            user: {
                username: user.username,
                email: user.email,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists",
            });
        }

        console.error("updateUserProfile error:", error);

        return res.status(500).json({
            message: "Failed to update profile",
        });
    }
}

// ========================================
// UPDATE USER PASSWORD
// ========================================

async function updateUserPassword(req, res) {
    try {
        const userId = req.userId;

        const user = await userModel.findById(userId).select("+password");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const { currentPassword, newPassword } = req.body;

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                message: "Current password and new password are required",
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must be at least 8 characters",
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password,
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Current password is incorrect",
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different",
            });
        }

        user.password = newPassword;

        // Password hashing happens in the User model pre-save hook.
        await user.save();

        return res.status(200).json({
            message: "Password updated successfully",
        });
    } catch (error) {
        console.error("updateUserPassword error:", error);

        return res.status(500).json({
            message: "Failed to update password",
        });
    }
}

// ========================================
// DELETE USER PROFILE / ACCOUNT
// ========================================

async function deleteUserProfile(req, res) {
    let session;

    try {
        const userId = req.userId;

        const user = await userModel.findById(userId).select("+password");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const { password } = req.body;

        if (typeof password !== "string" || !password) {
            return res.status(400).json({
                message: "Password is required",
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Password is incorrect",
            });
        }

        session = await mongoose.startSession();

        // Delete database records inside transaction.
        const imageFileIds = await session.withTransaction(async () => {
            const userPosts = await postModel
                .find({ author: userId })
                .select("imageFileId")
                .session(session);

            const fileIds = userPosts
                .map((post) => post.imageFileId)
                .filter(Boolean);

            await postModel.deleteMany({ author: userId }, { session });

            await profileModel.deleteOne({ user: userId }, { session });

            await userModel.deleteOne({ _id: userId }, { session });

            return fileIds;
        });

        // Delete external storage files after transaction commits.
        for (const fileId of imageFileIds ?? []) {
            try {
                await deleteFile(fileId);
            } catch (error) {
                console.error(
                    `Failed to delete storage file ${fileId}:`,
                    error.message,
                );
            }
        }

        // Use the same cookie options as cookie creation if needed.
        res.clearCookie("token");

        return res.status(200).json({
            message: "User account deleted successfully",
        });
    } catch (error) {
        console.error("deleteUserProfile error:", error);

        return res.status(500).json({
            message: "Failed to delete user account",
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
}

// ========================================
// GET USER BY USERNAME
// ========================================

async function getUserByUsername(req, res) {
    try {
        const { username } = req.params;

        if (typeof username !== "string" || !username.trim()) {
            return res.status(400).json({
                message: "Username is required",
            });
        }

        const user = await userModel
            .findOne({
                username: username.trim().toLowerCase(),
            })
            .select("username createdAt");

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        return res.status(200).json({
            message: "User retrieved successfully",
            user,
        });
    } catch (error) {
        console.error("getUserByUsername error:", error);

        return res.status(500).json({
            message: "Failed to retrieve user",
        });
    }
}

// ========================================
// EXPORT CONTROLLERS
// ========================================

export default {
    getUserProfile,
    updateUserProfile,
    updateUserPassword,
    deleteUserProfile,
    getUserByUsername,
};

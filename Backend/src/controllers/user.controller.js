import mongoose from "mongoose";
import userModel from "../models/user.model.js";
import postModel from "../models/post.model.js";
import profileModel from "../models/profile.model.js";
import { deleteFile } from "../services/storage.service.js";
import sessionModel from "../models/session.model.js";
import bcrypt from "bcrypt";

// ========================================
// UPDATE USER PROFILE
// ========================================

async function updateUserAccount(req, res) {
    try {
        const userId = req.userId;

        const { username, email } = req.body;

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                message: "At least one field is required.",
            });
        }

        // Only allow username and email
        const allowedFields = ["username", "email"];

        const invalidFields = Object.keys(req.body).filter(
            (field) => !allowedFields.includes(field),
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "Invalid fields provided.",
                invalidFields,
            });
        }

        // Validate username
        if (username !== undefined) {
            if (typeof username !== "string") {
                return res.status(400).json({
                    message: "Username must be a string.",
                });
            }

            const normalizedUsername = username.trim().toLowerCase();

            if (
                normalizedUsername.length < 3 ||
                normalizedUsername.length > 20
            ) {
                return res.status(400).json({
                    message: "Username must be between 3 and 20 characters.",
                });
            }
        }

        // Validate email
        if (email !== undefined) {
            if (typeof email !== "string") {
                return res.status(400).json({
                    message: "Email must be a string.",
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            if (
                normalizedEmail.length === 0 ||
                normalizedEmail.length > 254 ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
            ) {
                return res.status(400).json({
                    message: "Please provide a valid email address.",
                });
            }
        }

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: "User not found.",
            });
        }

        const normalizedUsername = username?.trim().toLowerCase();
        const normalizedEmail = email?.trim().toLowerCase();

        // Check whether at least one value actually changes
        const usernameChanged =
            normalizedUsername !== undefined &&
            normalizedUsername !== user.username;

        const emailChanged =
            normalizedEmail !== undefined && normalizedEmail !== user.email;

        if (!usernameChanged && !emailChanged) {
            return res.status(400).json({
                message: "No changes detected.",
            });
        }

        // Check username and email availability in parallel
        const [existingUsername, existingEmail] = await Promise.all([
            usernameChanged
                ? userModel
                      .findOne({
                          username: normalizedUsername,
                          _id: { $ne: userId },
                      })
                      .select("_id")
                      .lean()
                : null,

            emailChanged
                ? userModel
                      .findOne({
                          email: normalizedEmail,
                          _id: { $ne: userId },
                      })
                      .select("_id")
                      .lean()
                : null,
        ]);

        if (existingUsername) {
            return res.status(409).json({
                message: "Username already taken.",
            });
        }

        if (existingEmail) {
            return res.status(409).json({
                message: "Email already taken.",
            });
        }

        if (usernameChanged) {
            user.username = normalizedUsername;
        }

        if (emailChanged) {
            user.email = normalizedEmail;
        }

        await user.save();

        return res.status(200).json({
            message: "Account updated successfully.",
            user: {
                username: user.username,
                email: user.email,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username or email already exists.",
            });
        }

        console.error("Update User Account Error:", error);

        return res.status(500).json({
            message: "Failed to update account.",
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
        // Revoke all refresh sessions of this user
        await sessionModel.updateMany(
            {
                user: user._id,
                revokedAt: null,
            },
            {
                $set: {
                    revokedAt: new Date(),
                },
            },
        );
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

async function deleteUserAccount(req, res) {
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
            // Get user's posts
            const userPosts = await postModel
                .find({ author: userId })
                .select("imageFileId")
                .session(session);
            // Get user's profile
            const profile = await profileModel
                .findOne({ user: userId })
                .select("avatarFileId bannerFileId")
                .session(session);

            // Collect all ImageKit file IDs
            const fileIds = [
                ...userPosts.map((post) => post.imageFileId),
                profile?.avatarFileId,
                profile?.bannerFileId,
            ].filter(Boolean);
            // Delete database records
            await postModel.deleteMany({ author: userId }, { session });
            await profileModel.deleteOne({ user: userId }, { session });
            await sessionModel.deleteMany({ user: userId }, { session });
            await userModel.deleteOne({ _id: userId }, { session });
            // Remove duplicate file IDs
            return [...new Set(fileIds)];
        });
        // Delete ImageKit files after transaction commits.
        const deletionResults = await Promise.allSettled(
            (imageFileIds ?? []).map((fileId) => deleteFile(fileId)),
        );

        deletionResults.forEach((result, index) => {
            if (result.status === "rejected") {
                console.error(
                    `Failed to delete storage file ${imageFileIds[index]}:`,
                    result.reason,
                );
            }
        });

        res.clearCookie("token");

        return res.status(200).json({
            message: "User account deleted successfully",
        });
    } catch (error) {
        console.error("deleteUserAccount error:", error);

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
// EXPORT CONTROLLERS
// ========================================

export default {
    updateUserAccount,
    updateUserPassword,
    deleteUserAccount,
};

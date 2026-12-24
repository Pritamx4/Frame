import profileModel from "../models/profile.model.js";
import { uploadFile, deleteFile } from "../services/storage.service.js";
import userModel from "../models/user.model.js";
import postModel from "../models/post.model.js";

async function getMyProfile(req, res) {
    try {
        const userId = req.userId;

        const profile = await profileModel
            .findOne({ user: userId })
            .populate("user", "username email");

        if (!profile) {
            return res.status(404).json({
                message: "User Not found",
            });
        }
        const postCount = await postModel.countDocuments({
            author: userId,
        });
        res.status(200).json({
            message: "Profile fetched successfully.",
            user: profile.user,
            profile: {
                nickname: profile.nickname,
                bio: profile.bio,
                avatar: profile.avatar,
                banner: profile.banner,
                location: profile.location,
                skills: profile.skills,
                postsCount: postCount,
            },
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
}

async function updateMyProfile(req, res) {
    try {
        const userId = req.userId;
        const { nickname, bio, location, skills } = req.body;

        // 1. Check empty request body
        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({
                message: "At least one field is required.",
            });
        }

        // 2. Validate allowed fields
        const allowedFields = ["nickname", "bio", "location", "skills"];

        const invalidFields = Object.keys(req.body).filter(
            (field) => !allowedFields.includes(field),
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "Invalid fields provided.",
                invalidFields,
            });
        }

        // 3. Find user's profile
        const profile = await profileModel.findOne({
            user: userId,
        });

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
            });
        }

        // 4. Validate nickname
        if (nickname !== undefined) {
            if (typeof nickname !== "string" || nickname.trim().length > 50) {
                return res.status(400).json({
                    message:
                        "Nickname must be a string with maximum 50 characters.",
                });
            }

            profile.nickname = nickname.trim();
        }

        // 5. Validate bio
        if (bio !== undefined) {
            if (typeof bio !== "string" || bio.trim().length > 200) {
                return res.status(400).json({
                    message:
                        "Bio must be a string with maximum 200 characters.",
                });
            }

            profile.bio = bio.trim();
        }

        // 6. Validate location
        if (location !== undefined) {
            if (typeof location !== "string") {
                return res.status(400).json({
                    message: "Location must be a string.",
                });
            }

            profile.location = location.trim();
        }

        // 7. Validate skills
        if (skills !== undefined) {
            if (!Array.isArray(skills)) {
                return res.status(400).json({
                    message: "Skills must be an array.",
                });
            }

            if (!skills.every((skill) => typeof skill === "string")) {
                return res.status(400).json({
                    message: "Every skill must be a string.",
                });
            }

            const cleanedSkills = skills
                .map((skill) => skill.trim())
                .filter(Boolean);

            profile.skills = [...new Set(cleanedSkills)];
        }

        // 8. Save updated profile
        await profile.save();

        // 9. Return updated profile
        return res.status(200).json({
            message: "Profile updated successfully.",
            profile: {
                nickname: profile.nickname,
                bio: profile.bio,
                location: profile.location,
                skills: profile.skills,
                avatar: profile.avatar,
                banner: profile.banner,
            },
        });
    } catch (error) {
        console.error("Update Profile Error:", error);

        return res.status(500).json({
            message: "Internal server error.",
        });
    }
}

async function updateAvatar(req, res) {
    let newAvatarFileId = null;
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded.",
            });
        }
        const userId = req.userId;
        const profile = await profileModel.findOne({ user: userId });
        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
            });
        }

        const oldAvatarFileId = profile.avatar?.fileId;
        const result = await uploadFile(
            req.file.buffer,
            "avatar_" + userId + "_" + Date.now() + ".jpg",
            "avatars",
        );
        profile.avatar = {
            url: result.url,
            fileId: result.fileId,
        };
        profile.avatarFileId = result.fileId;
        await profile.save();

        if (oldAvatarFileId) {
            try {
                await deleteFile(oldAvatarFileId);
            } catch (error) {
                console.error("Delete Old Avatar Error:", error);
            }
        }
        return res.status(200).json({
            message: "Avatar updated successfully.",
            avatar: profile.avatar,
        });
    } catch (error) {
        if (newAvatarFileId) {
            try {
                await deleteFile(newAvatarFileId);
            } catch (deleteError) {
                console.error("Delete New Avatar Error:", deleteError);
            }
        }
        console.error("Update Avatar Error:", error);
        return res.status(500).json({
            message: "Internal server error.",
        });
    }
}
export default {
    getMyProfile,
    updateMyProfile,
    updateAvatar,
};

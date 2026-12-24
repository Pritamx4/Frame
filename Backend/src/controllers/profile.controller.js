import profileModel from "../models/profile.model.js";
import userModel from "../models/user.model.js";
import { uploadFile, deleteFile } from "../services/storage.service.js";
import postModel from "../models/post.model.js";
import { DEFAULT_AVATAR, DEFAULT_BANNER } from "../constants/defaultImages.js";

const IMAGE_EXTENSIONS = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};

async function getMyProfile(req, res) {
    try {
        const userId = req.userId;
        const [profile, postCount] = await Promise.all([
            profileModel
                .findOne({ user: userId })
                .populate("user", "username email"),

            postModel.countDocuments({
                author: userId,
            }),
        ]);
        if (!profile) {
            return res.status(404).json({
                message: "User not found.",
            });
        }
        return res.status(200).json({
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
    } catch (error) {
        console.error("Get My Profile Error:", error);
        return res.status(500).json({
            message: "Internal server error.",
        });
    }
}

async function updateMyProfile(req, res) {
    try {
        if (!req.body || typeof req.body !== "object") {
            return res.status(400).json({
                message: "Request body is required.",
            });
        }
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
            if (typeof nickname !== "string" || nickname.trim().length > 15) {
                return res.status(400).json({
                    message:
                        "Nickname must be a string with maximum 15 characters.",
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
            if (typeof location !== "string" || location.trim().length > 30) {
                return res.status(400).json({
                    message:
                        "Location must be a string with maximum 30 characters.",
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
            if (skills.length > 3) {
                return res.status(400).json({
                    message: "You can add maximum 3 skills.",
                });
            }
            if (!skills.every((skill) => typeof skill === "string")) {
                return res.status(400).json({
                    message: "Every skill must be a string.",
                });
            }
            const cleanedSkills = skills.map((skill) => skill.trim());

            if (cleanedSkills.some((skill) => skill.length > 20)) {
                return res.status(400).json({
                    message: "Each skill can have maximum 20 characters.",
                });
            }
            profile.skills = [...new Set(cleanedSkills.filter(Boolean))];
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
        const extension = IMAGE_EXTENSIONS[req.file.mimetype];
        if (!extension) {
            return res.status(400).json({
                message: "Only JPEG, PNG and WEBP images are allowed.",
            });
        }
        const userId = req.userId;
        const profile = await profileModel.findOne({
            user: userId,
        });
        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
            });
        }

        // Store old avatar file ID
        const oldAvatarFileId = profile.avatarFileId;

        // Upload new avatar
        const result = await uploadFile(
            req.file.buffer,
            `avatar_${userId}_${Date.now()}.${extension}`,
            "avatars",
        );

        newAvatarFileId = result.fileId;
        if (!result.url || !result.fileId) {
            throw new Error("Invalid ImageKit upload response.");
        }
        // Update profile
        profile.avatar = result.url;
        profile.avatarFileId = result.fileId;

        await profile.save();

        // Delete old avatar after successful save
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

async function updateBanner(req, res) {
    let newBannerFileId = null;
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded.",
            });
        }
        const extension = IMAGE_EXTENSIONS[req.file.mimetype];
        if (!extension) {
            return res.status(400).json({
                message: "Only JPEG, PNG and WEBP images are allowed.",
            });
        }
        const userId = req.userId;
        const profile = await profileModel.findOne({ user: userId });
        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
            });
        }

        const oldBannerFileId = profile.bannerFileId;

        const result = await uploadFile(
            req.file.buffer,
            `banner_${userId}_${Date.now()}.${extension}`,
            "banners",
        );

        newBannerFileId = result.fileId;

        if (!result.url || !result.fileId) {
            throw new Error("Invalid ImageKit upload response.");
        }

        profile.banner = result.url;
        profile.bannerFileId = result.fileId;

        await profile.save();

        if (oldBannerFileId) {
            try {
                await deleteFile(oldBannerFileId);
            } catch (error) {
                console.error("Delete Old Banner Error:", error);
            }
        }
        return res.status(200).json({
            message: "Banner updated successfully.",
            banner: profile.banner,
        });
    } catch (error) {
        if (newBannerFileId) {
            try {
                await deleteFile(newBannerFileId);
            } catch (deleteError) {
                console.error("Delete New Banner Error:", deleteError);
            }
        }
        console.error("Update Banner Error:", error);
        return res.status(500).json({
            message: "Internal server error.",
        });
    }
}

async function removeAvatar(req, res) {
    try {
        const userId = req.userId;
        const profile = await profileModel.findOne({
            user: userId,
        });
        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
            });
        }
        const oldAvatarFileId = profile.avatarFileId;

        if (!oldAvatarFileId && profile.avatar === DEFAULT_AVATAR) {
            return res.status(200).json({
                message: "Avatar is already set to default.",
            });
        }
        profile.avatar = DEFAULT_AVATAR;
        profile.avatarFileId = "";

        await profile.save();

        if (oldAvatarFileId) {
            try {
                await deleteFile(oldAvatarFileId);
            } catch (error) {
                console.error("old avatar delete error : ", error);
            }
        }
        return res.status(200).json({
            message: "Avatar Removed Successfully.",
            avatar: profile.avatar,
        });
    } catch (error) {
        console.error("Remove Avatar Error : ", error);
        return res.status(500).json({
            message: "Internal Server Error.",
        });
    }
}

async function removeBanner(req, res) {
    try {
        const userId = req.userId;
        const profile = await profileModel.findOne({
            user: userId,
        });
        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
            });
        }
        const oldBannerFileId = profile.bannerFileId;

        if (!oldBannerFileId && profile.banner === DEFAULT_BANNER) {
            return res.status(200).json({
                message: "Banner is already set to default.",
            });
        }

        profile.banner = DEFAULT_BANNER;
        profile.bannerFileId = "";

        await profile.save();

        if (oldBannerFileId) {
            try {
                await deleteFile(oldBannerFileId);
            } catch (error) {
                console.error("old banner delete error : ", error);
            }
        }
        return res.status(200).json({
            message: "Banner Removed Successfully.",
            banner: profile.banner,
        });
    } catch (error) {
        console.error("Remove Banner Error : ", error);
        return res.status(500).json({
            message: "Internal Server Error.",
        });
    }
}

async function getPublicProfile(req, res) {
    try {
        const { username } = req.params;
        const user = await userModel
            .findOne({ username })
            .select("_id username")
            .lean();
        if (!user) {
            return res.status(404).json({
                message: "User not found.",
            });
        }
        const [profile, postCount] = await Promise.all([
            profileModel.findOne({ user: user._id }).lean(),

            postModel.countDocuments({
                author: user._id,
            }),
        ]);
        if (!profile) {
            return res.status(404).json({
                message: "Profile not found.",
            });
        }
        return res.status(200).json({
            message: "Profile fetched successfully.",
            user: user.username,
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
    } catch (error) {
        console.error("Get Public Profile Error:", error);

        return res.status(500).json({
            message: "Internal Server Error.",
        });
    }
}

// get post with pagination
async function getUserPosts(req, res) {
    try {
        const page = req.query.page === undefined ? 1 : Number(req.query.page);

        const limit =
            req.query.limit === undefined ? 10 : Number(req.query.limit);

        // Validate pagination
        if (!Number.isInteger(page) || page < 1) {
            return res.status(400).json({
                message: "Page must be a positive integer.",
            });
        }
        if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
            return res.status(400).json({
                message: "Limit must be between 1 to 50.",
            });
        }
        const skip = (page - 1) * limit;
        const { username } = req.params;
        const user = await userModel.findOne({ username }).select("_id").lean();
        if (!user) {
            return res.status(404).json({
                message: "User not found.",
            });
        }
        // Fetch posts and total count in parallel
        const [totalPosts, posts] = await Promise.all([
            postModel.countDocuments({
                author: user._id,
            }),

            postModel
                .find({ author: user._id })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "username")
                .select("-__v")
                .lean(),
        ]);
        const totalPages = Math.ceil(totalPosts / limit);

        return res.status(200).json({
            message: "User Posts Fetched successfully.",
            pagination: {
                currentPage: page,
                totalPages,
                totalPosts,
                limit,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1 && page <= totalPages,
            },
            posts,
        });
    } catch (error) {
        console.error("Error while fetching posts:", error);
        return res.status(500).json({
            message: "Internal Server Error.",
        });
    }
}

export default {
    getMyProfile,
    updateMyProfile,
    updateAvatar,
    updateBanner,
    removeAvatar,
    removeBanner,
    getPublicProfile,
    getUserPosts,
};

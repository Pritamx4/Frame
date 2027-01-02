import profileModel from "../models/profile.model.js";
import userModel from "../models/user.model.js";
import { uploadFile, deleteFile } from "../services/storage.service.js";
import postModel from "../models/post.model.js";
import followModel from "../models/follow.model.js";
import notificationModel from "../models/notification.model.js";
import savedPostModel from "../models/savedPost.model.js";
import { DEFAULT_AVATAR, DEFAULT_BANNER } from "../constants/defaultImages.js";
import { canViewUserContent } from "./privacy.controller.js";
import { getFollowStatus, isUserFollowing } from "./follow.controller.js";
import { attachEngagementData } from "./engagement.controller.js";
import { buildPagination, parsePagination } from "../utils/pagination.js";

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function formatProfile(
  profile,
  postsCount,
  {
    isPublic = false,
    followers = 0,
    following = 0,
    isFollowing = false,
    followStatus = "none",
    pendingRequests = 0,
    unreadNotifications = 0,
    savedCount = 0,
  } = {}
) {
  const showLocation = profile.showLocation ?? true;

  return {
    nickname: profile.nickname,
    bio: profile.bio,
    avatar: profile.avatar,
    banner: profile.banner,
    location: isPublic && !showLocation ? "" : profile.location,
    skills: profile.skills,
    postsCount,
    isPrivate: profile.isPrivate ?? false,
    allowDownloads: profile.allowDownloads ?? true,
    showLocation,
    followers,
    following,
    isFollowing,
    followStatus,
    ...(isPublic
      ? {}
      : {
          pendingRequests,
          unreadNotifications,
          savedCount,
          notificationPrefs: {
            newFollowers: profile.notificationPrefs?.newFollowers ?? true,
            followAccepted: profile.notificationPrefs?.followAccepted ?? true,
            likes: profile.notificationPrefs?.likes ?? true,
            showBadge: profile.notificationPrefs?.showBadge ?? true,
          },
        }),
  };
}

async function fetchProfileWithPostCount(userId, { includeUser = false } = {}) {
  const profileQuery = profileModel.findOne({ user: userId });
  const profilePromise = includeUser
    ? profileQuery.populate("user", "username email")
    : profileQuery.lean();

  const [
    profile,
    postsCount,
    followers,
    following,
    pendingRequests,
    unreadNotifications,
    savedCount,
  ] = await Promise.all([
    profilePromise,
    postModel.countDocuments({ author: userId }),
    followModel.countDocuments({ following: userId, status: "accepted" }),
    followModel.countDocuments({ follower: userId, status: "accepted" }),
    includeUser
      ? followModel.countDocuments({ following: userId, status: "pending" })
      : Promise.resolve(0),
    includeUser
      ? notificationModel.countDocuments({ recipient: userId, isRead: false })
      : Promise.resolve(0),
    includeUser ? savedPostModel.countDocuments({ user: userId }) : Promise.resolve(0),
  ]);

  return {
    profile,
    postsCount,
    followers,
    following,
    pendingRequests,
    unreadNotifications,
    savedCount,
  };
}

async function getMyProfile(req, res) {
  try {
    const userId = req.userId;
    const {
      profile,
      postsCount,
      followers,
      following,
      pendingRequests,
      unreadNotifications,
      savedCount,
    } = await fetchProfileWithPostCount(userId, {
      includeUser: true,
    });
    if (!profile) {
      return res.status(404).json({
        message: "User not found.",
      });
    }
    return res.status(200).json({
      message: "Profile fetched successfully.",
      user: profile.user,
      profile: formatProfile(profile, postsCount, {
        followers,
        following,
        pendingRequests,
        unreadNotifications,
        savedCount,
      }),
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

    const invalidFields = Object.keys(req.body).filter((field) => !allowedFields.includes(field));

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
          message: "Nickname must be a string with maximum 15 characters.",
        });
      }

      profile.nickname = nickname.trim();
    }

    // 5. Validate bio
    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.trim().length > 200) {
        return res.status(400).json({
          message: "Bio must be a string with maximum 200 characters.",
        });
      }
      profile.bio = bio.trim();
    }

    // 6. Validate location
    if (location !== undefined) {
      if (typeof location !== "string" || location.trim().length > 30) {
        return res.status(400).json({
          message: "Location must be a string with maximum 30 characters.",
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

function updateProfileImage(field) {
  const resourceName = field[0].toUpperCase() + field.slice(1);
  const fileIdField = `${field}FileId`;

  return async (req, res) => {
    let newFileId = null;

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

      const oldFileId = profile[fileIdField];
      const result = await uploadFile(
        req.file.buffer,
        `${field}_${userId}_${Date.now()}.${extension}`,
        `${field}s`
      );

      newFileId = result.fileId;
      if (!result.url || !result.fileId) {
        throw new Error("Invalid ImageKit upload response.");
      }

      profile[field] = result.url;
      profile[fileIdField] = result.fileId;
      await profile.save();

      if (oldFileId) {
        try {
          await deleteFile(oldFileId);
        } catch (error) {
          console.error(`Delete Old ${resourceName} Error:`, error);
        }
      }

      return res.status(200).json({
        message: `${resourceName} updated successfully.`,
        [field]: profile[field],
      });
    } catch (error) {
      if (newFileId) {
        try {
          await deleteFile(newFileId);
        } catch (deleteError) {
          console.error(`Delete New ${resourceName} Error:`, deleteError);
        }
      }
      console.error(`Update ${resourceName} Error:`, error);
      return res.status(500).json({
        message: "Internal server error.",
      });
    }
  };
}

function removeProfileImage(field) {
  const resourceName = field[0].toUpperCase() + field.slice(1);
  const fileIdField = `${field}FileId`;
  const defaultImage = field === "avatar" ? DEFAULT_AVATAR : DEFAULT_BANNER;

  return async (req, res) => {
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

      const oldFileId = profile[fileIdField];

      if (!oldFileId && profile[field] === defaultImage) {
        return res.status(200).json({
          message: `${resourceName} is already set to default.`,
        });
      }
      profile[field] = defaultImage;
      profile[fileIdField] = "";

      await profile.save();

      if (oldFileId) {
        try {
          await deleteFile(oldFileId);
        } catch (error) {
          console.error(`old ${field} delete error : `, error);
        }
      }

      return res.status(200).json({
        message: `${resourceName} Removed Successfully.`,
        [field]: profile[field],
      });
    } catch (error) {
      console.error(`Remove ${resourceName} Error : `, error);
      return res.status(500).json({
        message: "Internal Server Error.",
      });
    }
  };
}

async function getPublicProfile(req, res) {
  try {
    const username = req.params.username.trim().toLowerCase();
    const user = await userModel.findOne({ username }).select("_id username").lean();
    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }
    const [followStatus, { profile, postsCount, followers, following }] = await Promise.all([
      getFollowStatus(req.userId, user._id),
      fetchProfileWithPostCount(user._id),
    ]);
    if (!profile) {
      return res.status(404).json({
        message: "Profile not found.",
      });
    }
    return res.status(200).json({
      message: "Profile fetched successfully.",
      user: user.username,
      profile: formatProfile(profile, postsCount, {
        isPublic: true,
        followers,
        following,
        isFollowing: followStatus === "accepted",
        followStatus,
      }),
    });
  } catch (error) {
    console.error("Get Public Profile Error:", error);

    return res.status(500).json({
      message: "Internal Server Error.",
    });
  }
}

async function fetchPostsByAuthor(authorId, { limit, skip }) {
  const [totalPosts, posts] = await Promise.all([
    postModel.countDocuments({ author: authorId }),
    postModel
      .find({ author: authorId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "username")
      .select("-__v -imageFileId")
      .lean(),
  ]);

  return { totalPosts, posts };
}

async function getMyPosts(req, res) {
  try {
    const { page, limit, skip, error: paginationError } = parsePagination(req.query);
    if (paginationError) {
      return res.status(400).json({ message: paginationError });
    }

    const [{ totalPosts, posts }, myProfile] = await Promise.all([
      fetchPostsByAuthor(req.userId, {
        limit,
        skip,
      }),
      profileModel.findOne({ user: req.userId }).select("allowDownloads avatar nickname").lean(),
    ]);
    const enrichedPosts = await attachEngagementData(
      posts.map((post) => ({
        ...post,
        author: {
          ...post.author,
          avatar: myProfile?.avatar || "",
          nickname: myProfile?.nickname || "",
          allowDownloads: myProfile?.allowDownloads ?? true,
        },
      })),
      req.userId
    );

    return res.status(200).json({
      message: "User posts fetched successfully.",
      pagination: buildPagination(page, limit, totalPosts),
      posts: enrichedPosts,
    });
  } catch (error) {
    console.error("Get My Posts Error:", error);
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
}

async function getUserPosts(req, res) {
  try {
    const { page, limit, skip, error: paginationError } = parsePagination(req.query);
    if (paginationError) {
      return res.status(400).json({ message: paginationError });
    }
    const username = req.params.username.trim().toLowerCase();
    const user = await userModel.findOne({ username }).select("_id").lean();
    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const targetProfile = await profileModel
      .findOne({ user: user._id })
      .select("isPrivate allowDownloads avatar nickname")
      .lean();
    const isFollower = targetProfile?.isPrivate
      ? await isUserFollowing(req.userId, user._id)
      : false;

    if (!canViewUserContent(req.userId, user._id, targetProfile?.isPrivate, { isFollower })) {
      return res.status(200).json({
        message: "This account is private.",
        isPrivate: true,
        pagination: buildPagination(page, limit, 0),
        posts: [],
      });
    }

    const { totalPosts, posts } = await fetchPostsByAuthor(user._id, {
      limit,
      skip,
    });
    const enrichedPosts = await attachEngagementData(
      posts.map((post) => ({
        ...post,
        author: {
          ...post.author,
          avatar: targetProfile?.avatar || "",
          nickname: targetProfile?.nickname || "",
          allowDownloads: targetProfile?.allowDownloads ?? true,
        },
      })),
      req.userId
    );

    return res.status(200).json({
      message: "User posts fetched successfully.",
      pagination: buildPagination(page, limit, totalPosts),
      posts: enrichedPosts,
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
  updateProfileImage,
  removeProfileImage,
  getMyPosts,
  getPublicProfile,
  getUserPosts,
};

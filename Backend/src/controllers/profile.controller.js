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

function formatProfile(profile, postsCount, { isPublic = false } = {}) {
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
  };
}

async function fetchProfileWithPostCount(userId, { includeUser = false } = {}) {
  const profileQuery = profileModel.findOne({ user: userId });
  const profilePromise = includeUser
    ? profileQuery.populate("user", "username email")
    : profileQuery.lean();

  const [profile, postsCount] = await Promise.all([
    profilePromise,
    postModel.countDocuments({ author: userId }),
  ]);

  return { profile, postsCount };
}

async function getMyProfile(req, res) {
  try {
    const userId = req.userId;
    const { profile, postsCount } = await fetchProfileWithPostCount(userId, {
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
      profile: formatProfile(profile, postsCount),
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

async function updateMyPrivacy(req, res) {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({
        message: "Request body is required.",
      });
    }

    const keys = Object.keys(req.body);
    if (keys.length === 0) {
      return res.status(400).json({
        message: "At least one privacy setting is required.",
      });
    }

    const allowedFields = ["isPrivate", "allowDownloads", "showLocation"];
    const invalidFields = keys.filter((field) => !allowedFields.includes(field));

    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: "Invalid fields provided.",
        invalidFields,
      });
    }

    for (const field of keys) {
      if (typeof req.body[field] !== "boolean") {
        return res.status(400).json({
          message: `${field} must be a boolean.`,
        });
      }
    }

    const profile = await profileModel.findOne({ user: req.userId });
    if (!profile) {
      return res.status(404).json({
        message: "Profile not found.",
      });
    }

    for (const field of keys) {
      profile[field] = req.body[field];
    }

    await profile.save();

    return res.status(200).json({
      message: "Privacy settings updated successfully.",
      privacy: {
        isPrivate: profile.isPrivate ?? false,
        allowDownloads: profile.allowDownloads ?? true,
        showLocation: profile.showLocation ?? true,
      },
    });
  } catch (error) {
    console.error("Update Privacy Error:", error);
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
    const { profile, postsCount } = await fetchProfileWithPostCount(user._id);
    if (!profile) {
      return res.status(404).json({
        message: "Profile not found.",
      });
    }
    return res.status(200).json({
      message: "Profile fetched successfully.",
      user: user.username,
      profile: formatProfile(profile, postsCount, { isPublic: true }),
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
      .select("-__v")
      .lean(),
  ]);

  return { totalPosts, posts };
}

async function getMyPosts(req, res) {
  try {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Page must be a positive integer and limit must be between 1 and 50.",
      });
    }

    const skip = (page - 1) * limit;
    const [{ totalPosts, posts }, myProfile] = await Promise.all([
      fetchPostsByAuthor(req.userId, {
        limit,
        skip,
      }),
      profileModel.findOne({ user: req.userId }).select("allowDownloads avatar nickname").lean(),
    ]);
    const totalPages = Math.ceil(totalPosts / limit);
    const enrichedPosts = posts.map((post) => ({
      ...post,
      author: {
        ...post.author,
        avatar: myProfile?.avatar || "",
        nickname: myProfile?.nickname || "",
        allowDownloads: myProfile?.allowDownloads ?? true,
      },
    }));

    return res.status(200).json({
      message: "User posts fetched successfully.",
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        limit,
        hasNextPage: page * limit < totalPosts,
        hasPrevPage: page > 1 && page <= totalPages,
      },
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
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      return res.status(400).json({
        message: "Page must be a positive integer and limit must be between 1 and 50.",
      });
    }

    const username = req.params.username.trim().toLowerCase();
    const user = await userModel.findOne({ username }).select("_id").lean();
    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const isOwner = Boolean(req.userId && req.userId === user._id.toString());
    const targetProfile = await profileModel
      .findOne({ user: user._id })
      .select("isPrivate allowDownloads avatar nickname")
      .lean();

    if (!isOwner && targetProfile?.isPrivate) {
      return res.status(200).json({
        message: "This account is private.",
        isPrivate: true,
        pagination: {
          currentPage: page,
          totalPages: 0,
          totalPosts: 0,
          limit,
          hasNextPage: false,
          hasPrevPage: false,
        },
        posts: [],
      });
    }

    const skip = (page - 1) * limit;
    const { totalPosts, posts } = await fetchPostsByAuthor(user._id, {
      limit,
      skip,
    });
    const totalPages = Math.ceil(totalPosts / limit);
    const enrichedPosts = posts.map((post) => ({
      ...post,
      author: {
        ...post.author,
        avatar: targetProfile?.avatar || "",
        nickname: targetProfile?.nickname || "",
        allowDownloads: targetProfile?.allowDownloads ?? true,
      },
    }));

    return res.status(200).json({
      message: "User posts fetched successfully.",
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        limit,
        hasNextPage: page * limit < totalPosts,
        hasPrevPage: page > 1 && page <= totalPages,
      },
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
  updateMyPrivacy,
  updateProfileImage,
  removeProfileImage,
  getMyPosts,
  getPublicProfile,
  getUserPosts,
};

import postModel from "../models/post.model.js";
import profileModel from "../models/profile.model.js";
import userModel from "../models/user.model.js";
import { uploadFile, deleteFile } from "../services/storage.service.js";
import { generateImageMetadata } from "../services/aiTagging.service.js";
import mongoose from "mongoose";
import { canViewUserContent, getPrivateUserIds } from "./privacy.controller.js";
import { isUserFollowing } from "./follow.controller.js";
import { attachEngagementData, cleanupPostEngagement } from "./engagement.controller.js";
import { buildPagination, parsePagination } from "../utils/pagination.js";
import { POST_CATEGORIES } from "../constants/categories.js";

// Attach author avatar & nickname from the profile collection in a single query.
async function attachAuthorProfiles(posts) {
  const authorIds = [...new Set(posts.map((post) => post.author?._id?.toString()).filter(Boolean))];

  const profiles =
    authorIds.length > 0
      ? await profileModel
          .find({ user: { $in: authorIds } })
          .select("user avatar nickname allowDownloads isPrivate")
          .lean()
      : [];

  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  return posts.map((post) => {
    const obj = typeof post.toObject === "function" ? post.toObject() : { ...post };
    delete obj.imageFileId;
    delete obj.__v;
    if (obj.author && obj.author._id) {
      const profile = profileMap.get(obj.author._id.toString());
      obj.author = {
        ...obj.author,
        avatar: profile?.avatar || "",
        nickname: profile?.nickname || "",
        allowDownloads: profile?.allowDownloads ?? true,
        isPrivate: profile?.isPrivate ?? false,
      };
    }
    return obj;
  });
}

// Create a new post
async function createPost(req, res) {
  try {
    const { caption, category } = req.body || {};

    if (!req.file) {
      return res.status(400).json({
        message: "Image file is required",
      });
    }

    if (caption !== undefined && typeof caption !== "string") {
      return res.status(400).json({
        message: "Caption must be a string",
      });
    }

    const trimmedCaption = caption?.trim() || "";

    if (trimmedCaption.length > 200) {
      return res.status(400).json({
        message: "Caption cannot exceed 200 characters",
      });
    }

    // Validate user-selected category if provided; otherwise fall back to AI auto-tagging.
    let normalizedCategory = null;
    if (category !== undefined && category !== null && String(category).trim() !== "") {
      if (typeof category !== "string") {
        return res.status(400).json({
          message: "Category must be a string",
        });
      }
      const candidate = category.trim().toLowerCase();
      if (!POST_CATEGORIES.includes(candidate)) {
        return res.status(400).json({
          message: "Invalid category selected.",
        });
      }
      normalizedCategory = candidate;
    }

    // Fast-fail before uploading if neither user nor AI tagging can supply a category.
    if (!normalizedCategory && !process.env.GEMINI_API_KEY?.trim()) {
      return res.status(400).json({
        message: "Please select a category for your shot.",
      });
    }

    // Upload image and run AI auto-tagging in parallel to avoid extra latency.
    const [result, aiMeta] = await Promise.all([
      uploadFile(req.file.buffer),
      generateImageMetadata(req.file.buffer, req.file.mimetype),
    ]);

    const finalCategory = normalizedCategory || aiMeta.category || null;
    if (!finalCategory) {
      try {
        await deleteFile(result.fileId);
      } catch (cleanupError) {
        console.error("Failed to cleanup uploaded image:", cleanupError.message);
      }
      return res.status(400).json({
        message: "Please select a category for your shot.",
      });
    }

    let post;

    try {
      post = await postModel.create({
        image: result.url,
        caption: trimmedCaption,
        category: finalCategory,
        tags: aiMeta.tags,
        imageFileId: result.fileId,
        author: req.userId,
      });
    } catch (error) {
      // Cleanup uploaded image if MongoDB save fails
      try {
        await deleteFile(result.fileId);
      } catch (cleanupError) {
        console.error("Failed to cleanup uploaded image:", cleanupError.message);
      }

      throw error;
    }

    await post.populate("author", "username");
    const [enrichedPost] = await attachAuthorProfiles([post]);

    return res.status(201).json({
      message: "Post created successfully",
      post: { ...enrichedPost, likesCount: 0, isLiked: false, isSaved: false },
    });
  } catch (error) {
    console.error("Error creating post:", error);

    return res.status(500).json({
      message: "An error occurred while creating the post",
    });
  }
}

// Get all posts with pagination
async function getAllPosts(req, res) {
  try {
    const { page, limit, skip, error: paginationError } = parsePagination(req.query);
    if (paginationError) {
      return res.status(400).json({ message: paginationError });
    }

    const privateUserIds = await getPrivateUserIds();
    const filter = privateUserIds.length > 0 ? { author: { $nin: privateUserIds } } : {};

    const rawCategory = req.query.category;
    if (rawCategory !== undefined && String(rawCategory).trim() !== "") {
      const normalized = String(rawCategory).trim().toLowerCase();
      if (normalized !== "all") {
        if (!POST_CATEGORIES.includes(normalized)) {
          return res.status(400).json({ message: "Invalid category filter." });
        }
        filter.category = normalized;
      }
    }

    const rawSearch = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 60) : "";
    if (rawSearch) {
      const escaped = rawSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      const matchingUsers = await userModel.find({ username: regex }).select("_id").lean();
      const matchingAuthorIds = matchingUsers.map((user) => user._id);

      filter.$or = [
        { caption: regex },
        { category: regex },
        { tags: regex },
        ...(matchingAuthorIds.length > 0 ? [{ author: { $in: matchingAuthorIds } }] : []),
      ];
    }

    const [posts, totalPosts] = await Promise.all([
      postModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("author", "username"),

      postModel.countDocuments(filter),
    ]);

    const enrichedPosts = await attachEngagementData(await attachAuthorProfiles(posts), req.userId);

    return res.status(200).json({
      posts: enrichedPosts,
      pagination: buildPagination(page, limit, totalPosts),
    });
  } catch (error) {
    console.error("Error fetching posts:", error);

    return res.status(500).json({
      message: "An error occurred while fetching posts",
    });
  }
}

// Get a single post by ID
async function getPostById(req, res) {
  try {
    const postId = req.params.postId;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await postModel.findById(postId).populate("author", "username");

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const [enrichedPost] = await attachAuthorProfiles([post]);
    const isFollower = enrichedPost.author?.isPrivate
      ? await isUserFollowing(req.userId, enrichedPost.author?._id)
      : false;
    if (
      !canViewUserContent(req.userId, enrichedPost.author?._id, enrichedPost.author?.isPrivate, {
        isFollower,
      })
    ) {
      return res.status(403).json({
        message: "This post is private.",
      });
    }

    const [postWithEngagement] = await attachEngagementData([enrichedPost], req.userId);

    return res.status(200).json({
      post: postWithEngagement,
    });
  } catch (error) {
    console.error("Error fetching post by ID:", error);

    return res.status(500).json({
      message: "An error occurred while fetching the post",
    });
  }
}

// Update a post (caption and/or category)
async function updatePost(req, res) {
  try {
    const postId = req.params.postId;
    const { caption, category } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const hasCaption = caption !== undefined;
    const hasCategory = category !== undefined;

    if (!hasCaption && !hasCategory) {
      return res.status(400).json({
        message: "Provide a caption or category to update.",
      });
    }

    let trimmedCaption;
    if (hasCaption) {
      if (typeof caption !== "string") {
        return res.status(400).json({
          message: "Caption must be a string",
        });
      }
      trimmedCaption = caption.trim();
      if (trimmedCaption.length > 200) {
        return res.status(400).json({
          message: "Caption cannot exceed 200 characters",
        });
      }
    }

    let normalizedCategory;
    if (hasCategory) {
      if (typeof category !== "string") {
        return res.status(400).json({
          message: "Category must be a string",
        });
      }
      normalizedCategory = category.trim().toLowerCase();
      if (!POST_CATEGORIES.includes(normalizedCategory)) {
        return res.status(400).json({
          message: "Invalid category selected.",
        });
      }
    }

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (post.author.toString() !== req.userId) {
      return res.status(403).json({
        message: "You are not authorized to update this post",
      });
    }

    if (hasCaption) post.caption = trimmedCaption;
    if (hasCategory) post.category = normalizedCategory;

    await post.save();

    const safePost = post.toObject();
    delete safePost.imageFileId;
    delete safePost.__v;

    return res.status(200).json({
      message: "Post updated successfully",
      post: safePost,
    });
  } catch (error) {
    console.error("Error updating post:", error);

    return res.status(500).json({
      message: "An error occurred while updating the post",
    });
  }
}

// Delete a post
async function deletePost(req, res) {
  try {
    const postId = req.params.postId;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await postModel.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (post.author.toString() !== req.userId) {
      return res.status(403).json({
        message: "You are not authorized to delete this post",
      });
    }

    // Delete post and related engagement data from MongoDB first
    await post.deleteOne();
    await cleanupPostEngagement(post._id);

    // Cleanup ImageKit file
    if (post.imageFileId) {
      try {
        await deleteFile(post.imageFileId);
      } catch (cleanupError) {
        console.error("Post deleted, but ImageKit cleanup failed:", cleanupError.message);
      }
    }

    return res.status(200).json({
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting post:", error);

    return res.status(500).json({
      message: "An error occurred while deleting the post",
    });
  }
}

// Export controllers
export default {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
};

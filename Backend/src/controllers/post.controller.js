import postModel from "../models/post.model.js";
import profileModel from "../models/profile.model.js";
import { uploadFile, deleteFile } from "../services/storage.service.js";
import mongoose from "mongoose";

// Attach author avatar & nickname from the profile collection in a single query.
async function attachAuthorProfiles(posts) {
  const authorIds = [
    ...new Set(
      posts
        .map((post) => post.author?._id?.toString())
        .filter(Boolean)
    ),
  ];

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
    const { caption } = req.body;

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

    const result = await uploadFile(req.file.buffer);

    let post;

    try {
      post = await postModel.create({
        image: result.url,
        caption: trimmedCaption,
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
      post: enrichedPost,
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

    const privateProfiles = await profileModel
      .find({ isPrivate: true })
      .select("user")
      .lean();
    const privateUserIds = privateProfiles.map((profile) => profile.user);
    const filter = privateUserIds.length > 0 ? { author: { $nin: privateUserIds } } : {};

    const [posts, totalPosts] = await Promise.all([
      postModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("author", "username"),

      postModel.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalPosts / limit);
    const enrichedPosts = await attachAuthorProfiles(posts);

    return res.status(200).json({
      posts: enrichedPosts,
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        limit,
        hasNextPage: page * limit < totalPosts,
        hasPrevPage: page > 1 && page <= totalPages,
      },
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

    const authorId = enrichedPost.author?._id?.toString();
    const isOwner = Boolean(req.userId && authorId && req.userId === authorId);

    if (enrichedPost.author?.isPrivate && !isOwner) {
      return res.status(403).json({
        message: "This post is private.",
      });
    }

    return res.status(200).json({
      post: enrichedPost,
    });
  } catch (error) {
    console.error("Error fetching post by ID:", error);

    return res.status(500).json({
      message: "An error occurred while fetching the post",
    });
  }
}

// Update a post
async function updatePost(req, res) {
  try {
    const postId = req.params.postId;
    const { caption } = req.body;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    if (typeof caption !== "string") {
      return res.status(400).json({
        message: "Caption must be a string",
      });
    }

    const trimmedCaption = caption.trim();

    if (trimmedCaption.length > 200) {
      return res.status(400).json({
        message: "Caption cannot exceed 200 characters",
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
        message: "You are not authorized to update this post",
      });
    }

    post.caption = trimmedCaption;

    await post.save();

    return res.status(200).json({
      message: "Post updated successfully",
      post,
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

    // Delete post from MongoDB first
    await post.deleteOne();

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

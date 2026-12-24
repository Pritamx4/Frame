import postModel from "../models/post.model.js";
import userModel from "../models/user.model.js";
import { uploadFile, deleteFile } from "../services/storage.service.js";
import mongoose from "mongoose";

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
                console.error(
                    "Failed to cleanup uploaded image:",
                    cleanupError.message,
                );
            }

            throw error;
        }

        await post.populate("author", "username");

        return res.status(201).json({
            message: "Post created successfully",
            post,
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
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                message:
                    "Invalid pagination parameters. Page and limit must be positive integers, and limit must not exceed 50.",
            });
        }

        const skip = (page - 1) * limit;

        const [posts, totalPosts] = await Promise.all([
            postModel
                .find()
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "username"),

            postModel.countDocuments(),
        ]);

        return res.status(200).json({
            posts,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalPosts / limit),
                totalPosts,
                limit,
                hasNextPage: page * limit < totalPosts,
                hasPrevPage: page > 1,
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
        const postId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: "Invalid post ID",
            });
        }

        const post = await postModel
            .findById(postId)
            .populate("author", "username");

        if (!post) {
            return res.status(404).json({
                message: "Post not found",
            });
        }

        return res.status(200).json({
            post,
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
        const postId = req.params.id;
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
        const postId = req.params.id;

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
                console.error(
                    "Post deleted, but ImageKit cleanup failed:",
                    cleanupError.message,
                );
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

// Get logged-in user's posts
async function getPostsByUser(req, res) {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                message:
                    "Invalid pagination parameters. Page and limit must be positive integers, and limit must not exceed 50.",
            });
        }

        const skip = (page - 1) * limit;

        const [posts, totalPosts] = await Promise.all([
            postModel
                .find({ author: req.userId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "username"),

            postModel.countDocuments({
                author: req.userId,
            }),
        ]);

        return res.status(200).json({
            posts,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalPosts / limit),
                totalPosts,
                limit,
                hasNextPage: page * limit < totalPosts,
                hasPrevPage: page > 1,
            },
        });
    } catch (error) {
        console.error("Error fetching posts by user:", error);

        return res.status(500).json({
            message: "An error occurred while fetching posts",
        });
    }
}

// Get posts by username
async function getPostsByUsername(req, res) {
    try {
        const username = req.params.username.trim().toLowerCase();

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            page < 1 ||
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                message:
                    "Invalid pagination parameters. Page and limit must be positive integers, and limit must not exceed 50.",
            });
        }

        const user = await userModel.findOne({ username });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const skip = (page - 1) * limit;

        const [posts, totalPosts] = await Promise.all([
            postModel
                .find({ author: user._id })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "username"),

            postModel.countDocuments({
                author: user._id,
            }),
        ]);

        return res.status(200).json({
            posts,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalPosts / limit),
                totalPosts,
                limit,
                hasNextPage: page * limit < totalPosts,
                hasPrevPage: page > 1,
            },
        });
    } catch (error) {
        console.error("Error fetching posts by username:", error);

        return res.status(500).json({
            message: "An error occurred while fetching posts",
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
    getPostsByUser,
    getPostsByUsername,
};

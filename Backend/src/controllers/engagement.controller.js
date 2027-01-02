import mongoose from "mongoose";
import likeModel from "../models/like.model.js";
import savedPostModel from "../models/savedPost.model.js";
import postModel from "../models/post.model.js";
import profileModel from "../models/profile.model.js";
import followModel from "../models/follow.model.js";
import notificationModel from "../models/notification.model.js";
import { canViewUserContent } from "./privacy.controller.js";
import { isUserFollowing } from "./follow.controller.js";
import { createNotification } from "./notification.controller.js";
import { buildPagination, parsePagination } from "../utils/pagination.js";

/**
 * Batch-attaches likesCount, isLiked, and isSaved to a list of post objects.
 * Avoids N+1 queries by aggregating likes and fetching viewer flags in parallel.
 */
export async function attachEngagementData(posts, viewerId) {
  if (!Array.isArray(posts) || posts.length === 0) return posts;

  const postObjectIds = posts
    .map((post) => post._id)
    .filter((id) => id && mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(String(id)));

  if (postObjectIds.length === 0) return posts;

  const [likeCounts, viewerLikes, viewerSaves] = await Promise.all([
    likeModel.aggregate([
      { $match: { post: { $in: postObjectIds } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]),
    viewerId
      ? likeModel
          .find({ user: viewerId, post: { $in: postObjectIds } })
          .select("post")
          .lean()
      : Promise.resolve([]),
    viewerId
      ? savedPostModel
          .find({ user: viewerId, post: { $in: postObjectIds } })
          .select("post")
          .lean()
      : Promise.resolve([]),
  ]);

  const countMap = new Map(likeCounts.map((item) => [item._id.toString(), item.count]));
  const likedSet = new Set(viewerLikes.map((item) => item.post.toString()));
  const savedSet = new Set(viewerSaves.map((item) => item.post.toString()));

  return posts.map((post) => {
    const id = post._id?.toString();
    return {
      ...post,
      likesCount: countMap.get(id) || 0,
      isLiked: likedSet.has(id),
      isSaved: savedSet.has(id),
    };
  });
}

/**
 * Removes likes, saved bookmarks, and notifications tied to a deleted post.
 */
export async function cleanupPostEngagement(postId) {
  try {
    await Promise.all([
      likeModel.deleteMany({ post: postId }),
      savedPostModel.deleteMany({ post: postId }),
      notificationModel.deleteMany({ post: postId }),
    ]);
  } catch (error) {
    console.error("Cleanup Post Engagement Error:", error);
  }
}

/**
 * Verifies post existence and ensures the viewer is allowed to interact with it.
 */
async function resolveAccessiblePost(postId, viewerId) {
  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return { errorStatus: 400, errorMessage: "Invalid post ID." };
  }

  const post = await postModel.findById(postId).select("_id author").lean();
  if (!post) {
    return { errorStatus: 404, errorMessage: "Post not found." };
  }

  const authorProfile = await profileModel
    .findOne({ user: post.author })
    .select("isPrivate")
    .lean();
  const isPrivate = authorProfile?.isPrivate ?? false;
  const isFollower = isPrivate ? await isUserFollowing(viewerId, post.author) : false;

  if (!canViewUserContent(viewerId, post.author, isPrivate, { isFollower })) {
    return { errorStatus: 403, errorMessage: "This post is private." };
  }

  return { post };
}

/**
 * POST /api/posts/:postId/like
 * Toggles a like on a post and creates/removes the corresponding notification.
 */
async function toggleLike(req, res) {
  try {
    const { postId } = req.params;
    const viewerId = req.userId;

    const { post, errorStatus, errorMessage } = await resolveAccessiblePost(postId, viewerId);
    if (errorStatus) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    const existing = await likeModel.findOneAndDelete({ user: viewerId, post: post._id }).lean();
    let isLiked = false;

    if (existing) {
      await notificationModel.deleteMany({
        recipient: post.author,
        actor: viewerId,
        type: "like",
        post: post._id,
      });
    } else {
      try {
        await likeModel.create({ user: viewerId, post: post._id });
        isLiked = true;
        await createNotification({
          recipient: post.author,
          actor: viewerId,
          type: "like",
          post: post._id,
        });
      } catch (err) {
        if (err.code === 11000) {
          isLiked = true;
        } else {
          throw err;
        }
      }
    }

    const likesCount = await likeModel.countDocuments({ post: post._id });

    return res.status(200).json({
      isLiked,
      likesCount,
    });
  } catch (error) {
    console.error("Toggle Like Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

/**
 * POST /api/posts/:postId/save
 * Toggles a private bookmark on a post for the authenticated user.
 */
async function toggleSave(req, res) {
  try {
    const { postId } = req.params;
    const viewerId = req.userId;

    const { post, errorStatus, errorMessage } = await resolveAccessiblePost(postId, viewerId);
    if (errorStatus) {
      return res.status(errorStatus).json({ message: errorMessage });
    }

    const existing = await savedPostModel
      .findOneAndDelete({ user: viewerId, post: post._id })
      .lean();
    let isSaved = false;

    if (!existing) {
      try {
        await savedPostModel.create({ user: viewerId, post: post._id });
        isSaved = true;
      } catch (err) {
        if (err.code === 11000) {
          isSaved = true;
        } else {
          throw err;
        }
      }
    }

    return res.status(200).json({ isSaved });
  } catch (error) {
    console.error("Toggle Save Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

/**
 * Returns a paginated collection of posts tied to a user join model (SavedPost or Like),
 * newest first. Filters out deleted posts and private posts the viewer can no longer access.
 */
function getUserPostCollection(model, { message, logLabel }) {
  return async (req, res) => {
    try {
      const viewerId = req.userId;
      const { page, limit, skip, error: paginationError } = parsePagination(req.query);
      if (paginationError) {
        return res.status(400).json({ message: paginationError });
      }

      const [docs, totalCount] = await Promise.all([
        model
          .find({ user: viewerId })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select("post createdAt")
          .lean(),
        model.countDocuments({ user: viewerId }),
      ]);

      const postIds = docs.map((doc) => doc.post).filter(Boolean);
      if (postIds.length === 0) {
        return res.status(200).json({
          message,
          pagination: buildPagination(page, limit, totalCount),
          posts: [],
        });
      }

      const posts = await postModel
        .find({ _id: { $in: postIds } })
        .populate("author", "username")
        .select("-__v -imageFileId")
        .lean();

      const postMap = new Map(posts.map((post) => [post._id.toString(), post]));
      const orderedPosts = docs.map((doc) => postMap.get(doc.post.toString())).filter(Boolean);

      const authorIds = [
        ...new Set(orderedPosts.map((post) => post.author?._id?.toString()).filter(Boolean)),
      ];

      const [profiles, followDocs] = await Promise.all([
        authorIds.length > 0
          ? profileModel
              .find({ user: { $in: authorIds } })
              .select("user avatar nickname allowDownloads isPrivate")
              .lean()
          : Promise.resolve([]),
        authorIds.length > 0
          ? followModel
              .find({
                follower: viewerId,
                following: { $in: authorIds },
                status: "accepted",
              })
              .select("following")
              .lean()
          : Promise.resolve([]),
      ]);

      const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));
      const followingSet = new Set(followDocs.map((doc) => doc.following.toString()));

      const accessiblePosts = orderedPosts
        .filter((post) => {
          const authorId = post.author?._id?.toString();
          if (!authorId) return false;
          const profile = profileMap.get(authorId);
          const isPrivate = profile?.isPrivate ?? false;
          return canViewUserContent(viewerId, authorId, isPrivate, {
            isFollower: followingSet.has(authorId),
          });
        })
        .map((post) => {
          const profile = profileMap.get(post.author._id.toString());
          return {
            ...post,
            author: {
              ...post.author,
              avatar: profile?.avatar || "",
              nickname: profile?.nickname || "",
              allowDownloads: profile?.allowDownloads ?? true,
              isPrivate: profile?.isPrivate ?? false,
            },
          };
        });

      const enrichedPosts = await attachEngagementData(accessiblePosts, viewerId);

      return res.status(200).json({
        message,
        pagination: buildPagination(page, limit, totalCount),
        posts: enrichedPosts,
      });
    } catch (error) {
      console.error(`${logLabel} Error:`, error);
      return res.status(500).json({ message: "Internal server error." });
    }
  };
}

/**
 * GET /api/profiles/me/saved
 */
const getSavedPosts = getUserPostCollection(savedPostModel, {
  message: "Saved posts fetched successfully.",
  logLabel: "Get Saved Posts",
});

/**
 * GET /api/profiles/me/likes
 */
const getLikedPosts = getUserPostCollection(likeModel, {
  message: "Liked posts fetched successfully.",
  logLabel: "Get Liked Posts",
});

export default {
  toggleLike,
  toggleSave,
  getSavedPosts,
  getLikedPosts,
};

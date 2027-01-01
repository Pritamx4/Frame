import followModel from "../models/follow.model.js";
import userModel from "../models/user.model.js";

export async function isUserFollowing(viewerId, targetUserId) {
  if (!viewerId || !targetUserId || String(viewerId) === String(targetUserId)) {
    return false;
  }
  const exists = await followModel.exists({
    follower: viewerId,
    following: targetUserId,
    status: "accepted",
  });
  return Boolean(exists);
}
/**
 * POST /api/profiles/:username/follow
 * Toggles follow/unfollow for the target user and returns the fresh followers count.
 */
async function toggleFollow(req, res) {
  try {
    const username = req.params.username?.trim().toLowerCase();
    const currentUserId = req.userId;

    if (!username) {
      return res.status(400).json({ message: "Username is required." });
    }

    const targetUser = await userModel.findOne({ username }).select("_id username").lean();
    if (!targetUser) {
      return res.status(404).json({ message: "User not found." });
    }

    if (currentUserId === targetUser._id.toString()) {
      return res.status(400).json({ message: "You cannot follow yourself." });
    }

    const existingFollow = await followModel.findOne({
      follower: currentUserId,
      following: targetUser._id,
    });

    let isFollowing;
    let message;

    if (existingFollow) {
      await existingFollow.deleteOne();
      isFollowing = false;
      message = `Unfollowed ${targetUser.username}.`;
    } else {
      await followModel.create({
        follower: currentUserId,
        following: targetUser._id,
        status: "accepted",
      });
      isFollowing = true;
      message = `Followed ${targetUser.username}.`;
    }

    const followers = await followModel.countDocuments({
      following: targetUser._id,
      status: "accepted",
    });

    return res.status(200).json({
      message,
      isFollowing,
      followers,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Follow state already updated. Please retry." });
    }
    console.error("Toggle Follow Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

export default {
  toggleFollow,
};

import followModel from "../models/follow.model.js";
import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";
import notificationModel from "../models/notification.model.js";
import { canViewUserContent } from "./privacy.controller.js";
import { createNotification } from "./notification.controller.js";
import { buildPagination, parsePagination } from "../utils/pagination.js";

export async function getFollowStatus(viewerId, targetUserId) {
  if (!viewerId || !targetUserId || String(viewerId) === String(targetUserId)) {
    return "none";
  }
  const doc = await followModel
    .findOne({ follower: viewerId, following: targetUserId })
    .select("status")
    .lean();
  return doc?.status || "none";
}

export async function isUserFollowing(viewerId, targetUserId) {
  const status = await getFollowStatus(viewerId, targetUserId);
  return status === "accepted";
}

/**
 * POST /api/profiles/:username/follow
 * Toggles follow/unfollow (or sends/cancels a pending request for private accounts).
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

    let followStatus;
    let message;

    if (existingFollow) {
      const wasPending = existingFollow.status === "pending";
      await existingFollow.deleteOne();
      if (!wasPending) {
        await notificationModel.deleteMany({
          recipient: targetUser._id,
          actor: currentUserId,
          type: "follow",
        });
      }
      followStatus = "none";
      message = wasPending
        ? `Cancelled follow request to ${targetUser.username}.`
        : `Unfollowed ${targetUser.username}.`;
    } else {
      const targetProfile = await profileModel
        .findOne({ user: targetUser._id })
        .select("isPrivate")
        .lean();
      followStatus = targetProfile?.isPrivate ? "pending" : "accepted";
      await followModel.create({
        follower: currentUserId,
        following: targetUser._id,
        status: followStatus,
      });
      if (followStatus === "accepted") {
        await createNotification({
          recipient: targetUser._id,
          actor: currentUserId,
          type: "follow",
        });
      }
      message =
        followStatus === "pending"
          ? `Follow request sent to ${targetUser.username}.`
          : `Followed ${targetUser.username}.`;
    }

    const followers = await followModel.countDocuments({
      following: targetUser._id,
      status: "accepted",
    });

    return res.status(200).json({
      message,
      isFollowing: followStatus === "accepted",
      followStatus,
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

/**
 * GET /api/profiles/me/follow-requests
 * Lists pending follow requests sent to the authenticated user.
 */
async function getFollowRequests(req, res) {
  try {
    const {
      page,
      limit,
      skip,
      error: paginationError,
    } = parsePagination(req.query, {
      defaultLimit: 20,
    });
    if (paginationError) {
      return res.status(400).json({ message: paginationError });
    }

    const filter = { following: req.userId, status: "pending" };
    const [total, pendingDocs] = await Promise.all([
      followModel.countDocuments(filter),
      followModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("follower createdAt")
        .lean(),
    ]);

    const userIds = pendingDocs.map((doc) => doc.follower.toString());
    if (userIds.length === 0) {
      return res.status(200).json({
        requests: [],
        pagination: buildPagination(page, limit, total),
      });
    }

    const [matchedUsers, matchedProfiles] = await Promise.all([
      userModel
        .find({ _id: { $in: userIds } })
        .select("_id username")
        .lean(),
      profileModel
        .find({ user: { $in: userIds } })
        .select("user nickname avatar isPrivate")
        .lean(),
    ]);

    const userMap = new Map(matchedUsers.map((user) => [user._id.toString(), user]));
    const profileMap = new Map(
      matchedProfiles.map((profile) => [profile.user.toString(), profile])
    );

    const requests = pendingDocs
      .map((doc) => {
        const id = doc.follower.toString();
        const user = userMap.get(id);
        if (!user) return null;
        const profile = profileMap.get(id);

        return {
          username: user.username,
          nickname: profile?.nickname || "",
          avatar: profile?.avatar || "",
          isPrivate: profile?.isPrivate ?? false,
          requestedAt: doc.createdAt,
        };
      })
      .filter(Boolean);

    return res.status(200).json({
      requests,
      pagination: buildPagination(page, limit, total),
    });
  } catch (error) {
    console.error("Get Follow Requests Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

/**
 * PATCH /api/profiles/me/follow-requests/:username
 * Body: { action: "accept" | "decline" }
 */
async function respondToFollowRequest(req, res) {
  try {
    const username = req.params.username?.trim().toLowerCase();
    const action = req.body?.action;

    if (action !== "accept" && action !== "decline") {
      return res.status(400).json({ message: 'Action must be "accept" or "decline".' });
    }

    const requester = await userModel.findOne({ username }).select("_id username").lean();
    if (!requester) {
      return res.status(404).json({ message: "User not found." });
    }

    const pendingDoc = await followModel.findOne({
      follower: requester._id,
      following: req.userId,
      status: "pending",
    });

    if (!pendingDoc) {
      return res.status(404).json({ message: "Follow request not found." });
    }

    if (action === "accept") {
      pendingDoc.status = "accepted";
      await pendingDoc.save();
      await createNotification({
        recipient: requester._id,
        actor: req.userId,
        type: "follow_accepted",
      });
    } else {
      await pendingDoc.deleteOne();
    }

    const [followers, pendingRequests] = await Promise.all([
      followModel.countDocuments({ following: req.userId, status: "accepted" }),
      followModel.countDocuments({ following: req.userId, status: "pending" }),
    ]);

    return res.status(200).json({
      message:
        action === "accept"
          ? `Accepted ${requester.username}'s follow request.`
          : `Declined ${requester.username}'s follow request.`,
      action,
      followers,
      pendingRequests,
    });
  } catch (error) {
    console.error("Respond Follow Request Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

/**
 * GET /api/profiles/:username/followers
 * GET /api/profiles/:username/following
 * Returns a paginated list of public creator summaries for a user's followers or following.
 */
function getFollowList(type) {
  const isFollowers = type === "followers";
  const matchField = isFollowers ? "following" : "follower";
  const targetField = isFollowers ? "follower" : "following";

  return async (req, res) => {
    try {
      const {
        page,
        limit,
        skip,
        error: paginationError,
      } = parsePagination(req.query, {
        defaultLimit: 20,
      });
      if (paginationError) {
        return res.status(400).json({ message: paginationError });
      }

      const username = req.params.username?.trim().toLowerCase();
      const targetUser = await userModel.findOne({ username }).select("_id").lean();
      if (!targetUser) {
        return res.status(404).json({ message: "User not found." });
      }

      const targetProfile = await profileModel
        .findOne({ user: targetUser._id })
        .select("isPrivate")
        .lean();

      const isFollower = targetProfile?.isPrivate
        ? await isUserFollowing(req.userId, targetUser._id)
        : false;

      if (
        !canViewUserContent(req.userId, targetUser._id, targetProfile?.isPrivate, { isFollower })
      ) {
        return res.status(200).json({
          message: "This account is private.",
          isPrivate: true,
          users: [],
          pagination: buildPagination(page, limit, 0),
        });
      }

      const filter = { [matchField]: targetUser._id, status: "accepted" };
      const [total, follows] = await Promise.all([
        followModel.countDocuments(filter),
        followModel
          .find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .select(targetField)
          .lean(),
      ]);

      const userIds = follows.map((doc) => doc[targetField].toString());
      if (userIds.length === 0) {
        return res.status(200).json({
          users: [],
          pagination: buildPagination(page, limit, total),
        });
      }

      const [matchedUsers, matchedProfiles] = await Promise.all([
        userModel
          .find({ _id: { $in: userIds } })
          .select("_id username")
          .lean(),
        profileModel
          .find({ user: { $in: userIds } })
          .select("user nickname avatar isPrivate")
          .lean(),
      ]);

      const userMap = new Map(matchedUsers.map((user) => [user._id.toString(), user]));
      const profileMap = new Map(
        matchedProfiles.map((profile) => [profile.user.toString(), profile])
      );

      const users = userIds
        .map((id) => {
          const user = userMap.get(id);
          if (!user) return null;
          const profile = profileMap.get(id);

          return {
            username: user.username,
            nickname: profile?.nickname || "",
            avatar: profile?.avatar || "",
            isPrivate: profile?.isPrivate ?? false,
          };
        })
        .filter(Boolean);

      return res.status(200).json({
        users,
        pagination: buildPagination(page, limit, total),
      });
    } catch (error) {
      console.error(`Get ${type} list error:`, error);
      return res.status(500).json({ message: "Internal server error." });
    }
  };
}

/**
 * DELETE /api/profiles/me/followers/:username
 * Removes a user from the authenticated user's followers list.
 */
async function removeFollower(req, res) {
  try {
    const username = req.params.username?.trim().toLowerCase();
    const targetUser = await userModel.findOne({ username }).select("_id username").lean();
    if (!targetUser) {
      return res.status(404).json({ message: "User not found." });
    }

    const deleted = await followModel.findOneAndDelete({
      follower: targetUser._id,
      following: req.userId,
      status: "accepted",
    });

    if (!deleted) {
      return res.status(404).json({ message: "Follower not found." });
    }

    const followers = await followModel.countDocuments({
      following: req.userId,
      status: "accepted",
    });

    return res.status(200).json({
      message: `Removed ${targetUser.username} from your followers.`,
      followers,
    });
  } catch (error) {
    console.error("Remove Follower Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

export default {
  toggleFollow,
  getFollowList,
  getFollowRequests,
  respondToFollowRequest,
  removeFollower,
};

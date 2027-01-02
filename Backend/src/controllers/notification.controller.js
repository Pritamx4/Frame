import notificationModel from "../models/notification.model.js";
import followModel from "../models/follow.model.js";
import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";
import postModel from "../models/post.model.js";

const ALLOWED_PREF_FIELDS = ["newFollowers", "followAccepted", "likes", "showBadge"];

const TYPE_TO_PREF = {
  follow: "newFollowers",
  follow_accepted: "followAccepted",
  like: "likes",
};

/**
 * Creates a notification while respecting recipient preferences and deduplicating repeats.
 * Safe to call from other controllers (never throws on non-critical notification failures).
 */
export async function createNotification({ recipient, actor, type, post = null }) {
  try {
    if (!recipient || !actor || String(recipient) === String(actor)) return;

    const prefKey = TYPE_TO_PREF[type];
    if (prefKey) {
      const recipientProfile = await profileModel
        .findOne({ user: recipient })
        .select(`notificationPrefs.${prefKey}`)
        .lean();
      if (recipientProfile?.notificationPrefs?.[prefKey] === false) {
        return;
      }
    }

    const dedupeQuery = post ? { recipient, actor, type, post } : { recipient, actor, type };
    await notificationModel.deleteMany(dedupeQuery);
    await notificationModel.create({ recipient, actor, type, post, isRead: false });
  } catch (error) {
    console.error("Create Notification Error:", error);
  }
}

/**
 * Batch-fetches usernames & profiles for a list of user IDs.
 */
async function buildUserSummaryMaps(userIds) {
  const uniqueIds = [...new Set(userIds.map((id) => String(id)).filter(Boolean))];
  if (uniqueIds.length === 0) {
    return { userMap: new Map(), profileMap: new Map() };
  }

  const [users, profiles] = await Promise.all([
    userModel
      .find({ _id: { $in: uniqueIds } })
      .select("_id username")
      .lean(),
    profileModel
      .find({ user: { $in: uniqueIds } })
      .select("user nickname avatar isPrivate")
      .lean(),
  ]);

  return {
    userMap: new Map(users.map((user) => [user._id.toString(), user])),
    profileMap: new Map(profiles.map((profile) => [profile.user.toString(), profile])),
  };
}

/**
 * GET /api/notifications
 * Returns pending follow requests + recent activity notifications + unread counts.
 */
async function getNotifications(req, res) {
  try {
    const recipientId = req.userId;

    const [pendingDocs, activityDocs, unreadCount] = await Promise.all([
      followModel
        .find({ following: recipientId, status: "pending" })
        .sort({ createdAt: -1 })
        .limit(50)
        .select("follower createdAt")
        .lean(),
      notificationModel
        .find({ recipient: recipientId })
        .sort({ createdAt: -1 })
        .limit(50)
        .select("actor type post isRead createdAt")
        .lean(),
      notificationModel.countDocuments({ recipient: recipientId, isRead: false }),
    ]);

    const allUserIds = [
      ...pendingDocs.map((doc) => doc.follower),
      ...activityDocs.map((doc) => doc.actor),
    ];
    const postIds = [...new Set(activityDocs.map((doc) => doc.post?.toString()).filter(Boolean))];
    const [{ userMap, profileMap }, postDocs] = await Promise.all([
      buildUserSummaryMaps(allUserIds),
      postIds.length > 0
        ? postModel
            .find({ _id: { $in: postIds } })
            .select("_id image")
            .lean()
        : Promise.resolve([]),
    ]);
    const postMap = new Map(postDocs.map((post) => [post._id.toString(), post]));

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
          createdAt: doc.createdAt,
        };
      })
      .filter(Boolean);

    const notifications = activityDocs
      .map((doc) => {
        const id = doc.actor.toString();
        const user = userMap.get(id);
        if (!user) return null;
        const profile = profileMap.get(id);
        const postSummary = doc.post ? postMap.get(doc.post.toString()) || null : null;

        return {
          _id: doc._id,
          type: doc.type,
          isRead: doc.isRead,
          createdAt: doc.createdAt,
          post: postSummary ? { _id: postSummary._id, image: postSummary.image } : null,
          actor: {
            username: user.username,
            nickname: profile?.nickname || "",
            avatar: profile?.avatar || "",
            isPrivate: profile?.isPrivate ?? false,
          },
        };
      })
      .filter(Boolean);

    return res.status(200).json({
      requests,
      notifications,
      pendingCount: requests.length,
      unreadCount,
      totalUnread: requests.length + unreadCount,
    });
  } catch (error) {
    console.error("Get Notifications Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

/**
 * PATCH /api/notifications/read-all
 * Marks all activity notifications as read for the authenticated user.
 */
async function markAllAsRead(req, res) {
  try {
    await notificationModel.updateMany(
      { recipient: req.userId, isRead: false },
      { $set: { isRead: true } }
    );

    const pendingCount = await followModel.countDocuments({
      following: req.userId,
      status: "pending",
    });

    return res.status(200).json({
      message: "All notifications marked as read.",
      unreadCount: 0,
      pendingCount,
      totalUnread: pendingCount,
    });
  } catch (error) {
    console.error("Mark All Read Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

/**
 * DELETE /api/notifications
 * Clears all activity notifications (pending follow requests stay untouched).
 */
async function clearNotifications(req, res) {
  try {
    await notificationModel.deleteMany({ recipient: req.userId });

    const pendingCount = await followModel.countDocuments({
      following: req.userId,
      status: "pending",
    });

    return res.status(200).json({
      message: "Notifications cleared.",
      unreadCount: 0,
      pendingCount,
      totalUnread: pendingCount,
    });
  } catch (error) {
    console.error("Clear Notifications Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

/**
 * PATCH /api/notifications/preferences
 * Updates one or more push/in-app notification preferences.
 */
async function updateNotificationPrefs(req, res) {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ message: "Request body is required." });
    }

    const keys = Object.keys(req.body);
    if (keys.length === 0) {
      return res.status(400).json({ message: "At least one preference is required." });
    }

    const invalidFields = keys.filter((field) => !ALLOWED_PREF_FIELDS.includes(field));
    if (invalidFields.length > 0) {
      return res.status(400).json({
        message: "Invalid fields provided.",
        invalidFields,
      });
    }

    for (const field of keys) {
      if (typeof req.body[field] !== "boolean") {
        return res.status(400).json({ message: `${field} must be a boolean.` });
      }
    }

    const profile = await profileModel.findOne({ user: req.userId });
    if (!profile) {
      return res.status(404).json({ message: "Profile not found." });
    }

    if (!profile.notificationPrefs) {
      profile.notificationPrefs = {};
    }

    for (const field of keys) {
      profile.notificationPrefs[field] = req.body[field];
    }

    await profile.save();

    return res.status(200).json({
      message: "Notification preferences updated.",
      preferences: {
        newFollowers: profile.notificationPrefs.newFollowers ?? true,
        followAccepted: profile.notificationPrefs.followAccepted ?? true,
        likes: profile.notificationPrefs.likes ?? true,
        showBadge: profile.notificationPrefs.showBadge ?? true,
      },
    });
  } catch (error) {
    console.error("Update Notification Prefs Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
}

export default {
  getNotifications,
  markAllAsRead,
  clearNotifications,
  updateNotificationPrefs,
};

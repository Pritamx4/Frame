import profileModel from "../models/profile.model.js";
import followModel from "../models/follow.model.js";
import { createNotification } from "./notification.controller.js";

const ALLOWED_PRIVACY_FIELDS = ["isPrivate", "allowDownloads", "showLocation"];

/**
 * Returns user IDs of all accounts with `isPrivate: true`.
 * Used by the Feed endpoint to hide private posts from discovery.
 */
export async function getPrivateUserIds() {
  const privateProfiles = await profileModel
    .find({ isPrivate: true })
    .select("user")
    .lean();
  return privateProfiles.map((profile) => profile.user);
}

/**
 * Checks whether `viewerId` can view content owned by `authorId`.
 * Grants access for public accounts, the owner, or accepted followers.
 */
export function canViewUserContent(viewerId, authorId, isPrivate, { isFollower = false } = {}) {
  if (!isPrivate) return true;
  if (!viewerId || !authorId) return false;
  if (String(viewerId) === String(authorId)) return true;
  return Boolean(isFollower);
}

/**
 * PATCH /api/profiles/me/privacy
 * Updates one or more privacy toggles (`isPrivate`, `allowDownloads`, `showLocation`).
 */
export async function updateMyPrivacy(req, res) {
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

    const invalidFields = keys.filter((field) => !ALLOWED_PRIVACY_FIELDS.includes(field));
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

    const wasPrivate = Boolean(profile.isPrivate);

    for (const field of keys) {
      profile[field] = req.body[field];
    }

    await profile.save();

    // Auto-accept pending follow requests when switching from private → public
    if (wasPrivate && req.body.isPrivate === false) {
      const pendingDocs = await followModel
        .find({ following: req.userId, status: "pending" })
        .select("follower")
        .lean();

      if (pendingDocs.length > 0) {
        await followModel.updateMany(
          { following: req.userId, status: "pending" },
          { $set: { status: "accepted" } }
        );
        await Promise.all(
          pendingDocs.map((doc) =>
            createNotification({
              recipient: doc.follower,
              actor: req.userId,
              type: "follow_accepted",
            })
          )
        );
      }
    }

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

export default {
  updateMyPrivacy,
  getPrivateUserIds,
  canViewUserContent,
};

import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 20;

const escapeRegExp = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

async function searchProfiles(req, res) {
  try {
    const rawQuery = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!rawQuery) {
      return res.status(200).json({ users: [] });
    }

    const q = rawQuery.slice(0, 30);
    const limit = Math.min(Math.max(Number(req.query.limit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
    const regex = new RegExp(escapeRegExp(q), "i");

    const userFilter = req.userId
      ? { username: regex, _id: { $ne: req.userId } }
      : { username: regex };
    const profileFilter = req.userId
      ? { nickname: regex, user: { $ne: req.userId } }
      : { nickname: regex };

    const [users, profiles] = await Promise.all([
      userModel.find(userFilter).select("_id username").limit(limit).lean(),
      profileModel
        .find(profileFilter)
        .select("user nickname avatar isPrivate")
        .limit(limit)
        .lean(),
    ]);

    // Merge unique user IDs from both searches (capped at `limit`)
    const uniqueIds = [
      ...new Set([
        ...users.map((user) => user._id.toString()),
        ...profiles.map((profile) => profile.user.toString()),
      ]),
    ].slice(0, limit);

    if (uniqueIds.length === 0) {
      return res.status(200).json({ users: [] });
    }

    // Fetch complete username + profile data for every matched user ID
    const [matchedUsers, matchedProfiles] = await Promise.all([
      userModel.find({ _id: { $in: uniqueIds } })
      .select("_id username")
      .lean(),
      profileModel
        .find({ user: { $in: uniqueIds } })
        .select("user nickname avatar isPrivate")
        .lean(),
    ]);

    const userMap = new Map(matchedUsers.map((user) => [user._id.toString(), user]));
    const profileMap = new Map(
      matchedProfiles.map((profile) => [profile.user.toString(), profile])
    );

    const results = uniqueIds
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

    return res.status(200).json({ users: results });
  } catch (error) {
    console.error("Search Profiles Error:", error);
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
}

export default {
  searchProfiles,
};

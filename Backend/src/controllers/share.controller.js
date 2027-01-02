import mongoose from "mongoose";
import postModel from "../models/post.model.js";
import userModel from "../models/user.model.js";
import profileModel from "../models/profile.model.js";

const DEFAULT_SITE_URL = "https://frame-v6ho.onrender.com";
const DEFAULT_TITLE = "Frame — Visual Archive";
const DEFAULT_DESCRIPTION =
  "A minimalist photography archive for creators. Share still & raw shots with no algorithm and no noise.";

function getFrontendBaseUrl() {
  const configured = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  return configured[0] || DEFAULT_SITE_URL;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeImageUrl(url, fallback) {
  if (typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return fallback;
}

function renderShareHtml({ title, description, image, redirectUrl, type = "website" }) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const safeImage = escapeHtml(image);
  const safeRedirectUrl = escapeHtml(redirectUrl);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />
    <meta name="theme-color" content="#0a0a0a" />

    <meta property="og:site_name" content="Frame" />
    <meta property="og:type" content="${escapeHtml(type)}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDescription}" />
    <meta property="og:image" content="${safeImage}" />
    <meta property="og:url" content="${safeRedirectUrl}" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDescription}" />
    <meta name="twitter:image" content="${safeImage}" />

    <meta http-equiv="refresh" content="0;url=${safeRedirectUrl}" />
    <link rel="canonical" href="${safeRedirectUrl}" />
  </head>
  <body style="margin:0;background:#0a0a0a;color:#f5f5f5;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;">
    <p style="font-size:14px;color:#999;">
      Opening in Frame&hellip;
      <a href="${safeRedirectUrl}" style="color:#f5f5f5;margin-left:6px;">Continue</a>
    </p>
  </body>
</html>`;
}

/**
 * GET /share/post/:postId
 * Serves server-rendered Open Graph tags for crawlers (WhatsApp, X, Discord, LinkedIn)
 * and immediately redirects human visitors to the React app post page.
 */
async function sharePost(req, res) {
  const frontendUrl = getFrontendBaseUrl();
  const defaultImage = `${frontendUrl}/og-image.png`;
  const { postId } = req.params;
  const fallbackRedirect = `${frontendUrl}/post/${encodeURIComponent(postId || "")}`;

  try {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res
        .status(404)
        .type("html")
        .send(
          renderShareHtml({
            title: DEFAULT_TITLE,
            description: "This post could not be found on Frame.",
            image: defaultImage,
            redirectUrl: `${frontendUrl}/feed`,
          })
        );
    }

    const post = await postModel
      .findById(postId)
      .select("image caption author")
      .populate("author", "username")
      .lean();

    if (!post) {
      return res
        .status(404)
        .type("html")
        .send(
          renderShareHtml({
            title: DEFAULT_TITLE,
            description: "This post could not be found on Frame.",
            image: defaultImage,
            redirectUrl: `${frontendUrl}/feed`,
          })
        );
    }

    const authorProfile = await profileModel
      .findOne({ user: post.author?._id })
      .select("nickname isPrivate")
      .lean();

    // Never expose private posts' photo or caption in link previews.
    if (authorProfile?.isPrivate) {
      return res
        .status(200)
        .type("html")
        .send(
          renderShareHtml({
            title: "Private shot on Frame",
            description: "This creator's account is private. Sign in to Frame to request access.",
            image: defaultImage,
            redirectUrl: fallbackRedirect,
          })
        );
    }

    const displayName = authorProfile?.nickname || post.author?.username || "Creator";
    const title = `${displayName} on Frame`;
    const description = post.caption?.trim() || "View this shot on Frame — Visual Archive.";
    const image = sanitizeImageUrl(post.image, defaultImage);

    return res
      .status(200)
      .type("html")
      .send(
        renderShareHtml({
          title,
          description,
          image,
          redirectUrl: fallbackRedirect,
          type: "article",
        })
      );
  } catch (error) {
    console.error("Share Post Preview Error:", error);
    return res
      .status(200)
      .type("html")
      .send(
        renderShareHtml({
          title: DEFAULT_TITLE,
          description: DEFAULT_DESCRIPTION,
          image: defaultImage,
          redirectUrl: fallbackRedirect,
        })
      );
  }
}

/**
 * GET /share/:username
 * Serves server-rendered Open Graph tags for a creator profile.
 */
async function shareProfile(req, res) {
  const frontendUrl = getFrontendBaseUrl();
  const defaultImage = `${frontendUrl}/og-image.png`;
  const username = String(req.params.username || "")
    .trim()
    .toLowerCase();
  const redirectUrl = `${frontendUrl}/${encodeURIComponent(username)}`;

  try {
    if (!username) {
      return res
        .status(404)
        .type("html")
        .send(
          renderShareHtml({
            title: DEFAULT_TITLE,
            description: DEFAULT_DESCRIPTION,
            image: defaultImage,
            redirectUrl: `${frontendUrl}/feed`,
          })
        );
    }

    const user = await userModel.findOne({ username }).select("_id username").lean();
    if (!user) {
      return res
        .status(404)
        .type("html")
        .send(
          renderShareHtml({
            title: DEFAULT_TITLE,
            description: "This creator profile could not be found on Frame.",
            image: defaultImage,
            redirectUrl: `${frontendUrl}/feed`,
          })
        );
    }

    const profile = await profileModel
      .findOne({ user: user._id })
      .select("nickname bio avatar banner isPrivate")
      .lean();

    const displayName = profile?.nickname || user.username;
    const title = `${displayName} (@${user.username}) — Frame`;
    const description = profile?.isPrivate
      ? "Private photography archive on Frame."
      : profile?.bio?.trim() || `Explore ${displayName}'s photography archive on Frame.`;
    const image = profile?.isPrivate
      ? defaultImage
      : sanitizeImageUrl(profile?.banner || profile?.avatar, defaultImage);

    return res
      .status(200)
      .type("html")
      .send(
        renderShareHtml({
          title,
          description,
          image,
          redirectUrl,
          type: "profile",
        })
      );
  } catch (error) {
    console.error("Share Profile Preview Error:", error);
    return res
      .status(200)
      .type("html")
      .send(
        renderShareHtml({
          title: DEFAULT_TITLE,
          description: DEFAULT_DESCRIPTION,
          image: defaultImage,
          redirectUrl,
        })
      );
  }
}

export default {
  sharePost,
  shareProfile,
};

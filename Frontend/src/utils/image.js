/**
 * Appends ImageKit on-the-fly transformation params for grid thumbnails.
 * Leaves non-ImageKit URLs (defaults, local assets, blobs, external links) untouched.
 */
export function getOptimizedImageUrl(url, { width = 640, quality = 75 } = {}) {
  if (typeof url !== "string" || !url.trim()) return url;

  try {
    const parsed = new URL(url);
    const isImageKit =
      parsed.hostname === "ik.imagekit.io" || parsed.hostname.endsWith(".imagekit.io");
    if (!isImageKit) return url;

    if (parsed.searchParams.has("tr")) return url;

    parsed.searchParams.set("tr", `w-${width},q-${quality},f-auto`);
    return parsed.toString();
  } catch {
    return url;
  }
}

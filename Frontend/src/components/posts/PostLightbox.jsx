import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Check, Download, Heart, Bookmark, Share2, X } from "lucide-react";
import { getShareUrl } from "../../config/api";
import AuthorAvatar from "../ui/AuthorAvatar";
import useToast from "../../hooks/useToast";

const PostLightbox = ({ post, isOpen, onClose, authorName, engagement }) => {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = (event) => {
    event?.stopPropagation?.();
    onClose();
  };

  const handleDownload = async (event) => {
    event.stopPropagation();
    if (downloading) return;

    setDownloading(true);
    try {
      const response = await fetch(post.image);
      const blob = await response.blob();
      const extension = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      const fileName = `frame-${post._id || Date.now()}.${extension}`;

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(post.image, "_blank", "noopener,noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  const shareUrl = getShareUrl(`post/${post._id}`);

  const handleShare = async (event) => {
    event.stopPropagation();
    try {
      if (navigator.share) {
        await navigator.share({
          title: post.caption || "Photo on Frame",
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success("Link copied!");
        setTimeout(() => setCopied(false), 1800);
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share failed:", error);
      }
    }
  };

  const btnClass =
    "flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 disabled:opacity-50";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={post.caption || "Image preview"}
      onClick={handleClose}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-6"
    >
      {/* Top-left creator link (matches PostDetail header) */}
      {authorName && (
        <Link
          to={`/${encodeURIComponent(authorName)}`}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="fixed top-4 left-4 z-[90] flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-3.5 pl-1.5 text-sm text-white no-underline backdrop-blur-sm transition-colors hover:bg-white/20"
        >
          <AuthorAvatar author={post.author} name={authorName} className="h-7 w-7 text-[11px]" />
          <span className="font-mono text-xs font-normal tracking-[0.02em] text-white/90">
            {authorName}
          </span>
        </Link>
      )}

      {/* Top-right action controls */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed top-4 right-4 z-[90] flex items-center gap-2"
      >
        {engagement && (
          <>
            <button
              type="button"
              disabled={engagement.likeBusy}
              onClick={engagement.toggleLike}
              title={engagement.isLiked ? "Unlike post" : "Like post"}
              aria-label={engagement.isLiked ? "Unlike post" : "Like post"}
              aria-pressed={engagement.isLiked}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 disabled:opacity-50 ${
                engagement.likesCount > 0 ? "px-3.5" : "w-10"
              }`}
            >
              <Heart
                size={18}
                className={engagement.isLiked ? "fill-rose-500 text-rose-500" : "text-white"}
                aria-hidden="true"
              />
              {engagement.likesCount > 0 && (
                <span className="font-mono text-xs tabular-nums">{engagement.likesCount}</span>
              )}
            </button>

            <button
              type="button"
              disabled={engagement.saveBusy}
              onClick={engagement.toggleSave}
              title={engagement.isSaved ? "Remove from saved" : "Save post"}
              aria-label={engagement.isSaved ? "Remove from saved" : "Save post"}
              aria-pressed={engagement.isSaved}
              className={btnClass}
            >
              <Bookmark
                size={18}
                className={engagement.isSaved ? "fill-white text-white" : "text-white"}
                aria-hidden="true"
              />
            </button>
          </>
        )}

        {post.author?.allowDownloads !== false && (
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            title="Download image"
            aria-label="Download image"
            className={btnClass}
          >
            <Download size={18} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={handleShare}
          title={copied ? "Link copied" : "Share image"}
          aria-label={copied ? "Link copied" : "Share image"}
          className={btnClass}
        >
          {copied ? (
            <Check size={18} className="text-emerald-400" aria-hidden="true" />
          ) : (
            <Share2 size={18} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={handleClose}
          title="Close preview"
          aria-label="Close preview"
          className={btnClass}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full max-w-full flex-col items-center gap-3"
      >
        <img
          src={post.image}
          alt={post.caption || "Post preview"}
          className="max-h-[82dvh] max-w-[94vw] rounded-xl object-contain shadow-2xl"
        />

        {post.caption && (
          <p className="max-w-xl px-2 text-center text-sm leading-relaxed text-white/90">
            {post.caption}
          </p>
        )}
      </div>
    </div>,
    document.body
  );
};

export default PostLightbox;

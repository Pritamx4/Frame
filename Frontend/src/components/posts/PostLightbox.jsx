import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Share2,
  X,
} from "lucide-react";
import { getShareUrl } from "../../config/api";
import AuthorAvatar from "../ui/AuthorAvatar";
import useToast from "../../hooks/useToast";
import usePostEngagement from "../../hooks/usePostEngagement";

const SWIPE_THRESHOLD = 50;

const PostLightbox = ({
  post,
  isOpen,
  onClose,
  authorName,
  engagement: externalEngagement,
  onEngagementChange,
  hasPrev = false,
  hasNext = false,
  onPrev,
  onNext,
  prevImage,
  nextImage,
  positionLabel,
}) => {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [heartPopKey, setHeartPopKey] = useState(0);
  const touchStartRef = useRef(null);
  const lastTapRef = useRef(0);
  const localEngagement = usePostEngagement(post, { onChange: onEngagementChange });
  const engagement = externalEngagement || localEngagement;

  const triggerDoubleLike = (event) => {
    setHeartPopKey((prev) => prev + 1);
    if (engagement && !engagement.isLiked && !engagement.likeBusy) {
      engagement.toggleLike(event);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" && hasPrev) {
        onPrev?.();
      } else if (event.key === "ArrowRight" && hasNext) {
        onNext?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, hasPrev, hasNext, onPrev, onNext]);

  // Preload adjacent full-res shots so prev/next feels instantaneous.
  useEffect(() => {
    if (!isOpen) return;
    if (prevImage) {
      const img = new Image();
      img.src = prevImage;
    }
    if (nextImage) {
      const img = new Image();
      img.src = nextImage;
    }
  }, [isOpen, prevImage, nextImage]);

  if (!isOpen || !post) return null;

  const handleClose = (event) => {
    event?.stopPropagation?.();
    onClose();
  };

  const handleTouchStart = (event) => {
    const touch = event.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches?.[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return;

    if (dx < 0 && hasNext) {
      onNext?.();
    } else if (dx > 0 && hasPrev) {
      onPrev?.();
    }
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
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 active:scale-95 disabled:opacity-50";
  const dockBtnClass =
    "flex h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-white transition-colors hover:bg-white/15 active:scale-95 disabled:opacity-50";
  const navBtnClass =
    "fixed top-1/2 z-[90] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-all duration-150 hover:bg-white/20 active:scale-95 sm:flex";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={post.caption || "Image preview"}
      onClick={handleClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/92 px-3 pt-18 pb-22 backdrop-blur-sm sm:p-6"
    >
      {/* Top bar — single flex row so creator chip & controls never overlap on mobile */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed inset-x-0 top-0 z-[90] flex items-center justify-between gap-2 px-3 py-3 sm:px-4 sm:py-4"
      >
        {authorName ? (
          <Link
            to={`/${encodeURIComponent(authorName)}`}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="flex min-w-0 max-w-[60vw] items-center gap-2 rounded-full bg-white/10 py-1.5 pr-3.5 pl-1.5 text-sm text-white no-underline backdrop-blur-sm transition-colors hover:bg-white/20 sm:max-w-xs"
          >
            <AuthorAvatar
              author={post.author}
              name={authorName}
              className="h-7 w-7 shrink-0 text-[11px]"
            />
            <span className="truncate font-mono text-xs font-normal tracking-[0.02em] text-white/90">
              {authorName}
            </span>
          </Link>
        ) : (
          <span />
        )}

        {/* Right controls: mobile shows View full post + Close only; desktop shows all */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {engagement && (
            <div className="hidden items-center gap-2 sm:flex">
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
            </div>
          )}

          {post.author?.allowDownloads !== false && (
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              title="Download image"
              aria-label="Download image"
              className={`${btnClass} hidden sm:flex`}
            >
              <Download size={18} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            title={copied ? "Link copied" : "Share image"}
            aria-label={copied ? "Link copied" : "Share image"}
            className={`${btnClass} hidden sm:flex`}
          >
            {copied ? (
              <Check size={18} className="text-emerald-400" aria-hidden="true" />
            ) : (
              <Share2 size={18} aria-hidden="true" />
            )}
          </button>

          {post._id && (
            <Link
              to={`/post/${encodeURIComponent(post._id)}`}
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              title="View full post"
              aria-label="View full post"
              className={`${btnClass} no-underline`}
            >
              <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
          )}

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
      </div>

      {/* Previous / Next floating buttons (desktop/tablet) */}
      {hasPrev && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPrev?.();
          }}
          aria-label="Previous shot"
          title="Previous shot (←)"
          className={`${navBtnClass} left-4`}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
      )}

      {hasNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext?.();
          }}
          aria-label="Next shot"
          title="Next shot (→)"
          className={`${navBtnClass} right-4`}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full max-w-full flex-col items-center gap-2.5 sm:gap-3"
      >
        <div
          className="relative flex items-center justify-center"
          onDoubleClick={triggerDoubleLike}
          onTouchEnd={(e) => {
            const now = Date.now();
            if (now - lastTapRef.current < 300) {
              triggerDoubleLike(e);
              lastTapRef.current = 0;
            } else {
              lastTapRef.current = now;
            }
          }}
        >
          <img
            src={post.image}
            alt={post.caption || "Post preview"}
            className="max-h-[68dvh] max-w-[94vw] rounded-xl object-contain shadow-2xl sm:max-h-[82dvh] sm:max-w-[84vw]"
          />

          {heartPopKey > 0 && (
            <div
              key={heartPopKey}
              onAnimationEnd={() => setHeartPopKey(0)}
              className="animate-heart-pop pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <Heart
                size={84}
                className="fill-rose-500 text-rose-500 drop-shadow-[0_6px_22px_rgba(0,0,0,0.5)]"
                aria-hidden="true"
              />
            </div>
          )}
        </div>

        {(post.caption || positionLabel) && (
          <div className="flex flex-col items-center gap-1 px-2 text-center">
            {post.caption && (
              <p className="line-clamp-2 max-w-xl text-sm leading-relaxed text-white/90 sm:line-clamp-none">
                {post.caption}
              </p>
            )}
            {positionLabel && (
              <span className="font-mono text-[10px] tracking-[0.16em] tabular-nums text-white/50">
                {positionLabel}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Mobile bottom floating action dock (thumb-friendly, zero overlap) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-black/65 p-1.5 backdrop-blur-md sm:hidden"
      >
        {engagement && (
          <>
            <button
              type="button"
              disabled={engagement.likeBusy}
              onClick={engagement.toggleLike}
              aria-label={engagement.isLiked ? "Unlike post" : "Like post"}
              aria-pressed={engagement.isLiked}
              className={dockBtnClass}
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
              aria-label={engagement.isSaved ? "Remove from saved" : "Save post"}
              aria-pressed={engagement.isSaved}
              className={dockBtnClass}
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
            aria-label="Download image"
            className={dockBtnClass}
          >
            <Download size={18} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={handleShare}
          aria-label={copied ? "Link copied" : "Share image"}
          className={dockBtnClass}
        >
          {copied ? (
            <Check size={18} className="text-emerald-400" aria-hidden="true" />
          ) : (
            <Share2 size={18} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>,
    document.body
  );
};

export default PostLightbox;

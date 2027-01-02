import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { Bookmark, Check, ChevronLeft, Download, Heart, Lock, Share2 } from "lucide-react";
import { getApiUrl, getShareUrl } from "../config/api";
import Loading from "../components/ui/Loading";
import AuthorAvatar from "../components/ui/AuthorAvatar";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import {
  EmptyContactSheetIcon,
  SignalLostLensIcon,
} from "../components/illustrations/EmptyStateIcons";
import usePostEngagement from "../hooks/usePostEngagement";

const PostDetail = () => {
  const { postId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const [isPrivatePost, setIsPrivatePost] = useState(false);
  const [requestId, setRequestId] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const engagement = usePostEngagement(post);

  useEffect(() => {
    let isMounted = true;

    const fetchPost = async () => {
      setLoading(true);
      setError("");
      setIsNotFound(false);
      setIsPrivatePost(false);

      try {
        const { data } = await axios.get(getApiUrl(`/api/posts/${encodeURIComponent(postId)}`));
        if (isMounted) setPost(data?.post || null);
      } catch (err) {
        if (!isMounted) return;
        const status = err.response?.status;
        setIsPrivatePost(status === 403);
        setIsNotFound(status === 404 || status === 400);
        setError(
          status === 403
            ? "Only the creator can view this post right now."
            : status === 404 || status === 400
              ? "This post could not be found."
              : "Failed to load post."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPost();
    return () => {
      isMounted = false;
    };
  }, [postId, requestId]);

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/feed");
    }
  };

  const postUrl = getShareUrl(`post/${post?._id || postId}`);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post?.caption || "Photo on Frame",
          url: postUrl,
        });
      } else {
        await navigator.clipboard.writeText(postUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Share failed:", err);
      }
    }
  };

  const handleDownload = async () => {
    if (!post?.image || downloading) return;
    setDownloading(true);
    try {
      const response = await fetch(post.image);
      const blob = await response.blob();
      const extension = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `frame-${post._id}.${extension}`;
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

  if (loading) return <Loading />;

  if (!post) {
    return (
      <div className="flex h-[calc(100dvh-4rem)] min-h-0 w-full overflow-hidden md:h-dvh">
        <EmptyStateCanvas
          fullBleed
          className="min-h-0"
          eyebrow={
            isPrivatePost ? "PRIVATE POST" : isNotFound ? "404 · POST NOT FOUND" : "SIGNAL LOST"
          }
          title={
            isPrivatePost
              ? "This post is private"
              : isNotFound
                ? "Post not found"
                : "Post unavailable"
          }
          description={error || "Check your connection and try again."}
          action={
            isPrivatePost || isNotFound
              ? { label: "BACK TO FEED", to: "/feed" }
              : { label: "RETRY", onClick: () => setRequestId((id) => id + 1) }
          }
          icon={
            isPrivatePost ? (
              <Lock size={44} strokeWidth={1.3} aria-hidden="true" />
            ) : isNotFound ? (
              <EmptyContactSheetIcon />
            ) : (
              <SignalLostLensIcon />
            )
          }
        />
      </div>
    );
  }

  const authorName =
    typeof post.author === "string"
      ? post.author
      : post.author?.username || post.author?.name || "";
  const authorInitial = authorName ? authorName.charAt(0).toUpperCase() : "C";

  const iconBtnClass =
    "flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-all duration-150 hover:bg-surface-2 hover:text-ink active:scale-95 disabled:opacity-50";

  return (
    <main className="flex min-h-full w-full flex-col bg-bg text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur-sm sm:px-8 lg:px-14">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="group flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-all duration-150 hover:border-line-2 hover:bg-surface-2 hover:text-ink active:scale-95"
          >
            <ChevronLeft
              size={18}
              strokeWidth={2}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          {authorName && (
            <Link
              to={`/${encodeURIComponent(authorName)}`}
              className="flex min-w-0 items-center gap-2.5 rounded-xl px-2 py-1 no-underline transition-colors hover:bg-surface-2"
            >
              <AuthorAvatar
                author={post.author}
                name={authorName}
                initial={authorInitial}
                className="h-7 w-7 text-[11px]"
              />
              <span className="truncate font-mono text-xs font-normal tracking-[0.02em] text-ink/90">
                {authorName}
              </span>
            </Link>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={engagement.likeBusy}
            onClick={engagement.toggleLike}
            aria-label={engagement.isLiked ? "Unlike post" : "Like post"}
            aria-pressed={engagement.isLiked}
            title={engagement.isLiked ? "Unlike post" : "Like post"}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-xl text-muted transition-all duration-150 hover:bg-surface-2 hover:text-ink active:scale-95 disabled:opacity-50 ${
              engagement.likesCount > 0 ? "px-2.5" : "w-9"
            }`}
          >
            <Heart
              size={19}
              className={engagement.isLiked ? "fill-rose-500 text-rose-500" : ""}
              aria-hidden="true"
            />
            {engagement.likesCount > 0 && (
              <span className="font-mono text-xs tabular-nums text-ink">
                {engagement.likesCount}
              </span>
            )}
          </button>

          <button
            type="button"
            disabled={engagement.saveBusy}
            onClick={engagement.toggleSave}
            aria-label={engagement.isSaved ? "Remove from saved" : "Save post"}
            aria-pressed={engagement.isSaved}
            title={engagement.isSaved ? "Remove from saved" : "Save post"}
            className={iconBtnClass}
          >
            <Bookmark
              size={19}
              className={engagement.isSaved ? "fill-ink text-ink" : ""}
              aria-hidden="true"
            />
          </button>

          {post.author?.allowDownloads !== false && (
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              aria-label="Download image"
              title="Download image"
              className={iconBtnClass}
            >
              <Download size={19} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            aria-label={copied ? "Link copied" : "Share post"}
            title={copied ? "Link copied" : "Share post"}
            className={iconBtnClass}
          >
            {copied ? (
              <Check size={19} className="text-success" aria-hidden="true" />
            ) : (
              <Share2 size={19} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4 px-4 py-6 sm:px-8 sm:py-10">
        <img
          src={post.image}
          alt={post.caption || "Post"}
          className="max-h-[75dvh] w-auto max-w-full rounded-2xl bg-surface object-contain ring-1 ring-line"
        />

        {post.caption && (
          <p className="max-w-2xl whitespace-pre-line text-center text-sm leading-relaxed text-muted sm:text-base">
            {post.caption}
          </p>
        )}
      </div>
    </main>
  );
};

export default PostDetail;

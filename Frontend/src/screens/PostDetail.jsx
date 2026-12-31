import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { Check, ChevronLeft, Download, ExternalLink, Share2 } from "lucide-react";
import { getApiUrl } from "../config/api";
import Loading from "../components/ui/Loading";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import {
  EmptyContactSheetIcon,
  SignalLostLensIcon,
} from "../components/illustrations/EmptyStateIcons";

const PostDetail = () => {
  const { postId } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isNotFound, setIsNotFound] = useState(false);
  const [requestId, setRequestId] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchPost = async () => {
      setLoading(true);
      setError("");
      setIsNotFound(false);

      try {
        const { data } = await axios.get(getApiUrl(`/api/posts/${encodeURIComponent(postId)}`));
        if (isMounted) setPost(data?.post || null);
      } catch (err) {
        if (!isMounted) return;
        const status = err.response?.status;
        setIsNotFound(status === 404 || status === 400);
        setError(
          status === 404 || status === 400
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

  const postUrl = `${window.location.origin}/post/${post?._id || postId}`;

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
          eyebrow={isNotFound ? "404 · POST NOT FOUND" : "SIGNAL LOST"}
          title={isNotFound ? "Post not found" : "Post unavailable"}
          description={error || "Check your connection and try again."}
          action={
            isNotFound
              ? { label: "BACK TO FEED", to: "/feed" }
              : { label: "RETRY", onClick: () => setRequestId((id) => id + 1) }
          }
          icon={isNotFound ? <EmptyContactSheetIcon /> : <SignalLostLensIcon />}
        />
      </div>
    );
  }

  const authorName =
    typeof post.author === "string"
      ? post.author
      : post.author?.username || post.author?.name || "";
  const authorInitial = authorName ? authorName.charAt(0).toUpperCase() : "C";

  const actionBtnClass =
    "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-line-2 bg-surface px-3.5 text-xs font-medium text-ink transition-colors hover:bg-surface-2 disabled:opacity-50";

  return (
    <main className="flex min-h-full w-full flex-col bg-bg text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg/95 px-4 py-3 backdrop-blur-sm sm:px-8 lg:px-14">
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <ChevronLeft size={18} aria-hidden="true" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            aria-label="Download image"
            title="Download image"
            className={actionBtnClass}
          >
            <Download size={15} aria-hidden="true" />
            <span className="hidden sm:inline">{downloading ? "Saving…" : "Download"}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label={copied ? "Link copied" : "Share post"}
            title={copied ? "Link copied" : "Share post"}
            className={actionBtnClass}
          >
            {copied ? (
              <Check size={15} className="text-emerald-400" aria-hidden="true" />
            ) : (
              <Share2 size={15} aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{copied ? "Copied" : "Share"}</span>
          </button>

          <a
            href={post.image}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open original image"
            title="Open original image"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line-2 bg-surface text-ink transition-colors hover:bg-surface-2"
          >
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-5 px-4 py-6 sm:px-8 sm:py-10">
        <img
          src={post.image}
          alt={post.caption || "Post"}
          className="max-h-[72dvh] w-auto max-w-full rounded-2xl bg-surface object-contain ring-1 ring-white/10"
        />

        {(post.caption || authorName) && (
          <div className="flex w-full max-w-2xl flex-col items-center gap-3 text-center">
            {post.caption && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">
                {post.caption}
              </p>
            )}

            {authorName && (
              <Link
                to={`/${encodeURIComponent(authorName)}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted no-underline transition-colors hover:border-line-2 hover:text-ink"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface-2 text-[10px] font-bold uppercase text-ink">
                  {authorInitial}
                </span>
                <span className="font-mono">{authorName}</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default PostDetail;

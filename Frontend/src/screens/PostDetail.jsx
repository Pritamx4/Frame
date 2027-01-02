import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  Bookmark,
  Check,
  ChevronLeft,
  Clock,
  Download,
  Heart,
  Lock,
  Plus,
  Share2,
} from "lucide-react";
import { getApiUrl, getShareUrl } from "../config/api";
import { getOptimizedImageUrl } from "../utils/image";
import Loading from "../components/ui/Loading";
import AuthorAvatar from "../components/ui/AuthorAvatar";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import {
  EmptyContactSheetIcon,
  SignalLostLensIcon,
} from "../components/illustrations/EmptyStateIcons";
import usePostEngagement from "../hooks/usePostEngagement";
import useToast from "../hooks/useToast";

const formatPublishDate = (dateString) => {
  if (!dateString) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(dateString));
  } catch {
    return "";
  }
};

const PostDetail = () => {
  const { postId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  const {
    data: post = null,
    isLoading: loading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["post", postId],
    queryFn: async () => {
      const { data } = await axios.get(getApiUrl(`/api/posts/${encodeURIComponent(postId)}`));
      return data?.post || null;
    },
    enabled: Boolean(postId),
  });

  const authorUsername =
    typeof post?.author === "string"
      ? post.author
      : post?.author?.username || post?.author?.name || "";
  const normalizedAuthor = authorUsername.toLowerCase();

  const { data: meData } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await axios.get(getApiUrl("/api/profiles/me"), { withCredentials: true });
      return res.data || null;
    },
    enabled: isLoggedIn,
  });

  const isOwnPost = Boolean(
    isLoggedIn &&
    meData?.user?.username &&
    normalizedAuthor &&
    meData.user.username.toLowerCase() === normalizedAuthor
  );

  const { data: creatorProfileData } = useQuery({
    queryKey: ["profile", normalizedAuthor],
    queryFn: async () => {
      const res = await axios.get(getApiUrl(`/api/profiles/${encodeURIComponent(authorUsername)}`));
      return res.data;
    },
    enabled: Boolean(authorUsername) && !isOwnPost,
  });

  const { data: creatorPosts = [] } = useQuery({
    queryKey: ["posts", "user", normalizedAuthor],
    queryFn: async () => {
      const res = await axios.get(
        getApiUrl(`/api/profiles/${encodeURIComponent(authorUsername)}/posts?limit=12`)
      );
      return Array.isArray(res.data?.posts) ? res.data.posts : [];
    },
    enabled: Boolean(authorUsername),
  });

  const morePosts = creatorPosts.filter((item) => item._id !== (post?._id || postId)).slice(0, 8);
  const creatorProfile = creatorProfileData?.profile || null;
  const followStatus =
    creatorProfile?.followStatus || (creatorProfile?.isFollowing ? "accepted" : "none");

  const handleToggleFollow = async () => {
    if (!isLoggedIn) {
      navigate("/auth?tab=login");
      return;
    }
    if (followBusy || !authorUsername || !creatorProfile) return;

    const prevStatus = followStatus;
    const prevFollowers = creatorProfile.followers || 0;
    const nextStatus =
      prevStatus === "none" ? (creatorProfile.isPrivate ? "pending" : "accepted") : "none";
    const nextFollowers =
      prevStatus === "accepted"
        ? Math.max(0, prevFollowers - 1)
        : nextStatus === "accepted"
          ? prevFollowers + 1
          : prevFollowers;

    setFollowBusy(true);
    queryClient.setQueryData(["profile", normalizedAuthor], (old) =>
      old?.profile
        ? {
            ...old,
            profile: {
              ...old.profile,
              followStatus: nextStatus,
              isFollowing: nextStatus === "accepted",
              followers: nextFollowers,
            },
          }
        : old
    );

    try {
      const { data } = await axios.post(
        getApiUrl(`/api/profiles/${encodeURIComponent(authorUsername)}/follow`)
      );
      const serverStatus = data.followStatus || (data.isFollowing ? "accepted" : "none");
      queryClient.setQueryData(["profile", normalizedAuthor], (old) =>
        old?.profile
          ? {
              ...old,
              profile: {
                ...old.profile,
                followStatus: serverStatus,
                isFollowing: Boolean(data.isFollowing),
                followers: data.followers,
              },
            }
          : old
      );
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success(
        serverStatus === "accepted"
          ? `Following ${authorUsername}`
          : serverStatus === "pending"
            ? "Follow request sent."
            : `Unfollowed ${authorUsername}`
      );
    } catch {
      queryClient.setQueryData(["profile", normalizedAuthor], (old) =>
        old?.profile
          ? {
              ...old,
              profile: {
                ...old.profile,
                followStatus: prevStatus,
                isFollowing: prevStatus === "accepted",
                followers: prevFollowers,
              },
            }
          : old
      );
      toast.error("Couldn't update follow status.");
    } finally {
      setFollowBusy(false);
    }
  };

  const engagement = usePostEngagement(post);
  const status = queryError?.response?.status;
  const isPrivatePost = status === 403;
  const isNotFound = status === 404 || status === 400;
  const error = queryError
    ? status === 403
      ? "Only the creator can view this post right now."
      : status === 404 || status === 400
        ? "This post could not be found."
        : "Failed to load post."
    : "";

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
        toast.success("Link copied!");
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
              : { label: "RETRY", onClick: () => refetch() }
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
            <div className="flex min-w-0 items-center gap-2">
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

              {!isOwnPost && creatorProfile && (
                <button
                  type="button"
                  disabled={followBusy}
                  onClick={handleToggleFollow}
                  className={`hidden h-7 shrink-0 items-center gap-1 rounded-full px-3 text-[11px] font-semibold transition-all duration-150 active:scale-95 disabled:opacity-60 sm:inline-flex lg:hidden ${
                    followStatus === "accepted" || followStatus === "pending"
                      ? "border border-line-2 bg-surface text-ink hover:border-line-strong hover:bg-surface-2"
                      : "bg-ink text-bg hover:bg-ink/85"
                  }`}
                >
                  {followStatus === "accepted" ? (
                    <Check size={12} aria-hidden="true" />
                  ) : followStatus === "pending" ? (
                    <Clock size={12} aria-hidden="true" />
                  ) : (
                    <Plus size={12} aria-hidden="true" />
                  )}
                  <span>
                    {followStatus === "accepted"
                      ? "Following"
                      : followStatus === "pending"
                        ? "Requested"
                        : "Follow"}
                  </span>
                </button>
              )}
            </div>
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

      {/* Content: full-stage photo on left, creator & More from creator rail on desktop */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-6 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 lg:px-14 lg:py-8">
        <div className="flex min-w-0 flex-col items-center justify-center gap-4">
          <img
            src={post.image}
            alt={post.caption || "Post"}
            className="max-h-[75dvh] w-auto max-w-full rounded-2xl bg-surface object-contain ring-1 ring-line lg:max-h-[80dvh]"
          />

          {(post.caption || post.createdAt || post.category || post.tags?.length > 0) && (
            <div className="flex max-w-2xl flex-col items-center gap-2 text-center">
              {post.caption && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink/90 sm:text-base">
                  {post.caption}
                </p>
              )}
              {(post.category || post.tags?.length > 0) && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
                  {post.category && (
                    <Link
                      to={`/feed?q=${encodeURIComponent(post.category)}`}
                      className="rounded-full border border-line-2 bg-surface-2 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink no-underline transition-colors hover:border-line-strong"
                    >
                      {post.category}
                    </Link>
                  )}
                  {Array.isArray(post.tags) &&
                    post.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/feed?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[10px] text-muted no-underline transition-colors hover:border-line-2 hover:text-ink"
                      >
                        #{tag}
                      </Link>
                    ))}
                </div>
              )}
              {post.createdAt && (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
                  Published {formatPublishDate(post.createdAt)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Desktop creator rail / Mobile stacked "More from creator" */}
        {authorName && (
          <aside
            aria-label={`More from ${authorName}`}
            className="flex flex-col gap-5 border-t border-line pt-6 lg:sticky lg:top-20 lg:self-start lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7"
          >
            {/* Creator card (desktop emphasis; mobile already has top bar) */}
            <div className="hidden items-center justify-between gap-3 lg:flex">
              <Link
                to={`/${encodeURIComponent(authorName)}`}
                className="flex min-w-0 items-center gap-2.5 no-underline"
              >
                <AuthorAvatar
                  author={post.author}
                  name={authorName}
                  initial={authorInitial}
                  className="h-9 w-9 text-xs"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-tight text-ink">
                    {post.author?.nickname || authorName}
                  </p>
                  <p className="truncate font-mono text-[11px] leading-tight text-muted">
                    @{authorName}
                  </p>
                </div>
              </Link>

              {!isOwnPost && creatorProfile && (
                <button
                  type="button"
                  disabled={followBusy}
                  onClick={handleToggleFollow}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[11px] font-semibold transition-all duration-150 active:scale-95 disabled:opacity-60 ${
                    followStatus === "accepted" || followStatus === "pending"
                      ? "border border-line-2 bg-surface text-ink hover:border-line-strong hover:bg-surface-2"
                      : "bg-ink text-bg hover:bg-ink/85"
                  }`}
                >
                  {followStatus === "accepted" ? (
                    <Check size={12} aria-hidden="true" />
                  ) : followStatus === "pending" ? (
                    <Clock size={12} aria-hidden="true" />
                  ) : (
                    <Plus size={12} aria-hidden="true" />
                  )}
                  <span>
                    {followStatus === "accepted"
                      ? "Following"
                      : followStatus === "pending"
                        ? "Requested"
                        : "Follow"}
                  </span>
                </button>
              )}
            </div>

            {morePosts.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    More from @{authorName}
                  </h2>
                  <Link
                    to={`/${encodeURIComponent(authorName)}`}
                    className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle no-underline transition-colors hover:text-ink"
                  >
                    View all →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 lg:gap-2.5">
                  {morePosts.map((item) => (
                    <Link
                      key={item._id}
                      to={`/post/${encodeURIComponent(item._id)}`}
                      className="group relative aspect-square overflow-hidden rounded-xl bg-surface ring-1 ring-line"
                    >
                      <img
                        src={getOptimizedImageUrl(item.image, { width: 480, quality: 75 })}
                        alt={item.caption || `Shot by ${authorName}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </main>
  );
};

export default PostDetail;

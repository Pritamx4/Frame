import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Heart } from "lucide-react";
import CaptionEditor from "./CaptionEditor";
import PostOwnerMenu from "./PostOwnerMenu";
import PostLightbox from "./PostLightbox";
import AuthorAvatar from "../ui/AuthorAvatar";
import usePostEngagement from "../../hooks/usePostEngagement";
import { getOptimizedImageUrl } from "../../utils/image";

const PostCard = ({
  post,
  index = 0,
  variant = "feed",
  isOwnPost,
  showAuthorBadge = false,
  menuOpenId,
  updatePostId,
  updatedCaptions,
  setUpdatedCaptions,
  setUpdatePostId,
  setMenuOpenId,
  onUpdate,
  onDelete,
  onEngagementChange,
  onOpenPreview,
  getAuthorName,
  getAuthorInitial,
}) => {
  const isProfileCard = variant === "profile";
  const [aspectRatio, setAspectRatio] = useState(1);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [heartPopKey, setHeartPopKey] = useState(0);
  const engagement = usePostEngagement(post, { onChange: onEngagementChange });
  const handleDoubleLike = (event) => {
    event.stopPropagation();
    setHeartPopKey((prev) => prev + 1);
    if (!engagement.isLiked && !engagement.likeBusy) {
      engagement.toggleLike(event);
    }
  };
  const handleCardClick = () => {
    if (onOpenPreview) {
      onOpenPreview(post._id);
    } else {
      setIsPreviewOpen(true);
    }
  };
  const isFeatured = index % 7 === 0 && aspectRatio > 0.9 && aspectRatio < 1.1;
  const spanClassName =
    aspectRatio >= 1.55
      ? "col-span-2 row-span-1"
      : aspectRatio <= 0.72
        ? "col-span-1 row-span-2"
        : isFeatured
          ? "col-span-1 row-span-1 md:col-span-2 md:row-span-2"
          : "col-span-1 row-span-1";

  const handleImageLoad = (event) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setAspectRatio(naturalWidth / naturalHeight);
    }
  };

  const thumbnailUrl = getOptimizedImageUrl(post.image, { width: 640, quality: 75 });

  if (isProfileCard) {
    const resolvedAuthorName = showAuthorBadge ? getAuthorName?.(post.author) : undefined;

    return (
      <div
        onClick={handleCardClick}
        className="group relative mb-2 break-inside-avoid cursor-pointer sm:mb-3"
      >
        <div className="relative overflow-hidden rounded-xl bg-surface ring-1 ring-line sm:rounded-2xl">
          <img
            src={thumbnailUrl}
            alt={post.caption || "User post"}
            className="block h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />

          <div
            className={`pointer-events-none absolute inset-0 bg-black/20 opacity-0 transition-opacity duration-200 ${
              updatePostId === post._id ? "opacity-0" : "group-hover:opacity-100"
            }`}
          />

          {engagement.likesCount > 0 && updatePostId !== post._id && (
            <div className="pointer-events-none absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
              <Heart
                size={11}
                className={engagement.isLiked ? "fill-rose-500 text-rose-500" : "text-white"}
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] tabular-nums">{engagement.likesCount}</span>
            </div>
          )}

          {post.caption && updatePostId !== post._id && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/30 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <p className="line-clamp-2 text-xs font-medium text-white">{post.caption}</p>
            </div>
          )}

          <CaptionEditor
            post={post}
            isOwnPost={isOwnPost}
            updatePostId={updatePostId}
            updatedCaptions={updatedCaptions}
            setUpdatedCaptions={setUpdatedCaptions}
            setUpdatePostId={setUpdatePostId}
            onUpdate={onUpdate}
          />
        </div>

        <PostOwnerMenu
          post={post}
          isOwnPost={isOwnPost}
          menuOpenId={menuOpenId}
          setMenuOpenId={setMenuOpenId}
          setUpdatePostId={setUpdatePostId}
          setUpdatedCaptions={setUpdatedCaptions}
          onDelete={onDelete}
        />

        {!onOpenPreview && (
          <PostLightbox
            post={post}
            isOpen={isPreviewOpen}
            onClose={() => setIsPreviewOpen(false)}
            authorName={resolvedAuthorName}
            engagement={engagement}
          />
        )}
      </div>
    );
  }

  return (
    <div
      onClick={handleCardClick}
      onDoubleClick={handleDoubleLike}
      className={`group relative mb-2 break-inside-avoid cursor-pointer overflow-hidden border border-line bg-bg sm:mb-3 md:mb-0 md:h-full md:w-full ${spanClassName}`}
    >
      <img
        src={thumbnailUrl}
        alt={post.caption || "Post"}
        className="block h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] md:h-full"
        onLoad={handleImageLoad}
        loading="lazy"
      />

      {heartPopKey > 0 && (
        <div
          key={heartPopKey}
          onAnimationEnd={() => setHeartPopKey(0)}
          className="animate-heart-pop pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          <Heart
            size={64}
            className="fill-rose-500 text-rose-500 drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          />
        </div>
      )}

      {/* Top-left creator link (hover only on desktop, pure photo by default) */}
      <Link
        to={`/${encodeURIComponent(getAuthorName(post.author))}`}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-2.5 left-2.5 z-10 hidden items-center gap-1.5 rounded-full bg-black/55 py-1 pr-2.5 pl-1 text-white no-underline opacity-0 backdrop-blur-md transition-opacity duration-200 hover:bg-black/75 md:flex md:group-hover:opacity-100"
      >
        <AuthorAvatar
          author={post.author}
          name={getAuthorName(post.author)}
          initial={getAuthorInitial(post.author)}
          className="h-5 w-5 text-[9px]"
        />
        <span className="font-mono text-[10px] font-normal tracking-[0.03em] text-white/90">
          {getAuthorName(post.author)}
        </span>
      </Link>

      {/* Bottom hover overlay: caption + like/save actions */}
      {updatePostId !== post._id && (
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${
            engagement.isLiked || engagement.isSaved ? "opacity-100" : ""
          }`}
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 65%, transparent 100%)",
          }}
        >
          {post.caption ? (
            <p className="line-clamp-2 min-w-0 flex-1 text-xs leading-[1.4] font-medium text-white">
              {post.caption}
            </p>
          ) : (
            <span />
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto flex shrink-0 items-center gap-1"
          >
            <button
              type="button"
              disabled={engagement.likeBusy}
              onClick={engagement.toggleLike}
              aria-label={engagement.isLiked ? "Unlike post" : "Like post"}
              aria-pressed={engagement.isLiked}
              className="flex h-7 items-center gap-1 rounded-full bg-black/55 px-2 text-white backdrop-blur-md transition-colors hover:bg-black/80 active:scale-95 disabled:opacity-60"
            >
              <Heart
                size={13}
                className={engagement.isLiked ? "fill-rose-500 text-rose-500" : "text-white"}
                aria-hidden="true"
              />
              {engagement.likesCount > 0 && (
                <span className="font-mono text-[10px] tabular-nums">{engagement.likesCount}</span>
              )}
            </button>

            <button
              type="button"
              disabled={engagement.saveBusy}
              onClick={engagement.toggleSave}
              aria-label={engagement.isSaved ? "Remove from saved" : "Save post"}
              aria-pressed={engagement.isSaved}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition-colors hover:bg-black/80 active:scale-95 disabled:opacity-60"
            >
              <Bookmark
                size={13}
                className={engagement.isSaved ? "fill-white text-white" : "text-white"}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      )}

      {/* Edit caption inline */}
      <CaptionEditor
        post={post}
        isOwnPost={isOwnPost}
        updatePostId={updatePostId}
        updatedCaptions={updatedCaptions}
        setUpdatedCaptions={setUpdatedCaptions}
        setUpdatePostId={setUpdatePostId}
        onUpdate={onUpdate}
      />

      <PostOwnerMenu
        post={post}
        isOwnPost={isOwnPost}
        menuOpenId={menuOpenId}
        setMenuOpenId={setMenuOpenId}
        setUpdatePostId={setUpdatePostId}
        setUpdatedCaptions={setUpdatedCaptions}
        onDelete={onDelete}
      />

      {!onOpenPreview && (
        <PostLightbox
          post={post}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          authorName={getAuthorName?.(post.author)}
          engagement={engagement}
        />
      )}
    </div>
  );
};

export default PostCard;

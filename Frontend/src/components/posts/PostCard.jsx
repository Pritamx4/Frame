import { useState } from "react";
import CaptionEditor from "./CaptionEditor";
import PostOwnerMenu from "./PostOwnerMenu";
import PostLightbox from "./PostLightbox";
import AuthorAvatar from "../ui/AuthorAvatar";

const PostCard = ({
  post,
  index = 0,
  variant = "feed",
  isOwnPost,
  menuOpenId,
  updatePostId,
  updatedCaptions,
  setUpdatedCaptions,
  setUpdatePostId,
  setMenuOpenId,
  onUpdate,
  onDelete,
  getAuthorName,
  getAuthorInitial,
}) => {
  const isProfileCard = variant === "profile";
  const [aspectRatio, setAspectRatio] = useState(1);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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

  if (isProfileCard) {
    return (
      <div
        onClick={() => setIsPreviewOpen(true)}
        className="group relative mb-2 break-inside-avoid cursor-pointer sm:mb-3"
      >
        <div className="relative overflow-hidden rounded-xl bg-surface ring-1 ring-white/10 sm:rounded-2xl">
          <img
            src={post.image}
            alt={post.caption || "User post"}
            className="block h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />

          <div
            className={`pointer-events-none absolute inset-0 bg-black/20 opacity-0 transition-opacity duration-200 ${
              updatePostId === post._id ? "opacity-0" : "group-hover:opacity-100"
            }`}
          />

          {post.caption && updatePostId !== post._id && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/30 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <p className="line-clamp-2 text-xs font-medium text-ink">{post.caption}</p>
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

        <PostLightbox
          post={post}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      </div>
    );
  }

  return (
    <div
      onClick={() => setIsPreviewOpen(true)}
      className={`group relative mb-2 break-inside-avoid cursor-pointer overflow-hidden border border-line bg-bg sm:mb-3 md:mb-0 md:h-full md:w-full ${spanClassName}`}
    >
      <img
        src={post.image}
        alt={post.caption || "Post"}
        className="block h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] md:h-full"
        onLoad={handleImageLoad}
        loading="lazy"
      />

      <div className="pointer-events-none absolute top-2 left-2 z-10 flex items-center gap-[5px] border border-white/10 bg-bg/72 px-2 py-[3px] backdrop-blur-[6px]">
        <AuthorAvatar
          author={post.author}
          name={getAuthorName(post.author)}
          initial={getAuthorInitial(post.author)}
          className="h-3.5 w-3.5 text-[8px]"
        />
        <span className="font-mono text-[9px] tracking-[0.04em] text-[#D4D4D4]">
          @{getAuthorName(post.author)}
        </span>
      </div>

      {/* Caption & details overlay (hover) */}
      {updatePostId !== post._id && (
        <div
          className="pointer-events-none absolute inset-0 flex flex-col justify-end p-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)",
          }}
        >
          {post.caption && (
            <p className="mb-1 line-clamp-2 text-xs leading-[1.4] font-medium text-ink">
              {post.caption}
            </p>
          )}
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="font-mono text-[9px] text-muted">Captured by</span>
            <span className="font-mono text-[10px] font-semibold text-ink">
              @{getAuthorName(post.author)}
            </span>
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

      <PostLightbox
        post={post}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        authorName={getAuthorName?.(post.author)}
      />
    </div>
  );
};

export default PostCard;

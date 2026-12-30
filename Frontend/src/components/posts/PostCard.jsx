import { useState } from "react";
import CaptionEditor from "./CaptionEditor";
import PostOwnerMenu from "./PostOwnerMenu";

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
      <div className="group relative mb-3 break-inside-avoid sm:mb-4">
        <div className="relative overflow-hidden rounded-2xl bg-[#111111] ring-1 ring-white/10">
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
              <p className="line-clamp-2 text-xs font-medium text-[#EDEDED]">{post.caption}</p>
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
      </div>
    );
  }

  return (
    <div
      className={
        isProfileCard
          ? "group relative aspect-4/5 overflow-hidden border border-[#222222] bg-[#0A0A0A]"
          : `group relative h-full w-full cursor-pointer overflow-hidden border border-[#222222] bg-[#0A0A0A] ${spanClassName}`
      }
      onMouseEnter={(e) => {
        if (!isProfileCard) {
          const overlay = e.currentTarget.querySelector(".caption-overlay");
          if (overlay) overlay.style.opacity = "1";
        }
      }}
      onMouseLeave={(e) => {
        if (!isProfileCard) {
          const overlay = e.currentTarget.querySelector(".caption-overlay");
          if (overlay) overlay.style.opacity = "0";
        }
      }}
    >
      <img
        src={post.image}
        alt={post.caption || (isProfileCard ? "User post" : "Post")}
        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]${
          isProfileCard ? " object-center" : ""
        }`}
        onLoad={isProfileCard ? undefined : handleImageLoad}
        loading={isProfileCard ? undefined : "lazy"}
      />

      {!isProfileCard && (
        <div
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "3px 8px",
            backgroundColor: "rgba(10, 10, 10, 0.72)",
            backdropFilter: "blur(6px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: 0,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#222222",
              border: "1px solid #333333",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 8,
              fontWeight: 700,
              textTransform: "uppercase",
              color: "#EDEDED",
            }}
          >
            {getAuthorInitial(post.author)}
          </span>
          <span
            style={{
              fontSize: 9,
              fontFamily: "monospace",
              color: "#D4D4D4",
              letterSpacing: "0.04em",
            }}
          >
            @{getAuthorName(post.author)}
          </span>
        </div>
      )}

      {/* Caption & details overlay (hover) */}
      {!isProfileCard && updatePostId !== post._id && (
        <div
          className="caption-overlay"
          style={{
            position: "absolute",
            inset: "0 0 0 0",
            background:
              "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.2) 55%, transparent 100%)",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            opacity: 0,
            transition: "opacity 0.2s ease",
            pointerEvents: "none",
          }}
        >
          {post.caption && (
            <p
              style={{
                fontSize: 12,
                color: "#EDEDED",
                lineHeight: 1.4,
                margin: "0 0 4px",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                fontWeight: 500,
              }}
            >
              {post.caption}
            </p>
          )}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              marginTop: 2,
            }}
          >
            <span
              style={{
                fontSize: 9,
                fontFamily: "monospace",
                color: "#888888",
              }}
            >
              Captured by
            </span>
            <span
              style={{
                fontSize: 10,
                fontFamily: "monospace",
                color: "#EDEDED",
                fontWeight: 600,
              }}
            >
              @{getAuthorName(post.author)}
            </span>
          </div>
        </div>
      )}

      {isProfileCard && post.caption && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/20 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <p className="line-clamp-2 text-xs text-[#EDEDED]">{post.caption}</p>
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
    </div>
  );
};

export default PostCard;

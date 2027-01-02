import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Lock, Plus } from "lucide-react";
import EmptyStateCanvas from "../illustrations/EmptyStateCanvas";
import SavedEmptyState from "../illustrations/SavedEmptyState";
import { EmptyContactSheetIcon } from "../illustrations/EmptyStateIcons";
import MasonrySkeleton from "../ui/MasonrySkeleton";
import PostCard from "../posts/PostCard";
import PostLightbox from "../posts/PostLightbox";

const getAuthorName = (author) => {
  if (!author) return "curator";
  if (typeof author === "string") return author;
  return author.username || author.name || "curator";
};

const getAuthorInitial = (author) => {
  const name = getAuthorName(author);
  return name ? name.charAt(0).toUpperCase() : "C";
};

const ProfilePosts = ({
  posts,
  savedPosts = [],
  savedLoading = false,
  savedCount = 0,
  activeTab = "posts",
  onTabChange,
  postsLoading,
  isMobileEmpty,
  isOwnProfile,
  isPrivateProfile = false,
  isFollowing = false,
  postsCount = posts.length,
  menuOpenId,
  updatePostId,
  updatedCaptions,
  setUpdatedCaptions,
  setUpdatePostId,
  setMenuOpenId,
  onUpdate,
  onDelete,
  onEngagementChange,
}) => {
  const [activePostId, setActivePostId] = useState(null);
  const isSavedTab = isOwnProfile && activeTab === "saved";
  const showLockedState = !isOwnProfile && isPrivateProfile && !isFollowing;
  const headerCount = showLockedState ? postsCount : posts.length;
  const visiblePosts = isSavedTab ? savedPosts : posts;
  const isLoading = isSavedTab ? savedLoading : postsLoading;
  const activeIndex = activePostId
    ? visiblePosts.findIndex((item) => item._id === activePostId)
    : -1;
  const activePost = activeIndex >= 0 ? visiblePosts[activeIndex] : null;
  const prevPost = activeIndex > 0 ? visiblePosts[activeIndex - 1] : null;
  const nextPost =
    activeIndex >= 0 && activeIndex < visiblePosts.length - 1
      ? visiblePosts[activeIndex + 1]
      : null;

  return (
    <div
      className={`mt-3 w-full md:mt-8 ${
        isMobileEmpty ? "flex min-h-0 flex-1 flex-col md:block md:flex-none" : ""
      }`}
    >
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        {isOwnProfile ? (
          <div className="flex items-center gap-5" role="tablist" aria-label="Profile collections">
            <button
              type="button"
              role="tab"
              aria-selected={!isSavedTab}
              onClick={() => onTabChange?.("posts")}
              className={`relative flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                !isSavedTab ? "font-semibold text-ink" : "text-muted hover:text-ink"
              }`}
            >
              <span>POSTS · {headerCount}</span>
              {!isSavedTab && (
                <span className="absolute -bottom-[13px] inset-x-0 h-[1.5px] bg-ink" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={isSavedTab}
              onClick={() => onTabChange?.("saved")}
              className={`relative flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                isSavedTab ? "font-semibold text-ink" : "text-muted hover:text-ink"
              }`}
            >
              <Bookmark size={11} aria-hidden="true" />
              <span>SAVED · {savedCount}</span>
              {isSavedTab && (
                <span className="absolute -bottom-[13px] inset-x-0 h-[1.5px] bg-ink" />
              )}
            </button>
          </div>
        ) : (
          <h2 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {showLockedState && <Lock size={11} aria-hidden="true" />}
            <span>POSTS · {headerCount}</span>
          </h2>
        )}

        {isOwnProfile && !isSavedTab && !postsLoading && posts.length > 0 && (
          <Link
            to="/create"
            state={{ from: "/profile" }}
            className="hidden h-9 items-center justify-center gap-1.5 rounded-xl bg-ink px-4 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-bg no-underline transition-all duration-150 hover:bg-ink/85 active:scale-95 md:inline-flex"
          >
            <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
            <span>Create</span>
          </Link>
        )}
      </div>

      {isLoading ? (
        <MasonrySkeleton variant="profile" />
      ) : !isSavedTab && showLockedState ? (
        <div
          className={`w-full ${
            isMobileEmpty
              ? "flex min-h-75 flex-1 flex-col sm:min-h-85 md:h-64 md:min-h-0 md:flex-none"
              : "h-28 md:h-64"
          }`}
        >
          <EmptyStateCanvas
            fullBleed
            className="min-h-75 flex-1 py-10 px-6 sm:min-h-85 md:min-h-0 md:py-6 md:px-5"
            eyebrow="PRIVATE PROFILE"
            title="This account is private"
            description="Follow this creator to see their shots."
            icon={<Lock size={48} strokeWidth={1.3} aria-hidden="true" />}
          />
        </div>
      ) : visiblePosts.length === 0 ? (
        <div
          className={`w-full ${
            isMobileEmpty
              ? "flex min-h-75 flex-1 w-full flex-col sm:min-h-85 md:h-64 md:min-h-0 md:flex-none"
              : "h-28 md:h-64"
          }`}
        >
          {isSavedTab ? (
            <SavedEmptyState className="min-h-75 flex-1 py-10 px-6 sm:min-h-85 md:min-h-0 md:py-6 md:px-5" />
          ) : (
            <EmptyStateCanvas
              fullBleed
              className="min-h-75 flex-1 py-10 px-6 sm:min-h-85 md:min-h-0 md:py-6 md:px-5"
              title={isOwnProfile ? "No shots yet" : "Nothing here yet"}
              description={
                isOwnProfile
                  ? "Upload your first frame to start building your feed."
                  : "This creator hasn’t shared any shots yet."
              }
              action={isOwnProfile ? { label: "+ CREATE POST", to: "/create" } : undefined}
              icon={<EmptyContactSheetIcon />}
            />
          )}
        </div>
      ) : (
        <div className="columns-3 gap-2 sm:gap-3 md:columns-[200px] lg:columns-[220px]">
          {visiblePosts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              variant="profile"
              isOwnPost={!isSavedTab && isOwnProfile}
              showAuthorBadge={isSavedTab}
              menuOpenId={menuOpenId}
              updatePostId={updatePostId}
              updatedCaptions={updatedCaptions}
              setUpdatedCaptions={setUpdatedCaptions}
              setUpdatePostId={setUpdatePostId}
              setMenuOpenId={setMenuOpenId}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onEngagementChange={onEngagementChange}
              onOpenPreview={setActivePostId}
              getAuthorName={getAuthorName}
              getAuthorInitial={getAuthorInitial}
            />
          ))}
        </div>
      )}

      <PostLightbox
        post={activePost}
        isOpen={Boolean(activePost)}
        onClose={() => setActivePostId(null)}
        authorName={isSavedTab && activePost ? getAuthorName(activePost.author) : undefined}
        onEngagementChange={onEngagementChange}
        hasPrev={Boolean(prevPost)}
        hasNext={Boolean(nextPost)}
        onPrev={() => prevPost && setActivePostId(prevPost._id)}
        onNext={() => nextPost && setActivePostId(nextPost._id)}
        prevImage={prevPost?.image}
        nextImage={nextPost?.image}
        positionLabel={activeIndex >= 0 ? `${activeIndex + 1} / ${visiblePosts.length}` : undefined}
      />
    </div>
  );
};

export default ProfilePosts;

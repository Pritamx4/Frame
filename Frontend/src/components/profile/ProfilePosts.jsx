import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import EmptyStateCanvas from "../illustrations/EmptyStateCanvas";
import { EmptyContactSheetIcon } from "../illustrations/EmptyStateIcons";
import Loading from "../ui/Loading";
import PostCard from "../posts/PostCard";

const ProfilePosts = ({
  posts,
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
}) => {
  const showLockedState = !isOwnProfile && isPrivateProfile && !isFollowing;
  const headerCount = showLockedState ? postsCount : posts.length;

  return (
    <div
      className={`mt-3 w-full md:mt-8 ${
        isMobileEmpty ? "flex min-h-0 flex-1 flex-col md:block md:flex-none" : ""
      }`}
    >
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        <h2 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {showLockedState && <Lock size={11} aria-hidden="true" />}
          <span>POSTS · {headerCount}</span>
        </h2>
        {isOwnProfile && !postsLoading && posts.length > 0 && (
          <Link
            to="/create"
            state={{ from: "/profile" }}
            className="hidden h-11 items-center justify-center rounded-2xl bg-red-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-red-500 md:inline-flex"
          >
            Create
          </Link>
        )}
      </div>

      {postsLoading ? (
        <Loading />
      ) : showLockedState ? (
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
            description="Follow this creator to see their shots once follow requests are available."
            icon={<Lock size={48} strokeWidth={1.3} aria-hidden="true" />}
          />
        </div>
      ) : posts.length === 0 ? (
        <div
          className={`w-full ${
            isMobileEmpty
              ? "flex min-h-75 flex-1 w-full flex-col sm:min-h-85 md:h-64 md:min-h-0 md:flex-none"
              : "h-28 md:h-64"
          }`}
        >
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
        </div>
      ) : (
        <div className="columns-3 gap-2 sm:gap-3 md:columns-[200px] lg:columns-[220px]">
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              variant="profile"
              isOwnPost={isOwnProfile}
              menuOpenId={menuOpenId}
              updatePostId={updatePostId}
              updatedCaptions={updatedCaptions}
              setUpdatedCaptions={setUpdatedCaptions}
              setUpdatePostId={setUpdatePostId}
              setMenuOpenId={setMenuOpenId}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfilePosts;

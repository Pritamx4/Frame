import { Link } from "react-router-dom";
import EmptyStateCanvas from "../illustrations/EmptyStateCanvas";
import { EmptyContactSheetIcon } from "../illustrations/EmptyStateIcons";
import Loading from "../ui/Loading";
import PostCard from "../posts/PostCard";

const ProfilePosts = ({
  posts,
  postsLoading,
  isMobileEmpty,
  isOwnProfile,
  menuOpenId,
  updatePostId,
  updatedCaptions,
  setUpdatedCaptions,
  setUpdatePostId,
  setMenuOpenId,
  onUpdate,
  onDelete,
}) => (
  <div
    className={`mt-3 w-full md:mt-8 ${
      isMobileEmpty ? "flex min-h-0 flex-1 flex-col md:block md:flex-none" : ""
    }`}
  >
    <div className="mb-4 flex items-center justify-between border-b border-[#222222] pb-3">
      <h2 className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#777777]">
        POSTS · {posts.length}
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
      <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4 xl:columns-5">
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

export default ProfilePosts;

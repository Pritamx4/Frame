import EmptyStateCanvas from "../illustrations/EmptyStateCanvas";
import Loading from "../Loading";
import PostCard from "../posts/PostCard";

const ProfilePosts = ({
  posts,
  postsLoading,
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
  <div className="w-full mt-8">
    <div className="mb-4 flex items-center border-b border-[#222222] pb-3">
      <h2 className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#777777]">
        POSTS · {posts.length}
      </h2>
    </div>

    {postsLoading ? (
      <Loading />
    ) : posts.length === 0 ? (
      <div className="h-64 w-full">
        <EmptyStateCanvas
          title={isOwnProfile ? "No shots yet" : "Nothing here yet"}
          description={
            isOwnProfile
              ? "Upload your first frame to start building your feed."
              : "This creator hasn’t shared any shots yet."
          }
          action={isOwnProfile ? { label: "+ CREATE POST", to: "/create" } : undefined}
          icon={
            <svg
              className="h-10 w-10"
              viewBox="0 0 48 48"
              fill="none"
              stroke="#EDEDED"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
              aria-hidden="true"
            >
              <rect x="5" y="5" width="17" height="17" strokeDasharray="2 2" />
              <rect x="26" y="5" width="17" height="17" strokeDasharray="2 2" />
              <rect x="5" y="26" width="17" height="17" strokeDasharray="2 2" />
              <rect x="26" y="26" width="17" height="17" strokeDasharray="2 2" />
              <circle cx="13.5" cy="13.5" r="2" stroke="#555555" />
              <circle cx="34.5" cy="13.5" r="2" stroke="#555555" />
              <circle cx="13.5" cy="34.5" r="2" stroke="#555555" />
              <circle cx="34.5" cy="34.5" r="2" stroke="#555555" />
            </svg>
          }
        />
      </div>
    ) : (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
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

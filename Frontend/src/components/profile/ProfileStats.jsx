const ProfileStats = ({ profile, onOpenFollowList }) => {
  const postsCount = profile.postsCount || 0;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      <div className="flex items-center gap-1.5">
        <p className="font-semibold tabular-nums text-ink">{postsCount}</p>
        <p className="text-muted">{postsCount === 1 ? "post" : "posts"}</p>
      </div>
      <button
        type="button"
        onClick={() => onOpenFollowList?.("followers")}
        className="group flex items-center gap-1.5 border-none bg-transparent p-0 transition-opacity hover:opacity-80"
      >
        <span className="font-semibold tabular-nums text-ink">{profile.followers || 0}</span>
        <span className="text-muted transition-colors group-hover:text-ink">followers</span>
      </button>
      <button
        type="button"
        onClick={() => onOpenFollowList?.("following")}
        className="group flex items-center gap-1.5 border-none bg-transparent p-0 transition-opacity hover:opacity-80"
      >
        <span className="font-semibold tabular-nums text-ink">{profile.following || 0}</span>
        <span className="text-muted transition-colors group-hover:text-ink">following</span>
      </button>
    </div>
  );
};

export default ProfileStats;

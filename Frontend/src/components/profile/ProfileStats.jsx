const ProfileStats = ({ profile }) => {
  const postsCount = profile.postsCount || 0;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      <div className="flex items-center gap-1.5">
        <p className="font-semibold tabular-nums text-ink">{postsCount}</p>
        <p className="text-muted">{postsCount === 1 ? "post" : "posts"}</p>
      </div>
      <div className="flex items-center gap-1.5">
        <p className="font-semibold tabular-nums text-ink">{profile.followers || 0}</p>
        <p className="text-muted">followers</p>
      </div>
      <div className="flex items-center gap-1.5">
        <p className="font-semibold tabular-nums text-ink">{profile.following || 0}</p>
        <p className="text-muted">following</p>
      </div>
    </div>
  );
};

export default ProfileStats;

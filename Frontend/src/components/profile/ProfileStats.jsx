const ProfileStats = ({ profile }) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
    <div className="flex items-center gap-1.5">
      <p className="font-semibold text-ink">{profile.postsCount || 0}</p>
      <p className="text-muted">posts</p>
    </div>
    <div className="flex items-center gap-1.5">
      <p className="font-semibold text-ink">{profile.followers || 0}</p>
      <p className="text-muted">followers</p>
    </div>
    <div className="flex items-center gap-1.5">
      <p className="font-semibold text-ink">{profile.following || 0}</p>
      <p className="text-muted">following</p>
    </div>
  </div>
);

export default ProfileStats;

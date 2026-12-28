const ProfileStats = ({ profile }) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
    <div className="flex items-center gap-1.5">
      <p className="font-semibold text-[#ededed]">{profile.postsCount || 0}</p>
      <p className="text-[#888888]">posts</p>
    </div>
    <div className="flex items-center gap-1.5">
      <p className="font-semibold text-[#ededed]">{profile.followers || 0}</p>
      <p className="text-[#888888]">followers</p>
    </div>
    <div className="flex items-center gap-1.5">
      <p className="font-semibold text-[#ededed]">{profile.following || 0}</p>
      <p className="text-[#888888]">following</p>
    </div>
  </div>
);

export default ProfileStats;

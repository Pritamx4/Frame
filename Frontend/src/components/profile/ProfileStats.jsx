const ProfileStats = ({ profile }) => (
  <div className="flex h-16 lg:h-20 w-full max-w-100 items-center rounded-2xl border border-white/20 bg-white/6 md:mt-16 md:w-100 md:justify-end">
    <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
      <p className="text-xl font-bold leading-none text-[#3b9b8f]">{profile.postsCount || 0}</p>
      <p className="mt-2 text-sm leading-none text-white/70">Posts</p>
    </div>
    <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
      <p className="text-xl font-bold leading-none text-[#3b9b8f]">{profile.followers || 0}</p>
      <p className="mt-2 text-sm leading-none text-white/70">Followers</p>
    </div>
    <div className="flex h-12 flex-1 flex-col items-center justify-center">
      <p className="text-xl font-bold leading-none text-[#3b9b8f]">{profile.following || 0}</p>
      <p className="mt-2 text-sm leading-none text-white/70">Following</p>
    </div>
  </div>
);

export default ProfileStats;

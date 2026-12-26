import ProfileStats from "./ProfileStats";

const ProfileDetails = ({ user, profile, onShare }) => (
  <>
    <div className="flex justify-end gap-4 py-4">
      <button
        onClick={() => alert("Follow clicked")}
        className="flex h-12 w-24 items-center justify-center rounded-full border-2 border-white text-white"
      >
        Follow
      </button>
      <button
        onClick={onShare}
        className="flex h-12 w-24 items-center justify-center rounded-full border-2 border-white text-white"
      >
        Share
      </button>
    </div>

    <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-start md:justify-between ">
      <div className="min-w-0 md:w-1/2">
        <h1 className="text-3xl font-bold">{profile.nickname || user.username}</h1>
        <p className="mt-1 font-semibold text-gray-600">@{user.username || "Unknown"}</p>
        <p className="mt-4">{profile.bio || "No bio available."}</p>
        <p className="mt-2 text-gray-600">
          {profile.location || "No location available."} ·{" "}
          {profile.skills?.length ? profile.skills.join(", ") : "No skills available."}
        </p>
      </div>

      <ProfileStats profile={profile} />
    </div>
  </>
);

export default ProfileDetails;

import ProfileStats from "./ProfileStats";
import { MapPin, Share2, Tags, Plus } from "lucide-react";

const ProfileDetails = ({ user, profile, onShare }) => (
  <>
    <div className="flex justify-end gap-4 py-4">
      <button
        onClick={() => alert("Follow clicked")}
        className="flex h-9 min-w-24 shrink-0 items-center justify-center gap-1.5 rounded-full border-2 border-white px-3 text-sm font-medium text-white lg:h-12 lg:w-28 lg:gap-2 lg:px-0 lg:text-base"
      >
        <Plus size={18} aria-hidden="true" />
        Follow
      </button>
      <button
        onClick={onShare}
        className="flex h-9 w-9 lg:h-12 lg:w-12 items-center justify-center rounded-full border-2 border-white text-white"
        title="Share profile"
        aria-label="Share profile"
      >
        <Share2 size={18} />
      </button>
    </div>

    <div className="lg:mt-8 flex flex-col gap-4 lg:gap-8 md:flex-row md:items-start md:justify-between ">
      <div className="min-w-0 md:w-1/2">
        <h1 className="text-3xl font-bold">{profile.nickname || user.username}</h1>
        <p className="mt-1 font-semibold text-gray-600">@{user.username || "Unknown"}</p>
        <p className="mt-2 lg:mt-4">{profile.bio || "No bio available."}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-gray-600">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={14} aria-hidden="true" />
            {profile.location || "No location available."}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Tags size={14} aria-hidden="true" />
            {profile.skills?.length ? profile.skills.join(", ") : "No skills available."}
          </span>
        </div>
      </div>
      <ProfileStats profile={profile} />
    </div>
  </>
);

export default ProfileDetails;

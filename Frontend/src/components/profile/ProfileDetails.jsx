import ProfileStats from "./ProfileStats";
import { LogOut, MapPin, PencilLineIcon, Plus, Tags } from "lucide-react";

const ProfileDetails = ({ user, profile, isOwnProfile, onEditProfile, onLogout }) => (
  <div className="flex min-w-0 flex-col gap-5">
    <div className="flex min-w-0 items-center gap-4 sm:gap-5">
      <img
        src={profile.avatar}
        alt="Profile"
        className="h-20 w-20 shrink-0 rounded-full border-4 border-[#0a0a0a] object-cover ring-1 ring-white/15 sm:h-24 sm:w-24 lg:h-28 lg:w-28"
      />
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-bold sm:text-3xl">
          {profile.nickname || user.username}
        </h1>
        <p className="mt-1 truncate text-sm text-[#888888] sm:text-base">
          @{user.username || "Unknown"}
        </p>
      </div>
    </div>

    <ProfileStats profile={profile} />

    <p className="max-w-2xl text-base leading-relaxed text-[#ededed] sm:text-lg">
      {profile.bio || "No bio available."}
    </p>

    {(profile.location || profile.skills?.length > 0) && (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#888888]">
        {profile.location && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={15} aria-hidden="true" />
            {profile.location}
          </span>
        )}
        {profile.skills?.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <Tags size={15} aria-hidden="true" />
            {profile.skills.join(", ")}
          </span>
        )}
      </div>
    )}

    <div className="flex flex-wrap gap-3 pt-1">
      <button
        onClick={isOwnProfile ? onEditProfile : () => alert("Follow clicked")}
        className="flex h-11 min-w-28 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#ededed] px-5 text-sm font-semibold text-[#0a0a0a] transition-colors hover:bg-white"
      >
        {isOwnProfile ? (
          <PencilLineIcon size={18} aria-hidden="true" />
        ) : (
          <Plus size={18} aria-hidden="true" />
        )}
        {isOwnProfile ? "Edit profile" : "Follow"}
      </button>
      {isOwnProfile && (
        <button
          type="button"
          onClick={onLogout}
          className="flex h-11 min-w-28 shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#3a2525] bg-[#141010] px-5 text-sm font-semibold text-[#fca5a5] transition-colors hover:border-[#7f1d1d] hover:bg-[#1c1111] hover:text-[#fecaca] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
        >
          <LogOut size={18} aria-hidden="true" />
          Log out
        </button>
      )}
    </div>
  </div>
);

export default ProfileDetails;

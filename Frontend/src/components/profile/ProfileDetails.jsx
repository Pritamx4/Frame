import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, PencilLineIcon, Plus, Tags } from "lucide-react";
import ProfileStats from "./ProfileStats";

const ProfileDetails = ({ user, profile, isOwnProfile, onEditProfile }) => {
  const navigate = useNavigate();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const displayName = profile.nickname || user.username || "User";
  const hasAvatar = Boolean(profile.avatar) && failedAvatarUrl !== profile.avatar;

  return (
    <div className="flex min-w-0 flex-col gap-5 px-4 pb-4 lg:px-0">
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        {hasAvatar ? (
          <img
            src={profile.avatar}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setFailedAvatarUrl(profile.avatar)}
            className="h-16 w-16 shrink-0 rounded-full bg-surface-2 object-cover object-center ring-1 ring-line sm:h-20 sm:w-20 lg:h-24 lg:w-24"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-surface-2 text-lg font-semibold uppercase text-ink ring-1 ring-line sm:h-20 sm:w-20 sm:text-xl lg:h-24 lg:w-24 lg:text-2xl">
            {displayName.slice(0, 2)}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
            {displayName}
          </h1>
          {user.username && (
            <p className="mt-0.5 truncate text-xs font-normal text-muted sm:text-sm">
              {user.username}
            </p>
          )}
        </div>
      </div>

      <ProfileStats profile={profile} />

      {(profile.bio || isOwnProfile) && (
        <p
          className={`max-w-2xl whitespace-pre-line text-base leading-relaxed sm:text-lg ${
            profile.bio ? "text-ink" : "text-subtle"
          }`}
        >
          {profile.bio || "No bio yet."}
        </p>
      )}

      {((profile.showLocation !== false && profile.location) || profile.skills?.length > 0) && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
          {profile.showLocation !== false && profile.location && (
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
          type="button"
          onClick={
            isOwnProfile
              ? onEditProfile
              : () => {
                  if (!isLoggedIn) {
                    navigate("/auth?tab=login");
                    return;
                  }
                  alert("Follow clicked");
                }
          }
          className="flex h-11 min-w-28 shrink-0 items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-semibold text-bg transition-colors hover:bg-ink/85"
        >
          {isOwnProfile ? (
            <PencilLineIcon size={18} aria-hidden="true" />
          ) : (
            <Plus size={18} aria-hidden="true" />
          )}
          {isOwnProfile ? "Edit profile" : "Follow"}
        </button>
      </div>
    </div>
  );
};

export default ProfileDetails;

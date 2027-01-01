import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Clock, MapPin, PencilLineIcon, Plus, Tags } from "lucide-react";
import ProfileStats from "./ProfileStats";

const ProfileDetails = ({
  user,
  profile,
  isOwnProfile,
  onEditProfile,
  isFollowing,
  followStatus = isFollowing ? "accepted" : "none",
  followLoading,
  onToggleFollow,
  onOpenFollowList,
}) => {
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

      <ProfileStats profile={profile} onOpenFollowList={onOpenFollowList} />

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
          disabled={!isOwnProfile && followLoading}
          onClick={
            isOwnProfile
              ? onEditProfile
              : () => {
                  if (!isLoggedIn) {
                    navigate("/auth?tab=login");
                    return;
                  }
                  onToggleFollow?.();
                }
          }
          className={`flex h-11 min-w-28 shrink-0 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold transition-all duration-150 active:scale-95 disabled:opacity-60 ${
            !isOwnProfile && followStatus === "accepted"
              ? "border border-line-2 bg-surface text-ink hover:border-line-strong hover:bg-surface-2"
              : !isOwnProfile && followStatus === "pending"
                ? "border border-line-2 bg-surface text-muted hover:border-line-strong hover:bg-surface-2 hover:text-ink"
                : "bg-ink text-bg hover:bg-ink/85"
          }`}
        >
          {isOwnProfile ? (
            <PencilLineIcon size={18} aria-hidden="true" />
          ) : followStatus === "accepted" ? (
            <Check size={17} aria-hidden="true" />
          ) : followStatus === "pending" ? (
            <Clock size={16} aria-hidden="true" />
          ) : (
            <Plus size={18} aria-hidden="true" />
          )}
          {isOwnProfile
            ? "Edit profile"
            : followStatus === "accepted"
              ? "Following"
              : followStatus === "pending"
                ? "Requested"
                : "Follow"}
        </button>
      </div>
    </div>
  );
};

export default ProfileDetails;

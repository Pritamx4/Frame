import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PencilLineIcon, ShareIcon, Share2Icon } from "lucide-react";
import ProfileDetails from "./ProfileDetails";

const ProfileHero = ({ user, profile, isOwnProfile, isEditing, onEdit, onShare }) => {
  const navigate = useNavigate();
  const bannerInputRef = useRef(null);
  const [loadedBanner, setLoadedBanner] = useState(null);
  const bannerUrl = profile.banner;

  return (
    <section className="grid grid-cols-1 gap-6 bg-bg text-ink sm:px-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)] lg:items-center lg:gap-8 lg:px-14 lg:pt-8">
      <div className="order-2 lg:order-1">
        <ProfileDetails
          user={user}
          profile={profile}
          isOwnProfile={isOwnProfile}
          onEditProfile={() => navigate("/settings/profile")}
        />
      </div>

      <div className="relative order-1 aspect-1.75/1 min-h-52 overflow-hidden lg:rounded-3xl bg-surface ring-1 ring-line sm:min-h-64 lg:order-2 lg:aspect-1.6/1 lg:max-h-112">
        {bannerUrl && (
          <img
            src={bannerUrl}
            alt="Profile banner"
            onLoad={() => setLoadedBanner(bannerUrl)}
            className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
              loadedBanner === bannerUrl ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
        <div className="absolute right-4 top-4 flex gap-3 ">
          <button
            onClick={onShare}
            className="h-11 w-11 hidden lg:flex items-center justify-center rounded-2xl bg-ink text-bg transition-colors hover:bg-ink/85"
            title="Share profile"
            aria-label="Share profile"
          >
            <ShareIcon size={19} aria-hidden="true" />
          </button>
          <button
            onClick={onShare}
            className="h-11 w-11 lg:hidden flex items-center justify-center rounded-2xl bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
            title="Share profile"
            aria-label="Share profile"
          >
            <Share2Icon size={19} aria-hidden="true" />
          </button>

          {isOwnProfile && (
            <>
              <button
                onClick={() => bannerInputRef.current?.click()}
                disabled={isEditing}
                className="h-11 w-11  hidden lg:flex items-center justify-center rounded-2xl bg-ink text-bg transition-colors hover:bg-ink/85 disabled:cursor-wait disabled:opacity-60"
                title={isEditing ? "Updating banner" : "Edit banner"}
                aria-label={isEditing ? "Updating banner" : "Edit banner"}
              >
                <PencilLineIcon size={19} aria-hidden="true" />
              </button>
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onEdit}
                className="hidden"
                aria-label="Choose a new profile banner"
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProfileHero;

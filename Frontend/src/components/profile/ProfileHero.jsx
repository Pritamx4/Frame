import { useState } from "react";

const ProfileHero = ({ profile }) => {
  const [loadedBanner, setLoadedBanner] = useState(null);
  const bannerUrl = profile.banner;

  return (
    <>
      {/* Banner */}
      <div className="relative w-full aspect-2/1 overflow-hidden bg-zinc-900 sm:aspect-4/1 md:aspect-4/1 md:max-h-60 lg:max-h-64">
        {bannerUrl && (
          <img
            src={bannerUrl}
            alt="Banner"
            onLoad={() => setLoadedBanner(bannerUrl)}
            className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
              loadedBanner === bannerUrl ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>

      {/* Profile Picture Section */}
      <div className="relative">
        <div className="absolute -top-10 left-4 lg:-top-20 lg:left-8">
          <div className="w-24 h-24 lg:w-44 lg:h-44 rounded-full border-4 lg:border-8 border-black bg-gray-100">
            <img
              src={profile.avatar}
              alt="Profile"
              className="w-full h-full rounded-full object-cover"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileHero;

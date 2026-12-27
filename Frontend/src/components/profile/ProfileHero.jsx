const ProfileHero = ({ profile }) => (
  <>
    {/* Banner */}
    <div className="relative">
      <img
        src={profile.banner}
        alt="Banner"
        className="w-full h-28 lg:h-64 object-cover"
      />
    </div>

    {/* Profile Picture Section */}
    <div className="relative">
      <div className="absolute -top-10 left-4 lg:-top-20 lg:left-8">
        <div className="w-22 h-22 lg:w-44 lg:h-44 rounded-full border-4 lg:border-8 border-black bg-gray-100">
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

export default ProfileHero;

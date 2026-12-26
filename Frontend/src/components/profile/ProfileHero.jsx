const ProfileHero = ({ profile }) => (
  <>
    {/* Banner */}
    <div className="relative">
      <img
        src={profile.banner || "./mclarenw1.jpeg"}
        alt="Banner"
        className="w-full h-64 object-cover"
      />
    </div>

    {/* Profile Picture Section */}
    <div className="relative">
      <div className="absolute -top-20 left-8">
        <div className="w-44 h-44 rounded-full border-8 border-black bg-gray-100">
          <img
            src={profile.avatar || "./mclarenw1.jpeg"}
            alt="Profile"
            className="w-full h-full rounded-full object-cover"
          />
        </div>
      </div>
    </div>
  </>
);

export default ProfileHero;

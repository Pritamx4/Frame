import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getApiUrl } from "../config/api";
import Loading from "../components/Loading";
import PostCard from "../components/posts/PostCard";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import usePostActions from "../hooks/usePostActions";

const UserProfile = () => {
  const { username: profileUsername } = useParams();
  const isOwnProfile = !profileUsername;
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [updatePostId, setUpdatePostId] = useState(null);
  const [updatedCaptions, setUpdatedCaptions] = useState("");
  const { handleDelete, handleUpdate } = usePostActions({
    setPosts,
    caption: updatedCaptions,
    setCaption: setUpdatedCaptions,
    setUpdatePostId,
    setMenuOpenId,
  });

  const handleShare = async () => {
    const profileUrl = window.location.origin + `/profile/${user.username}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${profile.nickname || user.username}'s Profile`,
          text: `Check out ${profile.nickname || user.username}'s profile on Frame!`,
          url: profileUrl,
        });
      } else {
        await navigator.clipboard.writeText(profileUrl);
        alert("Profile link copied!");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Share failed:", error);
      }
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchUserProfile = async () => {
      setLoading(true);
      setPostsLoading(true);
      setError("");
      setUser(null);
      setProfile(null);
      setPosts([]);

      try {
        const encodedUsername = encodeURIComponent(profileUsername || "");
        const profilePath = isOwnProfile
          ? "/api/profiles/me"
          : `/api/profiles/${encodedUsername}`;
        const response = await axios.get(getApiUrl(profilePath));

        const fetchedUser =
          typeof response.data.user === "string"
            ? { username: response.data.user }
            : response.data.user;
        if (!isMounted) return;
        setUser(fetchedUser);
        setProfile(response.data.profile);

        const postsPath = isOwnProfile
          ? "/api/profiles/me/posts"
          : `/api/profiles/${encodedUsername}/posts?limit=50`;
        const postsResponse = await axios.get(getApiUrl(postsPath));
        if (isMounted) {
          setPosts(
            Array.isArray(postsResponse.data?.posts)
              ? postsResponse.data.posts
              : [],
          );
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);

        if (isOwnProfile && error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          window.location.href = "/auth?tab=login";
          return;
        }

        if (isMounted) setError("Failed to fetch user profile");
      } finally {
        if (isMounted) {
          setLoading(false);
          setPostsLoading(false);
        }
      }
    };

    fetchUserProfile();
    return () => {
      isMounted = false;
    };
  }, [isOwnProfile, profileUsername]);

  if (loading) return <Loading />;
  if (!user || !profile) {
    return <div>{error || "Profile Not Found"}</div>;
  }

  return (
    <div className="w-full">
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

      <div className="w-full px-8 pb-8">
        <div className="flex justify-end gap-4 py-4">
          <button
            onClick={() => alert("Follow clicked")}
            className="flex h-12 w-24 items-center justify-center rounded-full border-2 border-white text-white"
          >
            Follow
          </button>
          <button
            onClick={handleShare}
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

          <div className="flex h-20 w-full max-w-100 items-center rounded-2xl border border-white/20 bg-white/6 md:mt-16 md:w-100 md:justify-end">
            <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
              <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                {profile.postsCount || 0}
              </p>
              <p className="mt-2 text-sm leading-none text-white/70">Posts</p>
            </div>
            <div className="flex h-12 flex-1 flex-col items-center justify-center border-r border-white/20">
              <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                {profile.followers || 0}
              </p>
              <p className="mt-2 text-sm leading-none text-white/70">Followers</p>
            </div>
            <div className="flex h-12 flex-1 flex-col items-center justify-center">
              <p className="text-xl font-bold leading-none text-[#3b9b8f]">
                {profile.following || 0}
              </p>
              <p className="mt-2 text-sm leading-none text-white/70">Following</p>
            </div>
          </div>
        </div>
        {/* User Posts */}
        <div className="w-full mt-8">
          <div className="mb-4 flex items-center border-b border-[#222222] pb-3">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#777777]">
              POSTS · {posts.length}
            </h2>
          </div>

          {postsLoading ? (
            <Loading />
          ) : posts.length === 0 ? (
            <div className="h-64 w-full">
              <EmptyStateCanvas
                eyebrow="EMPTY PROFILE"
                title={isOwnProfile ? "No shots yet" : "Nothing here yet"}
                description={
                  isOwnProfile
                    ? "Upload your first frame to start building your feed."
                    : "This creator hasn’t shared any shots yet."
                }
                action={
                  isOwnProfile
                    ? { label: "+ CREATE POST", to: "/create" }
                    : undefined
                }
                icon={
                  <svg
                    className="h-10 w-10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  variant="profile"
                  isOwnPost={isOwnProfile}
                  menuOpenId={menuOpenId}
                  updatePostId={updatePostId}
                  updatedCaptions={updatedCaptions}
                  setUpdatedCaptions={setUpdatedCaptions}
                  setUpdatePostId={setUpdatePostId}
                  setMenuOpenId={setMenuOpenId}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default UserProfile;

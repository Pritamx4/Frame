import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getApiUrl } from "../config/api";
import Loading from "../components/Loading";
import ProfileDetails from "../components/profile/ProfileDetails";
import ProfileHero from "../components/profile/ProfileHero";
import ProfilePosts from "../components/profile/ProfilePosts";
import usePostActions from "../hooks/usePostActions";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";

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
  const [profileRequestId, setProfileRequestId] = useState(0);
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
        const profilePath = isOwnProfile ? "/api/profiles/me" : `/api/profiles/${encodedUsername}`;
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
          setPosts(Array.isArray(postsResponse.data?.posts) ? postsResponse.data.posts : []);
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
  }, [isOwnProfile, profileUsername, profileRequestId]);

  if (loading) return <Loading />;
  if (!user || !profile) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] w-full md:min-h-dvh">
        <EmptyStateCanvas
          fullBleed
          className="min-h-[calc(100dvh-4rem)] md:min-h-dvh"
          eyebrow="PROFILE ERROR"
          title="Couldn’t load profile"
          description={error || "Check your connection and try again."}
          action={{
            label: "RETRY",
            onClick: () => setProfileRequestId((requestId) => requestId + 1),
          }}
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
              <path d="M8 3H5a2 2 0 0 0-2 2v3" />
              <path d="M16 3h3a2 2 0 0 1 2 2v3" />
              <path d="M21 16v3a2 2 0 0 1-2 2h-3" />
              <path d="M8 21H5a2 2 0 0 1-2-2v-3" />
              <path d="m8 8 8 8m0-8-8 8" />
            </svg>
          }
        />
      </div>
    );
  }

  return (
    <div className="w-full">
      <ProfileHero profile={profile} />
      <div className="w-full px-8 pb-8">
        <ProfileDetails user={user} profile={profile} onShare={handleShare} />
        <ProfilePosts
          posts={posts}
          postsLoading={postsLoading}
          isOwnProfile={isOwnProfile}
          menuOpenId={menuOpenId}
          updatePostId={updatePostId}
          updatedCaptions={updatedCaptions}
          setUpdatedCaptions={setUpdatedCaptions}
          setUpdatePostId={setUpdatePostId}
          setMenuOpenId={setMenuOpenId}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};
export default UserProfile;

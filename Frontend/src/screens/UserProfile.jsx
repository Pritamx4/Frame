import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Plus, SettingsIcon } from "lucide-react";
import { getApiUrl, getShareUrl } from "../config/api";
import Loading from "../components/ui/Loading";
import ProfileHero from "../components/profile/ProfileHero";
import ProfilePosts from "../components/profile/ProfilePosts";
import FollowListModal from "../components/profile/FollowListModal";
import usePostActions from "../hooks/usePostActions";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import SettingsDrawer from "../components/drawers/SettingsDrawer";
import {
  EmptyUserFrameIcon,
  SignalLostLensIcon,
} from "../components/illustrations/EmptyStateIcons";

const UserProfile = () => {
  const { username: profileUsername } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isOwnRoute = !profileUsername;
  const [currentUsername, setCurrentUsername] = useState(null);
  const isOwnProfile =
    isOwnRoute ||
    Boolean(
      currentUsername &&
      profileUsername &&
      localStorage.getItem("isLoggedIn") === "true" &&
      currentUsername.toLowerCase() === profileUsername.toLowerCase()
    );
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const activeTab = isOwnProfile && searchParams.get("tab") === "saved" ? "saved" : "posts";
  const [savedPosts, setSavedPosts] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [updatePostId, setUpdatePostId] = useState(null);
  const [updatedCaptions, setUpdatedCaptions] = useState("");
  const [profileRequestId, setProfileRequestId] = useState(0);
  const [isNotFound, setIsNotFound] = useState(false);
  const [isEditingBanner, setIsEditingBanner] = useState(false);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followListType, setFollowListType] = useState(null);
  const settingsRef = useRef(null);
  const drawerRef = useRef(null);
  const { handleDelete, handleUpdate } = usePostActions({
    setPosts,
    caption: updatedCaptions,
    setCaption: setUpdatedCaptions,
    setUpdatePostId,
    setMenuOpenId,
  });

  const handleTabChange = (nextTab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextTab === "saved") {
          next.set("tab", "saved");
        } else {
          next.delete("tab");
        }
        return next;
      },
      { replace: true }
    );
  };

  useEffect(() => {
    if (activeTab !== "saved" || !isOwnProfile || loading || savedLoaded) return;

    let isMounted = true;
    const fetchSaved = async () => {
      setSavedLoading(true);
      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me/saved?limit=50"));
        if (!isMounted) return;
        const fetched = Array.isArray(data?.posts) ? data.posts : [];
        setSavedPosts(fetched);
        setSavedLoaded(true);
        setProfile((prev) => (prev ? { ...prev, savedCount: fetched.length } : prev));
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          if (isMounted) navigate("/auth?tab=login");
        } else {
          console.error("Error fetching saved posts:", err);
        }
      } finally {
        if (isMounted) setSavedLoading(false);
      }
    };

    fetchSaved();
    return () => {
      isMounted = false;
    };
  }, [activeTab, isOwnProfile, loading, savedLoaded, navigate]);

  const handleEngagementChange = (postId, patch) => {
    setPosts((prev) => prev.map((item) => (item._id === postId ? { ...item, ...patch } : item)));

    if ("isSaved" in patch) {
      if (!patch.isSaved) {
        setSavedPosts((prev) => prev.filter((item) => item._id !== postId));
        setProfile((prev) =>
          prev ? { ...prev, savedCount: Math.max(0, (prev.savedCount || 0) - 1) } : prev
        );
      } else {
        setSavedLoaded(false);
        setProfile((prev) => (prev ? { ...prev, savedCount: (prev.savedCount || 0) + 1 } : prev));
      }
    } else {
      setSavedPosts((prev) =>
        prev.map((item) => (item._id === postId ? { ...item, ...patch } : item))
      );
    }
  };

  useEffect(() => {
    if (!isSettingsOpen) return;

    const handleClickOutside = (event) => {
      const clickedButton = settingsRef.current?.contains(event.target);
      const clickedDrawer = drawerRef.current?.contains(event.target);
      if (!clickedButton && !clickedDrawer) {
        setSettingsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSettingsOpen]);

  const handleToggleFollow = async () => {
    if (followLoading || !user?.username || !profile) return;

    const prevStatus = profile.followStatus || (profile.isFollowing ? "accepted" : "none");
    const prevFollowers = profile.followers || 0;
    const encodedUsername = encodeURIComponent(user.username);

    let nextStatus = "none";
    let nextFollowers = prevFollowers;

    if (prevStatus === "none") {
      nextStatus = profile.isPrivate ? "pending" : "accepted";
      if (nextStatus === "accepted") nextFollowers = prevFollowers + 1;
    } else if (prevStatus === "accepted") {
      nextStatus = "none";
      nextFollowers = Math.max(0, prevFollowers - 1);
    }

    setFollowLoading(true);
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            followStatus: nextStatus,
            isFollowing: nextStatus === "accepted",
            followers: nextFollowers,
          }
        : prev
    );

    try {
      const { data } = await axios.post(getApiUrl(`/api/profiles/${encodedUsername}/follow`));
      const serverStatus = data.followStatus || (data.isFollowing ? "accepted" : "none");
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              followStatus: serverStatus,
              isFollowing: Boolean(data.isFollowing),
              followers: data.followers,
            }
          : prev
      );

      if (profile.isPrivate && (prevStatus === "accepted" || serverStatus === "accepted")) {
        const postsRes = await axios.get(
          getApiUrl(`/api/profiles/${encodedUsername}/posts?limit=50`)
        );
        setPosts(Array.isArray(postsRes.data?.posts) ? postsRes.data.posts : []);
      }
    } catch (err) {
      console.error("Toggle follow error:", err);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              followStatus: prevStatus,
              isFollowing: prevStatus === "accepted",
              followers: prevFollowers,
            }
          : prev
      );
    } finally {
      setFollowLoading(false);
    }
  };

  const handleShare = async () => {
    const profileUrl = getShareUrl(encodeURIComponent(user.username));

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

  const handleLogout = async () => {
    try {
      await axios.post(getApiUrl("/api/auth/logout"), {}, { withCredentials: true });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("token");
      navigate("/auth?tab=login");
    }
  };

  const handleEdit = async (event) => {
    const bannerFile = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!isOwnProfile || !bannerFile) return;

    const formData = new FormData();
    formData.append("banner", bannerFile);
    setIsEditingBanner(true);

    try {
      const response = await axios.put(getApiUrl("/api/profiles/me/banner"), formData);
      const updatedBanner = response.data?.banner;
      if (!updatedBanner) {
        throw new Error("The server did not return the updated banner.");
      }

      setProfile((currentProfile) =>
        currentProfile ? { ...currentProfile, banner: updatedBanner } : currentProfile
      );
      alert("Banner updated successfully.");
    } catch (error) {
      console.error("Error updating profile banner:", error);
      alert(error.response?.data?.message || error.message || "Failed to update banner.");
    } finally {
      setIsEditingBanner(false);
    }
  };

  useEffect(() => {
    if (isOwnRoute || localStorage.getItem("isLoggedIn") !== "true") {
      return;
    }

    let isMounted = true;

    axios
      .get(getApiUrl("/api/profiles/me"))
      .then((res) => {
        if (isMounted) setCurrentUsername(res.data?.user?.username || null);
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
        }
        if (isMounted) setCurrentUsername(null);
      });

    return () => {
      isMounted = false;
    };
  }, [isOwnRoute, profileUsername]);

  useEffect(() => {
    let isMounted = true;

    const fetchUserProfile = async () => {
      setLoading(true);
      setPostsLoading(true);
      setError("");
      setIsNotFound(false);
      setUser(null);
      setProfile(null);
      setPosts([]);
      setSavedPosts([]);
      setSavedLoaded(false);

      try {
        const encodedUsername = encodeURIComponent(profileUsername || "");
        const profilePath = isOwnRoute ? "/api/profiles/me" : `/api/profiles/${encodedUsername}`;
        const response = await axios.get(getApiUrl(profilePath));

        const fetchedUser =
          typeof response.data.user === "string"
            ? { username: response.data.user }
            : response.data.user;
        if (!isMounted) return;
        setUser(fetchedUser);
        setProfile(response.data.profile);

        const postsPath = isOwnRoute
          ? "/api/profiles/me/posts"
          : `/api/profiles/${encodedUsername}/posts?limit=50`;
        const postsResponse = await axios.get(getApiUrl(postsPath));
        if (isMounted) {
          setPosts(Array.isArray(postsResponse.data?.posts) ? postsResponse.data.posts : []);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);

        if (isOwnRoute && error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          window.location.href = "/auth?tab=login";
          return;
        }

        if (isMounted) {
          setIsNotFound(error.response?.status === 404);
          setError(
            error.response?.status === 404
              ? "This creator profile could not be found."
              : "Failed to fetch user profile"
          );
        }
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
  }, [isOwnRoute, profileUsername, profileRequestId]);

  if (loading) return <Loading />;
  if (!user || !profile) {
    return (
      <div className="flex h-[calc(100dvh-4rem)] w-full min-h-0 overflow-hidden md:h-dvh">
        <EmptyStateCanvas
          fullBleed
          className="min-h-0"
          eyebrow={isNotFound ? "404 · PROFILE NOT FOUND" : "SIGNAL LOST"}
          title={isNotFound ? "User not found" : "Profile unavailable"}
          description={error || "Check your connection and try again."}
          action={{
            label: "RETRY",
            onClick: () => setProfileRequestId((requestId) => requestId + 1),
          }}
          icon={isNotFound ? <EmptyUserFrameIcon /> : <SignalLostLensIcon />}
        />
      </div>
    );
  }

  const isSavedTab = isOwnProfile && activeTab === "saved";
  const isMobileEmpty = isSavedTab
    ? !savedLoading && savedPosts.length === 0
    : !postsLoading && posts.length === 0;

  return (
    <div
      className={`w-full ${
        isMobileEmpty ? "flex min-h-[calc(100dvh-4rem)] flex-col md:min-h-0 md:block" : ""
      }`}
    >
      <nav
        aria-label="Profile navigation"
        className="sticky top-0 z-30 flex w-full items-center justify-between border-b border-line bg-bg/95 px-5 py-3 text-ink backdrop-blur-sm sm:px-8 lg:px-14"
      >
        <span className="text-lg font-semibold">Profile</span>
        {isOwnProfile && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                navigate("/create", {
                  state: {
                    from: "/profile",
                  },
                })
              }
              className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-all duration-150 hover:bg-surface-2 hover:text-ink active:scale-95 md:hidden"
              title="Create post"
              aria-label="Create post"
            >
              <Plus size={24} aria-hidden="true" />
            </button>
            <button
              ref={settingsRef}
              type="button"
              onClick={() => {
                if (window.innerWidth < 768) {
                  navigate("/settings");
                } else {
                  setSettingsOpen((prev) => !prev);
                }
              }}
              aria-expanded={isSettingsOpen}
              aria-controls="settings-drawer"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-all duration-150 hover:bg-surface-2 hover:text-ink active:scale-95"
              title={isSettingsOpen ? "Close settings" : "Settings"}
              aria-label={isSettingsOpen ? "Close settings" : "Settings"}
            >
              <SettingsIcon
                size={21}
                aria-hidden="true"
                className={`transition-transform duration-300 ${
                  isSettingsOpen ? "rotate-90" : "rotate-0"
                }`}
              />
            </button>
          </div>
        )}
      </nav>
      <ProfileHero
        user={user}
        profile={profile}
        isOwnProfile={isOwnProfile}
        isEditing={isEditingBanner}
        onEdit={handleEdit}
        onShare={handleShare}
        isFollowing={Boolean(profile.isFollowing)}
        followStatus={profile.followStatus || (profile.isFollowing ? "accepted" : "none")}
        followLoading={followLoading}
        onToggleFollow={handleToggleFollow}
        onOpenFollowList={setFollowListType}
      />
      <div
        className={`w-full px-2 pb-8 sm:px-8 lg:px-14 ${
          isMobileEmpty ? "flex min-h-0 flex-1 flex-col md:block md:flex-none" : ""
        }`}
      >
        <ProfilePosts
          posts={posts}
          savedPosts={savedPosts}
          savedLoading={savedLoading}
          savedCount={profile.savedCount ?? savedPosts.length}
          activeTab={isSavedTab ? "saved" : "posts"}
          onTabChange={handleTabChange}
          postsLoading={postsLoading}
          isMobileEmpty={isMobileEmpty}
          isOwnProfile={isOwnProfile}
          isPrivateProfile={Boolean(profile.isPrivate)}
          isFollowing={Boolean(profile.isFollowing)}
          postsCount={profile.postsCount ?? posts.length}
          menuOpenId={menuOpenId}
          updatePostId={updatePostId}
          updatedCaptions={updatedCaptions}
          setUpdatedCaptions={setUpdatedCaptions}
          setUpdatePostId={setUpdatePostId}
          setMenuOpenId={setMenuOpenId}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
          onEngagementChange={handleEngagementChange}
        />
      </div>
      {isOwnProfile && (
        <SettingsDrawer
          open={isSettingsOpen}
          onClose={() => setSettingsOpen(false)}
          onLogout={handleLogout}
          drawerRef={drawerRef}
        />
      )}
      <FollowListModal
        username={followListType ? user.username : null}
        type={followListType}
        isOwnProfile={isOwnProfile}
        onClose={() => setFollowListType(null)}
        onCountsChange={({ followers, followingDelta }) => {
          setProfile((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              followers: typeof followers === "number" ? followers : prev.followers,
              following:
                typeof followingDelta === "number"
                  ? Math.max(0, (prev.following || 0) + followingDelta)
                  : prev.following,
            };
          });
        }}
      />
    </div>
  );
};
export default UserProfile;

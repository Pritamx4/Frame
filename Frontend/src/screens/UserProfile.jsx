import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, SettingsIcon } from "lucide-react";
import { getApiUrl, getShareUrl } from "../config/api";
import Loading from "../components/ui/Loading";
import ProfileHero from "../components/profile/ProfileHero";
import ProfilePosts from "../components/profile/ProfilePosts";
import FollowListModal from "../components/profile/FollowListModal";
import usePostActions from "../hooks/usePostActions";
import useToast from "../hooks/useToast";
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
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const isOwnRoute = !profileUsername;
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const normalizedUsername = (profileUsername || "").toLowerCase();

  const [menuOpenId, setMenuOpenId] = useState(null);
  const [updatePostId, setUpdatePostId] = useState(null);
  const [updatedCaptions, setUpdatedCaptions] = useState("");
  const [isEditingBanner, setIsEditingBanner] = useState(false);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followListType, setFollowListType] = useState(null);
  const settingsRef = useRef(null);
  const drawerRef = useRef(null);

  const profileQueryKey = isOwnRoute ? ["me"] : ["profile", normalizedUsername];
  const postsQueryKey = isOwnRoute ? ["posts", "me"] : ["posts", "user", normalizedUsername];

  const { data: meData } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await axios.get(getApiUrl("/api/profiles/me"), { withCredentials: true });
      return res.data || null;
    },
    enabled: isLoggedIn,
  });

  const {
    data: profileData,
    isLoading: loading,
    error: profileError,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: profileQueryKey,
    queryFn: async () => {
      const profilePath = isOwnRoute
        ? "/api/profiles/me"
        : `/api/profiles/${encodeURIComponent(profileUsername || "")}`;
      const res = await axios.get(getApiUrl(profilePath));
      return res.data;
    },
    enabled: !isOwnRoute || true,
  });

  const {
    data: posts = [],
    isLoading: postsLoading,
    refetch: refetchPosts,
  } = useQuery({
    queryKey: postsQueryKey,
    queryFn: async () => {
      const postsPath = isOwnRoute
        ? "/api/profiles/me/posts"
        : `/api/profiles/${encodeURIComponent(profileUsername || "")}/posts?limit=50`;
      const res = await axios.get(getApiUrl(postsPath));
      return Array.isArray(res.data?.posts) ? res.data.posts : [];
    },
    enabled: Boolean(profileData?.profile),
  });

  const currentUsername = isLoggedIn ? meData?.user?.username || null : null;
  const isOwnProfile =
    isOwnRoute ||
    Boolean(
      currentUsername &&
      profileUsername &&
      isLoggedIn &&
      currentUsername.toLowerCase() === normalizedUsername
    );
  const activeTab = isOwnProfile && searchParams.get("tab") === "saved" ? "saved" : "posts";

  const { data: savedPosts = [], isLoading: savedLoading } = useQuery({
    queryKey: ["posts", "saved"],
    queryFn: async () => {
      const { data } = await axios.get(getApiUrl("/api/profiles/me/saved?limit=50"));
      return Array.isArray(data?.posts) ? data.posts : [];
    },
    enabled: isOwnProfile && activeTab === "saved" && Boolean(profileData?.profile),
  });

  useEffect(() => {
    if (isOwnRoute && profileError?.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("isLoggedIn");
      queryClient.clear();
      navigate("/auth?tab=login", { replace: true });
    }
  }, [isOwnRoute, profileError, navigate, queryClient]);

  const user = profileData?.user
    ? typeof profileData.user === "string"
      ? { username: profileData.user }
      : profileData.user
    : null;
  const profile = profileData?.profile || null;
  const isNotFound = profileError?.response?.status === 404;
  const error = profileError
    ? isNotFound
      ? "This creator profile could not be found."
      : "Failed to fetch user profile"
    : "";

  const setProfile = (updater) => {
    queryClient.setQueryData(profileQueryKey, (old) => {
      if (!old?.profile) return old;
      const nextProfile = typeof updater === "function" ? updater(old.profile) : updater;
      return { ...old, profile: nextProfile };
    });
  };

  const setPosts = (updater) => {
    queryClient.setQueryData(postsQueryKey, (old = []) =>
      typeof updater === "function" ? updater(old) : updater
    );
  };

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

  const handleEngagementChange = (postId, patch) => {
    setPosts((prev) => prev.map((item) => (item._id === postId ? { ...item, ...patch } : item)));

    if ("isSaved" in patch) {
      if (!patch.isSaved) {
        queryClient.setQueryData(["posts", "saved"], (old = []) =>
          old.filter((item) => item._id !== postId)
        );
        setProfile((prev) =>
          prev ? { ...prev, savedCount: Math.max(0, (prev.savedCount || 0) - 1) } : prev
        );
      } else {
        queryClient.invalidateQueries({ queryKey: ["posts", "saved"] });
        setProfile((prev) => (prev ? { ...prev, savedCount: (prev.savedCount || 0) + 1 } : prev));
      }
    } else {
      queryClient.setQueryData(["posts", "saved"], (old = []) =>
        old.map((item) => (item._id === postId ? { ...item, ...patch } : item))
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
        toast.success("Profile link copied!");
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
      queryClient.clear();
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
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Banner updated!");
    } catch (error) {
      console.error("Error updating profile banner:", error);
      toast.error(error.response?.data?.message || error.message || "Failed to update banner.");
    } finally {
      setIsEditingBanner(false);
    }
  };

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
            onClick: () => {
              refetchProfile();
              refetchPosts();
            },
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

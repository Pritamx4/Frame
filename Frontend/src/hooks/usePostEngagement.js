import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { getApiUrl } from "../config/api";
import useToast from "./useToast";

/**
 * Manages optimistic like & bookmark state for a single post.
 * Redirects unauthenticated visitors to login and rolls back on API failure.
 */
const usePostEngagement = (post, { onChange } = {}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const postId = post?._id;
  const [override, setOverride] = useState(null);
  const [likeBusy, setLikeBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);

  const hasOverride = override && override.postId === postId;
  const isLiked = hasOverride && "isLiked" in override ? override.isLiked : Boolean(post?.isLiked);
  const likesCount =
    hasOverride && "likesCount" in override ? override.likesCount : post?.likesCount || 0;
  const isSaved = hasOverride && "isSaved" in override ? override.isSaved : Boolean(post?.isSaved);

  const ensureLoggedIn = () => {
    if (localStorage.getItem("isLoggedIn") !== "true") {
      navigate("/auth?tab=login");
      return false;
    }
    return true;
  };

  const syncCaches = (targetPostId, patch) => {
    queryClient.setQueriesData({ queryKey: ["posts", "feed"] }, (old) => {
      if (Array.isArray(old)) {
        return old.map((item) => (item._id === targetPostId ? { ...item, ...patch } : item));
      }
      if (old?.pages) {
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            posts: (page.posts || []).map((item) =>
              item._id === targetPostId ? { ...item, ...patch } : item
            ),
          })),
        };
      }
      return old;
    });
    queryClient.setQueryData(["posts", "me"], (old) =>
      Array.isArray(old)
        ? old.map((item) => (item._id === targetPostId ? { ...item, ...patch } : item))
        : old
    );
    queryClient.setQueryData(["post", targetPostId], (old) => (old ? { ...old, ...patch } : old));
    if ("isLiked" in patch) {
      if (!patch.isLiked) {
        queryClient.setQueryData(["posts", "likes"], (old) =>
          Array.isArray(old) ? old.filter((item) => item._id !== targetPostId) : old
        );
      } else {
        queryClient.invalidateQueries({ queryKey: ["posts", "likes"] });
      }
    } else {
      queryClient.setQueryData(["posts", "likes"], (old) =>
        Array.isArray(old)
          ? old.map((item) => (item._id === targetPostId ? { ...item, ...patch } : item))
          : old
      );
    }

    if ("isSaved" in patch) {
      if (!patch.isSaved) {
        queryClient.setQueryData(["posts", "saved"], (old) =>
          Array.isArray(old) ? old.filter((item) => item._id !== targetPostId) : old
        );
      } else {
        queryClient.invalidateQueries({ queryKey: ["posts", "saved"] });
      }
      queryClient.invalidateQueries({ queryKey: ["me"] });
    } else {
      queryClient.setQueryData(["posts", "saved"], (old) =>
        Array.isArray(old)
          ? old.map((item) => (item._id === targetPostId ? { ...item, ...patch } : item))
          : old
      );
    }
  };

  const handleAuthError = (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("isLoggedIn");
      queryClient.clear();
      navigate("/auth?tab=login");
      return true;
    }
    return false;
  };

  const toggleLike = async (event) => {
    event?.stopPropagation?.();
    if (!postId || likeBusy || !ensureLoggedIn()) return;

    const prevLiked = isLiked;
    const prevCount = likesCount;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setLikeBusy(true);
    setOverride((prev) => ({
      ...(prev?.postId === postId ? prev : {}),
      postId,
      isLiked: nextLiked,
      likesCount: nextCount,
    }));
    onChange?.(postId, { isLiked: nextLiked, likesCount: nextCount });

    try {
      const { data } = await axios.post(getApiUrl(`/api/posts/${encodeURIComponent(postId)}/like`));
      const serverState = {
        isLiked: Boolean(data?.isLiked),
        likesCount: typeof data?.likesCount === "number" ? data.likesCount : nextCount,
      };
      setOverride((prev) => ({
        ...(prev?.postId === postId ? prev : {}),
        postId,
        ...serverState,
      }));
      syncCaches(postId, serverState);
      onChange?.(postId, serverState);
    } catch (err) {
      setOverride((prev) => ({
        ...(prev?.postId === postId ? prev : {}),
        postId,
        isLiked: prevLiked,
        likesCount: prevCount,
      }));
      onChange?.(postId, { isLiked: prevLiked, likesCount: prevCount });
      if (!handleAuthError(err)) {
        toast.error("Couldn't update like. Please try again.");
      }
    } finally {
      setLikeBusy(false);
    }
  };

  const toggleSave = async (event) => {
    event?.stopPropagation?.();
    if (!postId || saveBusy || !ensureLoggedIn()) return;

    const prevSaved = isSaved;
    const nextSaved = !prevSaved;

    setSaveBusy(true);
    setOverride((prev) => ({
      ...(prev?.postId === postId ? prev : {}),
      postId,
      isSaved: nextSaved,
    }));
    onChange?.(postId, { isSaved: nextSaved });

    try {
      const { data } = await axios.post(getApiUrl(`/api/posts/${encodeURIComponent(postId)}/save`));
      const serverSaved = Boolean(data?.isSaved);
      setOverride((prev) => ({
        ...(prev?.postId === postId ? prev : {}),
        postId,
        isSaved: serverSaved,
      }));
      syncCaches(postId, { isSaved: serverSaved });
      onChange?.(postId, { isSaved: serverSaved });
      toast.success(serverSaved ? "Saved to your collection." : "Removed from saved.");
    } catch (err) {
      setOverride((prev) => ({
        ...(prev?.postId === postId ? prev : {}),
        postId,
        isSaved: prevSaved,
      }));
      onChange?.(postId, { isSaved: prevSaved });
      if (!handleAuthError(err)) {
        toast.error("Couldn't update bookmark. Please try again.");
      }
    } finally {
      setSaveBusy(false);
    }
  };

  return {
    isLiked,
    likesCount,
    isSaved,
    likeBusy,
    saveBusy,
    toggleLike,
    toggleSave,
  };
};

export default usePostEngagement;

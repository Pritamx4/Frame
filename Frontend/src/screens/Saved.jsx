import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { ChevronLeft } from "lucide-react";
import { getApiUrl } from "../config/api";
import MasonrySkeleton from "../components/ui/MasonrySkeleton";
import PostCard from "../components/posts/PostCard";
import PostLightbox from "../components/posts/PostLightbox";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import SavedEmptyState from "../components/illustrations/SavedEmptyState";
import { SignalLostLensIcon } from "../components/illustrations/EmptyStateIcons";

const getAuthorName = (author) => {
  if (!author) return "curator";
  if (typeof author === "string") return author;
  return author.username || author.name || "curator";
};

const getAuthorInitial = (author) => {
  const name = getAuthorName(author);
  return name ? name.charAt(0).toUpperCase() : "C";
};

const Saved = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activePostId, setActivePostId] = useState(null);

  const {
    data: posts = [],
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["posts", "saved"],
    queryFn: async () => {
      const { data } = await axios.get(getApiUrl("/api/profiles/me/saved?limit=50"));
      return Array.isArray(data?.posts) ? data.posts : [];
    },
  });

  useEffect(() => {
    if (queryError?.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("isLoggedIn");
      queryClient.clear();
      navigate("/auth?tab=login", { replace: true });
    }
  }, [queryError, navigate, queryClient]);

  const error =
    queryError && queryError.response?.status !== 401
      ? queryError.response?.data?.message || "Failed to load saved shots."
      : "";

  const handleEngagementChange = (postId, patch) => {
    if ("isSaved" in patch && !patch.isSaved) {
      if (activePostId === postId) {
        const idx = posts.findIndex((item) => item._id === postId);
        const fallback = posts[idx + 1] || posts[idx - 1] || null;
        setActivePostId(fallback?._id || null);
      }
      queryClient.setQueryData(["posts", "saved"], (old = []) =>
        old.filter((item) => item._id !== postId)
      );
      return;
    }

    queryClient.setQueryData(["posts", "saved"], (old = []) =>
      old.map((item) => (item._id === postId ? { ...item, ...patch } : item))
    );
  };

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/feed");
    }
  };

  const isEmpty = !isLoading && !error && posts.length === 0;
  const activeIndex = activePostId ? posts.findIndex((item) => item._id === activePostId) : -1;
  const activePost = activeIndex >= 0 ? posts[activeIndex] : null;
  const prevPost = activeIndex > 0 ? posts[activeIndex - 1] : null;
  const nextPost =
    activeIndex >= 0 && activeIndex < posts.length - 1 ? posts[activeIndex + 1] : null;

  return (
    <main
      className={`flex w-full flex-col bg-bg text-ink ${
        isEmpty || error
          ? "h-[calc(100dvh-4rem)] overflow-hidden md:h-dvh"
          : "min-h-[calc(100dvh-4rem)] md:min-h-dvh"
      }`}
    >
      <div
        className={`mx-auto flex w-full max-w-[1380px] flex-col gap-6 px-4 pt-6 sm:px-8 lg:px-14 ${
          isEmpty || error ? "shrink-0" : "flex-1 pb-10"
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="group flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-all duration-150 hover:border-line-2 hover:bg-surface-2 hover:text-ink active:scale-95 md:hidden"
            >
              <ChevronLeft
                size={18}
                strokeWidth={2}
                className="transition-transform duration-150 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <div className="flex items-baseline gap-3">
              <h1 className="text-xl font-semibold md:text-2xl">Saved</h1>
              {!isLoading && !error && (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-subtle">
                  {posts.length} {posts.length === 1 ? "shot" : "shots"}
                </span>
              )}
            </div>
          </div>
        </header>

        {isLoading && <MasonrySkeleton variant="profile" />}

        {!isLoading && !error && posts.length > 0 && (
          <div className="columns-2 gap-2 sm:columns-3 sm:gap-3 md:columns-[200px] lg:columns-[220px]">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                variant="profile"
                isOwnPost={false}
                showAuthorBadge
                onEngagementChange={handleEngagementChange}
                onOpenPreview={setActivePostId}
                getAuthorName={getAuthorName}
                getAuthorInitial={getAuthorInitial}
              />
            ))}
          </div>
        )}
      </div>

      {!isLoading && error && (
        <EmptyStateCanvas
          fullBleed
          className="min-h-0 flex-1"
          eyebrow="NETWORK ERROR"
          title="Couldn’t load saved shots"
          description={error}
          action={{ label: "RETRY", onClick: () => refetch() }}
          icon={<SignalLostLensIcon />}
        />
      )}

      {isEmpty && <SavedEmptyState className="min-h-0 flex-1" />}

      <PostLightbox
        post={activePost}
        isOpen={Boolean(activePost)}
        onClose={() => setActivePostId(null)}
        authorName={activePost ? getAuthorName(activePost.author) : undefined}
        onEngagementChange={handleEngagementChange}
        hasPrev={Boolean(prevPost)}
        hasNext={Boolean(nextPost)}
        onPrev={() => prevPost && setActivePostId(prevPost._id)}
        onNext={() => nextPost && setActivePostId(nextPost._id)}
        prevImage={prevPost?.image}
        nextImage={nextPost?.image}
        positionLabel={activeIndex >= 0 ? `${activeIndex + 1} / ${posts.length}` : undefined}
      />
    </main>
  );
};

export default Saved;

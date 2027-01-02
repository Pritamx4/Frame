import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Loader2, Plus, X } from "lucide-react";
import { getApiUrl } from "../config/api";
import { POST_CATEGORIES } from "../constants/categories";
import BrandIcon from "../components/ui/BrandIcon";
import MasonrySkeleton from "../components/ui/MasonrySkeleton";
import PostCard from "../components/posts/PostCard";
import PostLightbox from "../components/posts/PostLightbox";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import {
  SignalLostLensIcon,
  UnfocusedSearchIcon,
} from "../components/illustrations/EmptyStateIcons";
import SearchBar from "../components/search/SearchBar";
import usePostActions from "../hooks/usePostActions";

const getAuthorName = (author) => {
  if (!author) return "curator";
  if (typeof author === "string") return author;
  if (typeof author === "object") {
    return author.username || author.name || "curator";
  }
  return "curator";
};

const getAuthorInitial = (author) => {
  const name = getAuthorName(author);
  return name ? name.charAt(0).toUpperCase() : "C";
};

// Supports both populated author objects and plain author ID strings.
const getAuthorId = (author) => {
  if (!author) return null;
  if (typeof author === "string") return author;
  if (typeof author === "object") return author._id || author.id || null;
  return null;
};

const Feed = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const scrollContainerRef = useRef(null);
  const loadMoreRef = useRef(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [updatePostId, setUpdatePostId] = useState(null);
  const [updatedCaptions, setUpdatedCaptions] = useState("");
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [guestDismissed, setGuestDismissed] = useState(
    () => localStorage.getItem("frame_guest_intro_dismissed") === "true"
  );
  const [activePostId, setActivePostId] = useState(null);

  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  // Debounce server-side search query so older/AI-tagged shots are searchable without spamming API.
  useEffect(() => {
    const trimmed = searchTerm.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) {
            next.set("q", trimmed);
          } else {
            next.delete("q");
          }
          return next;
        },
        { replace: true }
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, setSearchParams]);

  const handleDismissGuestIntro = () => {
    localStorage.setItem("frame_guest_intro_dismissed", "true");
    setGuestDismissed(true);
  };

  // Reuse cached ["me"] data so action buttons appear only on own posts without extra requests.
  const { data: meData } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await axios.get(getApiUrl("/api/profiles/me"), { withCredentials: true });
      return res.data || null;
    },
    enabled: isLoggedIn,
  });
  const currentUser = isLoggedIn ? meData?.user || null : null;

  const {
    data: feedData,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["posts", "feed", selectedCategory, debouncedQuery],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const categoryParam =
        selectedCategory !== "all" ? `&category=${encodeURIComponent(selectedCategory)}` : "";
      const searchParam = debouncedQuery ? `&q=${encodeURIComponent(debouncedQuery)}` : "";
      const response = await axios.get(
        getApiUrl(`/api/posts?page=${pageParam}&limit=20${categoryParam}${searchParam}`)
      );
      const pagePosts = Array.isArray(response.data?.posts)
        ? response.data.posts
        : Array.isArray(response.data)
          ? response.data
          : [];
      return {
        posts: pagePosts,
        pagination: response.data?.pagination || null,
      };
    },
    getNextPageParam: (lastPage) =>
      lastPage?.pagination?.hasNextPage ? lastPage.pagination.currentPage + 1 : undefined,
  });

  const posts = useMemo(() => {
    const pages = feedData?.pages || [];
    const seen = new Set();
    const list = [];
    for (const page of pages) {
      for (const post of page.posts || []) {
        if (!post?._id || seen.has(post._id)) continue;
        seen.add(post._id);
        list.push(post);
      }
    }
    return list;
  }, [feedData]);

  const setPosts = (updater) => {
    queryClient.setQueriesData({ queryKey: ["posts", "feed"] }, (old) => {
      if (!old?.pages) return old;
      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          posts: typeof updater === "function" ? updater(page.posts || []) : updater,
        })),
      };
    });
  };

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    const root = scrollContainerRef.current;
    if (!sentinel || !hasNextPage) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { root, rootMargin: "300px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, posts.length]);

  const { handleDelete, handleUpdate } = usePostActions({
    setPosts,
    caption: updatedCaptions,
    setCaption: setUpdatedCaptions,
    setUpdatePostId,
    setMenuOpenId,
  });

  const handleEngagementChange = (postId, patch) => {
    setPosts((prev) => prev.map((item) => (item._id === postId ? { ...item, ...patch } : item)));
  };

  const hasSearchQuery = debouncedQuery.length > 0;
  const filteredPosts = posts;
  const activeIndex = activePostId
    ? filteredPosts.findIndex((item) => item._id === activePostId)
    : -1;
  const activePost = activeIndex >= 0 ? filteredPosts[activeIndex] : null;
  const prevPost = activeIndex > 0 ? filteredPosts[activeIndex - 1] : null;
  const nextPost =
    activeIndex >= 0 && activeIndex < filteredPosts.length - 1
      ? filteredPosts[activeIndex + 1]
      : null;

  return (
    <main className="flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-bg p-4 md:h-dvh md:px-8 md:pt-7 md:pb-14">
      <div className="mx-auto flex min-h-0 w-full max-w-[1380px] flex-1 flex-col">
        {/* ── TOP EDITORIAL HEADER ── */}
        <div className="sticky top-0 z-30 flex shrink-0 flex-wrap items-center justify-between gap-y-2 border-b border-line bg-bg pb-2.5 md:relative md:flex-nowrap md:gap-4 md:border-line-subtle md:pb-[18px]">
          <div>
            <span className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-subtle">
              {filteredPosts.length} {filteredPosts.length === 1 ? "SHOT" : "SHOTS"}
            </span>
            <h1 className="font-masthead m-0 text-[26px] leading-[1.1] text-ink md:text-[34px]">
              Still & Raw
            </h1>
          </div>

          <div className="contents md:flex md:items-center md:gap-3">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              className="order-3 mt-1 md:order-0 md:mt-0"
            />

            {isLoggedIn ? (
              <Link
                to="/create"
                state={{ from: "/feed" }}
                className="order-2 inline-flex h-8 items-center gap-1.5 bg-ink px-3 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-bg no-underline transition-all duration-150 hover:bg-ink/85 md:px-3.5"
              >
                <Plus size={12} strokeWidth={2.5} aria-hidden="true" />
                <span className="md:hidden">CREATE</span>
                <span className="hidden md:inline">Create Post</span>
              </Link>
            ) : (
              <Link
                to="/auth?tab=login"
                className="order-2 inline-flex h-8 items-center gap-1.5 bg-ink px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-bg no-underline transition-all duration-150 hover:bg-ink/85"
              >
                <span>Sign In to Upload</span>
              </Link>
            )}
          </div>
        </div>

        {/* Category filter pills */}
        <div
          role="tablist"
          aria-label="Filter by category"
          className="no-scrollbar flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-line-subtle py-2.5"
        >
          {[{ value: "all", label: "All" }, ...POST_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.value)}
                className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                  active
                    ? "border-ink bg-ink font-semibold text-bg"
                    : "border-line bg-surface text-muted hover:border-line-2 hover:text-ink"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Dismissible guest intro pitch */}
        {!isLoggedIn && !guestDismissed && (
          <div className="mt-3 flex shrink-0 items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5">
            <p className="min-w-0 text-xs text-muted">
              <span className="font-semibold text-ink">Frame</span> — Ad-free photography archive.
              No algorithm, just still &amp; raw shots.
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/auth?tab=register"
                className="rounded-lg bg-ink px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-bg no-underline transition-colors hover:bg-ink/85"
              >
                Join
              </Link>
              <button
                type="button"
                onClick={handleDismissGuestIntro}
                aria-label="Dismiss intro"
                className="flex h-6 w-6 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div
          ref={scrollContainerRef}
          className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto"
        >
          {/* Loading State */}
          {isLoading && <MasonrySkeleton variant="feed" />}

          {/* Error State */}
          {!isLoading && isError && (
            <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
              <EmptyStateCanvas
                eyebrow="NETWORK ERROR"
                title="Couldn’t load feed"
                description="Check your connection and try again."
                action={{
                  label: "RETRY",
                  onClick: () => refetch(),
                }}
                icon={<SignalLostLensIcon />}
              />
            </div>
          )}

          {/* Continuous Bento Feed Section */}
          {!isLoading && !isError && filteredPosts.length > 0 && (
            <div className="mt-4 md:mt-6">
              <div className="columns-2 gap-2 sm:gap-3 md:grid md:auto-rows-47.5 md:grid-flow-dense md:grid-cols-4 lg:auto-rows-52.5 xl:grid-cols-6">
                {filteredPosts.map((post, index) => {
                  const currentUserId = currentUser?._id || currentUser?.id;
                  const postAuthorId = getAuthorId(post.author || post.user);
                  const isOwnPost = Boolean(
                    currentUserId && postAuthorId && String(currentUserId) === String(postAuthorId)
                  );

                  return (
                    <PostCard
                      key={post._id}
                      post={post}
                      index={index}
                      isOwnPost={isOwnPost}
                      menuOpenId={menuOpenId}
                      updatePostId={updatePostId}
                      updatedCaptions={updatedCaptions}
                      setUpdatedCaptions={setUpdatedCaptions}
                      setUpdatePostId={setUpdatePostId}
                      setMenuOpenId={setMenuOpenId}
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                      onEngagementChange={handleEngagementChange}
                      onOpenPreview={setActivePostId}
                      getAuthorName={getAuthorName}
                      getAuthorInitial={getAuthorInitial}
                    />
                  );
                })}
              </div>

              {/* Infinite scroll sentinel & footer */}
              <div
                ref={loadMoreRef}
                className="flex min-h-14 items-center justify-center py-6"
                aria-live="polite"
              >
                {isFetchingNextPage ? (
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    Loading more shots…
                  </span>
                ) : hasNextPage ? (
                  <button
                    type="button"
                    onClick={() => fetchNextPage()}
                    className="rounded-xl border border-line bg-surface px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted transition-colors hover:border-line-2 hover:bg-surface-2 hover:text-ink"
                  >
                    Load more
                  </button>
                ) : (
                  !hasSearchQuery && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                      All caught up · {posts.length} {posts.length === 1 ? "shot" : "shots"}
                    </span>
                  )
                )}
              </div>
            </div>
          )}

          {/* Search Empty State */}
          {!isLoading && !isError && hasSearchQuery && filteredPosts.length === 0 && (
            <div className="flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
              <EmptyStateCanvas
                fullBleed
                eyebrow="SEARCH"
                title="No matches found"
                description="Try another keyword, tag, or creator username."
                action={{
                  label: "CLEAR SEARCH",
                  onClick: () => {
                    setSearchTerm("");
                    setDebouncedQuery("");
                  },
                }}
                icon={<UnfocusedSearchIcon />}
              />
            </div>
          )}

          {/* Default Empty Archive / Empty Category State */}
          {!isLoading &&
            !isError &&
            !hasSearchQuery &&
            filteredPosts.length === 0 &&
            (selectedCategory !== "all" ? (
              <div className="flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
                <EmptyStateCanvas
                  fullBleed
                  eyebrow="CATEGORY"
                  title="No shots in this category yet"
                  description="Check back soon or browse the full photography archive."
                  action={{
                    label: "VIEW ALL SHOTS",
                    onClick: () => setSelectedCategory("all"),
                  }}
                  icon={<UnfocusedSearchIcon />}
                />
              </div>
            ) : (
              <EmptyStateCanvas fullBleed className="min-h-0 flex-1">
                <Link
                  to={isLoggedIn ? "/create" : "/auth?tab=register"}
                  className="inline-flex text-ink opacity-25 transition-all duration-300 hover:scale-105 hover:opacity-85"
                  title="Initialize Archive"
                  aria-label="Initialize Archive"
                >
                  <BrandIcon size={128} strokeWidth={1.5} />
                </Link>
              </EmptyStateCanvas>
            ))}
        </div>
      </div>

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
        positionLabel={
          activeIndex >= 0 ? `${activeIndex + 1} / ${filteredPosts.length}` : undefined
        }
      />
    </main>
  );
};

export default Feed;

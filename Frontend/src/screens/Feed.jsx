import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Plus } from "lucide-react";
import { getApiUrl } from "../config/api";
import BrandIcon from "../components/ui/BrandIcon";
import Loading from "../components/ui/Loading";
import PostCard from "../components/posts/PostCard";
import SpotlightHero from "../components/feed/SpotlightHero";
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
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [updatePostId, setUpdatePostId] = useState(null);
  const [updatedCaptions, setUpdatedCaptions] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [postsRequestId, setPostsRequestId] = useState(0);

  // Get the currently logged-in user so action buttons appear only on their posts.
  useEffect(() => {
    axios
      .get(getApiUrl("/api/profiles/me"))
      .then((res) => {
        setCurrentUser(res.data?.user || null);
      })
      .catch(() => {
        setCurrentUser(null);
      });
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchPosts = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get(getApiUrl("/api/posts"));
        const data = Array.isArray(response.data?.posts)
          ? response.data.posts
          : Array.isArray(response.data)
            ? response.data
            : [];
        if (isMounted) setPosts(data);
      } catch {
        if (isMounted) setError("Failed to load posts.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchPosts();
    return () => {
      isMounted = false;
    };
  }, [postsRequestId]);

  const { handleDelete, handleUpdate } = usePostActions({
    setPosts,
    caption: updatedCaptions,
    setCaption: setUpdatedCaptions,
    setUpdatePostId,
    setMenuOpenId,
  });

  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredPosts = normalizedSearchTerm
    ? posts.filter((post) => {
        const caption = String(post.caption || "").toLowerCase();
        const authorName = String(getAuthorName(post.author || post.user) || "").toLowerCase();
        return (
          caption.includes(normalizedSearchTerm) || authorName.includes(normalizedSearchTerm)
        );
      })
    : posts;
  const hasSearchQuery = normalizedSearchTerm.length > 0;

  return (
    <main className="flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-[#0A0A0A] p-4 md:h-dvh md:px-8 md:pt-7 md:pb-14">
      <div className="mx-auto flex min-h-0 w-full max-w-[1380px] flex-1 flex-col">
        {/* ── TOP EDITORIAL HEADER ── */}
        <div className="sticky top-0 z-30 flex shrink-0 flex-wrap items-center justify-between gap-y-2 border-b border-[#222222] bg-[#0A0A0A] pb-2.5 md:relative md:flex-nowrap md:gap-4 md:border-[#1A1A1A] md:pb-[18px]">
          <div>
            <span className="mb-1 block font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#555555]">
              {filteredPosts.length} {filteredPosts.length === 1 ? "SHOT" : "SHOTS"}
            </span>
            <h1 className="font-masthead m-0 text-[26px] leading-[1.1] text-[#EDEDED] md:text-[34px]">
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
                className="order-2 inline-flex h-9 items-center gap-1.5 bg-[#EDEDED] px-3 font-mono text-xs font-bold uppercase tracking-[0.08em] text-[#0A0A0A] no-underline transition-all duration-150 hover:bg-white md:h-auto md:px-4 md:py-2"
              >
                <Plus size={12} strokeWidth={2.5} aria-hidden="true" />
                <span className="md:hidden">CREATE</span>
                <span className="hidden md:inline">Create Post</span>
              </Link>
            ) : (
              <Link
                to="/auth?tab=login"
                className="order-2 inline-flex h-9 items-center gap-1.5 bg-[#EDEDED] px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0A0A0A] no-underline transition-all duration-150 hover:bg-white"
              >
                <span>Sign In to Upload</span>
              </Link>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
          {/* Loading State */}
          {isLoading && <Loading />}

          {/* Error State */}
          {!isLoading && error && (
            <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
              <EmptyStateCanvas
                eyebrow="NETWORK ERROR"
                title="Couldn’t load feed"
                description="Check your connection and try again."
                action={{
                  label: "RETRY",
                  onClick: () => setPostsRequestId((requestId) => requestId + 1),
                }}
                icon={<SignalLostLensIcon />}
              />
            </div>
          )}

          {/* Curator Spotlight Hero */}
          {!isLoading && !error && filteredPosts.length > 0 && (
            <SpotlightHero
              posts={filteredPosts}
              getAuthorName={getAuthorName}
              getAuthorInitial={getAuthorInitial}
            />
          )}

          {/* Continuous Bento Feed Section */}
          {!isLoading && !error && filteredPosts.length > 0 && (
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#161616] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-block h-1.5 w-1.5 bg-[#EDEDED]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#888888]">
                    Full Community Stream
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#555555]">
                  ALL ARCHIVED WORKS ({filteredPosts.length})
                </span>
              </div>

              <div className="grid auto-rows-35 grid-flow-dense grid-cols-2 gap-2 sm:auto-rows-47.5 sm:gap-3 md:grid-cols-4 lg:auto-rows-52.5 xl:grid-cols-6">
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
                      getAuthorName={getAuthorName}
                      getAuthorInitial={getAuthorInitial}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Search Empty State */}
          {!isLoading && !error && hasSearchQuery && filteredPosts.length === 0 && (
            <div className="flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
              <EmptyStateCanvas
                fullBleed
                eyebrow="SEARCH"
                title="No matches found"
                description="Try another caption or username."
                action={{
                  label: "CLEAR SEARCH",
                  onClick: () => setSearchTerm(""),
                }}
                icon={<UnfocusedSearchIcon />}
              />
            </div>
          )}

          {/* Default Empty Archive State */}
          {!isLoading && !error && !hasSearchQuery && filteredPosts.length === 0 && (
            <EmptyStateCanvas fullBleed className="min-h-0 flex-1">
              <Link
                to={isLoggedIn ? "/create" : "/auth?tab=register"}
                className="inline-flex text-[#EDEDED] opacity-25 transition-all duration-300 hover:scale-105 hover:opacity-85"
                title="Initialize Archive"
                aria-label="Initialize Archive"
              >
                <BrandIcon size={128} strokeWidth={1.5} />
              </Link>
            </EmptyStateCanvas>
          )}
        </div>
      </div>
    </main>
  );
};

export default Feed;

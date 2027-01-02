import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { ChevronLeft } from "lucide-react";
import { getApiUrl } from "../config/api";
import Loading from "../components/ui/Loading";
import PostCard from "../components/posts/PostCard";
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
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchSavedPosts = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me/saved?limit=50"));
        if (isMounted) {
          setPosts(Array.isArray(data?.posts) ? data.posts : []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          if (isMounted) navigate("/auth?tab=login", { replace: true });
          return;
        }
        if (isMounted) {
          setError(err.response?.data?.message || "Failed to load saved shots.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSavedPosts();
    return () => {
      isMounted = false;
    };
  }, [navigate, requestId]);

  const handleEngagementChange = (postId, patch) => {
    if ("isSaved" in patch && !patch.isSaved) {
      setPosts((prev) => prev.filter((item) => item._id !== postId));
      return;
    }

    setPosts((prev) => prev.map((item) => (item._id === postId ? { ...item, ...patch } : item)));
  };

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/feed");
    }
  };

  if (loading) return <Loading />;

  const isEmpty = !error && posts.length === 0;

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
              {!error && (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-subtle">
                  {posts.length} {posts.length === 1 ? "shot" : "shots"}
                </span>
              )}
            </div>
          </div>
        </header>

        {!error && posts.length > 0 && (
          <div className="columns-2 gap-2 sm:columns-3 sm:gap-3 md:columns-[200px] lg:columns-[220px]">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                variant="profile"
                isOwnPost={false}
                showAuthorBadge
                onEngagementChange={handleEngagementChange}
                getAuthorName={getAuthorName}
                getAuthorInitial={getAuthorInitial}
              />
            ))}
          </div>
        )}
      </div>

      {error && (
        <EmptyStateCanvas
          fullBleed
          className="min-h-0 flex-1"
          eyebrow="NETWORK ERROR"
          title="Couldn’t load saved shots"
          description={error}
          action={{ label: "RETRY", onClick: () => setRequestId((id) => id + 1) }}
          icon={<SignalLostLensIcon />}
        />
      )}

      {isEmpty && <SavedEmptyState className="min-h-0 flex-1" />}
    </main>
  );
};

export default Saved;

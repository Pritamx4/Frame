import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { ChevronLeft, ChevronRight, Heart, MessageSquare } from "lucide-react";
import { getApiUrl } from "../../config/api";
import MasonrySkeleton from "../ui/MasonrySkeleton";
import PostCard from "../posts/PostCard";
import PostLightbox from "../posts/PostLightbox";
import EmptyStateCanvas from "../illustrations/EmptyStateCanvas";
import { EmptyContactSheetIcon, SignalLostLensIcon } from "../illustrations/EmptyStateIcons";

const ACTIVITY_SECTIONS = [
  {
    key: "likes",
    label: "Likes",
    description: "Shots you've liked across Frame.",
    icon: Heart,
  },
  {
    key: "comments",
    label: "Comments",
    description: "Your comments and replies.",
    icon: MessageSquare,
  },
];

const getAuthorName = (author) => {
  if (!author) return "curator";
  if (typeof author === "string") return author;
  return author.username || author.name || "curator";
};

const getAuthorInitial = (author) => {
  const name = getAuthorName(author);
  return name ? name.charAt(0).toUpperCase() : "C";
};

const YourActivity = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const outletContext = useOutletContext();
  const setSubHeader = outletContext?.setSubHeader;
  const [activeSection, setActiveSection] = useState(null);
  const [activePostId, setActivePostId] = useState(null);

  useEffect(() => {
    if (!setSubHeader) return undefined;

    if (activeSection === "likes") {
      setSubHeader({
        title: "Likes",
        onBack: () => setActiveSection(null),
      });
    } else if (activeSection === "comments") {
      setSubHeader({
        title: "Comments",
        onBack: () => setActiveSection(null),
      });
    } else {
      setSubHeader(null);
    }

    return () => setSubHeader(null);
  }, [activeSection, setSubHeader]);

  const {
    data: likedPosts = [],
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["posts", "likes"],
    queryFn: async () => {
      const { data } = await axios.get(getApiUrl("/api/profiles/me/likes?limit=50"));
      return Array.isArray(data?.posts) ? data.posts : [];
    },
    enabled: activeSection === "likes",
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
      ? queryError.response?.data?.message || "Failed to load liked shots."
      : "";

  const handleEngagementChange = (postId, patch) => {
    if ("isLiked" in patch && !patch.isLiked) {
      if (activePostId === postId) {
        const idx = likedPosts.findIndex((item) => item._id === postId);
        const fallback = likedPosts[idx + 1] || likedPosts[idx - 1] || null;
        setActivePostId(fallback?._id || null);
      }
      queryClient.setQueryData(["posts", "likes"], (old = []) =>
        old.filter((item) => item._id !== postId)
      );
      return;
    }

    queryClient.setQueryData(["posts", "likes"], (old = []) =>
      old.map((item) => (item._id === postId ? { ...item, ...patch } : item))
    );
  };

  const backBtnClass =
    "group flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-all duration-150 hover:border-line-2 hover:bg-surface-2 hover:text-ink active:scale-95";

  if (activeSection === "likes") {
    const activeIndex = activePostId
      ? likedPosts.findIndex((item) => item._id === activePostId)
      : -1;
    const activePost = activeIndex >= 0 ? likedPosts[activeIndex] : null;
    const prevPost = activeIndex > 0 ? likedPosts[activeIndex - 1] : null;
    const nextPost =
      activeIndex >= 0 && activeIndex < likedPosts.length - 1 ? likedPosts[activeIndex + 1] : null;

    return (
      <div className="flex flex-col gap-6 pb-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveSection(null)}
              aria-label="Back to your activity"
              className={`hidden md:flex ${backBtnClass.replace("flex ", "")}`}
            >
              <ChevronLeft
                size={18}
                strokeWidth={2}
                className="transition-transform duration-150 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </button>
            <div>
              <h1 className="hidden text-xl font-semibold leading-tight text-ink md:block md:text-2xl">
                Likes
              </h1>
              <p className="text-sm text-muted md:mt-0.5">
                {!isLoading && !error
                  ? `${likedPosts.length} ${likedPosts.length === 1 ? "shot" : "shots"} you've liked.`
                  : "Shots you've liked across Frame."}
              </p>
            </div>
          </div>
        </div>

        {isLoading && <MasonrySkeleton variant="profile" />}

        {!isLoading && error && (
          <div className="h-80 min-h-64 w-full max-w-md">
            <EmptyStateCanvas
              className="overflow-hidden rounded-2xl bg-surface"
              eyebrow="NETWORK ERROR"
              title="Couldn’t load likes"
              description={error}
              action={{ label: "RETRY", onClick: () => refetch() }}
              icon={<SignalLostLensIcon />}
            />
          </div>
        )}

        {!isLoading && !error && likedPosts.length === 0 && (
          <div className="h-80 min-h-64 w-full max-w-md">
            <EmptyStateCanvas
              className="overflow-hidden rounded-2xl bg-surface"
              eyebrow="LIKES"
              title="No liked shots yet"
              description="Tap the heart or double-tap any shot in the feed to see it here."
              action={{ label: "EXPLORE FEED", to: "/feed" }}
              icon={<EmptyContactSheetIcon />}
            />
          </div>
        )}

        {!isLoading && !error && likedPosts.length > 0 && (
          <div className="columns-2 gap-2 sm:columns-3 sm:gap-3 md:columns-[200px] lg:columns-[220px]">
            {likedPosts.map((post) => (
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
          positionLabel={activeIndex >= 0 ? `${activeIndex + 1} / ${likedPosts.length}` : undefined}
        />
      </div>
    );
  }

  if (activeSection === "comments") {
    return (
      <div className="flex flex-col gap-6 pb-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveSection(null)}
            aria-label="Back to your activity"
            className={`hidden md:flex ${backBtnClass.replace("flex ", "")}`}
          >
            <ChevronLeft
              size={18}
              strokeWidth={2}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>
          <div>
            <h1 className="hidden text-xl font-semibold leading-tight text-ink md:block md:text-2xl">
              Comments
            </h1>
            <p className="text-sm text-muted md:mt-0.5">Your comments and replies.</p>
          </div>
        </div>

        <div className="h-80 min-h-64 w-full max-w-md">
          <EmptyStateCanvas
            className="overflow-hidden rounded-2xl bg-surface"
            eyebrow="IN DEVELOPMENT"
            title="Comments coming soon"
            description="Once comments launch, you'll be able to review and manage them right here."
            icon={<MessageSquare size={42} strokeWidth={1.3} aria-hidden="true" />}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="hidden text-xl font-semibold text-ink md:block md:text-2xl">
          Your Activity
        </h1>
        <p className="text-sm text-muted">Review your interactions across Frame.</p>
      </div>

      <div className="w-full max-w-md divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {ACTIVITY_SECTIONS.map(({ key, label, description, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveSection(key)}
            className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-surface-2"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-2 bg-surface-2 text-ink">
                <Icon size={16} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{label}</p>
                <p className="mt-0.5 text-xs text-muted">{description}</p>
              </div>
            </div>
            <ChevronRight size={18} className="shrink-0 text-subtle" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default YourActivity;

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { getApiUrl } from "../config/api";
import BrandIcon from "../components/BrandIcon";
import Loading from "../components/Loading";
import PostCard from "../components/posts/PostCard";
import StudioEmptyState from "../components/illustrations/StudioEmptyState";
import SearchBar from "../components/search/SearchBar";

// Dynamic editorial Bento pattern (36 distinct rhythms before repeating, ~5-6 viewport scroll cycles)
const BENTO_CYCLE = [
  // --- Cluster 1 (Left Hero Anchor) ---
  { gridColumn: "span 2", gridRow: "span 2" }, // 0: Large 2x2
  { gridColumn: "span 1", gridRow: "span 1" }, // 1: Square
  { gridColumn: "span 1", gridRow: "span 2" }, // 2: Tall Portrait
  { gridColumn: "span 1", gridRow: "span 1" }, // 3: Square
  { gridColumn: "span 2", gridRow: "span 1" }, // 4: Wide Cinematic
  { gridColumn: "span 1", gridRow: "span 1" }, // 5: Square
  { gridColumn: "span 1", gridRow: "span 1" }, // 6: Square

  // --- Cluster 2 (Right Tall Anchor) ---
  { gridColumn: "span 1", gridRow: "span 1" }, // 7: Square
  { gridColumn: "span 2", gridRow: "span 1" }, // 8: Wide Cinematic
  { gridColumn: "span 1", gridRow: "span 2" }, // 9: Tall Portrait
  { gridColumn: "span 1", gridRow: "span 1" }, // 10: Square
  { gridColumn: "span 1", gridRow: "span 1" }, // 11: Square
  { gridColumn: "span 1", gridRow: "span 1" }, // 12: Square
  { gridColumn: "span 2", gridRow: "span 2" }, // 13: Large 2x2

  // --- Cluster 3 (Center Hero + Cinematic Banner) ---
  { gridColumn: "span 1", gridRow: "span 1" }, // 14: Square
  { gridColumn: "span 1", gridRow: "span 2" }, // 15: Tall Portrait
  { gridColumn: "span 2", gridRow: "span 2" }, // 16: Large 2x2
  { gridColumn: "span 1", gridRow: "span 1" }, // 17: Square
  { gridColumn: "span 2", gridRow: "span 1" }, // 18: Wide Cinematic
  { gridColumn: "span 1", gridRow: "span 1" }, // 19: Square
  { gridColumn: "span 1", gridRow: "span 1" }, // 20: Square

  // --- Cluster 4 (Full-width Dramatic Spread) ---
  { gridColumn: "span 1", gridRow: "span 1" }, // 21: Square
  { gridColumn: "span 1", gridRow: "span 1" }, // 22: Square
  { gridColumn: "span 2", gridRow: "span 1" }, // 23: Wide Cinematic
  { gridColumn: "span 1", gridRow: "span 2" }, // 24: Tall Portrait
  { gridColumn: "span 1", gridRow: "span 1" }, // 25: Square
  { gridColumn: "span 2", gridRow: "span 2" }, // 26: Large 2x2
  { gridColumn: "span 1", gridRow: "span 1" }, // 27: Square

  // --- Cluster 5 (Twin Columns with Wide Cap) ---
  { gridColumn: "span 2", gridRow: "span 1" }, // 28: Wide Cinematic
  { gridColumn: "span 1", gridRow: "span 2" }, // 29: Tall Portrait
  { gridColumn: "span 1", gridRow: "span 1" }, // 30: Square
  { gridColumn: "span 1", gridRow: "span 1" }, // 31: Square
  { gridColumn: "span 1", gridRow: "span 2" }, // 32: Tall Portrait
  { gridColumn: "span 2", gridRow: "span 2" }, // 33: Large 2x2
  { gridColumn: "span 1", gridRow: "span 1" }, // 34: Square
  { gridColumn: "span 1", gridRow: "span 1" }, // 35: Square
];

const getBentoSpan = (index) => {
  return BENTO_CYCLE[index % BENTO_CYCLE.length];
};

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

  // Get the currently logged-in user so action buttons appear only on their posts.
  useEffect(() => {
    axios
      .get(getApiUrl("/api/profile/me"))
      .then((res) => {
        setCurrentUser(res.data?.user || null);
      })
      .catch(() => {
        setCurrentUser(null);
      });
  }, []);

  useEffect(() => {
    axios
      .get(getApiUrl("/api/posts"))
      .then((res) => {
        const data = Array.isArray(res.data?.posts)
          ? res.data.posts
          : Array.isArray(res.data)
            ? res.data
            : [];
        setPosts(data);
        setIsLoading(false);
      })
      .catch(() => {
        setError("Failed to load posts.");
        setIsLoading(false);
      });
  }, []);

  const handleDelete = async (_id) => {
    try {
      await axios.delete(getApiUrl(`/api/posts/${_id}`));
      setPosts((prev) => prev.filter((p) => p._id !== _id));
      setMenuOpenId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async (_id) => {
    try {
      await axios.patch(getApiUrl(`/api/posts/${_id}`), {
        caption: updatedCaptions,
      });
      setPosts((prev) => prev.map((p) => (p._id === _id ? { ...p, caption: updatedCaptions } : p)));
      setUpdatePostId(null);
      setUpdatedCaptions("");
      setMenuOpenId(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Responsive: mobile = 2 cols, desktop = 4 cols
  const [cols, setCols] = useState(window.innerWidth >= 768 ? 4 : 2);
  useEffect(() => {
    const onResize = () => setCols(window.innerWidth >= 768 ? 4 : 2);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isMobile = cols === 2;
  const ROW_HEIGHT = isMobile ? 140 : 210;

  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredPosts = normalizedSearchTerm
    ? posts.filter((post) => {
        const caption = String(post.caption || "").toLowerCase();
        const authorName = String(
          getAuthorName(post.author || post.user),
        ).toLowerCase();
        return (
          caption.includes(normalizedSearchTerm) ||
          authorName.includes(normalizedSearchTerm)
        );
      })
    : posts;
  const hasSearchQuery = normalizedSearchTerm.length > 0;
  const isStudioEmpty =
    !isLoading &&
    !error &&
    !hasSearchQuery &&
    filteredPosts.length === 0;

  return (
    <main
      style={{
        minHeight: isStudioEmpty
          ? isMobile
            ? "calc(100vh - 64px)"
            : "100vh"
          : "100vh",
        height: isStudioEmpty
          ? isMobile
            ? "calc(100dvh - 64px)"
            : "100dvh"
          : undefined,
        boxSizing: isStudioEmpty ? "border-box" : undefined,
        display: isStudioEmpty ? "flex" : undefined,
        flexDirection: isStudioEmpty ? "column" : undefined,
        overflow: isStudioEmpty ? "hidden" : undefined,
        backgroundColor: "#0A0A0A",
        padding: isMobile ? "24px 16px 48px" : "28px 32px 56px",
      }}
    >
      <div
        style={{
          maxWidth: "1380px",
          margin: "0 auto",
          ...(isStudioEmpty
            ? {
                width: "100%",
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              }
            : {}),
        }}
      >
        {/* ── TOP EDITORIAL HEADER ── */}
        <div
          style={{
            marginBottom: 28,
            paddingBottom: 18,
            borderBottom: "1px solid #1A1A1A",
            display: "flex",
            flexShrink: isStudioEmpty ? 0 : undefined,
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <span
              style={{
                fontSize: 9,
                fontWeight: 600,
                textTransform: "uppercase",
                fontFamily: "monospace",
                letterSpacing: "0.14em",
                color: "#555555",
                display: "block",
                marginBottom: 4,
              }}
            >
              Curated Exhibition & Visual Archive
            </span>
            <h1
              className="font-masthead"
              style={{
                fontSize: isMobile ? 26 : 34,
                color: "#EDEDED",
                margin: 0,
                lineHeight: 1.1,
              }}
            >
              The Visual Archive
            </h1>
          </div>

          {/* Right-Side Actions (At exact horizontal level) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
            <span
              style={{
                fontSize: 10,
                fontFamily: "monospace",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#555555",
                padding: "6px 10px",
                border: "1px solid #1C1C1C",
                borderRadius: 0,
              }}
            >
              {filteredPosts.length} {filteredPosts.length === 1 ? "EXPOSURE" : "EXPOSURES"}
            </span>

            {isLoggedIn ? (
              <Link
                to="/create-post"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 16px",
                  borderRadius: 0, // Laser-sharp
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: "monospace",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  backgroundColor: "#EDEDED",
                  color: "#0A0A0A",
                  textDecoration: "none",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FFFFFF")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#EDEDED")}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                <span>Create Post</span>
              </Link>
            ) : (
              <Link
                to="/auth?tab=login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: 0,
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: "monospace",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  backgroundColor: "#141414",
                  border: "1px solid #242424",
                  color: "#EDEDED",
                  textDecoration: "none",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#444444")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#242424")}
              >
                <span>Sign In to Upload</span>
              </Link>
            )}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && <Loading />}

        {/* Error State */}
        {!isLoading && error && (
          <p
            style={{
              padding: "64px 0",
              textAlign: "center",
              fontSize: 13,
              fontFamily: "monospace",
              color: "#888",
            }}
          >
            {error}
          </p>
        )}

        {/* ── STITCH BENTO GALLERY HERO (Curator Spotlight) ── */}
        {!isLoading && !error && filteredPosts.length > 0 && (
          <section style={{ marginBottom: 40 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : filteredPosts.length >= 2 ? "7fr 5fr" : "1fr",
                gap: 12,
                minHeight: isMobile ? "auto" : "360px",
              }}
            >
              {/* Primary Hero Spotlight Card (posts[0]) */}
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: 0,
                  border: "1px solid #1F1F1F",
                  backgroundColor: "#111111",
                  minHeight: isMobile ? "240px" : "360px",
                }}
                onMouseEnter={(e) => {
                  const img = e.currentTarget.querySelector("img");
                  if (img) img.style.transform = "scale(1.03)";
                }}
                onMouseLeave={(e) => {
                  const img = e.currentTarget.querySelector("img");
                  if (img) img.style.transform = "scale(1)";
                }}
              >
                <img
                  src={filteredPosts[0].image}
                  alt={filteredPosts[0].caption || "Featured Spotlight"}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                    transition: "transform 0.5s ease",
                  }}
                />

                {/* Top Metadata Badges */}
                <div
                  style={{
                    position: "absolute",
                    top: 16,
                    left: 16,
                    zIndex: 10,
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#0A0A0A",
                      border: "1px solid #282828",
                      padding: "4px 10px",
                      fontSize: 9,
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                      letterSpacing: "0.12em",
                      color: "#EDEDED",
                      borderRadius: 0,
                    }}
                  >
                    ● CURATOR SPOTLIGHT
                  </span>
                  <span
                    style={{
                      backgroundColor: "rgba(10,10,10,0.75)",
                      backdropFilter: "blur(6px)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      padding: "4px 10px",
                      fontSize: 9,
                      fontFamily: "monospace",
                      color: "#888888",
                      borderRadius: 0,
                    }}
                  >
                    RAW · 35MM EXPOSURE
                  </span>
                </div>

                {/* Bottom Gradient & Information */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: isMobile ? "16px" : "24px",
                    background:
                      "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 65%, transparent 100%)",
                  }}
                >
                  <h2
                    style={{
                      fontSize: isMobile ? 16 : 22,
                      fontWeight: 700,
                      color: "#EDEDED",
                      margin: "0 0 6px",
                      letterSpacing: "-0.02em",
                      lineHeight: 1.3,
                    }}
                  >
                    {filteredPosts[0].caption || "Featured Composition"}
                  </h2>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginTop: 6,
                    }}
                  >
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        backgroundColor: "#222222",
                        border: "1px solid #333333",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#EDEDED",
                      }}
                    >
                      {getAuthorInitial(filteredPosts[0].author)}
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        fontFamily: "monospace",
                        color: "#AAAAAA",
                      }}
                    >
                      Captured by @{getAuthorName(filteredPosts[0].author)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Secondary Companion Panel (posts[1] or Manifesto Box) */}
              {filteredPosts.length >= 2 ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    minHeight: isMobile ? "240px" : "360px",
                  }}
                >
                  {/* Secondary Photo Card */}
                  <div
                    style={{
                      flex: 1,
                      position: "relative",
                      overflow: "hidden",
                      borderRadius: 0,
                      border: "1px solid #1F1F1F",
                      backgroundColor: "#111111",
                      minHeight: "170px",
                    }}
                    onMouseEnter={(e) => {
                      const img = e.currentTarget.querySelector("img");
                      if (img) img.style.transform = "scale(1.03)";
                    }}
                    onMouseLeave={(e) => {
                      const img = e.currentTarget.querySelector("img");
                      if (img) img.style.transform = "scale(1)";
                    }}
                  >
                    <img
                      src={filteredPosts[1].image}
                      alt={
                        filteredPosts[1].caption || "Archive spotlight"
                      }
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                        transition: "transform 0.5s ease",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: "#0A0A0A",
                          border: "1px solid #282828",
                          padding: "3px 8px",
                          fontSize: 8,
                          fontFamily: "monospace",
                          letterSpacing: "0.1em",
                          color: "#EDEDED",
                        }}
                      >
                        FRAME // 02
                      </span>
                    </div>
                    <div
                      style={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        padding: "14px",
                        background:
                          "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                      }}
                    >
                      <p
                        style={{
                          fontSize: 13,
                          color: "#EDEDED",
                          margin: 0,
                          fontWeight: 600,
                        }}
                      >
                        {filteredPosts[1].caption || "Secondary Exhibition"}
                      </p>
                      <span
                        style={{
                          fontSize: 9,
                          fontFamily: "monospace",
                          color: "#888888",
                          display: "block",
                          marginTop: 2,
                        }}
                      >
                        @{getAuthorName(filteredPosts[1].author)}
                      </span>
                    </div>
                  </div>

                  {/* Third Card or Manifesto Card */}
                  {filteredPosts.length >= 3 ? (
                    <div
                      style={{
                        flex: 1,
                        position: "relative",
                        overflow: "hidden",
                        borderRadius: 0,
                        border: "1px solid #1F1F1F",
                        backgroundColor: "#111111",
                        minHeight: "170px",
                      }}
                      onMouseEnter={(e) => {
                        const img = e.currentTarget.querySelector("img");
                        if (img) img.style.transform = "scale(1.03)";
                      }}
                      onMouseLeave={(e) => {
                        const img = e.currentTarget.querySelector("img");
                        if (img) img.style.transform = "scale(1)";
                      }}
                    >
                      <img
                        src={filteredPosts[2].image}
                        alt={
                          filteredPosts[2].caption || "Archive spotlight"
                        }
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                          transition: "transform 0.5s ease",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: 12,
                          left: 12,
                        }}
                      >
                        <span
                          style={{
                            backgroundColor: "#0A0A0A",
                            border: "1px solid #282828",
                            padding: "3px 8px",
                            fontSize: 8,
                            fontFamily: "monospace",
                            letterSpacing: "0.1em",
                            color: "#EDEDED",
                          }}
                        >
                          FRAME // 03
                        </span>
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          padding: "14px",
                          background:
                            "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                        }}
                      >
                        <p
                          style={{
                            fontSize: 13,
                            color: "#EDEDED",
                            margin: 0,
                            fontWeight: 600,
                          }}
                        >
                          {filteredPosts[2].caption || "Tertiary Exhibition"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        flex: 1,
                        backgroundColor: "#111111",
                        border: "1px solid #1F1F1F",
                        borderRadius: 0,
                        padding: "20px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <BrandIcon size={26} strokeWidth={1.5} />
                        <span
                          style={{
                            fontSize: 11,
                            fontFamily: "monospace",
                            letterSpacing: "0.1em",
                            color: "#888888",
                          }}
                        >
                          FRAME ARCHIVE
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: 12,
                          color: "#777777",
                          margin: "12px 0 0",
                          lineHeight: 1.5,
                        }}
                      >
                        A minimal sanctuary for pure light and shadow. Preserving visual narratives
                        across space and time.
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </section>
        )}

        {/* ── CONTINUOUS BENTO FEED SECTION ── */}
        {!isLoading && !error && filteredPosts.length > 0 && (
          <div>
            {/* Section Divider Bar */}
            <div
              style={{
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 12,
                borderBottom: "1px solid #161616",
                paddingBottom: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    backgroundColor: "#EDEDED",
                    display: "inline-block",
                  }}
                />
                <span
                  style={{
                    fontSize: 11,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: "0.14em",
                    color: "#888888",
                  }}
                >
                  Full Community Stream
                </span>
              </div>
              <span
                style={{
                  fontSize: 10,
                  fontFamily: "monospace",
                  color: "#555555",
                }}
              >
                ALL ARCHIVED WORKS ({filteredPosts.length})
              </span>
            </div>

            {/* Asymmetric Non-Repetitive Bento Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gridAutoRows: `${ROW_HEIGHT}px`,
                gridAutoFlow: "dense",
                gap: 10,
              }}
            >
              {filteredPosts.map((post, index) => {
                const currentUserId = currentUser?._id || currentUser?.id;
                const postAuthorId = getAuthorId(post.author || post.user);
                const isOwnPost = Boolean(
                  currentUserId && postAuthorId && String(currentUserId) === String(postAuthorId)
                );

                const span = isMobile
                  ? index % 7 === 0
                    ? {
                        gridColumn: "span 2",
                        gridRow: "span 1",
                      }
                    : {
                        gridColumn: "span 1",
                        gridRow: "span 1",
                      }
                  : getBentoSpan(index);

                return (
                  <PostCard
                    key={post._id}
                    post={post}
                    span={span}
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

        {/* ── VS-CODE STYLE SCATTERED WORKBENCH EMPTY STATE ── */}
        {!isLoading &&
          !error &&
          hasSearchQuery &&
          filteredPosts.length === 0 && (
            <p
              style={{
                padding: "48px 12px",
                textAlign: "center",
                fontSize: 11,
                fontFamily: "monospace",
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "#666666",
              }}
            >
              No works match "{searchTerm.trim()}"
            </p>
          )}

        {!isLoading &&
          !error &&
          !hasSearchQuery &&
          filteredPosts.length === 0 && (
            <StudioEmptyState
              isLoggedIn={isLoggedIn}
              style={{ flex: 1, minHeight: 0 }}
            />
          )}
      </div>
    </main>
  );
};

export default Feed;

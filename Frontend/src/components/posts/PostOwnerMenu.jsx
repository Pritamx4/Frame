const PostOwnerMenu = ({
  post,
  isOwnPost,
  menuOpenId,
  setMenuOpenId,
  setUpdatePostId,
  setUpdatedCaptions,
  onDelete,
}) => {
  if (!isOwnPost) return null;

  return (
    <>
      {/* Show post actions only on the logged-in user's own post */}
      <button
        className={`menu-btn absolute right-2 top-2 z-20 flex items-center justify-center p-1.5 text-[#EDEDED] opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 ${
          menuOpenId === post._id ? "md:opacity-100" : ""
        }`}
        onClick={(e) => {
          e.stopPropagation();
          setMenuOpenId(menuOpenId === post._id ? null : post._id);
        }}
        style={{
          borderRadius: 0,
          backgroundColor: "rgba(0,0,0,0.75)",
          border: "none",
          color: "#EDEDED",
          cursor: "pointer",
        }}
        aria-label="Post actions"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>

      {/* Dropdown */}
      {menuOpenId === post._id && (
        <div
          style={{
            position: "absolute",
            top: 38,
            right: 8,
            width: 128,
            borderRadius: 0,
            backgroundColor: "#1A1A1A",
            border: "1px solid #2E2E2E",
            overflow: "hidden",
            zIndex: 30,
            boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              setUpdatePostId(post._id);
              setUpdatedCaptions(post.caption || "");
              setMenuOpenId(null);
            }}
            style={{
              display: "block",
              width: "100%",
              padding: "10px 14px",
              textAlign: "left",
              fontSize: 12,
              color: "#EDEDED",
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#222")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            Edit Caption
          </button>
          <button
            onClick={() => onDelete(post._id)}
            style={{
              display: "block",
              width: "100%",
              padding: "10px 14px",
              textAlign: "left",
              fontSize: 12,
              color: "#F87171",
              background: "none",
              borderTop: "1px solid #222",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1F0A0A")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            Delete
          </button>
        </div>
      )}
    </>
  );
};

export default PostOwnerMenu;

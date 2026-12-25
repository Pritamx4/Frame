const CaptionEditor = ({
  post,
  isOwnPost,
  updatePostId,
  updatedCaptions,
  setUpdatedCaptions,
  setUpdatePostId,
  onUpdate,
}) => {
  if (!isOwnPost || updatePostId !== post._id) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        background: "rgba(0,0,0,0.95)",
        padding: 12,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        value={updatedCaptions}
        onChange={(e) => setUpdatedCaptions(e.target.value)}
        placeholder="Edit caption…"
        style={{
          width: "100%",
          borderRadius: 0,
          padding: "6px 10px",
          fontSize: 12,
          outline: "none",
          boxSizing: "border-box",
          backgroundColor: "#1A1A1A",
          border: "1px solid #2E2E2E",
          color: "#EDEDED",
        }}
        onFocus={(e) => (e.target.style.borderColor = "#444")}
        onBlur={(e) => (e.target.style.borderColor = "#2E2E2E")}
      />
      <div
        style={{
          marginTop: 8,
          display: "flex",
          gap: 8,
        }}
      >
        <button
          onClick={() => onUpdate(post._id)}
          style={{
            borderRadius: 0,
            padding: "4px 12px",
            fontSize: 12,
            fontWeight: 600,
            backgroundColor: "#EDEDED",
            color: "#0A0A0A",
            border: "none",
            cursor: "pointer",
          }}
        >
          Save
        </button>
        <button
          onClick={() => {
            setUpdatePostId(null);
            setUpdatedCaptions("");
          }}
          style={{
            borderRadius: 0,
            padding: "4px 12px",
            fontSize: 12,
            backgroundColor: "#1A1A1A",
            border: "1px solid #2E2E2E",
            color: "#888",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default CaptionEditor;

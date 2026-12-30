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
      className="absolute inset-x-0 bottom-0 bg-black/95 p-3"
      onClick={(e) => e.stopPropagation()}
    >
      <input
        value={updatedCaptions}
        onChange={(e) => setUpdatedCaptions(e.target.value)}
        placeholder="Edit caption…"
        className="w-full border border-[#2E2E2E] bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-[#EDEDED] outline-none focus:border-[#444]"
      />
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => onUpdate(post._id)}
          className="border-none bg-[#EDEDED] px-3 py-1 text-xs font-semibold text-[#0A0A0A]"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => {
            setUpdatePostId(null);
            setUpdatedCaptions("");
          }}
          className="border border-[#2E2E2E] bg-[#1A1A1A] px-3 py-1 text-xs text-[#888]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default CaptionEditor;

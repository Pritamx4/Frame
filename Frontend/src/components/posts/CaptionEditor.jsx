import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Tag, X } from "lucide-react";
import { POST_CATEGORIES } from "../../constants/categories";

const CaptionEditor = ({
  post,
  isOwnPost,
  updatePostId,
  updatedCaptions,
  setUpdatedCaptions,
  setUpdatePostId,
  onUpdate,
}) => {
  const isOpen = Boolean(isOwnPost && updatePostId === post._id);
  const [selectedCategory, setSelectedCategory] = useState(post.category || "");

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setUpdatePostId(null);
        setUpdatedCaptions("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setUpdatePostId, setUpdatedCaptions]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSelectedCategory(post.category || "");
    setUpdatePostId(null);
    setUpdatedCaptions("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onUpdate(post._id, { category: selectedCategory || undefined });
  };

  return createPortal(
    <div onClick={(e) => e.stopPropagation()}>
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-[2px]"
      />

      <form
        role="dialog"
        aria-modal="true"
        aria-label="Edit post"
        onSubmit={handleSubmit}
        className="fixed inset-x-0 bottom-0 z-[70] flex flex-col gap-4 rounded-t-2xl border-t border-line bg-surface-2 p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl md:inset-auto md:top-1/2 md:left-1/2 md:w-full md:max-w-md md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:border md:p-5"
      >
        <div className="mx-auto -mb-1 h-1 w-10 rounded-full bg-line-2 md:hidden" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={post.image}
              alt=""
              className="h-10 w-10 shrink-0 rounded-lg bg-surface object-cover ring-1 ring-line"
            />
            <h2 className="truncate text-sm font-semibold text-ink">Edit Post</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close editor"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <textarea
          rows={3}
          autoFocus
          value={updatedCaptions}
          onChange={(e) => setUpdatedCaptions(e.target.value)}
          placeholder="Write a caption…"
          className="w-full resize-none rounded-xl border border-line-2 bg-bg px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-subtle focus:border-line-strong"
        />

        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <Tag size={12} aria-hidden="true" />
            <span>Category</span>
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Post category">
            {POST_CATEGORIES.map((item) => {
              const active = selectedCategory === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(item.value)}
                  className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? "border-ink bg-ink font-semibold text-bg"
                      : "border-line-2 bg-bg text-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-xl border border-line-2 bg-surface-3 px-4 py-2 text-xs font-medium text-muted transition-colors hover:bg-line/70 hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-ink px-5 py-2 text-xs font-semibold text-bg transition-colors hover:bg-ink/85"
          >
            Save
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default CaptionEditor;

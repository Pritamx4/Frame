import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";

const PostOwnerMenu = ({
  post,
  isOwnPost,
  menuOpenId,
  setMenuOpenId,
  setUpdatePostId,
  setUpdatedCaptions,
  onDelete,
}) => {
  const menuRef = useRef(null);
  const sheetRef = useRef(null);
  const isOpen = menuOpenId === post._id;

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      const clickedMenu = menuRef.current?.contains(event.target);
      const clickedSheet = sheetRef.current?.contains(event.target);
      if (!clickedMenu && !clickedSheet) {
        setMenuOpenId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, setMenuOpenId]);

  if (!isOwnPost) return null;

  const handleEdit = () => {
    setUpdatePostId(post._id);
    setUpdatedCaptions(post.caption || "");
    setMenuOpenId(null);
  };

  const handleDelete = () => {
    setMenuOpenId(null);
    onDelete(post._id);
  };

  return (
    <div ref={menuRef}>
      {/* Horizontal 3-dots trigger */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setMenuOpenId(isOpen ? null : post._id);
        }}
        aria-label="Post actions"
        aria-expanded={isOpen}
        className={`menu-btn absolute right-1.5 top-1 z-20 flex items-center justify-center p-1 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] transition-opacity hover:opacity-80 sm:right-2 sm:top-1.5 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 ${
          isOpen ? "opacity-100 md:opacity-100" : "opacity-100"
        }`}
      >
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>

      {/* Desktop popover dropdown */}
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-2 top-8 z-30 hidden w-36 overflow-hidden rounded-xl border border-white/10 bg-surface-2/95 p-1.5 shadow-2xl backdrop-blur-md md:block"
        >
          <button
            type="button"
            onClick={handleEdit}
            className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-ink/90 transition-colors hover:bg-white/10 hover:text-white"
          >
            Edit Caption
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-danger transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            Delete
          </button>
        </div>
      )}

      {/* Mobile bottom sheet (portal avoids clipping/overflow inside 3-column masonry) */}
      {isOpen &&
        createPortal(
          <div className="md:hidden" onClick={(e) => e.stopPropagation()}>
            <div
              aria-hidden="true"
              onClick={() => setMenuOpenId(null)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-[1px]"
            />
            <div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Post actions"
              className="fixed inset-x-0 bottom-0 z-[70] flex flex-col gap-1 rounded-t-2xl border-t border-white/10 bg-surface-2 p-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
            >
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/15" />
              <button
                type="button"
                onClick={handleEdit}
                className="w-full rounded-xl px-4 py-3.5 text-left text-sm font-medium text-ink transition-colors hover:bg-white/10"
              >
                Edit Caption
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="w-full rounded-xl px-4 py-3.5 text-left text-sm font-medium text-danger transition-colors hover:bg-red-500/10"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setMenuOpenId(null)}
                className="mt-1 w-full rounded-xl border-t border-white/10 px-4 py-3.5 text-center text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
              >
                Cancel
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default PostOwnerMenu;

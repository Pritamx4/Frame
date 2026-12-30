import { useEffect, useRef } from "react";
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
  const isOpen = menuOpenId === post._id;

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpenId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, setMenuOpenId]);

  if (!isOwnPost) return null;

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
        className={`menu-btn absolute right-2 top-1.5 z-20 flex cursor-pointer items-center justify-center p-1 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] transition-opacity hover:opacity-80 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 ${
          isOpen ? "opacity-100 md:opacity-100" : "opacity-100"
        }`}
      >
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-2 top-8 z-30 w-36 overflow-hidden rounded-xl border border-white/10 bg-[#141414]/95 p-1.5 shadow-2xl backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => {
              setUpdatePostId(post._id);
              setUpdatedCaptions(post.caption || "");
              setMenuOpenId(null);
            }}
            className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs font-medium text-[#ededed]/90 transition-colors hover:bg-white/10 hover:text-white"
          >
            Edit Caption
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpenId(null);
              onDelete(post._id);
            }}
            className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default PostOwnerMenu;

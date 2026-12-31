import { useState } from "react";

const AuthorAvatar = ({ author, name, initial, className = "h-7 w-7 text-[11px]" }) => {
  const [failedUrl, setFailedUrl] = useState(null);
  const avatarUrl = typeof author === "object" ? author?.avatar : "";
  const label = name || (typeof author === "object" ? author?.username : author) || "C";
  const fallback = initial || label.charAt(0).toUpperCase();

  if (avatarUrl && failedUrl !== avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={label}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(avatarUrl)}
        className={`${className} shrink-0 rounded-full bg-surface-2 object-cover object-center ring-1 ring-white/10`}
      />
    );
  }

  return (
    <span
      className={`${className} inline-flex shrink-0 items-center justify-center rounded-full border border-line-strong bg-line font-semibold uppercase text-ink`}
    >
      {fallback}
    </span>
  );
};

export default AuthorAvatar;

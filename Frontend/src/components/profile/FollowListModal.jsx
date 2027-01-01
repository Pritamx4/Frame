import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import axios from "axios";
import { Lock, X } from "lucide-react";
import { getApiUrl } from "../../config/api";
import AuthorAvatar from "../ui/AuthorAvatar";

const FollowListModal = ({ username, type, isOwnProfile = false, onClose, onCountsChange }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [busyUsername, setBusyUsername] = useState(null);
  const [statusMap, setStatusMap] = useState({});

  const isOpen = Boolean(username && type);
  const title = type === "followers" ? "Followers" : "Following";

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const controller = new AbortController();

    const fetchList = async () => {
      setLoading(true);
      setError("");
      setIsPrivate(false);
      setUsers([]);
      setStatusMap({});

      try {
        const { data } = await axios.get(
          getApiUrl(`/api/profiles/${encodeURIComponent(username)}/${type}?limit=50`),
          { signal: controller.signal }
        );

        if (data?.isPrivate) {
          setIsPrivate(true);
          setUsers([]);
        } else {
          const list = Array.isArray(data?.users) ? data.users : [];
          setUsers(list);
          if (type === "following") {
            setStatusMap(Object.fromEntries(list.map((u) => [u.username, "accepted"])));
          }
        }
      } catch (err) {
        if (
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setError(err.response?.data?.message || `Failed to load ${type}.`);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchList();
    return () => controller.abort();
  }, [isOpen, username, type]);

  const handleRemoveFollower = async (targetUsername) => {
    if (busyUsername) return;
    setBusyUsername(targetUsername);
    setError("");

    try {
      const { data } = await axios.delete(
        getApiUrl(`/api/profiles/me/followers/${encodeURIComponent(targetUsername)}`)
      );
      setUsers((prev) => prev.filter((item) => item.username !== targetUsername));
      if (typeof data?.followers === "number") {
        onCountsChange?.({ followers: data.followers });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove follower.");
    } finally {
      setBusyUsername(null);
    }
  };

  const handleToggleFollowing = async (targetUsername) => {
    if (busyUsername) return;
    setBusyUsername(targetUsername);
    setError("");

    const prevStatus = statusMap[targetUsername] || "accepted";

    try {
      const { data } = await axios.post(
        getApiUrl(`/api/profiles/${encodeURIComponent(targetUsername)}/follow`)
      );
      const nextStatus = data?.followStatus || (data?.isFollowing ? "accepted" : "none");
      setStatusMap((prev) => ({ ...prev, [targetUsername]: nextStatus }));

      if (prevStatus === "accepted" && nextStatus !== "accepted") {
        onCountsChange?.({ followingDelta: -1 });
      } else if (prevStatus !== "accepted" && nextStatus === "accepted") {
        onCountsChange?.({ followingDelta: 1 });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update follow status.");
    } finally {
      setBusyUsername(null);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-60 bg-black/60 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-x-0 bottom-0 z-70 flex max-h-[75dvh] flex-col overflow-hidden rounded-t-2xl border-t border-line bg-surface-2 shadow-2xl md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[70dvh] md:w-full md:max-w-sm md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:border"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line-2 md:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:pb-2">
          {loading && (
            <p className="py-10 text-center font-mono text-[11px] uppercase tracking-wider text-subtle">
              Loading…
            </p>
          )}

          {!loading && error && (
            <p className="px-4 py-3 text-center text-xs text-danger">{error}</p>
          )}

          {!loading && !error && isPrivate && (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line-2 bg-surface text-ink">
                <Lock size={16} aria-hidden="true" />
              </span>
              <p className="text-sm font-medium text-ink">This account is private</p>
              <p className="max-w-xs text-xs text-muted">
                Follow this creator to view their {type}.
              </p>
            </div>
          )}

          {!loading && !error && !isPrivate && users.length === 0 && (
            <p className="py-10 text-center text-xs text-muted">
              {type === "followers" ? "No followers yet." : "Not following anyone yet."}
            </p>
          )}

          {!loading && !isPrivate && users.length > 0 && (
            <div className="flex flex-col gap-0.5">
              {users.map((creator) => {
                const isBusy = busyUsername === creator.username;
                const rowStatus = statusMap[creator.username] || "accepted";

                return (
                  <div
                    key={creator.username}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-3/60"
                  >
                    <Link
                      to={`/${encodeURIComponent(creator.username)}`}
                      onClick={onClose}
                      className="flex min-w-0 flex-1 items-center gap-3 no-underline"
                    >
                      <AuthorAvatar
                        author={creator}
                        name={creator.nickname || creator.username}
                        className="h-9 w-9 text-xs"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium leading-tight text-ink">
                          {creator.nickname || creator.username}
                        </p>
                        <p className="truncate font-mono text-[11px] leading-tight text-muted">
                          {creator.username}
                        </p>
                      </div>
                      {creator.isPrivate && !isOwnProfile && (
                        <Lock
                          size={13}
                          className="shrink-0 text-subtle"
                          aria-label="Private account"
                        />
                      )}
                    </Link>

                    {isOwnProfile && type === "followers" && (
                      <button
                        type="button"
                        disabled={Boolean(busyUsername)}
                        onClick={() => handleRemoveFollower(creator.username)}
                        className="h-8 shrink-0 rounded-lg border border-line-2 bg-surface px-3 text-xs font-medium text-ink transition-all duration-150 hover:border-line-strong hover:bg-surface-3 active:scale-95 disabled:opacity-50"
                      >
                        {isBusy ? "…" : "Remove"}
                      </button>
                    )}

                    {isOwnProfile && type === "following" && (
                      <button
                        type="button"
                        disabled={Boolean(busyUsername)}
                        onClick={() => handleToggleFollowing(creator.username)}
                        className={`h-8 shrink-0 rounded-lg px-3 text-xs font-medium transition-all duration-150 active:scale-95 disabled:opacity-50 ${
                          rowStatus === "accepted"
                            ? "border border-line-2 bg-surface text-ink hover:border-line-strong hover:bg-surface-3"
                            : rowStatus === "pending"
                              ? "border border-line-2 bg-surface text-muted hover:border-line-strong hover:bg-surface-3 hover:text-ink"
                              : "bg-ink font-semibold text-bg hover:bg-ink/85"
                        }`}
                      >
                        {isBusy
                          ? "…"
                          : rowStatus === "accepted"
                            ? "Following"
                            : rowStatus === "pending"
                              ? "Requested"
                              : "Follow"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default FollowListModal;

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import axios from "axios";
import { X } from "lucide-react";
import { getApiUrl } from "../../config/api";
import AuthorAvatar from "../ui/AuthorAvatar";

const FollowRequestsModal = ({ isOpen, onClose, onResponded }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyUsername, setBusyUsername] = useState(null);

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

    const fetchRequests = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me/follow-requests?limit=50"), {
          signal: controller.signal,
        });
        setRequests(Array.isArray(data?.requests) ? data.requests : []);
      } catch (err) {
        if (
          err.code === "ERR_CANCELED" ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setError(err.response?.data?.message || "Failed to load follow requests.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchRequests();
    return () => controller.abort();
  }, [isOpen]);

  const handleRespond = async (username, action) => {
    if (busyUsername) return;
    setBusyUsername(username);
    setError("");

    try {
      const { data } = await axios.patch(
        getApiUrl(`/api/profiles/me/follow-requests/${encodeURIComponent(username)}`),
        { action }
      );
      setRequests((prev) => prev.filter((item) => item.username !== username));
      onResponded?.({
        followers: data?.followers,
        pendingRequests: data?.pendingRequests,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to respond to request.");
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
        aria-label="Follow requests"
        className="fixed inset-x-0 bottom-0 z-70 flex max-h-[75dvh] flex-col overflow-hidden rounded-t-2xl border-t border-line bg-surface-2 shadow-2xl md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[70dvh] md:w-full md:max-w-md md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:border"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line-2 md:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Follow Requests</h2>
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

          {!loading && !error && requests.length === 0 && (
            <p className="py-10 text-center text-xs text-muted">No pending follow requests.</p>
          )}

          {!loading && requests.length > 0 && (
            <div className="flex flex-col gap-1">
              {requests.map((requester) => {
                const isBusy = busyUsername === requester.username;

                return (
                  <div
                    key={requester.username}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-3/60"
                  >
                    <Link
                      to={`/${encodeURIComponent(requester.username)}`}
                      onClick={onClose}
                      className="flex min-w-0 flex-1 items-center gap-3 no-underline"
                    >
                      <AuthorAvatar
                        author={requester}
                        name={requester.nickname || requester.username}
                        className="h-9 w-9 text-xs"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium leading-tight text-ink">
                          {requester.nickname || requester.username}
                        </p>
                        <p className="truncate font-mono text-[11px] leading-tight text-muted">
                          {requester.username}
                        </p>
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={Boolean(busyUsername)}
                        onClick={() => handleRespond(requester.username, "accept")}
                        className="h-8 rounded-lg bg-ink px-3 text-xs font-semibold text-bg transition-all duration-150 hover:bg-ink/85 active:scale-95 disabled:opacity-50"
                      >
                        {isBusy ? "…" : "Accept"}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyUsername)}
                        onClick={() => handleRespond(requester.username, "decline")}
                        className="h-8 rounded-lg border border-line-2 bg-surface px-3 text-xs font-medium text-muted transition-all duration-150 hover:bg-surface-3 hover:text-ink active:scale-95 disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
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

export default FollowRequestsModal;

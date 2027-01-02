import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AlertCircle, CheckCheck, Trash2 } from "lucide-react";
import { getApiUrl } from "../config/api";
import AuthorAvatar from "../components/ui/AuthorAvatar";
import Loading from "../components/ui/Loading";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import { QuietNotificationsIcon } from "../components/illustrations/EmptyStateIcons";

const formatRelativeTime = (dateString) => {
  if (!dateString) return "";
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (seconds < 60) return "now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
};

const getActivityText = (type) => {
  if (type === "follow") return "started following you";
  if (type === "follow_accepted") return "accepted your follow request";
  if (type === "like") return "liked your shot";
  return "interacted with you";
};

const Notifications = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyUsername, setBusyUsername] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const notifyBadgeRefresh = () => {
    window.dispatchEvent(new Event("frame:requests-updated"));
  };

  useEffect(() => {
    let isMounted = true;
    let inFlight = false;

    const fetchNotifications = async ({ silent = false } = {}) => {
      if (inFlight) return;
      inFlight = true;

      try {
        const { data } = await axios.get(getApiUrl("/api/notifications"));
        if (isMounted) {
          setRequests(Array.isArray(data?.requests) ? data.requests : []);
          setNotifications(Array.isArray(data?.notifications) ? data.notifications : []);
          setUnreadCount(data?.unreadCount || 0);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          if (isMounted) navigate("/auth?tab=login", { replace: true });
          return;
        }
        if (isMounted && !silent) {
          setError(err.response?.data?.message || "Failed to load notifications.");
        }
      } finally {
        inFlight = false;
        if (isMounted && !silent) setLoading(false);
      }
    };

    const refreshWhenActive = () => {
      if (document.hidden) return;
      fetchNotifications({ silent: true });
    };

    fetchNotifications();
    const intervalId = setInterval(refreshWhenActive, 30000);
    window.addEventListener("focus", refreshWhenActive);
    document.addEventListener("visibilitychange", refreshWhenActive);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener("focus", refreshWhenActive);
      document.removeEventListener("visibilitychange", refreshWhenActive);
    };
  }, [navigate]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timer);
  }, [error]);

  const handleRespond = async (username, action) => {
    if (busyUsername) return;
    setBusyUsername(username);
    setError("");

    try {
      await axios.patch(
        getApiUrl(`/api/profiles/me/follow-requests/${encodeURIComponent(username)}`),
        { action }
      );
      setRequests((prev) => prev.filter((item) => item.username !== username));
      notifyBadgeRefresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to respond to request.");
    } finally {
      setBusyUsername(null);
    }
  };

  const handleMarkAllRead = async () => {
    if (actionBusy || unreadCount === 0) return;
    setActionBusy(true);
    setError("");

    try {
      await axios.patch(getApiUrl("/api/notifications/read-all"));
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
      notifyBadgeRefresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark notifications as read.");
    } finally {
      setActionBusy(false);
    }
  };

  const handleClearAll = async () => {
    if (actionBusy || notifications.length === 0) return;
    setActionBusy(true);
    setError("");

    try {
      await axios.delete(getApiUrl("/api/notifications"));
      setNotifications([]);
      setUnreadCount(0);
      notifyBadgeRefresh();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear notifications.");
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) return <Loading />;

  const isEmpty = requests.length === 0 && notifications.length === 0;
  const totalUnread = requests.length + unreadCount;

  return (
    <main
      className={`flex w-full flex-col bg-bg text-ink ${
        isEmpty
          ? "h-[calc(100dvh-4rem)] overflow-hidden md:h-dvh"
          : "min-h-[calc(100dvh-4rem)] md:min-h-dvh"
      }`}
    >
      <div
        className={`mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-6 sm:px-8 lg:px-0 ${
          isEmpty ? "shrink-0" : "flex-1 pb-8"
        }`}
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-baseline gap-3">
            <h1 className="text-xl font-semibold md:text-2xl">Notifications</h1>
            {totalUnread > 0 && (
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-subtle">
                {totalUnread} new
              </span>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={handleMarkAllRead}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 font-mono text-[10px] uppercase tracking-wider text-muted transition-colors hover:border-line-2 hover:bg-surface-2 hover:text-ink disabled:opacity-50"
                >
                  <CheckCheck size={13} aria-hidden="true" />
                  <span>Mark read</span>
                </button>
              )}
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleClearAll}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 font-mono text-[10px] uppercase tracking-wider text-muted transition-colors hover:border-line-2 hover:bg-surface-2 hover:text-danger disabled:opacity-50"
                aria-label="Clear activity notifications"
                title="Clear activity"
              >
                <Trash2 size={13} aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          )}
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-500/30 border-l-2 border-l-red-500 bg-red-600/8 px-3.5 py-2.5 text-xs text-danger"
          >
            <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {requests.length > 0 && (
          <section aria-label="Follow requests" className="flex flex-col gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
              Follow Requests · {requests.length}
            </p>
            <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {requests.map((requester) => {
                const isBusy = busyUsername === requester.username;

                return (
                  <div
                    key={requester.username}
                    className="flex items-center gap-3 p-3.5 transition-colors hover:bg-surface-2/60 sm:px-4"
                  >
                    <Link
                      to={`/${encodeURIComponent(requester.username)}`}
                      className="flex min-w-0 flex-1 items-center gap-3 no-underline"
                    >
                      <AuthorAvatar
                        author={requester}
                        name={requester.nickname || requester.username}
                        className="h-10 w-10 text-xs"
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

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(busyUsername)}
                        onClick={() => handleRespond(requester.username, "accept")}
                        className="h-9 rounded-xl bg-ink px-3.5 text-xs font-semibold text-bg transition-all duration-150 hover:bg-ink/85 active:scale-95 disabled:opacity-50"
                      >
                        {isBusy ? "…" : "Accept"}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyUsername)}
                        onClick={() => handleRespond(requester.username, "decline")}
                        className="h-9 rounded-xl border border-line-2 bg-surface-2 px-3.5 text-xs font-medium text-muted transition-all duration-150 hover:bg-surface-3 hover:text-ink active:scale-95 disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {notifications.length > 0 && (
          <section aria-label="Activity" className="flex flex-col gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
              Activity
            </p>
            <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {notifications.map((item) => {
                const actorName = item.actor.nickname || item.actor.username;
                const targetPath =
                  item.type === "like" && item.post?._id
                    ? `/post/${encodeURIComponent(item.post._id)}`
                    : `/${encodeURIComponent(item.actor.username)}`;

                return (
                  <Link
                    key={item._id}
                    to={targetPath}
                    className={`flex items-center gap-3 p-3.5 no-underline transition-colors hover:bg-surface-2 sm:px-4 ${
                      item.isRead ? "" : "bg-surface-2/40"
                    }`}
                  >
                    <AuthorAvatar
                      author={item.actor}
                      name={actorName}
                      className="h-10 w-10 text-xs"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug text-ink">
                        <span className="font-semibold">{actorName}</span>{" "}
                        <span className="text-muted">{getActivityText(item.type)}</span>
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-subtle">
                        {item.actor.username}
                        {item.createdAt ? ` · ${formatRelativeTime(item.createdAt)}` : ""}
                      </p>
                    </div>
                    {item.post?.image && (
                      <img
                        src={item.post.image}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-lg bg-surface-2 object-cover ring-1 ring-line"
                        loading="lazy"
                      />
                    )}
                    {!item.isRead && (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full bg-accent"
                        aria-label="Unread"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {isEmpty && (
        <EmptyStateCanvas fullBleed className="min-h-0 flex-1">
          <div className="flex flex-col items-center px-4 py-6 text-center">
            <QuietNotificationsIcon width={320} className="mb-3 w-64 sm:w-72 md:mb-5 md:w-80" />
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.16em] text-subtle">
              All caught up
            </p>
            <h2 className="font-masthead text-3xl text-ink sm:text-4xl">No notifications yet</h2>
            <p className="mt-2 max-w-md font-mono text-xs leading-relaxed text-subtle sm:text-sm">
              Follows and requests will appear here.
            </p>
          </div>
        </EmptyStateCanvas>
      )}
    </main>
  );
};

export default Notifications;

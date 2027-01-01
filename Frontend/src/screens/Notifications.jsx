import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AlertCircle } from "lucide-react";
import { getApiUrl } from "../config/api";
import AuthorAvatar from "../components/ui/AuthorAvatar";
import Loading from "../components/ui/Loading";
import EmptyStateCanvas from "../components/illustrations/EmptyStateCanvas";
import { QuietNotificationsIcon } from "../components/illustrations/EmptyStateIcons";

const Notifications = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyUsername, setBusyUsername] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchRequests = async () => {
      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me/follow-requests?limit=50"));
        if (isMounted) {
          setRequests(Array.isArray(data?.requests) ? data.requests : []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          if (isMounted) navigate("/auth?tab=login", { replace: true });
          return;
        }
        if (isMounted) {
          setError(err.response?.data?.message || "Failed to load notifications.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchRequests();
    return () => {
      isMounted = false;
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
      window.dispatchEvent(new Event("frame:requests-updated"));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to respond to request.");
    } finally {
      setBusyUsername(null);
    }
  };

  if (loading) return <Loading />;

  const isEmpty = requests.length === 0;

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
          isEmpty ? "shrink-0" : "flex-1 pb-6"
        }`}
      >
        <header className="flex items-baseline justify-between gap-3 border-b border-line pb-4">
          <h1 className="text-xl font-semibold md:text-2xl">Notifications</h1>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] tabular-nums text-subtle">
            {requests.length} pending
          </span>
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

        {!isEmpty && (
          <section aria-label="Follow requests" className="flex flex-col gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
              Follow Requests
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
      </div>

      {isEmpty && (
        <EmptyStateCanvas fullBleed className="min-h-0 flex-1">
          <div className="flex flex-col items-center px-4 py-6 text-center">
            <QuietNotificationsIcon width={320} className="mb-3 w-64 sm:w-72 md:mb-5 md:w-80" />
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.16em] text-subtle">
              All caught up
            </p>
            <h2 className="font-masthead text-3xl text-ink sm:text-4xl">
              No notifications yet
            </h2>
            <p className="mt-2 max-w-md font-mono text-xs leading-relaxed text-subtle sm:text-sm">
              Pending follow requests will appear here.
            </p>
          </div>
        </EmptyStateCanvas>
      )}
    </main>
  );
};

export default Notifications;

import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Mail,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { getApiUrl } from "../../config/api";
import Loading from "../ui/Loading";
import EmptyStateCanvas from "../illustrations/EmptyStateCanvas";

const PUSH_OPTIONS = [
  {
    key: "newFollowers",
    label: "New Followers",
    description: "Get notified when someone starts following you.",
    icon: UserPlus,
  },
  {
    key: "followAccepted",
    label: "Accepted Requests",
    description: "Get notified when your follow request is accepted.",
    icon: UserCheck,
  },
  {
    key: "likes",
    label: "Post Likes",
    description: "Get notified when someone likes one of your shots.",
    icon: Heart,
  },
  {
    key: "showBadge",
    label: "Notification Badge",
    description: "Show unread dot and count on the sidebar bell icon.",
    icon: Bell,
  },
];

const SECTIONS = [
  {
    key: "push",
    label: "Push Notifications",
    description: "In-app activity alerts and sidebar badge.",
    icon: Bell,
  },
  {
    key: "email",
    label: "Email Notifications",
    description: "Digests and alerts sent to your inbox.",
    icon: Mail,
  },
];

const Notifications = () => {
  const navigate = useNavigate();
  const outletContext = useOutletContext();
  const setSubHeader = outletContext?.setSubHeader;
  const [activeSection, setActiveSection] = useState(null);
  const [prefs, setPrefs] = useState({
    newFollowers: true,
    followAccepted: true,
    likes: true,
    showBadge: true,
  });
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!setSubHeader) return undefined;

    if (activeSection === "push") {
      setSubHeader({
        title: "Push Notifications",
        onBack: () => setActiveSection(null),
      });
    } else if (activeSection === "email") {
      setSubHeader({
        title: "Email Notifications",
        onBack: () => setActiveSection(null),
      });
    } else {
      setSubHeader(null);
    }

    return () => setSubHeader(null);
  }, [activeSection, setSubHeader]);

  useEffect(() => {
    if (!status.message) return;

    const delay = status.type === "error" ? 5000 : 3500;
    const timer = setTimeout(() => setStatus({ type: "", message: "" }), delay);
    return () => clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    let isMounted = true;

    const fetchPrefs = async () => {
      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me"));
        if (!isMounted) return;

        const saved = data?.profile?.notificationPrefs || {};
        setPrefs({
          newFollowers: saved.newFollowers ?? true,
          followAccepted: saved.followAccepted ?? true,
          likes: saved.likes ?? true,
          showBadge: saved.showBadge ?? true,
        });
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          navigate("/auth?tab=login", { replace: true });
          return;
        }
        if (isMounted) {
          setStatus({
            type: "error",
            message: err.response?.data?.message || "Failed to load notification preferences.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPrefs();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleToggle = async (key) => {
    if (savingKey) return;

    const prevValue = prefs[key];
    const nextValue = !prevValue;

    setPrefs((prev) => ({ ...prev, [key]: nextValue }));
    setSavingKey(key);
    setStatus({ type: "", message: "" });

    try {
      const { data } = await axios.patch(getApiUrl("/api/notifications/preferences"), {
        [key]: nextValue,
      });

      if (data?.preferences) {
        setPrefs({
          newFollowers: data.preferences.newFollowers ?? true,
          followAccepted: data.preferences.followAccepted ?? true,
          likes: data.preferences.likes ?? true,
          showBadge: data.preferences.showBadge ?? true,
        });
      }

      if (key === "showBadge") {
        window.dispatchEvent(new Event("frame:requests-updated"));
      }

      setStatus({
        type: "success",
        message: "Notification preferences updated.",
      });
    } catch (err) {
      setPrefs((prev) => ({ ...prev, [key]: prevValue }));
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update preference.",
      });
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) return <Loading />;

  const backBtnClass =
    "group flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-all duration-150 hover:border-line-2 hover:bg-surface-2 hover:text-ink active:scale-95";

  if (activeSection === "push") {
    return (
      <div className="flex flex-col gap-6 pb-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveSection(null)}
            aria-label="Back to notifications"
            className={`hidden md:flex ${backBtnClass.replace("flex ", "")}`}
          >
            <ChevronLeft
              size={18}
              strokeWidth={2}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>
          <div>
            <h1 className="hidden text-xl font-semibold leading-tight text-ink md:block md:text-2xl">
              Push Notifications
            </h1>
            <p className="text-sm text-muted md:mt-0.5">
              In-app activity alerts and sidebar badge.
            </p>
          </div>
        </div>

        <div className="w-full max-w-md divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {PUSH_OPTIONS.map(({ key, label, description, icon: Icon }) => {
            const enabled = Boolean(prefs[key]);
            const isSaving = savingKey === key;

            return (
              <div key={key} className="flex items-center justify-between gap-4 p-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-2 bg-surface-2 text-ink">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{label}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={label}
                  disabled={savingKey !== null}
                  onClick={() => handleToggle(key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 disabled:opacity-60 ${
                    enabled ? "border-ink bg-ink" : "border-line-2 bg-surface-3"
                  } ${isSaving ? "cursor-wait" : ""}`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 transform rounded-full transition-transform duration-200 ${
                      enabled ? "translate-x-5.5 bg-bg" : "translate-x-0.5 bg-muted"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {status.message && (
          <div
            role="alert"
            className={`flex w-full max-w-md items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              status.type === "error"
                ? "border-red-500/30 border-l-2 border-l-red-500 bg-red-600/8 text-danger"
                : "border-emerald-500/30 border-l-2 border-l-emerald-500 bg-emerald-600/8 text-success"
            }`}
          >
            {status.type === "error" ? (
              <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
            )}
            <span>{status.message}</span>
          </div>
        )}
      </div>
    );
  }

  if (activeSection === "email") {
    return (
      <div className="flex flex-col gap-6 pb-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveSection(null)}
            aria-label="Back to notifications"
            className={`hidden md:flex ${backBtnClass.replace("flex ", "")}`}
          >
            <ChevronLeft
              size={18}
              strokeWidth={2}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>
          <div>
            <h1 className="hidden text-xl font-semibold leading-tight text-ink md:block md:text-2xl">
              Email Notifications
            </h1>
            <p className="text-sm text-muted md:mt-0.5">Digests and alerts sent to your inbox.</p>
          </div>
        </div>

        <div className="h-80 min-h-64 w-full max-w-md">
          <EmptyStateCanvas
            className="overflow-hidden rounded-2xl bg-surface"
            eyebrow="IN DEVELOPMENT"
            title="Email alerts coming soon"
            description="We’re still setting up email delivery. Check back once inbox digests are ready."
            icon={<Mail size={42} strokeWidth={1.3} aria-hidden="true" />}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="hidden text-xl font-semibold text-ink md:block md:text-2xl">
          Notifications
        </h1>
        <p className="text-sm text-muted">Choose how and when Frame gets your attention.</p>
      </div>

      <div className="w-full max-w-md divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {SECTIONS.map(({ key, label, description, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveSection(key)}
            className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-surface-2"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-2 bg-surface-2 text-ink">
                <Icon size={16} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{label}</p>
                <p className="mt-0.5 text-xs text-muted">{description}</p>
              </div>
            </div>
            <ChevronRight size={18} className="shrink-0 text-subtle" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
};

export default Notifications;

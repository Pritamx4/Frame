import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AlertCircle, CheckCircle2, Download, Lock, MapPin } from "lucide-react";
import { getApiUrl } from "../../config/api";
import Loading from "../ui/Loading";

const PRIVACY_OPTIONS = [
  {
    key: "isPrivate",
    label: "Private Account",
    description: "Hide your posts from the Feed and other visitors. Stats stay visible.",
    icon: Lock,
  },
  {
    key: "allowDownloads",
    label: "Allow Downloads",
    description: "Show or hide the download button on all of your shots for everyone.",
    icon: Download,
  },
  {
    key: "showLocation",
    label: "Show Location",
    description: "Show or hide your location on your profile for everyone.",
    icon: MapPin,
  },
];

const PrivacySettings = () => {
  const navigate = useNavigate();
  const [privacy, setPrivacy] = useState({
    isPrivate: false,
    allowDownloads: true,
    showLocation: true,
  });
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!status.message) return;

    const delay = status.type === "error" ? 5000 : 3500;
    const timer = setTimeout(() => setStatus({ type: "", message: "" }), delay);
    return () => clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    let isMounted = true;

    const fetchPrivacy = async () => {
      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me"));
        if (!isMounted) return;

        const profile = data?.profile || {};
        setPrivacy({
          isPrivate: profile.isPrivate ?? false,
          allowDownloads: profile.allowDownloads ?? true,
          showLocation: profile.showLocation ?? true,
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
            message: err.response?.data?.message || "Failed to load privacy settings.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPrivacy();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleToggle = async (key) => {
    if (savingKey) return;

    const prevValue = privacy[key];
    const nextValue = !prevValue;

    setPrivacy((prev) => ({ ...prev, [key]: nextValue }));
    setSavingKey(key);
    setStatus({ type: "", message: "" });

    try {
      const { data } = await axios.patch(getApiUrl("/api/profiles/me/privacy"), {
        [key]: nextValue,
      });

      if (data?.privacy) {
        setPrivacy({
          isPrivate: data.privacy.isPrivate ?? false,
          allowDownloads: data.privacy.allowDownloads ?? true,
          showLocation: data.privacy.showLocation ?? true,
        });
      }

      setStatus({
        type: "success",
        message: "Privacy settings updated.",
      });
    } catch (err) {
      setPrivacy((prev) => ({ ...prev, [key]: prevValue }));
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update privacy setting.",
      });
    } finally {
      setSavingKey(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="hidden text-xl font-semibold text-ink md:block md:text-2xl">Privacy</h1>
        <p className="text-sm text-muted">Control who can see your posts and profile details.</p>
      </div>

      <div className="w-full max-w-md divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {PRIVACY_OPTIONS.map(({ key, label, description, icon: Icon }) => {
          const enabled = Boolean(privacy[key]);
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
};

export default PrivacySettings;

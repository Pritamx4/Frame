import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AlertCircle, CheckCircle2, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { getApiUrl } from "../../config/api";
import Loading from "../ui/Loading";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const EditProfile = () => {
  const navigate = useNavigate();
  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  const [form, setForm] = useState({
    nickname: "",
    bio: "",
    location: "",
    skills: "",
  });
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [banner, setBanner] = useState("");
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(null);
  const [mediaMenu, setMediaMenu] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!mediaMenu) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMediaMenu(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mediaMenu]);

  useEffect(() => {
    if (!status.message) return;

    const delay = status.type === "error" ? 5000 : 3500;
    const timer = setTimeout(() => setStatus({ type: "", message: "" }), delay);
    return () => clearTimeout(timer);
  }, [status]);

  const inputClass =
    "w-full rounded-xl border border-line-2 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-subtle focus:border-line-strong";
  const labelClass = "text-xs font-medium text-muted";

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me"));
        if (!isMounted) return;

        const fetchedProfile = data?.profile || {};
        setUsername(data?.user?.username || "");
        setAvatar(fetchedProfile.avatar || "");
        setBanner(fetchedProfile.banner || "");
        setForm({
          nickname: fetchedProfile.nickname || "",
          bio: fetchedProfile.bio || "",
          location: fetchedProfile.location || "",
          skills: Array.isArray(fetchedProfile.skills) ? fetchedProfile.skills.join(", ") : "",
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
            message: err.response?.data?.message || "Failed to load profile.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (status.message) setStatus({ type: "", message: "" });
  };

  const handleImageChange = async (type, event) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setStatus({ type: "error", message: "Only JPG, PNG, and WEBP images are allowed." });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setStatus({ type: "error", message: "Image size must be less than 5 MB." });
      return;
    }

    const formData = new FormData();
    formData.append(type, file);

    setUploading(type);
    setStatus({ type: "", message: "" });

    try {
      const { data } = await axios.put(getApiUrl(`/api/profiles/me/${type}`), formData);
      const updatedUrl = data?.[type];
      if (!updatedUrl) {
        throw new Error(`The server did not return the updated ${type}.`);
      }

      if (type === "avatar") {
        setAvatar(updatedUrl);
        setFailedAvatarUrl(null);
      } else {
        setBanner(updatedUrl);
      }

      setStatus({
        type: "success",
        message: `${type === "avatar" ? "Avatar" : "Banner"} updated successfully.`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || err.message || `Failed to update ${type}.`,
      });
    } finally {
      setUploading(null);
    }
  };

  const handleImageRemove = async (type) => {
    setUploading(type);
    setStatus({ type: "", message: "" });

    try {
      const { data } = await axios.delete(getApiUrl(`/api/profiles/me/${type}`));
      if (type === "avatar") {
        setAvatar(data?.avatar || "");
        setFailedAvatarUrl(null);
      } else {
        setBanner(data?.banner || "");
      }

      setStatus({
        type: "success",
        message: `${type === "avatar" ? "Avatar" : "Banner"} reset to default.`,
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || `Failed to remove ${type}.`,
      });
    } finally {
      setUploading(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || uploading) return;

    const skillsList = form.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (skillsList.length > 3) {
      setStatus({ type: "error", message: "You can add a maximum of 3 skills." });
      return;
    }

    setSaving(true);
    setStatus({ type: "", message: "" });

    try {
      const { data } = await axios.patch(getApiUrl("/api/profiles/me"), {
        nickname: form.nickname.trim(),
        bio: form.bio.trim(),
        location: form.location.trim(),
        skills: skillsList,
      });

      const updatedProfile = data?.profile;
      if (updatedProfile) {
        setForm({
          nickname: updatedProfile.nickname || "",
          bio: updatedProfile.bio || "",
          location: updatedProfile.location || "",
          skills: Array.isArray(updatedProfile.skills) ? updatedProfile.skills.join(", ") : "",
        });
      }

      setStatus({ type: "success", message: "Profile updated successfully." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  const displayName = form.nickname || username || "User";
  const hasAvatar = Boolean(avatar) && failedAvatarUrl !== avatar;
  const skillCount = form.skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean).length;

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="hidden text-xl font-semibold text-ink md:block md:text-2xl">Edit Profile</h1>
        <p className="text-sm text-muted md:mt-1">Update your photo, bio, and public details.</p>
      </div>

      {/* Media Card */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {/* Banner */}
        <div className="relative h-32 w-full bg-surface-2 sm:h-40">
          {banner && (
            <img
              src={banner}
              alt="Profile banner"
              className="h-full w-full object-cover object-center"
            />
          )}
          <div className="absolute right-3 top-3">
            <button
              type="button"
              disabled={uploading !== null}
              onClick={() => setMediaMenu("banner")}
              aria-label="Change banner"
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl bg-black/65 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/80 disabled:opacity-50 md:h-auto md:w-auto md:px-3 md:py-1.5"
            >
              <ImagePlus size={16} className="md:h-3.5 md:w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">
                {uploading === "banner" ? "Updating…" : "Change"}
              </span>
            </button>
          </div>
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleImageChange("banner", e)}
            className="hidden"
          />
        </div>

        {/* Avatar Row */}
        <div className="flex items-center gap-4 border-t border-line p-4">
          <div className="relative shrink-0">
            {hasAvatar ? (
              <img
                src={avatar}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setFailedAvatarUrl(avatar)}
                className="h-16 w-16 rounded-full bg-surface-2 object-cover object-center ring-1 ring-line"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-2 text-lg font-semibold uppercase text-ink ring-1 ring-line">
                {displayName.slice(0, 2)}
              </div>
            )}
            <button
              type="button"
              disabled={uploading !== null}
              onClick={() => setMediaMenu("avatar")}
              aria-label="Change profile photo"
              title="Change profile photo"
              className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-surface bg-surface-2 text-ink ring-1 ring-line-2 transition-colors hover:bg-surface-3 disabled:opacity-50"
            >
              <Pencil size={11} strokeWidth={2.25} aria-hidden="true" />
            </button>
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{displayName}</p>
            <p className="text-xs text-subtle">
              {uploading === "avatar" ? "Updating photo…" : "JPG, PNG, or WEBP · max 5 MB"}
            </p>
          </div>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleImageChange("avatar", e)}
            className="hidden"
          />
        </div>
      </div>

      {/* Details Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Nickname */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="nickname" className={labelClass}>
              Nickname
            </label>
            <span className="font-mono text-[11px] text-subtle">{form.nickname.length}/15</span>
          </div>
          <input
            id="nickname"
            type="text"
            name="nickname"
            value={form.nickname}
            onChange={handleChange}
            maxLength={15}
            placeholder="Your display name"
            className={inputClass}
          />
        </div>

        {/* Bio */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="bio" className={labelClass}>
              Bio
            </label>
            <span className="font-mono text-[11px] text-subtle">{form.bio.length}/200</span>
          </div>
          <textarea
            id="bio"
            name="bio"
            rows={2}
            value={form.bio}
            onChange={handleChange}
            maxLength={200}
            placeholder="Tell people a bit about yourself…"
            className={`${inputClass} resize-none`}
          />
        </div>

        {/* Location */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="location" className={labelClass}>
              Location
            </label>
            <span className="font-mono text-[11px] text-subtle">{form.location.length}/30</span>
          </div>
          <input
            id="location"
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            maxLength={30}
            placeholder="City or country"
            className={inputClass}
          />
        </div>

        {/* Skills */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="skills" className={labelClass}>
              Skills
            </label>
            <span
              className={`font-mono text-[11px] ${skillCount > 3 ? "text-danger" : "text-subtle"}`}
            >
              {skillCount}/3
            </span>
          </div>
          <input
            id="skills"
            type="text"
            name="skills"
            value={form.skills}
            onChange={handleChange}
            placeholder="React, Node.js, MongoDB"
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-subtle">Max 3 skills, comma-separated.</p>
        </div>

        {/* Status Message */}
        {status.message && (
          <div
            role="alert"
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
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

        <button
          type="submit"
          disabled={saving || uploading !== null}
          className="h-11 w-full rounded-2xl bg-ink px-6 text-sm font-semibold text-bg transition-colors hover:bg-ink/85 disabled:opacity-50 sm:w-fit sm:self-end"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </form>

      {/* Photo Actions Modal (mobile bottom sheet / desktop centered dialog) */}
      {mediaMenu &&
        createPortal(
          <div>
            <div
              aria-hidden="true"
              onClick={() => setMediaMenu(null)}
              className="fixed inset-0 z-60 bg-black/60 backdrop-blur-[2px]"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={mediaMenu === "avatar" ? "Change profile photo" : "Change banner"}
              className="fixed inset-x-0 bottom-0 z-70 flex flex-col gap-1 rounded-t-2xl border-t border-line bg-surface-2 p-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl md:inset-auto md:top-1/2 md:left-1/2 md:w-full md:max-w-xs md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:border md:p-3"
            >
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line-2 md:hidden" />
              <p className="px-4 pt-1 pb-2 text-center text-sm font-semibold text-ink">
                {mediaMenu === "avatar" ? "Change Profile Photo" : "Change Banner"}
              </p>

              <button
                type="button"
                onClick={() => {
                  const targetRef = mediaMenu === "avatar" ? avatarInputRef : bannerInputRef;
                  setMediaMenu(null);
                  targetRef.current?.click();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface-3"
              >
                <ImagePlus size={16} aria-hidden="true" />
                <span>Upload photo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = mediaMenu;
                  setMediaMenu(null);
                  handleImageRemove(target);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-danger transition-colors hover:bg-red-500/10"
              >
                <Trash2 size={16} aria-hidden="true" />
                <span>Remove current photo</span>
              </button>

              <button
                type="button"
                onClick={() => setMediaMenu(null)}
                className="mt-1 w-full rounded-xl border-t border-line px-4 py-3 text-center text-sm font-medium text-muted transition-colors hover:bg-surface-3 hover:text-ink"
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

export default EditProfile;

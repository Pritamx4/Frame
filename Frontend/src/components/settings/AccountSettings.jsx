import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import { getApiUrl } from "../../config/api";
import { getUsernameError } from "../../utils/validateUsername";
import Loading from "../ui/Loading";

const AccountSettings = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Current input values & original saved values (so we only send changed fields)
  const [form, setForm] = useState({ username: "", email: "" });
  const [initialUser, setInitialUser] = useState({ username: "", email: "" });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  // Delete account state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!status.message) return;

    const delay = status.type === "error" ? 5000 : 3500;
    const timer = setTimeout(() => setStatus({ type: "", message: "" }), delay);
    return () => clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (!deleteError) return;

    const timer = setTimeout(() => setDeleteError(""), 5000);
    return () => clearTimeout(timer);
  }, [deleteError]);

  const inputClass =
    "w-full rounded-xl border border-line-2 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-subtle focus:border-line-strong";
  const labelClass = "mb-1.5 block text-xs font-medium text-muted";

  // 1. Load current username & email when page opens
  useEffect(() => {
    let isMounted = true;

    const fetchAccount = async () => {
      try {
        const { data } = await axios.get(getApiUrl("/api/profiles/me"));
        if (!isMounted) return;

        const current = {
          username: data?.user?.username || "",
          email: data?.user?.email || "",
        };
        setForm(current);
        setInitialUser(current);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          queryClient.clear();
          navigate("/auth?tab=login", { replace: true });
          return;
        }
        if (isMounted) {
          setStatus({
            type: "error",
            message: err.response?.data?.message || "Failed to load account details.",
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAccount();
    return () => {
      isMounted = false;
    };
  }, [navigate, queryClient]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (status.message) setStatus({ type: "", message: "" });
  };

  const usernameError = getUsernameError(form.username);

  // 2. Save only the fields that actually changed
  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (usernameError) {
      setStatus({ type: "error", message: usernameError });
      return;
    }

    const nextUsername = form.username.trim();
    const nextEmail = form.email.trim().toLowerCase();
    const payload = {};

    if (nextUsername !== initialUser.username) payload.username = nextUsername;
    if (nextEmail !== initialUser.email) payload.email = nextEmail;

    if (Object.keys(payload).length === 0) {
      setStatus({ type: "error", message: "No changes detected." });
      return;
    }

    setSaving(true);
    setStatus({ type: "", message: "" });

    try {
      const { data } = await axios.patch(getApiUrl("/api/users/me"), payload);
      const updated = {
        username: data?.user?.username ?? nextUsername,
        email: data?.user?.email ?? nextEmail,
      };
      setForm(updated);
      setInitialUser(updated);
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setStatus({ type: "success", message: data?.message || "Account updated successfully." });
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to update account.",
      });
    } finally {
      setSaving(false);
    }
  };

  // 3. Delete account permanently after password confirmation
  const handleDeleteAccount = async () => {
    if (deleting) return;

    if (!deletePassword) {
      setDeleteError("Password is required.");
      return;
    }

    setDeleting(true);
    setDeleteError("");

    try {
      await axios.delete(getApiUrl("/api/users/me"), {
        data: { password: deletePassword },
      });
      localStorage.removeItem("token");
      localStorage.removeItem("isLoggedIn");
      queryClient.clear();
      navigate("/auth?tab=login", { replace: true });
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Failed to delete account.");
    } finally {
      setDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeletePassword("");
    setDeleteError("");
  };

  if (loading) return <Loading />;

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="hidden text-xl font-semibold text-ink md:block md:text-2xl">
          Manage Account
        </h1>
        <p className="text-sm text-muted">Update your username, email, or delete your account.</p>
      </div>

      {/* Account Details Form */}
      <form onSubmit={handleSave} className="flex w-full max-w-md flex-col gap-5">
        <div>
          <label htmlFor="username" className={labelClass}>
            Username
          </label>
          <input
            id="username"
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="your_username"
            minLength={3}
            maxLength={20}
            required
            className={`${inputClass} ${
              usernameError ? "border-red-500/50 focus:border-red-500/80" : ""
            }`}
          />
          {usernameError ? (
            <p className="mt-1.5 text-xs text-danger">{usernameError}</p>
          ) : (
            <p className="mt-1.5 text-xs text-subtle">
              3–20 chars · lowercase letters, numbers, . and _
            </p>
          )}
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            maxLength={254}
            required
            className={inputClass}
          />
        </div>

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
          disabled={saving}
          className="h-11 w-full rounded-2xl bg-ink px-6 text-sm font-semibold text-bg transition-colors hover:bg-ink/85 disabled:opacity-50 sm:w-fit sm:self-end"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </form>

      {/* Danger Zone */}
      <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-red-500/30 bg-red-600/5 p-5">
        <div>
          <h2 className="text-base font-semibold text-danger">Delete Account</h2>
          <p className="mt-1 text-sm text-muted">
            Permanently delete your account, profile, and all posts. This cannot be undone.
          </p>
        </div>

        {!showDeleteConfirm ? (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/15 px-4 text-sm font-medium text-danger transition-colors hover:bg-red-500 hover:text-white sm:w-fit"
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Delete Account</span>
          </button>
        ) : (
          <div className="flex flex-col gap-3 border-t border-red-500/20 pt-4">
            <div>
              <label htmlFor="deletePassword" className={labelClass}>
                Enter your password to confirm
              </label>
              <input
                id="deletePassword"
                type="password"
                name="deletePassword"
                value={deletePassword}
                onChange={(e) => {
                  setDeletePassword(e.target.value);
                  if (deleteError) setDeleteError("");
                }}
                placeholder="••••••••"
                className={inputClass}
              />
            </div>

            {deleteError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-500/30 border-l-2 border-l-red-500 bg-red-600/8 px-3.5 py-2.5 text-xs text-danger"
              >
                <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-danger-bg px-4 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-50 sm:flex-none"
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>{deleting ? "Deleting…" : "Permanently Delete"}</span>
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleCancelDelete}
                className="h-10 rounded-xl border border-line-2 bg-surface px-4 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountSettings;

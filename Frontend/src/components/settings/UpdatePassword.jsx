import { useEffect, useState } from "react";
import axios from "axios";
import { getApiUrl } from "../../config/api";
import { Eye, EyeClosed, AlertCircle, CheckCircle2, LogOut } from "lucide-react";

const UpdatePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);
  const [loggingOutAll, setLoggingOutAll] = useState(false);
  const [sessionStatus, setSessionStatus] = useState({ type: "", message: "" });
  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    if (!status.message) return;

    const delay = status.type === "error" ? 5000 : 3500;
    const timer = setTimeout(() => setStatus({ type: "", message: "" }), delay);
    return () => clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (!sessionStatus.message) return;

    const delay = sessionStatus.type === "error" ? 5000 : 3500;
    const timer = setTimeout(() => setSessionStatus({ type: "", message: "" }), delay);
    return () => clearTimeout(timer);
  }, [sessionStatus]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (status.message) setStatus({ type: "", message: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (formData.newPassword.length < 8) {
      setStatus({ type: "error", message: "New password must be at least 8 characters long." });
      return;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setStatus({ type: "error", message: "New password and confirm password do not match." });
      return;
    }
    setSaving(true);
    setStatus({ type: "", message: "" });
    try {
      const response = await axios.patch(getApiUrl("/api/users/me/password"), {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });
      if (response.data?.accessToken) {
        localStorage.setItem("token", response.data.accessToken);
      }
      setStatus({
        type: "success",
        message: response.data?.message || "Password updated successfully.",
      });
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "An error occurred while updating the password.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutOtherDevices = async () => {
    if (loggingOutAll) return;

    setLoggingOutAll(true);
    setSessionStatus({ type: "", message: "" });

    try {
      const { data } = await axios.post(getApiUrl("/api/auth/logout-all"));
      if (data?.accessToken) {
        localStorage.setItem("token", data.accessToken);
      }
      setSessionStatus({
        type: "success",
        message: data?.message || "Signed out of all other devices.",
      });
    } catch (err) {
      setSessionStatus({
        type: "error",
        message: err.response?.data?.message || "Failed to sign out of other devices.",
      });
    } finally {
      setLoggingOutAll(false);
    }
  };

  const toggleShow = (field) => {
    setShow((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const inputClass =
    "w-full rounded-xl border border-line-2 bg-surface py-2.5 pl-3.5 pr-10 text-sm text-ink outline-none transition-colors placeholder:text-subtle focus:border-line-strong";

  const labelClass = "mb-1.5 block text-xs font-medium text-muted";
  const eyeBtnClass =
    "absolute inset-y-0 right-0 flex items-center px-3 text-subtle transition-colors hover:text-ink";

  return (
    <div className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col gap-1">
        <h1 className="hidden text-xl font-semibold text-ink md:block md:text-2xl">
          Password & Security
        </h1>
        <p className="text-sm text-muted">
          Change your password and manage other signed-in devices.
        </p>
      </div>
      <form className="flex w-full max-w-md flex-col gap-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="currentPassword" className={labelClass}>
            Current Password
          </label>
          <div className="relative">
            <input
              id="currentPassword"
              type={show.current ? "text" : "password"}
              name="currentPassword"
              placeholder="Current Password"
              value={formData.currentPassword}
              onChange={handleChange}
              className={inputClass}
              required
            />
            <button
              type="button"
              onClick={() => toggleShow("current")}
              aria-label={show.current ? "Hide current password" : "Show current password"}
              className={eyeBtnClass}
            >
              {show.current ? (
                <EyeClosed size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="newPassword" className={labelClass}>
            New Password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={show.new ? "text" : "password"}
              name="newPassword"
              placeholder="New Password"
              value={formData.newPassword}
              onChange={handleChange}
              className={inputClass}
              required
            />
            <button
              type="button"
              onClick={() => toggleShow("new")}
              aria-label={show.new ? "Hide new password" : "Show new password"}
              className={eyeBtnClass}
            >
              {show.new ? (
                <EyeClosed size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-subtle">Minimum 8 characters.</p>
        </div>
        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={show.confirm ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={inputClass}
              required
            />
            <button
              type="button"
              onClick={() => toggleShow("confirm")}
              aria-label={show.confirm ? "Hide confirm password" : "Show confirm password"}
              className={eyeBtnClass}
            >
              {show.confirm ? (
                <EyeClosed size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          </div>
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
          {saving ? "Saving…" : "Update Password"}
        </button>
      </form>

      {/* Active Sessions */}
      <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
        <div>
          <h2 className="text-base font-semibold text-ink">Active Sessions</h2>
          <p className="mt-1 text-sm text-muted">
            Sign out of all other browsers and devices while staying logged in here.
          </p>
        </div>

        {sessionStatus.message && (
          <div
            role="alert"
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              sessionStatus.type === "error"
                ? "border-red-500/30 border-l-2 border-l-red-500 bg-red-600/8 text-danger"
                : "border-emerald-500/30 border-l-2 border-l-emerald-500 bg-emerald-600/8 text-success"
            }`}
          >
            {sessionStatus.type === "error" ? (
              <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
            )}
            <span>{sessionStatus.message}</span>
          </div>
        )}

        <button
          type="button"
          disabled={loggingOutAll}
          onClick={handleLogoutOtherDevices}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line-2 bg-surface-2 px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-3 disabled:opacity-50 sm:w-fit"
        >
          <LogOut size={15} aria-hidden="true" />
          <span>{loggingOutAll ? "Signing out…" : "Log out other devices"}</span>
        </button>
      </div>
    </div>
  );
};

export default UpdatePassword;

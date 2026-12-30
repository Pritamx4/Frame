import { Eye, EyeClosed } from "lucide-react";
import { useState } from "react";

const UpdatePassword = () => {
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  });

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
        <h1 className="text-xl font-semibold text-ink md:text-2xl">Update Password</h1>
        <p className="text-sm text-muted">Change your password to keep your account secure.</p>
      </div>
      <form className="flex w-full max-w-md flex-col gap-5">
        <div>
          <label htmlFor="currentPassword" className={labelClass}>
            Current Password
          </label>
          <div className="relative">
            <input
              id="currentPassword"
              type={show.current ? "text" : "password"}
              name="currentPassword"
              className={inputClass}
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
              className={inputClass}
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
              className={inputClass}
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
        <button
          type="submit"
          onClick={(e) => {
            e.preventDefault();
            setSaving(true);
            setUpdating(true);
          }}
          disabled={saving || updating}
          className="h-11 w-full rounded-2xl bg-ink px-6 text-sm font-semibold text-bg transition-colors hover:bg-white disabled:opacity-50 sm:w-fit sm:self-end"
        >
          {saving ? "Saving…" : "Update Password"}
        </button>
      </form>
    </div>
  );
};

export default UpdatePassword;

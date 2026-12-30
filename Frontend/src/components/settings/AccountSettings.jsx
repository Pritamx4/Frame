import { useState } from "react";
import { AlertCircle, CheckCircle2, Trash2 } from "lucide-react";

const AccountSettings = () => {
  const [saving] = useState(false);
  const [status] = useState({ type: "", message: "" });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-line-2 bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-subtle focus:border-line-strong";
  const labelClass = "mb-1.5 block text-xs font-medium text-muted";

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-ink md:text-2xl">Manage Account</h1>
        <p className="text-sm text-muted">
          Update your username, email, or delete your account.
        </p>
      </div>

      {/* Account Details Form (UI only — wire GET / PATCH /api/users/me) */}
      <form className="flex w-full max-w-md flex-col gap-5">
        <div>
          <label htmlFor="username" className={labelClass}>
            Username
          </label>
          <input
            id="username"
            type="text"
            name="username"
            placeholder="your-username"
            minLength={3}
            maxLength={20}
            className={inputClass}
          />
          <p className="mt-1.5 text-xs text-subtle">3–20 characters, lowercase.</p>
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        {status.message && (
          <div
            role="alert"
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              status.type === "error"
                ? "border-red-500/30 border-l-2 border-l-red-500 bg-red-600/8 text-danger"
                : "border-emerald-500/30 border-l-2 border-l-emerald-500 bg-emerald-600/8 text-emerald-300"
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
          className="h-11 w-full rounded-2xl bg-ink px-6 text-sm font-semibold text-bg transition-colors hover:bg-white disabled:opacity-50 sm:w-fit sm:self-end"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </form>

      {/* Danger Zone (UI only — wire DELETE /api/users/me) */}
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
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-danger-bg px-4 text-sm font-semibold text-white transition-colors hover:bg-red-500 sm:flex-none"
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>Permanently Delete</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="h-10 rounded-xl border border-line-2 bg-surface px-4 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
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

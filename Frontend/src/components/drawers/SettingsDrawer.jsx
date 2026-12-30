import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";

function SettingsDrawer({ open, onClose, onLogout, drawerRef }) {
  const navigate = useNavigate();

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  const sectionClass =
    "px-4 pt-5 pb-1.5 text-xs font-semibold tracking-wider text-white/40 uppercase md:px-3 md:pt-2 md:pb-1 md:text-[11px]";
  const itemClass =
    "w-full rounded-xl px-4 py-3.5 text-left text-lg text-ink/90 transition-colors hover:bg-white/10 hover:text-white md:px-3 md:py-2 md:text-sm";

  return (
    <div
      ref={drawerRef}
      id="settings-drawer"
      className={`fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-bg text-ink transition-all duration-300 ease-out md:inset-auto md:top-19 md:right-8 md:h-auto md:w-52 md:origin-top md:rounded-2xl md:border md:border-white/10 lg:right-14 ${
        open
          ? "visible translate-y-0 opacity-100 md:scale-y-100"
          : "invisible pointer-events-none translate-y-3 opacity-0 md:translate-y-0 md:scale-y-0"
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 md:hidden">
        <span className="text-xl font-semibold">Settings</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-ink/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X size={21} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-4 md:gap-0.5 md:p-2.5">
        <p className={sectionClass}>Account</p>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/profile")}>
          Edit Profile
        </button>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/password")}>
          Password & Security
        </button>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/manage")}>
          Manage
        </button>

        <p className={sectionClass}>Preferences</p>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/privacy")}>
          Privacy
        </button>
        <button
          type="button"
          className={itemClass}
          onClick={() => goTo("/settings/notifications")}
        >
          Notifications
        </button>
        <button
          type="button"
          className={itemClass}
          onClick={() => goTo("/settings/appearance")}
        >
          Appearance
        </button>

        <button
          type="button"
          className="mt-2 w-full rounded-xl px-4 py-3.5 text-left text-lg text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 md:mt-1 md:px-3 md:py-2 md:text-sm"
          onClick={() => {
            onClose();
            onLogout();
          }}
        >
          Log Out
        </button>
      </div>
    </div>
  );
}

export default SettingsDrawer;

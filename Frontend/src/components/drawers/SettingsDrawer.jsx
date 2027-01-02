import { useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  Bookmark,
  KeyRound,
  LogOut,
  Palette,
  Settings2,
  Shield,
  UserPen,
  X,
} from "lucide-react";

function SettingsDrawer({ open, onClose, onLogout, drawerRef }) {
  const navigate = useNavigate();

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  const sectionClass =
    "px-4 pt-5 pb-1.5 text-xs font-semibold tracking-wider text-subtle uppercase md:px-3 md:pt-2 md:pb-1 md:text-[11px]";
  const itemClass =
    "flex w-full items-center gap-2.5 rounded-xl px-4 py-3.5 text-left text-lg text-ink transition-colors hover:bg-surface-2 hover:text-ink md:px-3 md:py-2 md:text-sm";

  return (
    <div
      ref={drawerRef}
      id="settings-drawer"
      className={`fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-bg text-ink transition-all duration-300 ease-out md:inset-auto md:top-19 md:right-8 md:h-auto md:w-56 md:origin-top md:rounded-2xl md:border md:border-line lg:right-14 ${
        open
          ? "visible translate-y-0 opacity-100 md:scale-y-100"
          : "invisible pointer-events-none translate-y-3 opacity-0 md:translate-y-0 md:scale-y-0"
      }`}
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5 md:hidden">
        <span className="text-xl font-semibold">Settings</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <X size={21} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-4 md:gap-0.5 md:p-2.5">
        <p className={sectionClass}>Account</p>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/profile")}>
          <UserPen size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Edit Profile</span>
        </button>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/password")}>
          <KeyRound size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Password & Security</span>
        </button>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/manage")}>
          <Settings2 size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Manage</span>
        </button>

        <p className={sectionClass}>Activity</p>
        <button type="button" className={itemClass} onClick={() => goTo("/saved")}>
          <Bookmark size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Saved</span>
        </button>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/activity")}>
          <Activity size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Your Activity</span>
        </button>

        <p className={sectionClass}>Preferences</p>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/privacy")}>
          <Shield size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Privacy</span>
        </button>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/notifications")}>
          <Bell size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Notifications</span>
        </button>
        <button type="button" className={itemClass} onClick={() => goTo("/settings/appearance")}>
          <Palette size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <span>Appearance</span>
        </button>

        <div className="mt-2 border-t border-line pt-2 md:mt-1.5 md:pt-1.5">
          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-xl px-4 py-3.5 text-left text-lg text-danger transition-colors hover:bg-red-500/10 md:px-3 md:py-2 md:text-sm"
            onClick={() => {
              onClose();
              onLogout();
            }}
          >
            <LogOut size={16} className="shrink-0" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsDrawer;

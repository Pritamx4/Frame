function SettingsDrawer({ open, onClose, onLogout }) {
  const itemClass =
    "w-full rounded-xl px-3 py-2 text-left text-sm text-[#ededed]/90 transition-colors hover:bg-white/10 hover:text-white";

  return (
    <>
      <div
        className={`absolute top-full right-0 mt-2 w-52 origin-top overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a] transition-all duration-300 ease-out ${
          open ? "scale-y-100 opacity-100" : "pointer-events-none scale-y-0 opacity-0"
        }`}
      >
        <div className="flex flex-col gap-1 p-2.5">
          <button type="button" className={itemClass}>
            Edit Profile
          </button>
          <button type="button" className={itemClass}>
            Change Password
          </button>
          <button type="button" className={itemClass}>
            Privacy Settings
          </button>
          <button type="button" className={itemClass}>
            Notification Settings
          </button>
          <button type="button" className={itemClass}>
            Account Management
          </button>
          <button
            type="button"
            className="w-full rounded-xl px-3 py-2 text-left text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
            onClick={() => {
              onClose();
              onLogout();
            }}
          >
            Log Out
          </button>
        </div>
      </div>
    </>
  );
}

export default SettingsDrawer;

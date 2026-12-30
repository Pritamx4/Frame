import { useNavigate, Outlet, NavLink, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SettingsGroup = [
  {
    title: "Account",
    items: [
      { to: "/settings/profile", label: "Edit Profile" },
      { to: "/settings/password", label: "Password & Security" },
      { to: "/settings/manage", label: "Manage" },
    ],
  },
  {
    title: "Preferences",
    items: [
      { to: "/settings/privacy", label: "Privacy" },
      { to: "/settings/notifications", label: "Notifications" },
      { to: "/settings/appearance", label: "Appearance" },
    ],
  },
];

const Settings = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isIndex = pathname === "/settings" || pathname === "/settings/";
  const activeItem = SettingsGroup.flatMap((group) => group.items).find(
    (item) => item.to === pathname
  );
  const handleBack = () => {
    window.history.state?.idx > 0 ? navigate(-1) : navigate(isIndex ? "/profile" : "/settings");
  };

  return (
    <div className="flex min-h-full w-full flex-col bg-bg text-ink md:flex-row">
      <aside
        className={`md:flex md:w-72 md:shrink-0 md:flex-col md:border-r md:border-line md:p-6 ${
          isIndex ? "flex w-full flex-col px-5 pt-4 pb-8" : "hidden"
        }`}
      >
        <button
          type="button"
          onClick={handleBack}
          className="mb-5 flex w-fit items-center gap-1.5 rounded-xl px-2 py-2 text-base text-muted transition-colors hover:bg-surface-2 hover:text-ink md:mb-4 md:py-1.5 md:text-sm"
        >
          <ChevronLeft size={20} className="md:h-4 md:w-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <h2 className="mb-6 px-1 text-2xl font-bold tracking-tight md:mb-6 md:px-2.5 md:text-xl md:font-semibold">
          Settings
        </h2>

        <nav className="flex flex-col gap-6 md:gap-7">
          {SettingsGroup.map((group) => (
            <div key={group.title} className="flex flex-col">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-subtle md:px-3 md:pb-2 md:text-xs">
                {group.title}
              </p>
              <div className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface md:gap-1 md:divide-y-0 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-4 text-base font-medium transition-colors md:rounded-xl md:px-3.5 md:py-2.5 md:text-[15px] ${
                        isActive
                          ? "bg-surface-2 text-ink"
                          : "text-ink/90 hover:bg-surface-2 hover:text-ink md:text-muted md:hover:bg-surface"
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-subtle md:hidden"
                      aria-hidden="true"
                    />
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <header
        className={
          isIndex
            ? "hidden"
            : "sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur-sm md:hidden"
        }
      >
        <button
          type="button"
          onClick={handleBack}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-ink/80 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <span className="text-lg font-semibold">{activeItem?.label || "Settings"}</span>
      </header>

      <main className={`flex-1 p-5 sm:p-8 lg:p-12 ${isIndex ? "hidden md:block" : "block"}`}>
        <div className="mx-auto w-full max-w-2xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Settings;

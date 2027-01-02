import { useEffect, useState } from "react";
import { useNavigate, Outlet, NavLink, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  Activity,
  Bell,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  LogOut,
  Palette,
  Settings2,
  Shield,
  UserPen,
} from "lucide-react";
import { getApiUrl } from "../config/api";
import Loading from "../components/ui/Loading";

const SettingsGroup = [
  {
    title: "Account",
    items: [
      { to: "/settings/profile", label: "Edit Profile", icon: UserPen },
      { to: "/settings/password", label: "Password & Security", icon: KeyRound },
      { to: "/settings/manage", label: "Manage", icon: Settings2 },
    ],
  },
  {
    title: "Activity",
    items: [
      { to: "/saved", label: "Saved", icon: Bookmark },
      { to: "/settings/activity", label: "Your Activity", icon: Activity },
    ],
  },
  {
    title: "Preferences",
    items: [
      { to: "/settings/privacy", label: "Privacy", icon: Shield },
      { to: "/settings/notifications", label: "Notifications", icon: Bell },
      { to: "/settings/appearance", label: "Appearance", icon: Palette },
    ],
  },
];

const Settings = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pathname } = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [subHeader, setSubHeader] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        await axios.get(getApiUrl("/api/profiles/me"), { withCredentials: true });
        if (isMounted) setAuthChecked(true);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("isLoggedIn");
          if (isMounted) navigate("/auth?tab=login", { replace: true });
          return;
        }
        if (isMounted) setAuthChecked(true);
      }
    };

    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [navigate]);
  const isIndex = pathname === "/settings" || pathname === "/settings/";
  const activeItem = SettingsGroup.flatMap((group) => group.items).find(
    (item) => item.to === pathname
  );
  const handleBackToProfile = () => {
    navigate("/profile");
  };

  const handleBackToMenu = () => {
    navigate("/settings");
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await axios.post(getApiUrl("/api/auth/logout"), {}, { withCredentials: true });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("token");
      queryClient.clear();
      navigate("/auth?tab=login", { replace: true });
    }
  };

  if (!authChecked) return <Loading />;

  const backBtnClass =
    "group flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-all duration-150 hover:border-line-2 hover:bg-surface-2 hover:text-ink active:scale-95";

  return (
    <div className="flex min-h-full w-full flex-col bg-bg text-ink md:h-dvh md:min-h-0 md:flex-row md:overflow-hidden">
      <aside
        className={`md:flex md:w-72 md:shrink-0 md:flex-col md:border-r md:border-line md:p-6 ${
          isIndex ? "flex w-full flex-col px-5 pt-3.5 pb-8" : "hidden"
        }`}
      >
        <div className="mb-6 flex items-center gap-3 md:mb-8">
          <button
            type="button"
            onClick={handleBackToProfile}
            aria-label="Back to profile"
            title="Back to profile"
            className={backBtnClass}
          >
            <ChevronLeft
              size={18}
              strokeWidth={2}
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <h2 className="font-display text-xl font-semibold leading-none tracking-tight text-ink">
            Settings
          </h2>
        </div>

        <nav className="flex flex-col gap-6 md:gap-7">
          {SettingsGroup.map((group) => (
            <div key={group.title} className="flex flex-col">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-subtle md:px-3 md:pb-2 md:text-xs">
                {group.title}
              </p>
              <div className="flex flex-col divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface md:gap-1 md:divide-y-0 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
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
                      <span className="flex items-center gap-2.5">
                        {Icon && (
                          <Icon size={17} className="shrink-0 text-muted" aria-hidden="true" />
                        )}
                        <span>{item.label}</span>
                      </span>
                      <ChevronRight
                        size={18}
                        className="shrink-0 text-subtle md:hidden"
                        aria-hidden="true"
                      />
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          className="mt-6 flex w-full items-center gap-2.5 rounded-2xl border border-line bg-surface px-4 py-4 text-left text-base font-medium text-danger transition-colors hover:bg-red-500/10 disabled:opacity-50 md:mt-auto md:rounded-xl md:border-0 md:bg-transparent md:px-3.5 md:py-2.5 md:text-[15px]"
        >
          <LogOut size={18} className="shrink-0 md:h-4 md:w-4" aria-hidden="true" />
          <span>{loggingOut ? "Logging out…" : "Log Out"}</span>
        </button>
      </aside>

      <header
        className={
          isIndex
            ? "hidden"
            : "sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-bg/95 px-5 py-3.5 backdrop-blur-sm md:hidden"
        }
      >
        <button
          type="button"
          onClick={subHeader?.onBack || handleBackToMenu}
          aria-label={subHeader ? "Go back" : "Back to settings"}
          className={backBtnClass}
        >
          <ChevronLeft
            size={18}
            strokeWidth={2}
            className="transition-transform duration-150 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
        </button>
        <span className="truncate font-display text-xl font-semibold leading-none tracking-tight text-ink">
          {subHeader?.title || activeItem?.label || "Settings"}
        </span>
      </header>

      <main
        className={`flex-1 p-5 sm:p-8 md:min-h-0 md:overflow-y-auto lg:p-12 ${isIndex ? "hidden md:block" : "block"}`}
      >
        <div className="mx-auto w-full max-w-2xl">
          <Outlet context={{ setSubHeader }} />
        </div>
      </main>
    </div>
  );
};

export default Settings;

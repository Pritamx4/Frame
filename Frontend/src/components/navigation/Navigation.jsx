import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Bell, Bookmark, LayoutGrid, PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react";
import { getApiUrl } from "../../config/api";
import BrandIcon from "../ui/BrandIcon";
import FrameWordmark from "../ui/FrameWordmark";
import NavItem from "./NavItem";

const UserAvatar = ({ profile, user, failedAvatarUrl, onError, size = "md" }) => {
  const isSmall = size === "sm";
  const sizeClass = isSmall ? "h-6 w-6 text-[9px]" : "h-8 w-8 text-[11px]";
  const displayName = profile?.nickname || user.username || "User";
  const avatarUrl = profile?.avatar;

  if (avatarUrl && failedAvatarUrl !== avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={displayName}
        referrerPolicy="no-referrer"
        onError={() => onError(avatarUrl)}
        className={`${sizeClass} shrink-0 rounded-full bg-surface-2 object-cover object-center ring-1 ring-line-2`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-line-2 font-bold uppercase text-ink ${
        isSmall ? "bg-surface-2" : "bg-surface-2"
      }`}
    >
      {displayName.slice(0, 2)}
    </div>
  );
};

const DesktopNavItem = ({ to, active, icon, label, collapsed, badge = 0 }) => (
  <Link
    to={to}
    className={`relative flex items-center text-xs no-underline transition-all duration-150 ${
      collapsed ? "mx-auto h-10 w-10 justify-center p-0" : "w-full gap-3 px-3.5 py-2.5"
    } ${
      active
        ? `border border-line bg-surface-2 font-semibold text-ink ${
            collapsed ? "" : "border-l-2 border-l-ink"
          }`
        : `border border-transparent bg-transparent font-medium text-muted hover:bg-surface hover:text-ink ${
            collapsed
              ? "hover:border-line"
              : "border-l-2 border-l-transparent hover:border-l-line-strong"
          }`
    }`}
    title={collapsed ? label : undefined}
    aria-label={badge > 0 ? `${label} (${badge})` : label}
    aria-current={active ? "page" : undefined}
  >
    <span className="relative flex shrink-0 items-center justify-center">
      {icon}
      {collapsed && badge > 0 && (
        <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-danger-bg ring-2 ring-bg" />
      )}
    </span>
    {!collapsed && <span className="flex-1 overflow-hidden whitespace-nowrap">{label}</span>}
    {!collapsed && badge > 0 && (
      <span className="rounded-full bg-danger-bg px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none tabular-nums text-white">
        {badge > 99 ? "99+" : badge}
      </span>
    )}
  </Link>
);

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem("frame_sidebar_collapsed") !== "false"
  );

  useEffect(() => {
    localStorage.setItem("frame_sidebar_collapsed", String(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    let isMounted = true;
    let inFlight = false;

    const fetchUser = async ({ silent = false } = {}) => {
      if (inFlight) return;
      inFlight = true;

      try {
        const res = await axios.get(getApiUrl("/api/profiles/me"), {
          withCredentials: true,
        });
        if (isMounted && res.status === 200 && res.data?.user) {
          setUser(res.data.user);
          setProfile(res.data.profile || null);
          const showBadge = res.data.profile?.notificationPrefs?.showBadge !== false;
          setPendingCount(
            showBadge
              ? (res.data.profile?.pendingRequests || 0) +
                  (res.data.profile?.unreadNotifications || 0)
              : 0
          );
          setFailedAvatarUrl(null);
          localStorage.setItem("isLoggedIn", "true");
        }
      } catch (error) {
        if (isMounted) {
          if (error.response?.status === 401) {
            setUser(null);
            setProfile(null);
            setPendingCount(0);
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("token");
          } else if (!silent) {
            setUser(null);
            setProfile(null);
            setPendingCount(0);
          }
        }
      } finally {
        inFlight = false;
      }
    };

    const refreshWhenActive = () => {
      if (document.hidden || localStorage.getItem("isLoggedIn") !== "true") return;
      fetchUser({ silent: true });
    };

    const handleRequestsUpdated = () => {
      fetchUser({ silent: true });
    };

    fetchUser();
    const intervalId = setInterval(refreshWhenActive, 30000);
    window.addEventListener("frame:requests-updated", handleRequestsUpdated);
    window.addEventListener("focus", refreshWhenActive);
    document.addEventListener("visibilitychange", refreshWhenActive);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener("frame:requests-updated", handleRequestsUpdated);
      window.removeEventListener("focus", refreshWhenActive);
      document.removeEventListener("visibilitychange", refreshWhenActive);
    };
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;
  const isExploreActive = location.pathname === "/" || location.pathname === "/feed";
  const isNotificationsActive = location.pathname === "/notifications";
  const isSavedActive =
    location.pathname === "/profile" && new URLSearchParams(location.search).get("tab") === "saved";
  const isProfileActive = location.pathname === "/profile";
  const toggleSidebar = () => setIsCollapsed((collapsed) => !collapsed);
  const displayName = profile?.nickname || user?.username || "Profile";

  if (location.pathname.startsWith("/settings")) return null;

  return (
    <>
      {/* ── DESKTOP SIDEBAR (Laser-Sharp Edgy Minimalist) ── */}
      <aside
        className="sticky top-0 z-40 hidden h-screen shrink-0 select-none flex-col justify-between overflow-x-hidden border-r border-line-subtle bg-bg transition-[width] duration-250 ease-out motion-reduce:transition-none md:flex"
        style={{ width: isCollapsed ? 68 : 240 }}
      >
        {/* Top Section */}
        <div className="w-full">
          <div className="flex h-16 select-none items-center gap-3 px-3.5">
            {isCollapsed ? (
              <button
                type="button"
                onClick={toggleSidebar}
                className="group relative flex h-10 w-10 shrink-0 items-center justify-center border border-transparent bg-transparent p-0 text-ink transition-colors hover:border-line hover:bg-surface-2"
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <span className="absolute inset-0 flex scale-100 items-center justify-center opacity-100 transition-all duration-150 ease-out group-hover:scale-90 group-hover:opacity-0">
                  <BrandIcon size={38} strokeWidth={1.6} />
                </span>
                <span className="pointer-events-none absolute inset-0 flex scale-90 items-center justify-center opacity-0 transition-all duration-150 ease-out group-hover:scale-100 group-hover:opacity-100">
                  <PanelLeftOpen size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
              </button>
            ) : (
              <>
                <Link
                  to="/"
                  className="flex h-10 w-10 shrink-0 items-center justify-center text-ink"
                  aria-label="Frame home"
                >
                  <BrandIcon size={38} strokeWidth={1.6} />
                </Link>
                <Link to="/" className="flex flex-col whitespace-nowrap text-ink">
                  <FrameWordmark height={12} className="-ml-2 text-ink" />
                  <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-subtle">
                    Visual Feed
                  </span>
                </Link>
                <button
                  type="button"
                  className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center border border-transparent bg-transparent p-1.5 text-subtle transition-colors hover:border-line hover:bg-surface-2 hover:text-ink"
                  onClick={toggleSidebar}
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                >
                  <PanelLeftClose size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* Navigation Links */}
          <nav className={`mt-8 flex w-full flex-col gap-1 ${isCollapsed ? "" : "px-5"}`}>
            <DesktopNavItem
              to="/feed"
              active={isExploreActive}
              label="Explore"
              collapsed={isCollapsed}
              icon={
                <LayoutGrid size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
              }
            />

            {user && (
              <>
                <DesktopNavItem
                  to="/notifications"
                  active={isNotificationsActive}
                  label="Notifications"
                  collapsed={isCollapsed}
                  badge={pendingCount}
                  icon={
                    <Bell size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                  }
                />
                <DesktopNavItem
                  to="/profile?tab=saved"
                  active={isSavedActive}
                  label="Saved"
                  collapsed={isCollapsed}
                  icon={
                    <Bookmark
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                  }
                />
              </>
            )}

            {!user && (
              <DesktopNavItem
                to="/auth?tab=login"
                active={isActive("/auth")}
                label="Sign In"
                collapsed={isCollapsed}
                icon={
                  <UserRound size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                }
              />
            )}
          </nav>
        </div>

        {/* Bottom User Area */}
        <div
          className={`border-t border-line-subtle ${isCollapsed ? "flex justify-center p-2" : "p-3"}`}
        >
          {user ? (
            isCollapsed ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-none bg-transparent p-0 transition-all ${
                    isProfileActive ? "ring-1 ring-ink ring-offset-2 ring-offset-bg" : ""
                  }`}
                  title={displayName}
                  aria-label={displayName}
                >
                  <UserAvatar
                    profile={profile}
                    user={user}
                    failedAvatarUrl={failedAvatarUrl}
                    onError={setFailedAvatarUrl}
                  />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className={`flex w-full items-center gap-2.5 border-l-2 px-3 py-2.5 text-left transition-all duration-150 ${
                  isProfileActive
                    ? "border-l-ink bg-surface-2 text-ink"
                    : "border-l-transparent bg-transparent text-muted hover:border-l-line-strong hover:bg-surface hover:text-ink"
                }`}
                title="View Profile"
                aria-current={isProfileActive ? "page" : undefined}
              >
                <UserAvatar
                  profile={profile}
                  user={user}
                  failedAvatarUrl={failedAvatarUrl}
                  onError={setFailedAvatarUrl}
                />
                <span className="min-w-0 flex-1 truncate text-xs font-medium">{displayName}</span>
              </button>
            )
          ) : isCollapsed ? (
            <Link
              to="/auth?tab=login"
              className="flex h-10 w-10 items-center justify-center border border-transparent text-muted transition-colors hover:border-line hover:bg-surface-2 hover:text-ink"
              title="Sign In"
              aria-label="Sign In"
            >
              <UserRound size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          ) : (
            <div className="flex items-center gap-2 px-2 py-1 text-faint">
              <UserRound size={13} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
              <span className="font-mono text-[9px] uppercase tracking-widest">Guest Session</span>
            </div>
          )}
        </div>
      </aside>

      {/* ── MOBILE BOTTOM BAR ── */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 select-none items-center justify-around border-t border-line bg-bg/95 px-4 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden">
        <NavItem
          to="/feed"
          active={isExploreActive}
          label="Explore"
          icon={<LayoutGrid size={22} strokeWidth={1.75} aria-hidden="true" />}
        />

        {user && (
          <NavItem
            to="/notifications"
            active={isNotificationsActive}
            label="Notifications"
            icon={
              <span className="relative flex items-center justify-center">
                <Bell size={22} strokeWidth={1.75} aria-hidden="true" />
                {pendingCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-danger-bg ring-2 ring-bg" />
                )}
              </span>
            }
          />
        )}

        {/* Profile (or Sign In) */}
        {user ? (
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className={`relative flex h-full w-14 items-center justify-center border-none bg-transparent transition-colors ${
              isProfileActive
                ? "before:absolute before:top-0 before:h-px before:w-8 before:bg-ink"
                : ""
            }`}
            title="Profile"
            aria-label="Profile"
          >
            <span
              className={`flex rounded-full transition-all ${
                isProfileActive ? "ring-1 ring-ink ring-offset-2 ring-offset-bg" : ""
              }`}
            >
              <UserAvatar
                profile={profile}
                user={user}
                failedAvatarUrl={failedAvatarUrl}
                onError={setFailedAvatarUrl}
                size="sm"
              />
            </span>
          </button>
        ) : (
          <NavItem
            to="/auth?tab=login"
            active={isActive("/auth")}
            label="Sign In"
            icon={<UserRound size={22} strokeWidth={1.75} aria-hidden="true" />}
          />
        )}
      </nav>
    </>
  );
};

export default Navigation;

import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { LayoutGrid, PanelLeftClose, PanelLeftOpen, Plus, UserRound } from "lucide-react";
import { getApiUrl } from "../../config/api";
import BrandIcon from "../ui/BrandIcon";
import FrameWordmark from "../ui/FrameWordmark";
import NavItem from "./NavItem";

const UserAvatar = ({ profile, user, avatarError, onError, size = "md" }) => {
  const isSmall = size === "sm";
  const sizeClass = isSmall ? "h-5 w-5 text-[9px]" : "h-7 w-7 text-[10px]";

  if (profile?.avatar && !avatarError) {
    return (
      <img
        src={profile.avatar}
        alt={user.username || "Profile"}
        onError={onError}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-1 ring-[#282828]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full border border-[#282828] font-bold uppercase text-[#EDEDED] ${
        isSmall ? "bg-[#141414]" : "bg-[#161616]"
      }`}
    >
      {user.username?.slice(0, 2) ?? "U"}
    </div>
  );
};

const DesktopNavItem = ({ to, active, icon, label, collapsed }) => (
  <Link
    to={to}
    className={`flex items-center text-xs no-underline transition-all duration-150 ${
      collapsed ? "mx-auto h-10 w-10 justify-center p-0" : "w-full gap-3 px-3.5 py-2.5"
    } ${
      active
        ? `border border-[#242424] bg-[#121212] font-semibold text-[#EDEDED] ${
            collapsed ? "" : "border-l-2 border-l-[#EDEDED]"
          }`
        : `border border-transparent bg-transparent font-medium text-[#777777] hover:bg-[#0F0F0F] hover:text-[#EDEDED] ${
            collapsed
              ? "hover:border-[#222222]"
              : "border-l-2 border-l-transparent hover:border-l-[#333333]"
          }`
    }`}
    title={collapsed ? label : undefined}
    aria-label={label}
    aria-current={active ? "page" : undefined}
  >
    <span className="flex shrink-0 items-center justify-center">{icon}</span>
    {!collapsed && <span className="overflow-hidden whitespace-nowrap">{label}</span>}
  </Link>
);

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [avatarError, setAvatarError] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(
    () => localStorage.getItem("frame_sidebar_collapsed") === "true"
  );

  useEffect(() => {
    localStorage.setItem("frame_sidebar_collapsed", String(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    let isMounted = true;
    const fetchUser = async () => {
      try {
        const res = await axios.get(getApiUrl("/api/profiles/me"), {
          withCredentials: true,
        });
        if (isMounted && res.status === 200 && res.data?.user) {
          setUser(res.data.user);
          setProfile(res.data.profile || null);
          setAvatarError(false);
          localStorage.setItem("isLoggedIn", "true");
        }
      } catch (error) {
        if (isMounted) {
          setUser(null);
          setProfile(null);

          if (error.response?.status === 401) {
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("token");
          }
        }
      }
    };
    fetchUser();
    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;
  const isExploreActive = location.pathname === "/" || location.pathname === "/feed";
  const toggleSidebar = () => setIsCollapsed((collapsed) => !collapsed);

  return (
    <>
      {/* ── DESKTOP SIDEBAR (Laser-Sharp Edgy Minimalist) ── */}
      <aside
        className="sticky top-0 z-40 hidden h-screen shrink-0 select-none flex-col justify-between overflow-x-hidden border-r border-[#1A1A1A] bg-[#0A0A0A] transition-[width] duration-250 ease-out motion-reduce:transition-none md:flex"
        style={{ width: isCollapsed ? 68 : 240 }}
      >
        {/* Top Section */}
        <div className="w-full">
          <div className="flex h-16 select-none items-center gap-3 px-3.5">
            {isCollapsed ? (
              <button
                type="button"
                onClick={toggleSidebar}
                className="group relative flex h-10 w-10 shrink-0 items-center justify-center border border-transparent bg-transparent p-0 text-[#EDEDED] transition-colors hover:border-[#222222] hover:bg-[#151515]"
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
                  className="flex h-10 w-10 shrink-0 items-center justify-center text-[#EDEDED]"
                  aria-label="Frame home"
                >
                  <BrandIcon size={38} strokeWidth={1.6} />
                </Link>
                <Link to="/" className="flex flex-col whitespace-nowrap text-[#EDEDED]">
                  <FrameWordmark height={12} className="-ml-2 text-[#EDEDED]" />
                  <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.18em] text-[#555555]">
                    Visual Feed
                  </span>
                </Link>
                <button
                  type="button"
                  className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center border border-transparent bg-transparent p-1.5 text-[#666666] transition-colors hover:border-[#222222] hover:bg-[#151515] hover:text-[#EDEDED]"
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
              icon={<LayoutGrid size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />}
            />

            {!user && (
              <DesktopNavItem
                to="/auth?tab=login"
                active={isActive("/auth")}
                label="Sign In"
                collapsed={isCollapsed}
                icon={<UserRound size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />}
              />
            )}
          </nav>
        </div>

        {/* Bottom User Area */}
        <div className={`border-t border-[#1A1A1A] ${isCollapsed ? "flex justify-center p-2" : "p-4"}`}>
          {user ? (
            isCollapsed ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-none bg-transparent p-0"
                  title={user.username || "Profile"}
                  aria-label={user.username || "Profile"}
                >
                  <UserAvatar
                    profile={profile}
                    user={user}
                    avatarError={avatarError}
                    onError={() => setAvatarError(true)}
                  />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between border border-[#202020] bg-[#0D0D0D] p-2.5 transition-all">
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="flex min-w-0 flex-1 items-center gap-2.5 border-none bg-transparent p-0 text-left"
                  title="View Profile"
                >
                  <UserAvatar
                    profile={profile}
                    user={user}
                    avatarError={avatarError}
                    onError={() => setAvatarError(true)}
                  />
                  <div className="flex min-w-0 flex-col pr-1">
                    <span className="truncate text-xs font-semibold text-[#EDEDED]">
                      {user.username}
                    </span>
                    <span className="truncate font-mono text-[9px] text-[#555555]">
                      {user.email}
                    </span>
                  </div>
                </button>
              </div>
            )
          ) : isCollapsed ? (
            <Link
              to="/auth?tab=login"
              className="flex h-10 w-10 items-center justify-center border border-transparent text-[#777777] transition-colors hover:border-[#222222] hover:bg-[#151515] hover:text-[#EDEDED]"
              title="Sign In"
              aria-label="Sign In"
            >
              <UserRound size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          ) : (
            <div className="flex items-center gap-2 px-2 py-1 text-[#444444]">
              <UserRound size={13} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
              <span className="font-mono text-[9px] uppercase tracking-widest">
                Guest Session
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* ── MOBILE BOTTOM BAR ── */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 select-none items-center justify-around border-t border-[#222222] bg-[#0A0A0A]/95 px-4 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden">
        <NavItem
          to="/feed"
          active={isExploreActive}
          variant="mobile"
          icon={<LayoutGrid size={20} strokeWidth={1.75} aria-hidden="true" />}
        >
          Explore
        </NavItem>

        {user && (
          <Link
            to="/create"
            state={{ from: location.pathname }}
            className="flex h-9 w-9 items-center justify-center bg-[#EDEDED] text-[#0A0A0A] no-underline transition-all active:scale-95"
            aria-label="Upload"
          >
            <Plus size={16} strokeWidth={2.5} aria-hidden="true" />
          </Link>
        )}

        {/* Profile (or Sign In) */}
        {user ? (
          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="flex w-14 flex-col items-center gap-1 border-none bg-transparent py-1 text-[#777777] transition-colors"
            title="Profile"
            aria-label="Profile"
          >
            <UserAvatar
              profile={profile}
              user={user}
              avatarError={avatarError}
              onError={() => setAvatarError(true)}
              size="sm"
            />
            <span className="max-w-14 truncate font-mono text-[9px] uppercase tracking-wide">
              Profile
            </span>
          </button>
        ) : (
          <NavItem
            to="/auth?tab=login"
            active={isActive("/auth")}
            variant="mobile"
            icon={<UserRound size={20} strokeWidth={1.75} aria-hidden="true" />}
          >
            Sign In
          </NavItem>
        )}
      </nav>
    </>
  );
};

export default Navigation;

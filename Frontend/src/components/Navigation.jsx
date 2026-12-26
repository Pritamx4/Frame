import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import gsap from "gsap";
import { LogOut } from "lucide-react";
import { getApiUrl } from "../config/api";
import BrandIcon from "./BrandIcon";
import FrameWordmark from "./FrameWordmark";
import NavItem from "./navigation/NavItem";

const DesktopNavItem = ({ to, active, icon, label, collapsed }) => (
  <Link
    to={to}
    className={`flex items-center text-xs transition-all duration-150 text-decoration-none ${
      collapsed
        ? "mx-auto h-10 w-10 justify-center p-0"
        : "w-full gap-3 px-3.5 py-2.5"
    }`}
    style={
      active
        ? {
            backgroundColor: "#121212",
            color: "#EDEDED",
            fontWeight: 600,
            border: "1px solid #242424",
            borderLeft: collapsed ? "1px solid #242424" : "2px solid #EDEDED",
            borderRadius: 0,
          }
        : {
            backgroundColor: "transparent",
            color: "#777777",
            fontWeight: 500,
            border: "1px solid transparent",
            borderLeft: collapsed ? "1px solid transparent" : "2px solid transparent",
            borderRadius: 0,
          }
    }
    title={collapsed ? label : undefined}
    aria-label={label}
    aria-current={active ? "page" : undefined}
    onMouseEnter={(e) => {
      if (!active) {
        e.currentTarget.style.color = "#EDEDED";
        e.currentTarget.style.backgroundColor = "#0F0F0F";
        if (collapsed) {
          e.currentTarget.style.borderColor = "#222222";
        } else {
          e.currentTarget.style.borderLeftColor = "#333333";
        }
      }
    }}
    onMouseLeave={(e) => {
      if (!active) {
        e.currentTarget.style.color = "#777777";
        e.currentTarget.style.backgroundColor = "transparent";
        if (collapsed) {
          e.currentTarget.style.borderColor = "transparent";
        } else {
          e.currentTarget.style.borderLeftColor = "transparent";
        }
      }
    }}
  >
    <span className="flex shrink-0 items-center justify-center">{icon}</span>
    {!collapsed && <span className="whitespace-nowrap overflow-hidden">{label}</span>}
  </Link>
);

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [initialSidebarWidth] = useState(
    () => (localStorage.getItem("frame_sidebar_collapsed") === "true" ? 68 : 240),
  );
  const [isCollapsed, setIsCollapsed] = useState(initialSidebarWidth === 68);
  const sidebarRef = useRef(null);
  const timelineRef = useRef(null);
  const animateSidebarRef = useRef(null);
  const collapsedRef = useRef(isCollapsed);
  const previousCollapsedRef = useRef(isCollapsed);

  useLayoutEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return undefined;

    const configureSidebar = (motionEnabled) => {
      const setImmediately = (collapsed) => {
        gsap.set(sidebar, { width: collapsed ? 68 : 240 });
      };

      setImmediately(collapsedRef.current);

      if (!motionEnabled) {
        animateSidebarRef.current = setImmediately;
        return () => {
          animateSidebarRef.current = null;
        };
      }

      animateSidebarRef.current = (collapsed) => {
        timelineRef.current?.kill();
        timelineRef.current = gsap.timeline().to(sidebar, {
          width: collapsed ? 68 : 240,
          duration: 0.25,
          ease: "power3.out",
        });
      };

      return () => {
        timelineRef.current?.kill();
        timelineRef.current = null;
        animateSidebarRef.current = null;
      };
    };

    const media = gsap.matchMedia();
    media.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => configureSidebar(true),
    );
    media.add(
      "(min-width: 768px) and (prefers-reduced-motion: reduce)",
      () => configureSidebar(false),
    );

    return () => {
      timelineRef.current?.kill();
      media.revert();
    };
  }, []);

  useLayoutEffect(() => {
    collapsedRef.current = isCollapsed;
    if (previousCollapsedRef.current === isCollapsed) return;

    previousCollapsedRef.current = isCollapsed;
    animateSidebarRef.current?.(isCollapsed);
  }, [isCollapsed]);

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
          localStorage.setItem("isLoggedIn", "true");
        }
      } catch (error) {
        if (isMounted) {
          setUser(null);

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

  const handleLogout = async () => {
    try {
      await axios.post(getApiUrl("/api/auth/logout"), {}, { withCredentials: true });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("token");
      setUser(null);
      navigate("/auth?tab=login");
    }
  };

  const isActive = (path) => location.pathname === path;
  const isExploreActive = location.pathname === "/" || location.pathname === "/feed";

  const toggleSidebar = () => setIsCollapsed((collapsed) => !collapsed);

  return (
    <>
      {/* ── DESKTOP SIDEBAR (Laser-Sharp Edgy Minimalist) ── */}
      <aside
        ref={sidebarRef}
        className="hidden md:flex shrink-0 h-screen sticky top-0 flex-col justify-between z-40 select-none overflow-x-hidden"
        style={{
          width: initialSidebarWidth,
          backgroundColor: "#0A0A0A",
          borderRight: "1px solid #1A1A1A",
          borderRadius: 0,
        }}
      >
        {/* Top Section */}
        <div className="w-full">
          <div className="flex h-16 items-center gap-3 px-[14px] select-none">
            {isCollapsed ? (
              <button
                type="button"
                onClick={toggleSidebar}
                className="group relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-transparent bg-transparent p-0 text-[#EDEDED] transition-colors hover:border-[#222222] hover:bg-[#151515]"
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <span className="absolute inset-0 flex items-center justify-center opacity-100 scale-100 transition-all duration-150 ease-out group-hover:scale-90 group-hover:opacity-0">
                  <BrandIcon size={38} strokeWidth={1.6} />
                </span>
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center scale-90 opacity-0 transition-all duration-150 ease-out group-hover:scale-100 group-hover:opacity-100">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="1" />
                    <path d="M9 4v16" />
                    <path d="m14 9 3 3-3 3" />
                  </svg>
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
                  <span className="mt-1 text-[8px] font-mono uppercase tracking-[0.18em] text-[#555555]">
                    Visual Feed
                  </span>
                </Link>
                <button
                  type="button"
                  className="ml-auto flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-transparent bg-transparent p-1.5 text-[#666666] transition-colors hover:border-[#222222] hover:bg-[#151515] hover:text-[#EDEDED]"
                  onClick={toggleSidebar}
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="1" />
                    <path d="M9 4v16" />
                    <path d="m15 9-3 3 3 3" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {/* Navigation Links — Laser Sharp Precision Bars */}
          <nav className={`mt-8 flex w-full flex-col gap-1 ${isCollapsed ? "" : "px-5"}`}>
            <DesktopNavItem
              to="/feed"
              active={isExploreActive}
              label="Explore"
              collapsed={isCollapsed}
              icon={
                <svg
                  className="w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="7" height="7" x="3" y="3" />
                  <rect width="7" height="7" x="14" y="3" />
                  <rect width="7" height="7" x="14" y="14" />
                  <rect width="7" height="7" x="3" y="14" />
                </svg>
              }
            />

            {!user && (
              <DesktopNavItem
                to="/auth?tab=login"
                active={isActive("/auth")}
                label="Sign In"
                collapsed={isCollapsed}
                icon={
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M20 21a8 8 0 0 0-16 0" />
                  </svg>
                }
              />
            )}
          </nav>
        </div>

        {/* Bottom User Area — Sharp Monolithic Slate */}
        <div
          className={isCollapsed ? "flex justify-center p-2" : "p-4"}
          style={{ borderTop: "1px solid #1A1A1A", borderRadius: 0 }}
        >
          {user ? (
            isCollapsed ? (
              <div className="flex flex-col items-center gap-2.5">
                <button
                  onClick={handleLogout}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center border-none bg-transparent text-[#666666] transition-colors hover:text-red-400"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut size={16} />
                </button>
                <button
                  onClick={() => navigate("/profile")}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-none bg-transparent p-0"
                  title={user.name || "Profile"}
                  aria-label={user.name || "Profile"}
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: "#161616",
                      border: "1px solid #282828",
                      color: "#EDEDED",
                    }}
                  >
                    {user.username?.slice(0, 2) ?? "U"}
                  </div>
                </button>
              </div>
            ) : (
              <div
                className="flex items-center justify-between p-2.5 transition-all"
                style={{
                  backgroundColor: "#0D0D0D",
                  border: "1px solid #202020",
                  borderRadius: 0,
                }}
              >
                <button
                  onClick={() => navigate("/profile")}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-none bg-transparent p-0 text-left"
                  title="View Profile"
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: "#161616",
                      border: "1px solid #282828",
                      color: "#EDEDED",
                    }}
                  >
                    {user.username?.slice(0, 2) ?? "U"}
                  </div>
                  <div className="flex min-w-0 flex-col pr-1">
                    <span className="truncate text-xs font-semibold text-[#EDEDED]">
                      {user.username}
                    </span>
                    <span className="truncate text-[9px] font-mono text-[#555555]">
                      {user.email}
                    </span>
                  </div>
                </button>

                <button
                  onClick={handleLogout}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border-none bg-transparent p-0 transition-colors"
                  style={{ color: "#777777" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#F87171")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "#777777")}
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                </button>
              </div>
            )
          ) : (
            isCollapsed ? (
              <Link
                to="/auth?tab=login"
                className="flex h-10 w-10 items-center justify-center border border-transparent text-[#777777] transition-colors hover:border-[#222222] hover:bg-[#151515] hover:text-[#EDEDED]"
                title="Sign In"
                aria-label="Sign In"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M20 21a8 8 0 0 0-16 0" />
                </svg>
              </Link>
            ) : (
              <div className="px-2 py-1">
                <span className="text-[9px] font-mono uppercase tracking-widest text-[#444444]">
                  Guest Session
                </span>
              </div>
            )
          )}
        </div>
      </aside>

      {/* ── MOBILE BOTTOM BAR (Laser-Sharp Edgy) ── */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 flex items-center justify-around border-t border-[#222222] bg-[#0A0A0A]/95 pb-[env(safe-area-inset-bottom)] px-4 backdrop-blur-sm select-none"
        style={{
          borderRadius: 0,
        }}
      >
        {/* Explore */}
        <NavItem
          to="/feed"
          active={isExploreActive}
          variant="mobile"
          icon={
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="7" height="7" x="3" y="3" />
              <rect width="7" height="7" x="14" y="3" />
              <rect width="7" height="7" x="14" y="14" />
              <rect width="7" height="7" x="3" y="14" />
            </svg>
          }
        >
          Explore
        </NavItem>

        {/* Center Create Post (+) Sharp Square */}
        {user && (
          <Link
            to="/create"
            className="w-9 h-9 flex items-center justify-center transition-all active:scale-95 text-decoration-none"
            style={{
              backgroundColor: "#EDEDED",
              color: "#0A0A0A",
              borderRadius: 0,
            }}
            aria-label="Upload"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </Link>
        )}

        {/* Profile Drawer Opener (or Sign In) */}
        {user ? (
          <button
            onClick={() => navigate("/profile")}
            className="flex flex-col items-center gap-1 w-14 py-1 bg-transparent border-none cursor-pointer transition-colors text-[#777777]"
            title="Profile"
            aria-label="Profile"
          >
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold uppercase"
              style={{
                backgroundColor: "#141414",
                border: "1px solid #282828",
                color: "#EDEDED",
              }}
            >
              {user.username?.slice(0, 2) ?? "U"}
            </div>
            <span className="text-[9px] font-mono uppercase tracking-wide truncate max-w-14">
              Profile
            </span>
          </button>
        ) : (
          <NavItem
            to="/auth?tab=login"
            active={isActive("/auth")}
            variant="mobile"
            icon={
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M20 21a8 8 0 0 0-16 0" />
              </svg>
            }
          >
            Sign In
          </NavItem>
        )}
      </nav>
    </>
  );
};

export default Navigation;

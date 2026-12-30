import { Link } from "react-router-dom";

const NavItem = ({ to, active, icon, children }) => (
  <Link
    to={to}
    className={`relative flex h-full w-14 flex-col items-center justify-center gap-1 no-underline transition-colors ${
      active
        ? "text-[#EDEDED] before:absolute before:top-0 before:h-px before:w-8 before:bg-[#EDEDED]"
        : "text-[#555555]"
    }`}
  >
    {icon}
    <span className="font-mono text-[9px] uppercase tracking-wide">{children}</span>
  </Link>
);

export default NavItem;

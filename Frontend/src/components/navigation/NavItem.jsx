import { Link } from "react-router-dom";

const NavItem = ({ to, active, icon, label }) => (
  <Link
    to={to}
    aria-label={label}
    title={label}
    className={`relative flex h-full w-14 items-center justify-center no-underline transition-colors ${
      active
        ? "text-ink before:absolute before:top-0 before:h-px before:w-8 before:bg-ink"
        : "text-subtle hover:text-ink"
    }`}
  >
    {icon}
  </Link>
);

export default NavItem;

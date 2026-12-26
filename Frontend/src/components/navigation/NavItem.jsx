import { Link } from "react-router-dom";

const NavItem = ({ to, active, variant = "desktop", icon, children }) => {
  if (variant === "mobile") {
    return (
      <Link
        to={to}
        className={`relative flex h-full flex-col items-center justify-center gap-1 w-14 transition-colors text-decoration-none ${active ? "text-[#EDEDED] before:absolute before:top-0 before:h-px before:w-8 before:bg-[#EDEDED]" : "text-[#555555]"}`}
      >
        {icon}
        <span className="text-[9px] font-mono uppercase tracking-wide">{children}</span>
      </Link>
    );
  }

  return (
    <Link
      to={to}
      className="flex items-center gap-3 px-3.5 py-2.5 text-xs transition-all duration-150 text-decoration-none"
      style={
        active
          ? {
              backgroundColor: "#121212",
              color: "#EDEDED",
              fontWeight: 600,
              border: "1px solid #242424",
              borderLeft: "2px solid #EDEDED",
              borderRadius: 0,
            }
          : {
              backgroundColor: "transparent",
              color: "#777777",
              fontWeight: 500,
              border: "1px solid transparent",
              borderLeft: "2px solid transparent",
              borderRadius: 0,
            }
      }
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.color = "#EDEDED";
          e.currentTarget.style.backgroundColor = "#0F0F0F";
          e.currentTarget.style.borderLeftColor = "#333333";
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.color = "#777777";
          e.currentTarget.style.backgroundColor = "transparent";
          e.currentTarget.style.borderLeftColor = "transparent";
        }
      }}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
};

export default NavItem;

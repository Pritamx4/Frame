import { Link } from "react-router-dom";
import BrandIcon from "../BrandIcon";

const StudioEmptyState = ({ isLoggedIn }) => {
  return (
    <div
      style={{
        position: "relative",
        minHeight: "calc(100vh - 160px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        overflow: "hidden",
        borderRadius: 0,
        padding: "40px 20px",
        userSelect: "none",
      }}
    >
      {/* 1. Center Interactive Architectural Film Slide + Optical Plus (+) SVG */}
      <Link
        to={isLoggedIn ? "/create-post" : "/auth?tab=register"}
        style={{
          position: "relative",
          zIndex: 10,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#EDEDED",
          opacity: 0.22,
          transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          cursor: "pointer",
          textDecoration: "none",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = "0.75";
          e.currentTarget.style.transform = "scale(1.05)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = "0.22";
          e.currentTarget.style.transform = "scale(1)";
        }}
        title="Upload Photograph"
        aria-label="Upload Photograph"
      >
        <BrandIcon size={128} strokeWidth={1.5} />
      </Link>

      {/* 2. Top-Left: Tilted Folder */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "8%",
          transform: "rotate(-16deg)",
          opacity: 0.16,
          pointerEvents: "none",
        }}
      >
        <svg
          width="68"
          height="68"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#EDEDED"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      </div>

      {/* 3. Top-Right: Camera with Strap */}
      <div
        style={{
          position: "absolute",
          top: "14%",
          right: "12%",
          transform: "rotate(18deg)",
          opacity: 0.2,
          pointerEvents: "none",
        }}
      >
        <svg
          width="74"
          height="74"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#EDEDED"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3.5" />
          <line x1="18.5" y1="9.5" x2="18.51" y2="9.5" />
        </svg>
      </div>

      {/* 4. Bottom-Left: Polaroid / Photo Frame */}
      <div
        style={{
          position: "absolute",
          bottom: "14%",
          left: "10%",
          transform: "rotate(14deg)",
          opacity: 0.18,
          pointerEvents: "none",
        }}
      >
        <svg
          width="78"
          height="78"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#EDEDED"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>

      {/* 5. Bottom-Right: Film Roll / Negative Strip */}
      <div
        style={{
          position: "absolute",
          bottom: "16%",
          right: "10%",
          transform: "rotate(-22deg)",
          opacity: 0.18,
          pointerEvents: "none",
        }}
      >
        <svg
          width="72"
          height="72"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#EDEDED"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <line x1="7" y1="3" x2="7" y2="21" />
          <line x1="17" y1="3" x2="17" y2="21" />
        </svg>
      </div>
    </div>
  );
};

export default StudioEmptyState;

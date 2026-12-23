const BrandIcon = ({
    size = 24,
    strokeWidth = 2.6,
    className = "",
    dotColor = "#00F0FF",
    animate = true,
    ...props
}) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden={!props["aria-label"]}
            className={`shrink-0 ${animate ? "group cursor-pointer" : ""} ${className}`}
            {...props}
        >
            {/* Main camera / film-card frame */}
            <rect
                x="11"
                y="9"
                width="42"
                height="46"
                rx="8"
                stroke="currentColor"
                strokeWidth={strokeWidth}
            />

            {/* Inner aperture window */}
            <rect
                x="16"
                y="14"
                width="32"
                height="27"
                rx="4"
                stroke="currentColor"
                strokeWidth={strokeWidth * 0.77}
            />

            {/* Lens + reticle group: rotates on hover like autofocus */}
            <g
                style={{ transformOrigin: "32px 27.5px" }}
                className={
                    animate
                        ? "transition-transform duration-300 ease-out group-hover:rotate-45 group-hover:scale-95"
                        : ""
                }
            >
                <circle
                    cx="32"
                    cy="27.5"
                    r="7.5"
                    stroke="currentColor"
                    strokeWidth={strokeWidth * 0.77}
                />
                <circle
                    cx="32"
                    cy="27.5"
                    r="2.5"
                    stroke="currentColor"
                    strokeWidth={strokeWidth * 0.7}
                    fill="none"
                />
                <line x1="32" y1="18" x2="32" y2="21.5" stroke="currentColor" strokeWidth={strokeWidth * 0.77} />
                <line x1="32" y1="33.5" x2="32" y2="37" stroke="currentColor" strokeWidth={strokeWidth * 0.77} />
                <line x1="22.5" y1="27.5" x2="26" y2="27.5" stroke="currentColor" strokeWidth={strokeWidth * 0.77} />
                <line x1="38" y1="27.5" x2="41.5" y2="27.5" stroke="currentColor" strokeWidth={strokeWidth * 0.77} />
            </g>

            {/* Bottom film-card chin bar */}
            <line
                x1="17"
                y1="47.5"
                x2="36"
                y2="47.5"
                stroke="currentColor"
                strokeWidth={strokeWidth * 0.85}
                opacity="0.8"
            />

            {/* Cyan indicator dot: pops on hover */}
            <circle
                cx="43.5"
                cy="47.5"
                r="2.2"
                fill={dotColor}
                stroke="none"
                style={{ transformOrigin: "43.5px 47.5px" }}
                className={
                    animate
                        ? "transition-transform duration-200 ease-out group-hover:scale-125"
                        : ""
                }
            />
        </svg>
    );
};

export default BrandIcon;
const BrandIcon = ({
    size = 24,
    strokeWidth = 2.6,
    className = "",
    dotColor = "#00F0FF",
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
            className={className}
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

            {/* Solid focus ring & hollow center ring */}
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

            {/* Split reticle crosshairs */}
            <line
                x1="32"
                y1="18"
                x2="32"
                y2="21.5"
                stroke="currentColor"
                strokeWidth={strokeWidth * 0.77}
            />
            <line
                x1="32"
                y1="33.5"
                x2="32"
                y2="37"
                stroke="currentColor"
                strokeWidth={strokeWidth * 0.77}
            />
            <line
                x1="22.5"
                y1="27.5"
                x2="26"
                y2="27.5"
                stroke="currentColor"
                strokeWidth={strokeWidth * 0.77}
            />
            <line
                x1="38"
                y1="27.5"
                x2="41.5"
                y2="27.5"
                stroke="currentColor"
                strokeWidth={strokeWidth * 0.77}
            />

            {/* Bottom film-card chin bar & cyan camera indicator dot */}
            <line
                x1="17"
                y1="47.5"
                x2="36"
                y2="47.5"
                stroke="currentColor"
                strokeWidth={strokeWidth * 0.85}
                opacity="0.8"
            />
            <circle
                cx="43.5"
                cy="47.5"
                r="2.2"
                fill={dotColor}
                stroke="none"
            />
        </svg>
    );
};

export default BrandIcon;
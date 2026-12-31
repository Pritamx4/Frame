const FrameWordmark = ({
  height = 20,
  color = "currentColor",
  accentColor = "var(--color-accent)",
  className = "",
}) => {
  return (
    <svg
      viewBox="0 0 132 24"
      height={height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Frame"
      className={className}
      style={{ display: "block" }}
    >
      {/* F */}
      <path
        d="M2 22V2H18V5.5H5.8V10.4H15.5V13.8H5.8V22H2Z"
        fill={color}
      />

      {/* R */}
      <path
        d="M26 22V2H37.5C41.8 2 44.6 4.4 44.6 8.3C44.6 11.4 42.9 13.5 39.9 14.3L45.2 22H40.7L35.9 14.8H29.8V22H26ZM29.8 11.4H37.1C39.5 11.4 40.8 10.2 40.8 8.3C40.8 6.4 39.5 5.4 37.1 5.4H29.8V11.4Z"
        fill={color}
      />

      {/* A (architectural notch, no crossbar clutter) */}
      <path
        d="M50.5 22L58.8 2H63.2L71.5 22H67.3L61 6.2L54.7 22H50.5Z"
        fill={color}
      />
      {/* Subtle aperture accent dot inside A */}
      <circle cx="61" cy="17.2" r="1.8" fill={accentColor} />

      {/* M */}
      <path
        d="M78 22V2H82.6L89.5 14.4L96.4 2H101V22H97.3V8.7L90.8 20H88.2L81.7 8.7V22H78Z"
        fill={color}
      />

      {/* E */}
      <path
        d="M110 22V2H127V5.5H113.8V10.2H124.8V13.6H113.8V18.5H127V22H110Z"
        fill={color}
      />
    </svg>
  );
};

export default FrameWordmark;

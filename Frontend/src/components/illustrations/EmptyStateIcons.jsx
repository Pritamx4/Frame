import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const baseProps = {
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  role: "img",
  style: { display: "block" },
};

const animateHover = (svg, animation, isEntering) => {
  const tween = (selector, properties) => {
    const target = svg.querySelector(selector);
    if (target) {
      gsap.to(target, {
        duration: 0.18,
        ease: "power2.out",
        overwrite: "auto",
        ...properties,
      });
    }
  };

  if (animation === "broken-viewfinder") {
    tween(".lost-tag", {
      rotation: isEntering ? 14 : 10,
      y: isEntering ? -2 : 0,
      transformOrigin: "50% 50%",
    });
    tween(".film-sparks", {
      scale: isEntering ? 1.25 : 1,
      transformOrigin: "50% 50%",
    });
  } else if (animation === "empty-user-frame") {
    tween(".ghost", { y: isEntering ? -5 : 0 });
    tween(".question-left", {
      rotation: isEntering ? -18 : -14,
      transformOrigin: "50% 50%",
    });
    tween(".question-right", {
      rotation: isEntering ? 18 : 14,
      transformOrigin: "50% 50%",
    });
  } else if (animation === "empty-contact-sheet") {
    tween(".sleepy-zzz", { y: isEntering ? -6 : 0 });
    tween(".shutter-button", { y: isEntering ? 3 : 0 });
  } else if (animation === "empty-saved-collection") {
    tween(".saved-bookmark", { y: isEntering ? -5 : 0 });
    tween(".saved-sparkles", {
      scale: isEntering ? 1.12 : 1,
      transformOrigin: "50% 50%",
    });
  } else if (animation === "quiet-notifications") {
    tween(".quiet-bell", {
      rotation: isEntering ? 5 : 0,
      transformOrigin: "50% 50%",
    });
    tween(".quiet-zzz", { y: isEntering ? -5 : 0 });
  } else if (animation === "unfocused-search") {
    tween(".clapper-arm", {
      rotation: isEntering ? -18 : -14,
      transformOrigin: "50% 50%",
    });
    tween(".curious-pupil", { x: isEntering ? 3 : 0 });
  } else if (animation === "signal-lost") {
    const spark = svg.querySelector(".signal-spark");
    if (spark && isEntering) {
      gsap.fromTo(
        spark,
        { opacity: 0.2, scale: 0.8, transformOrigin: "50% 50%" },
        {
          opacity: 1,
          scale: 1.25,
          duration: 0.12,
          repeat: 1,
          yoyo: true,
          ease: "power2.out",
          overwrite: "auto",
        }
      );
    } else if (spark) {
      gsap.to(spark, {
        opacity: 1,
        scale: 1,
        duration: 0.12,
        overwrite: "auto",
      });
    }
    tween(".tripod-camera", {
      x: isEntering ? 3 : 0,
      rotation: isEntering ? -8 : -10,
      transformOrigin: "50% 50%",
    });
  }
};

const AnimatedSvg = ({ animation, ariaLabel, width, className, children }) => {
  const svgRef = useRef(null);
  const hoverAllowedRef = useRef(false);

  useEffect(() => {
    const svg = svgRef.current;
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        svg,
        { autoAlpha: 0, scale: 0.96, transformOrigin: "50% 50%" },
        { autoAlpha: 1, scale: 1, duration: 0.32, ease: "power2.out" }
      );

      const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
      const updateHoverAvailability = () => {
        hoverAllowedRef.current = hoverQuery.matches;
      };
      updateHoverAvailability();
      hoverQuery.addEventListener("change", updateHoverAvailability);

      return () => {
        hoverQuery.removeEventListener("change", updateHoverAvailability);
        hoverAllowedRef.current = false;
      };
    });

    media.add("(prefers-reduced-motion: reduce)", () => {
      hoverAllowedRef.current = false;
      gsap.set(svg, { autoAlpha: 1, scale: 1 });
    });

    return () => media.revert();
  }, []);

  const handleMouseEnter = () => {
    if (hoverAllowedRef.current) animateHover(svgRef.current, animation, true);
  };

  const handleMouseLeave = () => {
    if (hoverAllowedRef.current) animateHover(svgRef.current, animation, false);
  };

  return (
    <svg
      ref={svgRef}
      {...baseProps}
      viewBox="0 0 240 160"
      width={width}
      aria-label={ariaLabel}
      className={className}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </svg>
  );
};

export const BrokenViewfinderIcon = ({ width = 220, className = "" }) => (
  <AnimatedSvg
    animation="broken-viewfinder"
    ariaLabel="404 Frame not found"
    width={width}
    className={className}
  >
    <ellipse cx="122" cy="140" rx="82" ry="8" fill="var(--color-surface-2)" />

    <g className="film-sparks" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round">
      <line x1="28" y1="54" x2="36" y2="48" />
      <line x1="22" y1="68" x2="32" y2="66" />
      <line x1="204" y1="42" x2="212" y2="34" />
      <line x1="210" y1="56" x2="220" y2="54" />
    </g>

    <path
      d="M78 106C106 106 104 42 138 42C172 42 162 114 202 108"
      stroke="var(--color-ink)"
      strokeWidth="28"
      strokeLinecap="round"
    />
    <path
      d="M78 106C106 106 104 42 138 42C172 42 162 114 202 108"
      stroke="var(--color-bg)"
      strokeWidth="22"
      strokeLinecap="round"
    />
    <path
      d="M78 106C106 106 104 42 138 42C172 42 162 114 202 108"
      stroke="var(--color-accent)"
      strokeWidth="2"
      strokeDasharray="3 9"
      strokeLinecap="square"
      opacity="0.9"
    />

    <g transform="translate(34, 62) rotate(-14)">
      <rect
        x="18"
        y="-6"
        width="16"
        height="8"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect
        x="6"
        y="2"
        width="40"
        height="58"
        fill="var(--color-bg)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect
        x="6"
        y="16"
        width="40"
        height="20"
        fill="var(--color-accent)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <text
        x="26"
        y="31"
        textAnchor="middle"
        fill="var(--color-bg)"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        fontWeight="900"
        fontSize="12"
      >
        404
      </text>
      <rect
        x="2"
        y="54"
        width="48"
        height="8"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
    </g>

    <g className="lost-tag" transform="translate(154, 18) rotate(10)">
      <rect
        x="0"
        y="0"
        width="46"
        height="22"
        fill="var(--color-bg)"
        stroke="var(--color-accent)"
        strokeWidth="2"
      />
      <text
        x="23"
        y="15"
        textAnchor="middle"
        fill="var(--color-ink)"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
        fontWeight="800"
        fontSize="11"
      >
        LOST!
      </text>
    </g>
  </AnimatedSvg>
);

export const EmptyUserFrameIcon = ({ width = 220, className = "" }) => (
  <AnimatedSvg
    animation="empty-user-frame"
    ariaLabel="Account not found"
    width={width}
    className={className}
  >
    <ellipse cx="120" cy="142" rx="68" ry="8" fill="var(--color-surface-2)" />

    <text
      className="question-left"
      x="54"
      y="54"
      fill="var(--color-accent)"
      fontFamily="ui-monospace, monospace"
      fontWeight="900"
      fontSize="20"
      transform="rotate(-14 54 54)"
    >
      ?
    </text>
    <text
      className="question-right"
      x="182"
      y="46"
      fill="var(--color-subtle)"
      fontFamily="ui-monospace, monospace"
      fontWeight="900"
      fontSize="16"
      transform="rotate(14 182 46)"
    >
      ?
    </text>

    <g transform="translate(72, 24) rotate(-6)">
      <rect
        x="0"
        y="0"
        width="96"
        height="112"
        fill="var(--color-bg)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect
        x="10"
        y="10"
        width="76"
        height="72"
        fill="var(--color-surface-2)"
        stroke="var(--color-line-strong)"
        strokeWidth="2"
      />

      <path
        className="ghost"
        d="M28 82V50C28 36 37 26 48 26C59 26 68 36 68 50V82C63 77 58 82 53 77C48 82 43 77 38 82C33 77 28 82 28 82Z"
        fill="var(--color-ink)"
        stroke="var(--color-bg)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="48" r="3.5" fill="var(--color-bg)" />
      <circle cx="56" cy="48" r="3.5" fill="var(--color-bg)" />
      <circle cx="45" cy="47" r="1.2" fill="var(--color-accent)" />
      <circle cx="57" cy="47" r="1.2" fill="var(--color-accent)" />
      <ellipse cx="50" cy="57" rx="3" ry="2" fill="var(--color-bg)" />

      <text
        x="48"
        y="101"
        textAnchor="middle"
        fill="var(--color-accent)"
        fontFamily="ui-monospace, monospace"
        fontWeight="800"
        fontSize="11"
        letterSpacing="1.5"
      >
        @WHO?
      </text>
    </g>
  </AnimatedSvg>
);

export const EmptyContactSheetIcon = ({ width = 220, className = "" }) => (
  <AnimatedSvg
    animation="empty-contact-sheet"
    ariaLabel="No posts yet"
    width={width}
    className={className}
  >
    <ellipse cx="120" cy="138" rx="74" ry="8" fill="var(--color-surface-2)" />

    <g
      className="sleepy-zzz"
      fill="var(--color-accent)"
      fontFamily="ui-monospace, monospace"
      fontWeight="900"
    >
      <text x="162" y="48" fontSize="14" opacity="0.55">
        z
      </text>
      <text x="176" y="34" fontSize="18" opacity="0.8">
        Z
      </text>
      <text x="192" y="20" fontSize="22">
        Z
      </text>
    </g>

    <g transform="translate(50, 48) rotate(-4)">
      <rect
        className="shutter-button"
        x="20"
        y="-10"
        width="22"
        height="10"
        fill="var(--color-accent)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect
        x="52"
        y="-14"
        width="38"
        height="14"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect
        x="0"
        y="0"
        width="140"
        height="82"
        fill="var(--color-bg)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect x="0" y="18" width="140" height="10" fill="var(--color-surface-2)" />

      <circle
        cx="70"
        cy="46"
        r="28"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <circle
        cx="70"
        cy="46"
        r="20"
        fill="var(--color-bg)"
        stroke="var(--color-faint)"
        strokeWidth="2"
      />
      <path
        d="M58 44Q62 49 66 44"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M74 44Q78 49 82 44"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <line
        x1="67"
        y1="53"
        x2="73"
        y2="53"
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="120" cy="18" r="4" fill="var(--color-accent)" />
    </g>
  </AnimatedSvg>
);

export const EmptySavedCollectionIcon = ({ width = 220, className = "" }) => (
  <AnimatedSvg
    animation="empty-saved-collection"
    ariaLabel="No saved posts yet"
    width={width}
    className={className}
  >
    <ellipse cx="120" cy="140" rx="72" ry="8" fill="var(--color-surface-2)" />

    <g
      className="saved-sparkles"
      stroke="var(--color-accent)"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="48" y1="52" x2="55" y2="45" />
      <line x1="44" y1="64" x2="52" y2="62" />
      <line x1="190" y1="50" x2="198" y2="42" />
      <line x1="194" y1="64" x2="202" y2="64" />
    </g>

    <g transform="translate(66, 30) rotate(-5 54 50)">
      <rect
        x="0"
        y="0"
        width="108"
        height="100"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect
        x="10"
        y="10"
        width="88"
        height="80"
        fill="var(--color-bg)"
        stroke="var(--color-line-strong)"
        strokeWidth="2"
      />
      <circle cx="34" cy="34" r="8" fill="var(--color-accent)" />
      <path
        d="M16 78L42 52L57 66L70 54L92 78Z"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </g>

    <g className="saved-bookmark" transform="translate(151, 28) rotate(9)">
      <path
        d="M0 0H30V48L15 38L0 48Z"
        fill="var(--color-accent)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </g>
  </AnimatedSvg>
);

export const QuietNotificationsIcon = ({ width = 220, className = "" }) => (
  <AnimatedSvg
    animation="quiet-notifications"
    ariaLabel="No new notifications"
    width={width}
    className={className}
  >
    <ellipse cx="120" cy="142" rx="72" ry="8" fill="var(--color-surface-2)" />

    <g
      className="quiet-zzz"
      fill="var(--color-accent)"
      fontFamily="ui-monospace, monospace"
      fontWeight="900"
    >
      <text x="171" y="46" fontSize="12" opacity="0.55">
        z
      </text>
      <text x="184" y="33" fontSize="17">
        Z
      </text>
    </g>

    <g stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round">
      <line x1="52" y1="49" x2="58" y2="43" />
      <line x1="48" y1="62" x2="56" y2="61" />
    </g>

    <g transform="translate(68, 34) rotate(-3 52 48)">
      <rect
        x="0"
        y="0"
        width="104"
        height="96"
        fill="var(--color-bg)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <rect x="0" y="0" width="104" height="18" fill="var(--color-surface-2)" />
      <circle cx="12" cy="9" r="2.5" fill="var(--color-accent)" />
      <line x1="20" y1="9" x2="47" y2="9" stroke="var(--color-line-strong)" strokeWidth="2" />
      <line x1="12" y1="31" x2="92" y2="31" stroke="var(--color-faint)" strokeWidth="2" />
      <line x1="12" y1="84" x2="92" y2="84" stroke="var(--color-faint)" strokeWidth="2" />

      <g className="quiet-bell" transform="translate(52, 57)">
        <path
          d="M-19 10C-15 6-14 3-14-4V-8C-14-17-8-23 0-23S14-17 14-8V-4C14 3 15 6 19 10Z"
          fill="var(--color-accent)"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M-6 15C-5 19 5 19 6 15"
          fill="var(--color-surface-2)"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
        />
        <circle cx="0" cy="-26" r="2.5" fill="var(--color-ink)" />
      </g>

      <rect x="32" y="72" width="40" height="14" fill="var(--color-surface-2)" />
      <text
        x="52"
        y="82"
        textAnchor="middle"
        fill="var(--color-subtle)"
        fontFamily="ui-monospace, monospace"
        fontWeight="900"
        fontSize="7"
        letterSpacing="0.8"
      >
        ALL CLEAR
      </text>
    </g>
  </AnimatedSvg>
);

export const UnfocusedSearchIcon = ({ width = 220, className = "" }) => (
  <AnimatedSvg
    animation="unfocused-search"
    ariaLabel="No search results"
    width={width}
    className={className}
  >
    <ellipse cx="120" cy="140" rx="74" ry="8" fill="var(--color-surface-2)" />

    <g stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round">
      <line x1="36" y1="50" x2="46" y2="46" />
      <line x1="32" y1="64" x2="42" y2="62" />
    </g>

    <g transform="translate(56, 38)">
      <g className="clapper-arm" transform="rotate(-14 0 18)">
        <rect
          x="0"
          y="0"
          width="128"
          height="18"
          fill="var(--color-surface-2)"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
        />
        <path d="M18 0L28 0L18 18L8 18Z" fill="var(--color-accent)" />
        <path d="M52 0L62 0L52 18L42 18Z" fill="var(--color-accent)" />
        <path d="M86 0L96 0L86 18L76 18Z" fill="var(--color-accent)" />
      </g>

      <rect
        x="0"
        y="18"
        width="128"
        height="80"
        fill="var(--color-bg)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />

      <ellipse
        cx="64"
        cy="58"
        rx="34"
        ry="20"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <circle cx="52" cy="58" r="11" fill="var(--color-ink)" />
      <g className="curious-pupil">
        <circle cx="48" cy="58" r="5" fill="var(--color-bg)" />
        <circle cx="46" cy="55" r="2" fill="var(--color-accent)" />
      </g>

      <text
        x="114"
        y="90"
        textAnchor="end"
        fill="var(--color-subtle)"
        fontFamily="ui-monospace, monospace"
        fontWeight="900"
        fontSize="11"
      >
        0 HITS
      </text>
    </g>
  </AnimatedSvg>
);

export const SignalLostLensIcon = ({ width = 220, className = "" }) => (
  <AnimatedSvg animation="signal-lost" ariaLabel="Signal lost" width={width} className={className}>
    <ellipse cx="120" cy="142" rx="74" ry="8" fill="var(--color-surface-2)" />

    <g strokeLinecap="round" fill="none">
      <path
        d="M92 38A38 38 0 0 1 148 38"
        stroke="var(--color-faint)"
        strokeWidth="2.5"
        strokeDasharray="5 5"
      />
      <path d="M104 50A22 22 0 0 1 136 50" stroke="var(--color-accent)" strokeWidth="2.5" />
      <line x1="120" y1="22" x2="120" y2="34" stroke="var(--color-accent)" strokeWidth="2.5" />
    </g>

    <g transform="translate(54, 62)">
      <line
        x1="24"
        y1="34"
        x2="2"
        y2="76"
        stroke="var(--color-ink)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="34"
        x2="24"
        y2="76"
        stroke="var(--color-subtle)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line
        x1="24"
        y1="34"
        x2="46"
        y2="76"
        stroke="var(--color-ink)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className="tripod-camera" transform="rotate(-10 24 22)">
        <rect
          x="4"
          y="6"
          width="40"
          height="28"
          fill="var(--color-bg)"
          stroke="var(--color-ink)"
          strokeWidth="2.5"
        />
        <circle
          cx="24"
          cy="20"
          r="8"
          fill="var(--color-surface-2)"
          stroke="var(--color-accent)"
          strokeWidth="2"
        />
      </g>
    </g>

    <path
      d="M102 88C128 88 122 118 148 118C164 118 168 102 182 102"
      stroke="var(--color-ink)"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <g transform="translate(178, 88)">
      <rect
        x="0"
        y="0"
        width="18"
        height="26"
        fill="var(--color-surface-2)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <line
        x1="18"
        y1="8"
        x2="26"
        y2="8"
        stroke="var(--color-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="18"
        y1="18"
        x2="26"
        y2="18"
        stroke="var(--color-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        className="signal-spark"
        d="M30 4L38 13L30 22"
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  </AnimatedSvg>
);

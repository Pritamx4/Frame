import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

const Loading = ({
    onComplete,
    className = "",
    label = "",
    delay = 0,
    fullScreen = true,
    isExiting = false,
}) => {
    const rootRef = useRef(null);
    const completeRef = useRef(onComplete);
    const shouldComplete = Boolean(onComplete);
    const [delayElapsed, setDelayElapsed] = useState(delay <= 0);
    const visible = delay <= 0 || delayElapsed;

    useEffect(() => {
        completeRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
        if (delay <= 0) return;
        const timer = setTimeout(() => setDelayElapsed(true), delay);
        return () => clearTimeout(timer);
    }, [delay]);

    useEffect(() => {
        if (!visible || !rootRef.current) return;

        const mm = gsap.matchMedia();

        mm.add(
            "(prefers-reduced-motion: reduce)",
            () => {
                gsap.set(
                    ".loading-logo-tile, .loading-logo-frame, .loading-logo-aperture, .loading-logo-focus-ring, .loading-logo-focus-center, .loading-reticle-line, .loading-logo-indicator",
                    { opacity: 1 }
                );
                gsap.set(".loading-logo-chin-line", { opacity: 0.8 });
                gsap.set(".loading-glow", { opacity: 0.16 });

                if (shouldComplete) {
                    const timer = setTimeout(() => completeRef.current?.(), 300);
                    return () => clearTimeout(timer);
                }
            },
            rootRef
        );

        mm.add(
            "(prefers-reduced-motion: no-preference)",
            () => {
                const q = gsap.utils.selector(rootRef);
                const glow = q(".loading-glow");
                const tile = q(".loading-logo-tile");
                const frame = q(".loading-logo-frame");
                const aperture = q(".loading-logo-aperture");
                const shutter = q(".loading-shutter-flash");
                const lensGroup = q(".loading-lens-group");
                const focusRing = q(".loading-logo-focus-ring");
                const focusCenter = q(".loading-logo-focus-center");
                const reticleLines = q(".loading-reticle-line");
                const chinLine = q(".loading-logo-chin-line");
                const indicator = q(".loading-logo-indicator");

                // Initial states
                gsap.set(tile, { opacity: 0, scale: 0.86, svgOrigin: "32 32" });
                gsap.set(frame, {
                    opacity: 1,
                    strokeDasharray: 100,
                    strokeDashoffset: 100,
                });
                gsap.set(aperture, { opacity: 0, scale: 0.88, svgOrigin: "32 27.5" });
                gsap.set(shutter, { opacity: 0, scaleY: 0, svgOrigin: "32 27.5" });
                gsap.set(lensGroup, {
                    opacity: 0,
                    scale: 1.25,
                    rotation: -35,
                    svgOrigin: "32 27.5",
                });
                gsap.set(focusRing, { stroke: "#EDEDED" });
                gsap.set(focusCenter, { stroke: "#EDEDED" });
                gsap.set(reticleLines, { stroke: "#EDEDED" });
                gsap.set(chinLine, {
                    opacity: 0.8,
                    strokeDasharray: 100,
                    strokeDashoffset: 100,
                });
                gsap.set(indicator, { opacity: 0, scale: 0.5, svgOrigin: "43.5 47.5" });
                gsap.set(glow, { opacity: 0.06, scale: 0.85 });

                const tl = gsap.timeline({
                    repeat: shouldComplete ? 0 : -1,
                    onComplete: () => completeRef.current?.(),
                });

                // 1. Tile pop + crisp frame draw
                tl.to(tile, {
                    opacity: 1,
                    scale: 1,
                    duration: 0.28,
                    ease: "back.out(1.7)",
                })
                    .to(
                        frame,
                        { strokeDashoffset: 0, duration: 0.36, ease: "power3.out" },
                        "-=0.18"
                    )
                    .to(
                        aperture,
                        { opacity: 1, scale: 1, duration: 0.24, ease: "expo.out" },
                        "-=0.18"
                    )
                    // 2. Autofocus hunt (zoom in + rotate overshoot)
                    .to(
                        lensGroup,
                        {
                            opacity: 1,
                            scale: 0.96,
                            rotation: 12,
                            duration: 0.28,
                            ease: "power2.out",
                        },
                        "-=0.14"
                    )
                    .to(lensGroup, {
                        scale: 1,
                        rotation: 0,
                        duration: 0.22,
                        ease: "back.out(2.2)",
                    })
                    // 3. Focus lock: Cyan snap + glow flare + indicator pop
                    .to(
                        [focusRing, focusCenter, reticleLines],
                        {
                            stroke: "#00F0FF",
                            duration: 0.08,
                            ease: "none",
                        },
                        "-=0.04"
                    )
                    .to(
                        glow,
                        { opacity: 0.42, scale: 1.15, duration: 0.14, ease: "power2.out" },
                        "<"
                    )
                    .to(
                        indicator,
                        {
                            opacity: 1,
                            scale: 1.35,
                            duration: 0.14,
                            ease: "back.out(2.4)",
                        },
                        "<"
                    )
                    // 4. Mechanical shutter snap flash inside aperture
                    .to(
                        shutter,
                        {
                            opacity: 0.85,
                            scaleY: 1,
                            duration: 0.06,
                            ease: "power4.out",
                        },
                        ">"
                    )
                    .to(shutter, {
                        opacity: 0,
                        scaleY: 0,
                        duration: 0.18,
                        ease: "power2.in",
                    })
                    // Settle back to crisp white with glowing cyan indicator
                    .to(
                        [focusRing, focusCenter, reticleLines],
                        { stroke: "#EDEDED", duration: 0.22, ease: "sine.out" },
                        "<"
                    )
                    .to(
                        indicator,
                        { scale: 1, duration: 0.18, ease: "sine.out" },
                        "<"
                    )
                    .to(
                        glow,
                        { opacity: 0.12, scale: 0.94, duration: 0.3, ease: "sine.inOut" },
                        "<"
                    )
                    // 5. Chin bar sweeps like an exposure / save meter
                    .to(
                        chinLine,
                        {
                            strokeDashoffset: 0,
                            duration: 0.42,
                            ease: "power2.inOut",
                        },
                        "-=0.28"
                    )
                    .to(
                        indicator,
                        {
                            opacity: 0.35,
                            duration: 0.14,
                            yoyo: true,
                            repeat: 1,
                            ease: "sine.inOut",
                        },
                        "-=0.16"
                    )
                    // 6. Snappy reset collapse (tighter than plain fade)
                    .to(
                        [lensGroup, aperture],
                        {
                            scale: 0.82,
                            opacity: 0,
                            duration: 0.22,
                            ease: "power3.in",
                        },
                        "+=0.12"
                    )
                    .to(
                        [frame, chinLine],
                        {
                            strokeDashoffset: -100,
                            duration: 0.24,
                            ease: "power2.in",
                        },
                        "<"
                    )
                    .to(
                        indicator,
                        { opacity: 0, scale: 0.5, duration: 0.18, ease: "power2.in" },
                        "<"
                    )
                    .to(
                        tile,
                        { opacity: 0, scale: 0.9, duration: 0.2, ease: "power2.in" },
                        "-=0.14"
                    );
            },
            rootRef
        );

        return () => mm.revert();
    }, [visible, shouldComplete]);

    if (!visible) return null;

    const wrapperClasses = fullScreen
        ? "fixed inset-0 z-50 bg-black"
        : "relative w-full py-12";

    return (
        <div
            ref={rootRef}
            className={`${wrapperClasses} flex flex-col items-center justify-center gap-4 transition-opacity duration-200 ${
                isExiting ? "pointer-events-none opacity-0" : "opacity-100"
            } ${className}`}
            role="status"
            aria-label={label || "Loading"}
        >
            <span className="sr-only">{label || "Loading..."}</span>

            <div className="relative flex items-center justify-center">
                <div
                    className="loading-glow pointer-events-none absolute h-36 w-36 rounded-full blur-3xl"
                    style={{ backgroundColor: "#00f0ff", opacity: 0.06 }}
                />

                <svg
                    className={`loading-logo relative overflow-visible ${
                        fullScreen ? "h-44 w-44" : "h-28 w-28"
                    }`}
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 64 64"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <defs>
                        <clipPath id="loading-aperture-clip">
                            <rect x="16" y="14" width="32" height="27" rx="4" />
                        </clipPath>
                    </defs>

                    <rect
                        className="loading-logo-tile"
                        x="1"
                        y="1"
                        width="62"
                        height="62"
                        rx="15"
                        fill="#0A0A0A"
                        stroke="#262626"
                        strokeWidth="2"
                    />
                    <rect
                        className="loading-logo-frame"
                        x="11"
                        y="9"
                        width="42"
                        height="46"
                        rx="8"
                        pathLength="100"
                        stroke="#EDEDED"
                        strokeWidth="2.6"
                    />
                    <rect
                        className="loading-logo-aperture"
                        x="16"
                        y="14"
                        width="32"
                        height="27"
                        rx="4"
                        stroke="#EDEDED"
                        strokeWidth="2"
                    />

                    {/* Shutter flash clipped strictly inside the aperture window */}
                    <g clipPath="url(#loading-aperture-clip)">
                        <rect
                            className="loading-shutter-flash"
                            x="16"
                            y="14"
                            width="32"
                            height="27"
                            fill="#00F0FF"
                            opacity="0"
                        />
                    </g>

                    {/* Unified lens + reticle group for autofocus hunt & lock */}
                    <g className="loading-lens-group">
                        <circle
                            className="loading-logo-focus-ring"
                            cx="32"
                            cy="27.5"
                            r="7.5"
                            stroke="#EDEDED"
                            strokeWidth="2"
                        />
                        <circle
                            className="loading-logo-focus-center"
                            cx="32"
                            cy="27.5"
                            r="2.5"
                            stroke="#EDEDED"
                            strokeWidth="1.8"
                            fill="none"
                        />
                        <line
                            className="loading-reticle-line"
                            x1="32"
                            y1="18"
                            x2="32"
                            y2="21.5"
                            stroke="#EDEDED"
                            strokeWidth="2"
                        />
                        <line
                            className="loading-reticle-line"
                            x1="32"
                            y1="33.5"
                            x2="32"
                            y2="37"
                            stroke="#EDEDED"
                            strokeWidth="2"
                        />
                        <line
                            className="loading-reticle-line"
                            x1="22.5"
                            y1="27.5"
                            x2="26"
                            y2="27.5"
                            stroke="#EDEDED"
                            strokeWidth="2"
                        />
                        <line
                            className="loading-reticle-line"
                            x1="38"
                            y1="27.5"
                            x2="41.5"
                            y2="27.5"
                            stroke="#EDEDED"
                            strokeWidth="2"
                        />
                    </g>

                    <line
                        className="loading-logo-chin-line"
                        x1="17"
                        y1="47.5"
                        x2="36"
                        y2="47.5"
                        pathLength="100"
                        stroke="#EDEDED"
                        strokeWidth="2.2"
                        opacity="0.8"
                    />
                    <circle
                        className="loading-logo-indicator"
                        cx="43.5"
                        cy="47.5"
                        r="2.2"
                        fill="#00F0FF"
                    />
                </svg>
            </div>

            {label && (
                <p className="font-mono text-xs tracking-[0.22em] text-neutral-400 uppercase">
                    {label}
                </p>
            )}
        </div>
    );
};

export default Loading;
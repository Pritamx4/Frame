import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const LineIcon = ({ children }) => (
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="var(--color-ink)"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const ICON_POOL = [
  {
    id: "folder",
    icon: (
      <LineIcon>
        <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </LineIcon>
    ),
  },
  {
    id: "camera",
    icon: (
      <LineIcon>
        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
        <circle cx="12" cy="13" r="3.5" />
        <line x1="18.5" y1="9.5" x2="18.51" y2="9.5" />
      </LineIcon>
    ),
  },
  {
    id: "polaroid",
    icon: (
      <LineIcon>
        <rect width="18" height="18" x="3" y="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </LineIcon>
    ),
  },
  {
    id: "film-strip",
    icon: (
      <LineIcon>
        <rect width="18" height="18" x="3" y="3" />
        <line x1="7" y1="3" x2="7" y2="21" />
        <line x1="17" y1="3" x2="17" y2="21" />
        <circle cx="5" cy="6" r="0.8" fill="var(--color-ink)" />
        <circle cx="5" cy="12" r="0.8" fill="var(--color-ink)" />
        <circle cx="5" cy="18" r="0.8" fill="var(--color-ink)" />
        <circle cx="19" cy="6" r="0.8" fill="var(--color-ink)" />
        <circle cx="19" cy="12" r="0.8" fill="var(--color-ink)" />
        <circle cx="19" cy="18" r="0.8" fill="var(--color-ink)" />
      </LineIcon>
    ),
  },
  {
    id: "aperture",
    icon: (
      <LineIcon>
        <circle cx="12" cy="12" r="9" />
        <path d="m12 3 4 6-1 5-6 2-5-4" />
        <path d="m21 12-7 1-4-3 1-6" />
        <path d="m17 20-3-7 2-4 6 1" />
        <path d="m6 19 4-6 5-1 3 5" />
      </LineIcon>
    ),
  },
  {
    id: "lens",
    icon: (
      <LineIcon>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5.5" />
        <circle cx="12" cy="12" r="2" />
      </LineIcon>
    ),
  },
  {
    id: "viewfinder",
    icon: (
      <LineIcon>
        <path d="M8 3H4a1 1 0 0 0-1 1v4" />
        <path d="M16 3h4a1 1 0 0 1 1 1v4" />
        <path d="M21 16v4a1 1 0 0 1-1 1h-4" />
        <path d="M8 21H4a1 1 0 0 1-1-1v-4" />
        <circle cx="12" cy="12" r="3" />
      </LineIcon>
    ),
  },
  {
    id: "negative",
    icon: (
      <LineIcon>
        <rect x="3" y="5" width="18" height="14" />
        <line x1="7" y1="5" x2="7" y2="19" />
        <line x1="17" y1="5" x2="17" y2="19" />
        <line x1="3" y1="9" x2="7" y2="9" />
        <line x1="3" y1="15" x2="7" y2="15" />
        <line x1="17" y1="9" x2="21" y2="9" />
        <line x1="17" y1="15" x2="21" y2="15" />
      </LineIcon>
    ),
  },
  {
    id: "sd-card",
    icon: (
      <LineIcon>
        <path d="M7 3h8l5 5v13H4V6z" />
        <line x1="8" y1="3" x2="8" y2="8" />
        <line x1="12" y1="3" x2="12" y2="8" />
        <line x1="16" y1="4" x2="16" y2="8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="16" y2="17" />
      </LineIcon>
    ),
  },
  {
    id: "flash",
    icon: (
      <LineIcon>
        <polyline points="13 2 4 14 11 14 10 22 20 9 13 9 13 2" />
      </LineIcon>
    ),
  },
  {
    id: "tripod",
    icon: (
      <LineIcon>
        <rect x="7" y="4" width="10" height="7" />
        <circle cx="12" cy="7.5" r="2" />
        <line x1="12" y1="11" x2="12" y2="14" />
        <line x1="12" y1="14" x2="5" y2="22" />
        <line x1="12" y1="14" x2="19" y2="22" />
        <line x1="12" y1="14" x2="12" y2="22" />
      </LineIcon>
    ),
  },
  {
    id: "exposure-dial",
    icon: (
      <LineIcon>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="3" x2="12" y2="7" />
        <line x1="17" y1="12" x2="21" y2="12" />
        <line x1="12" y1="17" x2="12" y2="21" />
        <line x1="3" y1="12" x2="7" y2="12" />
      </LineIcon>
    ),
  },
];

const randomBetween = (min, max) => min + Math.random() * (max - min);

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
};

const createScatteredLayout = (width, height, iconCount) => {
  if (!width || !height) return [];

  const contentWidth = Math.min(440, Math.max(0, width - 32));
  const sideLimit = 50 - (contentWidth / width) * 50 - 2;
  const zones = [
    ...(sideLimit > 6
      ? [
          { left: [4, Math.min(30, sideLimit)], top: [12, 88] },
          { left: [100 - Math.min(30, sideLimit), 96], top: [12, 88] },
        ]
      : []),
    { left: [5, 95], top: [4, 18] },
    { left: [5, 95], top: [82, 96] },
  ];
  const count = iconCount + Math.floor(Math.random() * 3);
  const icons = shuffle(ICON_POOL).slice(0, count);
  const shuffledZones = shuffle(zones);
  const placements = [];
  const maxSize = Math.min(54, Math.max(28, Math.min(width, height) * 0.2));

  icons.forEach((icon, index) => {
    let placement = null;

    for (
      let zoneOffset = 0;
      zoneOffset < shuffledZones.length && !placement;
      zoneOffset += 1
    ) {
      const zone = shuffledZones[(index + zoneOffset) % shuffledZones.length];

      for (let attempt = 0; attempt < 150; attempt += 1) {
        const size = randomBetween(28, maxSize);
        const horizontalMargin = Math.max(3, (size / width) * 50 + 1);
        const verticalMargin = Math.max(3, (size / height) * 50 + 1);
        const leftMin = Math.max(zone.left[0], horizontalMargin);
        const leftMax = Math.min(zone.left[1], 100 - horizontalMargin);
        const topMin = Math.max(zone.top[0], verticalMargin);
        const topMax = Math.min(zone.top[1], 100 - verticalMargin);

        if (leftMin > leftMax || topMin > topMax) continue;

        const candidate = {
          ...icon,
          left: randomBetween(leftMin, leftMax),
          top: randomBetween(topMin, topMax),
          size,
        };
        const hasEnoughSpace = placements.every((placed) => {
          const distance = Math.hypot(
            ((candidate.left - placed.left) * width) / 100,
            ((candidate.top - placed.top) * height) / 100,
          );
          return distance >= (candidate.size + placed.size) / 2 + 8;
        });

        if (hasEnoughSpace) {
          placement = candidate;
          break;
        }
      }
    }

    if (placement) {
      placements.push({
        ...placement,
        rotation: randomBetween(-25, 25),
        opacity: randomBetween(0.06, 0.18),
      });
    }
  });

  return placements;
};

const ACTION_CLASS =
  "mt-3 inline-flex h-8 items-center justify-center border border-line-strong bg-ink px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-bg transition-colors hover:bg-ink/85 md:mt-5 md:h-9";

const EmptyStateCanvas = ({
  icon,
  eyebrow,
  title,
  description,
  action,
  children,
  className = "",
  fullBleed = false,
  decorationsOnly = false,
  iconCount = 8,
}) => {
  const canvasRef = useRef(null);
  const [decorations, setDecorations] = useState([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let previousWidth = 0;
    let previousHeight = 0;
    const updateLayout = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height || (width === previousWidth && height === previousHeight)) {
        return;
      }
      previousWidth = width;
      previousHeight = height;
      setDecorations(createScatteredLayout(width, height, iconCount));
    };

    updateLayout();
    if (typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(updateLayout);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [iconCount]);

  const decorationLayer = (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {decorations.map(({ id, icon: decoration, left, top, size, rotation, opacity }) => (
        <div
          key={id}
          className="scale-75 md:scale-100"
          style={{
            position: "absolute",
            top: `${top}%`,
            left: `${left}%`,
            width: size,
            height: size,
            opacity,
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          }}
        >
          {decoration}
        </div>
      ))}
    </div>
  );

  const actionElement = action
    ? action.to
      ? (
          <Link to={action.to} onClick={action.onClick} className={ACTION_CLASS}>
            {action.label}
          </Link>
        )
      : (
          <button
            type="button"
            onClick={action.onClick}
            className={ACTION_CLASS}
          >
            {action.label}
          </button>
        )
    : null;

  if (decorationsOnly) {
    return (
      <div
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
        aria-hidden="true"
      >
        {decorationLayer}
      </div>
    );
  }

  return (
    <div
      ref={canvasRef}
      className={`relative flex h-full flex-1 min-h-0 w-full flex-col items-center justify-center ${fullBleed ? "border-0" : "border border-line"} bg-transparent px-6 py-3 text-center md:px-5 md:py-6 ${className}`}
    >
      {decorationLayer}

      {children ? (
        <div className="relative z-10 flex items-center justify-center">{children}</div>
      ) : (
        <div className="relative z-10 flex shrink-0 flex-col items-center justify-center max-w-md bg-transparent px-4 py-3">
          {icon && (
            <div className="mb-2 flex items-center justify-center text-subtle md:mb-3">
              {icon}
            </div>
          )}
          {eyebrow && (
            <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-subtle">
              {eyebrow}
            </p>
          )}
          {title && <h2 className="font-masthead text-lg text-ink md:text-xl">{title}</h2>}
          {description && (
            <p className="mt-1 max-w-sm font-mono text-[11px] leading-relaxed text-subtle md:mt-2">
              {description}
            </p>
          )}
          {actionElement}
        </div>
      )}
    </div>
  );
};

export default EmptyStateCanvas;

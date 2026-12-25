import { useState } from "react";

const LineIcon = ({ children }) => (
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#EDEDED"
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
        <circle cx="5" cy="6" r="0.8" fill="#EDEDED" />
        <circle cx="5" cy="12" r="0.8" fill="#EDEDED" />
        <circle cx="5" cy="18" r="0.8" fill="#EDEDED" />
        <circle cx="19" cy="6" r="0.8" fill="#EDEDED" />
        <circle cx="19" cy="12" r="0.8" fill="#EDEDED" />
        <circle cx="19" cy="18" r="0.8" fill="#EDEDED" />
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
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const createScatteredLayout = () => {
  const width = typeof window === "undefined" ? 1024 : window.innerWidth;
  const height = typeof window === "undefined" ? 768 : window.innerHeight;
  const contentWidth = Math.min(480, Math.max(0, width - 32));
  const sideLimit = 50 - (contentWidth / width) * 50 - 2;
  const zones = [
    ...(sideLimit > 8
      ? [
          { left: [4, Math.min(30, sideLimit)], top: [10, 90] },
          { left: [100 - Math.min(30, sideLimit), 96], top: [10, 90] },
        ]
      : []),
    { left: [5, 95], top: [4, 8] },
    { left: [5, 95], top: [92, 96] },
  ];
  const count = 10 + Math.floor(Math.random() * 3);
  const icons = shuffle(ICON_POOL).slice(0, count);
  const shuffledZones = shuffle(zones);
  const placements = [];

  icons.forEach((icon, index) => {
    let placement = null;

    for (
      let zoneOffset = 0;
      zoneOffset < shuffledZones.length && !placement;
      zoneOffset += 1
    ) {
      const zone = shuffledZones[(index + zoneOffset) % shuffledZones.length];

      for (let attempt = 0; attempt < 500; attempt += 1) {
        const size = randomBetween(28, 54);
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
          const minimumDistance =
            (candidate.size + placed.size) / Math.SQRT2 + 8;
          return distance >= minimumDistance;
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

const AuthDecorations = () => {
  const [decorations] = useState(createScatteredLayout);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {decorations.map(({ id, icon, left, top, size, rotation, opacity }) => (
        <div
          key={id}
          style={{
            position: "absolute",
            top: `${top}%`,
            left: `${left}%`,
            width: `${size}px`,
            height: `${size}px`,
            transform: `rotate(${rotation}deg)`,
            opacity,
          }}
        >
          {icon}
        </div>
      ))}
    </div>
  );
};

export default AuthDecorations;

const FEED_SPANS = [
  "col-span-1 row-span-1 md:col-span-2 md:row-span-2 aspect-square md:aspect-auto",
  "col-span-1 row-span-1 aspect-[4/5] md:aspect-auto",
  "col-span-1 row-span-2 aspect-[3/4] md:aspect-auto",
  "col-span-1 row-span-1 aspect-square md:aspect-auto",
  "col-span-2 row-span-1 aspect-[16/9] md:aspect-auto",
  "col-span-1 row-span-1 aspect-[4/5] md:aspect-auto",
  "col-span-1 row-span-1 aspect-square md:aspect-auto",
  "col-span-1 row-span-2 aspect-[3/4] md:aspect-auto",
  "col-span-1 row-span-1 aspect-square md:aspect-auto",
  "col-span-2 row-span-1 aspect-[16/9] md:aspect-auto",
  "col-span-1 row-span-1 aspect-[4/5] md:aspect-auto",
  "col-span-1 row-span-1 aspect-square md:aspect-auto",
];

const PROFILE_HEIGHTS = [
  "h-44 sm:h-52",
  "h-60 sm:h-68",
  "h-36 sm:h-44",
  "h-52 sm:h-60",
  "h-40 sm:h-48",
  "h-64 sm:h-72",
  "h-48 sm:h-56",
  "h-36 sm:h-44",
  "h-56 sm:h-64",
];

const MasonrySkeleton = ({ variant = "feed" }) => {
  if (variant === "profile") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading shots"
        className="columns-3 gap-2 sm:gap-3 md:columns-[200px] lg:columns-[220px]"
      >
        {PROFILE_HEIGHTS.map((heightClass, index) => (
          <div
            key={index}
            className={`mb-2 break-inside-avoid animate-pulse rounded-xl border border-line bg-surface-2 sm:mb-3 sm:rounded-2xl ${heightClass}`}
          />
        ))}
      </div>
    );
  }

  return (
    <div aria-busy="true" aria-label="Loading feed" className="mt-4 md:mt-6">
      <div className="columns-2 gap-2 sm:gap-3 md:grid md:auto-rows-47.5 md:grid-flow-dense md:grid-cols-4 lg:auto-rows-52.5 xl:grid-cols-6">
        {FEED_SPANS.map((spanClass, index) => (
          <div
            key={index}
            className={`mb-2 break-inside-avoid animate-pulse border border-line bg-surface-2 sm:mb-3 md:mb-0 md:h-full md:w-full ${spanClass}`}
          />
        ))}
      </div>
    </div>
  );
};

export default MasonrySkeleton;

import BrandIcon from "../ui/BrandIcon";
import AuthorAvatar from "../ui/AuthorAvatar";

const SpotlightHero = ({ posts, getAuthorName, getAuthorInitial }) => {
  const [primary, secondary, tertiary] = posts;

  return (
    <section className="mb-6 md:mb-10">
      <div
        className={`grid grid-cols-1 gap-2 md:min-h-[360px] md:gap-3 ${
          secondary ? "md:grid-cols-[7fr_5fr]" : "md:grid-cols-1"
        }`}
      >
        {/* Primary Hero Spotlight Card (posts[0]) */}
        <div className="group relative h-56 overflow-hidden border border-line-subtle bg-surface md:h-auto md:min-h-[360px]">
          <img
            src={primary.image}
            alt={primary.caption || "Featured Spotlight"}
            className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          {/* Top Metadata Badges */}
          <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-2 md:top-4 md:left-4">
            <span className="border border-line-2 bg-bg px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
              ● CURATOR SPOTLIGHT
            </span>
            <span className="hidden border border-white/8 bg-bg/75 px-2.5 py-1 font-mono text-[9px] text-muted backdrop-blur-[6px] sm:inline">
              RAW · 35MM EXPOSURE
            </span>
          </div>

          {/* Bottom Gradient & Information */}
          <div
            className="absolute inset-x-0 bottom-0 p-3.5 md:p-6"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 65%, transparent 100%)",
            }}
          >
            <h2 className="m-0 mb-1 truncate text-base leading-[1.3] font-bold tracking-[-0.02em] text-ink md:mb-1.5 md:text-[22px]">
              {primary.caption || "Featured Composition"}
            </h2>
            <div className="flex items-center gap-2 md:mt-1.5">
              <AuthorAvatar
                author={primary.author}
                name={getAuthorName(primary.author)}
                initial={getAuthorInitial(primary.author)}
                className="h-[18px] w-[18px] text-[9px]"
              />
              <span className="truncate font-mono text-[10px] text-[#AAAAAA] md:text-[11px]">
                Captured by @{getAuthorName(primary.author)}
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Companion Panel (mobile: 2 side-by-side, desktop: stacked) */}
        {secondary && (
          <div className="grid grid-cols-2 gap-2 md:flex md:min-h-[360px] md:flex-col md:gap-3">
            {/* Secondary Photo Card */}
            <div className="group relative h-32 overflow-hidden border border-line-subtle bg-surface md:h-auto md:min-h-[170px] md:flex-1">
              <img
                src={secondary.image}
                alt={secondary.caption || "Archive spotlight"}
                className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute top-2 left-2 md:top-3 md:left-3">
                <span className="border border-line-2 bg-bg px-1.5 py-0.5 font-mono text-[8px] tracking-[0.1em] text-ink md:px-2 md:py-[3px]">
                  FRAME // 02
                </span>
              </div>
              <div
                className="absolute inset-x-0 bottom-0 p-2.5 md:p-3.5"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                }}
              >
                <p className="m-0 truncate text-xs font-semibold text-ink md:text-[13px]">
                  {secondary.caption || "Secondary Exhibition"}
                </p>
                <span className="mt-0.5 block truncate font-mono text-[9px] text-muted">
                  @{getAuthorName(secondary.author)}
                </span>
              </div>
            </div>

            {/* Third Card or Manifesto Card */}
            {tertiary ? (
              <div className="group relative h-32 overflow-hidden border border-line-subtle bg-surface md:h-auto md:min-h-[170px] md:flex-1">
                <img
                  src={tertiary.image}
                  alt={tertiary.caption || "Archive spotlight"}
                  className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute top-2 left-2 md:top-3 md:left-3">
                  <span className="border border-line-2 bg-bg px-1.5 py-0.5 font-mono text-[8px] tracking-[0.1em] text-ink md:px-2 md:py-[3px]">
                    FRAME // 03
                  </span>
                </div>
                <div
                  className="absolute inset-x-0 bottom-0 p-2.5 md:p-3.5"
                  style={{
                    background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                  }}
                >
                  <p className="m-0 truncate text-xs font-semibold text-ink md:text-[13px]">
                    {tertiary.caption || "Tertiary Exhibition"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex h-32 flex-col justify-between border border-line-subtle bg-surface p-3 md:h-auto md:flex-1 md:p-5">
                <div className="flex items-center gap-2 md:gap-2.5">
                  <BrandIcon size={22} strokeWidth={1.5} />
                  <span className="truncate font-mono text-[9px] tracking-[0.1em] text-muted md:text-[11px]">
                    FRAME ARCHIVE
                  </span>
                </div>
                <p className="mt-2 mb-0 line-clamp-3 text-[11px] leading-[1.45] text-muted md:mt-3 md:line-clamp-none md:text-xs md:leading-[1.5]">
                  A minimal sanctuary for pure light and shadow. Preserving visual narratives across
                  space and time.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default SpotlightHero;


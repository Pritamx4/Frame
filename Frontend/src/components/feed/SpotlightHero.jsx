import BrandIcon from "../ui/BrandIcon";

const SpotlightHero = ({ posts, getAuthorName, getAuthorInitial }) => {
  const [primary, secondary, tertiary] = posts;

  return (
    <section className="mb-10">
      <div
        className={`grid grid-cols-1 gap-3 md:min-h-[360px] ${
          secondary ? "md:grid-cols-[7fr_5fr]" : "md:grid-cols-1"
        }`}
      >
        {/* Primary Hero Spotlight Card (posts[0]) */}
        <div className="group relative min-h-[240px] overflow-hidden border border-[#1F1F1F] bg-[#111111] md:min-h-[360px]">
          <img
            src={primary.image}
            alt={primary.caption || "Featured Spotlight"}
            className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          {/* Top Metadata Badges */}
          <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
            <span className="border border-[#282828] bg-[#0A0A0A] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#EDEDED]">
              ● CURATOR SPOTLIGHT
            </span>
            <span className="border border-white/8 bg-[#0A0A0A]/75 px-2.5 py-1 font-mono text-[9px] text-[#888888] backdrop-blur-[6px]">
              RAW · 35MM EXPOSURE
            </span>
          </div>

          {/* Bottom Gradient & Information */}
          <div
            className="absolute inset-x-0 bottom-0 p-4 md:p-6"
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 65%, transparent 100%)",
            }}
          >
            <h2 className="m-0 mb-1.5 text-base leading-[1.3] font-bold tracking-[-0.02em] text-[#EDEDED] md:text-[22px]">
              {primary.caption || "Featured Composition"}
            </h2>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-[#333333] bg-[#222222] text-[9px] font-bold text-[#EDEDED]">
                {getAuthorInitial(primary.author)}
              </div>
              <span className="font-mono text-[11px] text-[#AAAAAA]">
                Captured by @{getAuthorName(primary.author)}
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Companion Panel (posts[1] & posts[2] or Manifesto Box) */}
        {secondary && (
          <div className="flex min-h-[240px] flex-col gap-3 md:min-h-[360px]">
            {/* Secondary Photo Card */}
            <div className="group relative min-h-[170px] flex-1 overflow-hidden border border-[#1F1F1F] bg-[#111111]">
              <img
                src={secondary.image}
                alt={secondary.caption || "Archive spotlight"}
                className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="absolute top-3 left-3">
                <span className="border border-[#282828] bg-[#0A0A0A] px-2 py-[3px] font-mono text-[8px] tracking-[0.1em] text-[#EDEDED]">
                  FRAME // 02
                </span>
              </div>
              <div
                className="absolute inset-x-0 bottom-0 p-3.5"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                }}
              >
                <p className="m-0 text-[13px] font-semibold text-[#EDEDED]">
                  {secondary.caption || "Secondary Exhibition"}
                </p>
                <span className="mt-0.5 block font-mono text-[9px] text-[#888888]">
                  @{getAuthorName(secondary.author)}
                </span>
              </div>
            </div>

            {/* Third Card or Manifesto Card */}
            {tertiary ? (
              <div className="group relative min-h-[170px] flex-1 overflow-hidden border border-[#1F1F1F] bg-[#111111]">
                <img
                  src={tertiary.image}
                  alt={tertiary.caption || "Archive spotlight"}
                  className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute top-3 left-3">
                  <span className="border border-[#282828] bg-[#0A0A0A] px-2 py-[3px] font-mono text-[8px] tracking-[0.1em] text-[#EDEDED]">
                    FRAME // 03
                  </span>
                </div>
                <div
                  className="absolute inset-x-0 bottom-0 p-3.5"
                  style={{
                    background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                  }}
                >
                  <p className="m-0 text-[13px] font-semibold text-[#EDEDED]">
                    {tertiary.caption || "Tertiary Exhibition"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between border border-[#1F1F1F] bg-[#111111] p-5">
                <div className="flex items-center gap-2.5">
                  <BrandIcon size={26} strokeWidth={1.5} />
                  <span className="font-mono text-[11px] tracking-[0.1em] text-[#888888]">
                    FRAME ARCHIVE
                  </span>
                </div>
                <p className="mt-3 mb-0 text-xs leading-[1.5] text-[#777777]">
                  A minimal sanctuary for pure light and shadow. Preserving visual narratives
                  across space and time.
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

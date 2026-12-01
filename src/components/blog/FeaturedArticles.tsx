import CoverImage from "@/components/blog/CoverImage";
import ParamLink from "@/components/ParamLink";
import { FeaturedItem } from "@/lib/hashnode";

const Tag = ({ label }: { label: string }) => (
  <div className="inline-block w-fit text-sm text-[#7147E8] bg-white border border-[#7147E8]/20 rounded-[4px] px-1.5 py-0.5 mb-3">
    {label}
  </div>
);

// Hover (on the whole post link, via `group`): image zooms slightly, title turns
// purple, CTA arrow nudges right.
const imageHover =
  "transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100";
const titleHover = "text-black transition-colors duration-200 group-hover:text-[#7147E8]";

const Cta = ({ label, className }: { label: string; className: string }) => (
  <div className={`inline-flex items-center gap-1.5 font-semibold text-base text-[#7147E8] ${className}`}>
    {label}
    <span
      aria-hidden="true"
      className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
    >
      →
    </span>
  </div>
);

/** Lead large on the left, remaining stacked on the right — same layout as getcollate FeaturedArticles. */
const FeaturedArticles = ({ items, heading = "Featured" }: { items: FeaturedItem[]; heading?: string }) => {
  if (!items?.length) return null;

  const [lead, ...rest] = items;

  return (
    <div>
      <h2 className="text-black text-2xl md:text-3xl font-semibold tracking-[-0.01em] mb-6 leading-snug">
        {heading}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-8 lg:gap-6">
        <ParamLink href={lead.href} className="flex flex-col group h-fit">
          <div className="relative w-full aspect-[1200/630] rounded-2xl overflow-hidden bg-[#f2edfd]">
            <CoverImage
              src={lead.image}
              alt={lead.title}
              className={imageHover}
              sizes="(max-width: 767px) 100vw, 60vw"
              priority
            />
          </div>
          <div className="pt-4 px-1 lg:px-4">
            {lead.tag && <Tag label={lead.tag} />}
            <div className={`text-2xl md:text-3xl lg:text-[34px] font-semibold tracking-[-0.01em] leading-snug ${titleHover}`}>
              {lead.title}
            </div>
            <Cta label={lead.cta} className="mt-3 px-5 py-3 bg-[#f2edfd] rounded-[8px]" />
          </div>
        </ParamLink>

        <div className="flex flex-col gap-8 justify-start">
          {rest.map((item) => (
            <ParamLink key={item.id} href={item.href} className="flex flex-col group h-fit flex-none">
              <div className="relative w-full aspect-[1200/630] rounded-2xl overflow-hidden bg-[#f2edfd]">
                <CoverImage
                  src={item.image}
                  alt={item.title}
                  className={imageHover}
                  sizes="(max-width: 767px) 100vw, 30vw"
                  priority
                />
              </div>
              <div className="pt-3 px-1 lg:px-4">
                {item.tag && <Tag label={item.tag} />}
                <div className={`text-lg md:text-xl font-semibold tracking-[-0.01em] leading-snug ${titleHover}`}>
                  {item.title}
                </div>
                <Cta label={item.cta} className="mt-2" />
              </div>
            </ParamLink>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeaturedArticles;

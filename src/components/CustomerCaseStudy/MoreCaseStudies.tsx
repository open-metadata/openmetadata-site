import { useRouter } from "next/router";
import ParamLink from "@/components/ParamLink";
import { PAGE_METADATA } from "@/constants/pageMetadata";

const COUNT = 3;

const CASE_STUDIES = Object.entries(PAGE_METADATA)
  .filter(([path]) => path.startsWith("/case-study/"))
  .map(([path, meta]) => ({ path, ...meta }));

// Links each case study to the next three in the list (wrapping around), so every case study
// is linked from three others, not only from /case-studies.
const MoreCaseStudies = () => {
  const { pathname } = useRouter();
  const index = CASE_STUDIES.findIndex((c) => c.path === pathname);
  if (index === -1) return null;

  const others = Array.from(
    { length: Math.min(COUNT, CASE_STUDIES.length - 1) },
    (_, i) => CASE_STUDIES[(index + 1 + i) % CASE_STUDIES.length]
  );

  return (
    <section className="max-w-[1200px] mx-auto px-4 mb-16 md:mb-24">
      <div className="flex flex-wrap justify-between items-baseline gap-4 mb-6 md:mb-8">
        <h2 className="text-[#292929] font-medium tracking-[-0.02em] text-[28px] leading-[34px] sm:text-[36px] sm:leading-[42px]">
          More customer stories
        </h2>
        <ParamLink
          href="/case-studies"
          className="text-[#7147E8] font-semibold sm:text-lg hover:underline"
        >
          View all case studies
        </ParamLink>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {others.map((c) => (
          <ParamLink
            key={c.path}
            href={c.path}
            className="group flex flex-col bg-white rounded-[10px] px-5 py-6 card-shadow"
          >
            <span className="text-[#7147E8] font-bold">{c.breadcrumb}</span>
            <span className="text-[#292929] font-medium text-lg sm:text-xl mt-2 group-hover:underline">
              {c.title}
            </span>
            {c.description && (
              <span className="text-[#525252] mt-3 line-clamp-3">
                {c.description}
              </span>
            )}
          </ParamLink>
        ))}
      </div>
    </section>
  );
};

export default MoreCaseStudies;

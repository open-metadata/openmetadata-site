import CollateLink from "@/components/CollateLink";
import { COLLATE_WELCOME_URL } from "@/utils/collateLink";

interface CollateCtaProps {
  feature: string;
  slug: string;
}

// End-of-article callout. `feature` comes from the article's `collateCta` frontmatter.
const CollateCta = ({ feature, slug }: CollateCtaProps) => (
  <aside className="mt-12 rounded-lg border border-[#D0C2F7] bg-[#F1EDFD] p-5 text-[#292929]">
    <p className="text-lg">
      Looking for {feature} for OpenMetadata? Try Collate, from the team behind
      OpenMetadata.{" "}
      <CollateLink
        href={COLLATE_WELCOME_URL}
        placement={`lc.${slug}.endnote`}
        className="font-semibold text-[#7147E8] hover:underline"
      >
        Get started free →
      </CollateLink>
    </p>
  </aside>
);

export default CollateCta;

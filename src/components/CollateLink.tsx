import { collateUrl } from "@/utils/collateLink";

interface CollateLinkProps {
  href: string;
  placement: string;
  className?: string;
  children: React.ReactNode;
}

// Outbound link to Collate. Adds the omd-to-clt UTMs and pushes a click event to
// the dataLayer. Uses rel="noopener" only, so the Referer header still reaches Collate.
const CollateLink = ({ href, placement, className, children }: CollateLinkProps) => {
  const handleClick = () => {
    const w = window as any;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: "collate_click", placement });
  };

  return (
    <a
      href={collateUrl(href, placement)}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={handleClick}
    >
      {children}
    </a>
  );
};

export default CollateLink;

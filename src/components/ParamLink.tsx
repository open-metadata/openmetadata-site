import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { mergeParams } from "@/utils/queryParams";

interface ParamLinkProps {
  name?: string;
  href: string;
  target?: string;
  className?: string;
  children?: React.ReactNode;
}

// Carries the current page's query params (UTM tags etc., not the blog search
// term) onto the link; see mergeParams.
const ParamLink = ({ name, href, target = "_self", className, children }: ParamLinkProps) => {
  const { asPath } = useRouter();
  const [searchParams, setSearchParams] = useState("");

  // Re-read after every navigation (including shallow query updates), not only on
  // mount, so links don't carry a stale query string.
  useEffect(() => {
    setSearchParams(window.location.search);
  }, [asPath]);

  return (
    <Link
      href={mergeParams(href, searchParams)}
      prefetch={false}
      target={target}
      rel="noopener noreferrer"
      aria-label={name}
      className={className}
    >
      {name ?? children}
    </Link>
  );
};

export default ParamLink;

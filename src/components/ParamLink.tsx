import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

interface ParamLinkProps {
  name?: string;
  href: string;
  target?: string;
  className?: string;
  children?: React.ReactNode;
}

// Carries the current page's query params (UTM tags etc.) onto the link. Params
// already in `href` win, so an href with its own query never gets a second "?".
const mergeParams = (href: string, currentSearch: string) => {
  if (!currentSearch) return href;
  const hashAt = href.indexOf("#");
  const hash = hashAt === -1 ? "" : href.slice(hashAt);
  const [path, query = ""] = (hashAt === -1 ? href : href.slice(0, hashAt)).split("?");
  const params = new URLSearchParams(currentSearch);
  new URLSearchParams(query).forEach((value, key) => params.set(key, value));
  const merged = params.toString();
  return `${path}${merged ? `?${merged}` : ""}${hash}`;
};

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

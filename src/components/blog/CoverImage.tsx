import Image from "next/image";
import { useEffect, useState } from "react";

interface Props {
  // Missing for posts with no cover: the placeholder keeps cards the same shape.
  src?: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

// Hashnode cover with a branded fallback. Some old covers (e.g. the 0.7–1.0
// release GIFs) now 404 on Hashnode's CDN; without this the browser shows a
// broken-image icon and the alt text. Renders inside a `relative` sized box.
const CoverImage = ({ src, alt, sizes, priority, className = "" }: Props) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`absolute inset-0 flex items-center justify-center bg-[#f2edfd] ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/omd-logo.svg" alt="" className="w-2/5 max-w-[220px] h-auto" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-contain ${className}`}
      onError={() => setFailed(true)}
    />
  );
};

export default CoverImage;

import { SITE_URL } from "@/utils/structuredData";

// Same icon buttons as the learning center's share panel (DetailsPageRightPanel).
// Plain <a> rather than ParamLink: ParamLink appends the page's query string,
// which would corrupt these share URLs.
const buttonClass =
  "cursor-pointer flex justify-center items-center bg-gray-200 px-[6px] py-1 rounded-[6px] hover:bg-gray-300 transition-colors text-black";

const ShareArticle = ({ slug }: { slug: string }) => {
  // Matches the canonical URL _app.tsx sets.
  const url = `${SITE_URL}/blog/${slug}`;
  return (
    <div className="mt-5 pl-4">
      <h2 className="text-[24px] text-black font-semibold mb-4 leading-snug">Share this article</h2>
      <div className="flex gap-3">
        <a
          href={`https://twitter.com/intent/post?url=${encodeURIComponent(`${url}?ref=twitter-share`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          aria-label="Share on X (Twitter)"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.742l7.724-8.835L2.25 2.25h6.844l4.258 5.622 4.892-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"
              fill="currentColor"
            />
          </svg>
        </a>
        <a
          href={`https://www.linkedin.com/feed/?linkOrigin=LI_BADGE&shareActive=true&shareUrl=${encodeURIComponent(url)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          aria-label="Share on LinkedIn"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
              fill="currentColor"
            />
          </svg>
        </a>
      </div>
    </div>
  );
};

export default ShareArticle;

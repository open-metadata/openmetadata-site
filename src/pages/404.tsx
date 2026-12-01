import FooterDev from "@/components/FooterDev/FooterDev";
import ParamLink from "@/components/ParamLink";
import { NOT_FOUND_TOP_PAGES } from "@/constants/NotFound.constants";

export default function NotFound() {
  return (
    <div>
      <div className="bg-gradient-to-t from-[#f2edfd] to-white mt-9 md:mt-16">
        <div className="max-w-[1100px] mx-auto py-24 md:py-28 px-5 md:px-10 text-black">
          <p className="text-[#7147E8] tracking-[0.04em] uppercase font-bold text-base">
            404
          </p>
          <h1 className="text-[40px] leading-[48px] md:text-[52px] md:leading-[62px] tracking-[-0.02em] font-medium mt-3">
            We couldn&apos;t find that page
          </h1>
          <p className="text-lg mt-4 max-w-[640px] text-[#292929]">
            It may have moved or no longer exists. Search the Learning Center or
            start from one of the pages below.
          </p>

          <form
            action="/learning-center"
            method="get"
            role="search"
            className="mt-8 flex flex-col sm:flex-row gap-3 max-w-[560px]"
          >
            <label htmlFor="not-found-search" className="sr-only">
              Search the Learning Center
            </label>
            <input
              id="not-found-search"
              name="q"
              type="search"
              placeholder="Search the Learning Center"
              className="flex-1 border border-gray-400 p-[10px] outline-none rounded-[6px] bg-white text-base placeholder-gray-400 focus:border-[#7147E8]"
            />
            <button
              type="submit"
              className="bg-[#7147E8] text-white font-semibold text-base px-6 py-[10px] rounded-[6px] hover:bg-[#5d35d4]"
            >
              Search
            </button>
          </form>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-14">
            {NOT_FOUND_TOP_PAGES.map((page) => (
              <li key={page.href}>
                <ParamLink
                  href={page.href}
                  className="block h-full bg-white border border-white hover:border-[#7147E8] rounded-[10px] p-6 transition-colors"
                >
                  <span className="block text-[20px] leading-[28px] font-medium text-[#7147E8]">
                    {page.name}
                  </span>
                  <span className="block mt-2 text-base text-[#484357]">
                    {page.description}
                  </span>
                </ParamLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <FooterDev />
    </div>
  );
}

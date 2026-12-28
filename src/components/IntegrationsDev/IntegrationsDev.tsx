import {
  CONNECTOR_FILTERS,
  getConnectorFeatures,
} from '@/constants/connectorFeatures.constants';
import { INTEGRATION_SERVICES } from '@/constants/Integrations.constants';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import ParamLink from '../ParamLink';

interface Service {
  href?: string;
  src: string;
  alt: string;
  name: string;
}

const ALL_CONNECTORS = 'All Connectors';
const MOBILE_PAGE_SIZE = 12;
const NEW_CONNECTOR_URL =
  'https://github.com/open-metadata/OpenMetadata/issues/new/choose';

const CATEGORIES = [
  ALL_CONNECTORS,
  ...INTEGRATION_SERVICES.map((category) => category.connector),
];

const getServices = (tab: string): Service[] =>
  INTEGRATION_SERVICES.filter(
    (category) => tab === ALL_CONNECTORS || category.connector === tab
  )
    .flatMap((category): Service[] => category.services)
    .sort((a, b) => a.name.localeCompare(b.name));

const isWideLogo = (name: string) => name === 'Exasol' || name.includes('SAP');

const IntegrationsDev = () => {
  const [selectedTab, setSelectedTab] = useState<string>(ALL_CONNECTORS);
  const [search, setSearch] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState<boolean>(false);
  const [mobileCount, setMobileCount] = useState<number>(MOBILE_PAGE_SIZE);

  const services = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filters = CONNECTOR_FILTERS.filter(({ label }) =>
      activeFilters.includes(label)
    );

    return getServices(selectedTab).filter((service) => {
      const features = getConnectorFeatures(service.href);

      return (
        service.name.toLowerCase().includes(query) &&
        filters.every(({ matches }) => features.some((f) => matches.test(f)))
      );
    });
  }, [selectedTab, search, activeFilters]);

  const handleTabClick = (tab: string) => {
    setSelectedTab(tab);
    setIsDropdownVisible(false);
    setMobileCount(MOBILE_PAGE_SIZE);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setMobileCount(MOBILE_PAGE_SIZE);
  };

  const handleFilterClick = (label: string) => {
    setActiveFilters((prev) =>
      prev.includes(label) ? prev.filter((f) => f !== label) : [...prev, label]
    );
    setMobileCount(MOBILE_PAGE_SIZE);
  };

  const handleClear = () => {
    setSelectedTab(ALL_CONNECTORS);
    setSearch('');
    setActiveFilters([]);
    setMobileCount(MOBILE_PAGE_SIZE);
  };

  return (
    <div className="custom-container mt-20 px-4 md:px-16" id="connectors">
      <h3 className="text-[#292929] tracking-[-0.02em] font-medium text-center text-[32px] lg:text-[48px]">
        Integrations
      </h3>
      <p className="text-[#382374] max-w-[80%] mt-2 font-normal text-center mx-auto tracking-[-0.02em] text-[16px] lg:mt-0 lg:text-[#555555] lg:text-[20px] lg:max-w-[54%]">
        OpenMetadata&apos;s ingestion framework supports connectors for 150+ data services,
        with more added every release.
      </p>
      <div className="mt-[48px] overflow-hidden relative shadow-primary rounded-lg md:rounded-2xl sm:flex sm:h-[1050px] md:h-[1124px]">
        <button
          onClick={() => setIsDropdownVisible((prev) => !prev)}
          aria-expanded={isDropdownVisible}
          className="py-[24px] w-full bg-white z-[15] flex items-center border-b border-[#E3DAFA] justify-center gap-2 text-[#5E3BC1] text-[20px] font-normal tracking-[-0.02em] sm:hidden"
        >
          <span>{selectedTab}</span>
          <svg
            className={`${
              isDropdownVisible ? 'rotate-180' : ''
            } transition-all duration-300`}
            width="19"
            height="12"
            viewBox="0 0 19 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M17.5 2L9.5 10L1.5 2"
              stroke="#5E3BC1"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div
          className={`${
            isDropdownVisible
              ? 'max-h-[500px] overflow-y-auto'
              : 'max-h-0 overflow-hidden'
          } transition-all duration-300 integration w-full flex flex-col bg-white text-[#5E3BC1] text-[20px] text-center sm:w-auto sm:block sm:shrink-0 sm:relative sm:max-h-full sm:overflow-y-auto sm:text-[16px] sm:border-[#E3DAFA] sm:border-r md:text-[20px] lg:max-w-[20%] xl:max-w-[25%]`}
        >
          {CATEGORIES.map((category) => (
            <button
              key={category}
              aria-pressed={selectedTab === category}
              className={`block w-full px-5 py-[28px] tracking-[-0.02em] text-nowrap ${
                selectedTab === category ? 'font-semibold bg-[#EDF3FD]' : ''
              } border-b border-[#E3DAFA] last:sm:border-none lg:px-9 xl:px-12`}
              onClick={() => handleTabClick(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="w-full min-w-0 bg-white sm:overflow-y-auto">
          <div className="p-4 border-b border-[#E3DAFA] sm:sticky sm:top-0 sm:z-10 sm:bg-white sm:px-8 sm:py-5 lg:px-9">
            <input
              type="search"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search connectors"
              aria-label="Search connectors"
              className="w-full rounded-[10px] border border-[#C2C5D5] px-4 py-3 text-[16px] text-[#292929] placeholder:text-[#717680] focus:border-[#7147E8] focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[14px] text-[#717680]">Supports:</span>
              {CONNECTOR_FILTERS.map(({ label }) => {
                const isActive = activeFilters.includes(label);

                return (
                  <button
                    key={label}
                    aria-pressed={isActive}
                    onClick={() => handleFilterClick(label)}
                    className={`rounded-full border px-3 py-1 text-[14px] transition-colors ${
                      isActive
                        ? 'border-[#7147E8] bg-[#7147E8] text-white'
                        : 'border-[#C2C5D5] text-[#5E3BC1] hover:bg-[#f3eeff]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 mb-0 text-[14px] text-[#717680]" aria-live="polite">
              {services.length} {services.length === 1 ? 'connector' : 'connectors'}
            </p>
          </div>
          {services.length > 0 ? (
            <div className="py-8 px-3 grid grid-cols-2 gap-5 justify-items-center sm:gap-[6px] sm:gap-y-6 sm:px-8 md:grid-cols-3 lg:grid-cols-5 lg:px-9 xl:grid-cols-6">
              {services.map((item, index) => (
                <ParamLink
                  key={item.name}
                  href={item.href ?? '#'}
                  target="_blank"
                  className={`${
                    index >= mobileCount ? 'hidden sm:flex' : 'flex'
                  } min-h-[110px] text-center flex-col items-center`}
                >
                  <div
                    className={`relative ${
                      isWideLogo(item.name) ? 'h-[15px] mt-3' : 'h-[57px]'
                    } w-[57px]`}
                  >
                    <Image
                      alt={item.alt}
                      src={item.src}
                      loading="lazy"
                      fill
                      sizes="500px"
                      style={{ objectFit: 'contain' }}
                    />
                  </div>
                  <p
                    className={`${
                      isWideLogo(item.name) ? 'mt-8' : 'mt-2'
                    } mb-0 text-wrap text-[14px] md:text-[16px]`}
                  >
                    {item.name}
                  </p>
                </ParamLink>
              ))}
            </div>
          ) : (
            <div className="px-6 py-16 text-center text-[16px] text-[#555555]">
              <p className="mb-4">No connectors match your search.</p>
              <button
                onClick={handleClear}
                className="mr-6 font-semibold text-[#5E3BC1]"
              >
                Clear filters
              </button>
              <ParamLink
                href={NEW_CONNECTOR_URL}
                target="_blank"
                className="font-semibold text-[#5E3BC1]"
                name="Request a connector"
              />
            </div>
          )}
          {services.length > mobileCount && (
            <button
              onClick={() => setMobileCount((prev) => prev + MOBILE_PAGE_SIZE)}
              className="text-[20px] text-[#5E3BC1] font-normal mb-9 mx-auto w-full sm:hidden"
            >
              Load More
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegrationsDev;

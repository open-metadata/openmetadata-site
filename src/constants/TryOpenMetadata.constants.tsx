const ICON_ROUTE = '/assets/tryOpenMetadata';

export const TRY_OPENMETADATA = [
  {
    icon: `${ICON_ROUTE}/deploy-card.svg`,
    header: 'Deploy',
    description: 'Deploy OpenMetadata in your own environment',
    linkText: 'Download Now',
    href: 'https://docs.open-metadata.org/latest/quick-start/local-docker-deployment',
    isNew: false,
  },
  {
    icon: `${ICON_ROUTE}/experience-card.svg`,
    header: 'Experience',
    description: 'Experience OpenMetadata with demo data in seconds',
    linkText: 'Try Live Sandbox',
    href: 'https://sandbox.open-metadata.org/',
    isNew: false,
  },
  {
    icon: `${ICON_ROUTE}/free-saas-card.svg`,
    header: 'Try OpenMetadata in the cloud',
    description: 'From Collate, the team behind OpenMetadata.',
    linkText: 'Sign Up Free',
    href: 'https://www.getcollate.io/welcome',
    collatePlacement: 'om.home.try-managed',
    isNew: false,
  },
];

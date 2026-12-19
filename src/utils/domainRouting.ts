import { GovernanceModuleId } from '../types/governance';

export type MarketingPageId =
  | 'overview'
  | 'rollero-os'
  | 'about'
  | 'davi-ecosystem'
  | 'omni-flow'
  | 'relay-studio'
  | 'rollero-news'
  | 'contact';

export type PortalProjectTarget =
  | 'rollero-news'
  | 'davi-ecosystem'
  | 'omni-flow'
  | 'relay-studio'
  | 'rollero-os';

export type DomainRouteId = 'landing' | PortalProjectTarget;

export interface ProjectDomainConfig {
  id: DomainRouteId;
  label: string;
  hostname: string;
  aliases: string[];
  querySlug: string;
  marketingPage: MarketingPageId;
  portalModule: GovernanceModuleId;
  preferredAssetId?: string;
  pageTitle: string;
  softwareTitle: string;
  clientSoftwareTitle: string;
  softwareDescription: string;
  clientSoftwareDescription: string;
}

export const FIREBASE_PROJECT_ID = 'rolleroos';
export const PRIMARY_ROOT_DOMAIN = 'rolleroassets.com';
export const PRIMARY_WWW_DOMAIN = 'www.rolleroassets.com';
export const ROLLERO_NEWS_ASSET_ID_CONST = 'NEWS-001';
export const DAVI_ASSET_ID_CONST = 'ENT-001';
export const OMNIFLOW_ASSET_ID_CONST = 'ENT-004';
export const RELAY_STUDIO_ASSET_ID_CONST = 'ENT-003';

export interface FirebaseHostingSiteEntry {
  siteId: string;
  defaultDomain: string;
  customDomain: string;
  projectName: string;
  deployTarget: string;
  marketingPage?: MarketingPageId;
  notes: string;
}

export const FIREBASE_HOSTING_SITES: FirebaseHostingSiteEntry[] = [
  {
    siteId: 'rolleroos',
    defaultDomain: 'rolleroos.web.app',
    customDomain: 'www.rolleroassets.com / rolleroos.rolleroassets.com',
    projectName: 'Rollero OS & ROLLERO Assets',
    deployTarget: 'rolleroos',
    marketingPage: 'rollero-os',
    notes: 'Primary Rollero OS governance app & www landing host.',
  },
  {
    siteId: 'rollero-magazine',
    defaultDomain: 'rollero-magazine.web.app',
    customDomain: 'rolleromagazine.rolleroassets.com',
    projectName: 'Rollero Magazine',
    deployTarget: 'rollero-magazine',
    marketingPage: 'rollero-news',
    notes: 'Free public publication + editorial & subscriber sign-in portal.',
  },
  {
    siteId: 'davi-portfolio-ecosystem',
    defaultDomain: 'davi-portfolio-ecosystem.web.app',
    customDomain: 'daviecosystem.rolleroassets.com',
    projectName: 'Davi AI Portfolio Ecosystem',
    deployTarget: 'davi-portfolio-ecosystem',
    marketingPage: 'davi-ecosystem',
    notes: 'AI property operations software & client workspace portal.',
  },
  {
    siteId: 'omni-flow',
    defaultDomain: 'omni-flow.web.app',
    customDomain: 'omniflow.rolleroassets.com',
    projectName: 'OmniFlow Dispatch Engine',
    deployTarget: 'omni-flow',
    marketingPage: 'omni-flow',
    notes: 'Multi-agent dispatch console & deterministic guardrails under Rollero OS.',
  },
  {
    siteId: 'relay-studio',
    defaultDomain: 'relay-studio.web.app',
    customDomain: 'relaystudio.rolleroassets.com',
    projectName: 'Relay Studio (HivePilot)',
    deployTarget: 'relay-studio',
    marketingPage: 'relay-studio',
    notes: 'Autonomous AI social media strategy & publishing workspace under Rollero OS.',
  },
];

export const PROJECT_DOMAIN_CONFIGS: Record<DomainRouteId, ProjectDomainConfig> = {
  landing: {
    id: 'landing',
    label: 'ROLLERO Assets Landing Page',
    hostname: 'www.rolleroassets.com',
    aliases: ['www.rolleroassets.com', 'rolleroassets.com'],
    querySlug: 'landing',
    marketingPage: 'overview',
    portalModule: 'overview',
    pageTitle: 'ROLLERO Assets | Applied AI Process Automation & Software',
    softwareTitle: 'Rollero OS',
    clientSoftwareTitle: 'Your ROLLERO Client Portal',
    softwareDescription:
      'Sign in to manage portfolio assets, oversee Davi Ecosystem, OmniFlow, Relay Studio, Rollero Magazine, and client portals.',
    clientSoftwareDescription:
      'Access your provisioned ROLLERO Assets workspace using your onboarded corporate email.',
  },
  'rollero-news': {
    id: 'rollero-news',
    label: 'Rollero Magazine',
    hostname: 'rolleromagazine.rolleroassets.com',
    aliases: [
      'rolleromagazine.rolleroassets.com',
      'magazine.rolleroassets.com',
      'rolleronews.rolleroassets.com',
      'rollero-magazine.web.app',
      'rollero-magazine.firebaseapp.com',
    ],
    querySlug: 'rolleromagazine',
    marketingPage: 'rollero-news',
    portalModule: 'rollero-news',
    preferredAssetId: ROLLERO_NEWS_ASSET_ID_CONST,
    pageTitle: 'Rollero Magazine | rolleromagazine.rolleroassets.com',
    softwareTitle: 'Rollero Magazine Software',
    clientSoftwareTitle: 'Rollero Magazine Editorial & Subscriber Portal',
    softwareDescription:
      'Sign in to open the Rollero Magazine editorial desk, issue publishing controls, and reader seats.',
    clientSoftwareDescription:
      'Sign in with your Rollero Magazine contributor or subscriber email to open the editorial desk.',
  },
  'davi-ecosystem': {
    id: 'davi-ecosystem',
    label: 'Davi Ecosystem',
    hostname: 'daviecosystem.rolleroassets.com',
    aliases: [
      'daviportfolioecosystem.rolleroassets.com',
      'daviecosystem.rolleroassets.com',
      'davi.rolleroassets.com',
      'davi-portfolio-ecosystem.web.app',
      'davi-portfolio-ecosystem.firebaseapp.com',
    ],
    querySlug: 'daviecosystem',
    marketingPage: 'davi-ecosystem',
    portalModule: 'shared-platforms',
    preferredAssetId: DAVI_ASSET_ID_CONST,
    pageTitle: 'Davi Ecosystem | daviecosystem.rolleroassets.com',
    softwareTitle: 'Davi Ecosystem Software',
    clientSoftwareTitle: 'Davi AI Portfolio Ecosystem',
    softwareDescription:
      'Sign in to open the Davi AI Portfolio Ecosystem suite, live property modules, and client oversight.',
    clientSoftwareDescription:
      'Sign in with your Davi Ecosystem organization email to launch your live property management software.',
  },
  'omni-flow': {
    id: 'omni-flow',
    label: 'OmniFlow Dispatch',
    hostname: 'omniflow.rolleroassets.com',
    aliases: [
      'omniflow.rolleroassets.com',
      'omni-flow.rolleroassets.com',
      'omni-flow.web.app',
      'omni-flow.firebaseapp.com',
    ],
    querySlug: 'omniflow',
    marketingPage: 'omni-flow',
    portalModule: 'omni-flow',
    preferredAssetId: OMNIFLOW_ASSET_ID_CONST,
    pageTitle: 'OmniFlow Dispatch | omniflow.rolleroassets.com',
    softwareTitle: 'OmniFlow Dispatch Console',
    clientSoftwareTitle: 'OmniFlow Multi-Agent Dispatch Portal',
    softwareDescription:
      'Sign in to open OmniFlow Dispatch, deterministic guardrail gates, supervisor escalations, and fleet audit traces.',
    clientSoftwareDescription:
      'Sign in with your OmniFlow operations email to manage dispatch telemetry and escalations.',
  },
  'relay-studio': {
    id: 'relay-studio',
    label: 'Relay Studio (HivePilot)',
    hostname: 'relaystudio.rolleroassets.com',
    aliases: [
      'relaystudio.rolleroassets.com',
      'relay-studio.rolleroassets.com',
      'hivepilot.rolleroassets.com',
      'relay-studio.web.app',
      'relay-studio.firebaseapp.com',
    ],
    querySlug: 'relaystudio',
    marketingPage: 'relay-studio',
    portalModule: 'relay-studio',
    preferredAssetId: RELAY_STUDIO_ASSET_ID_CONST,
    pageTitle: 'Relay Studio | relaystudio.rolleroassets.com',
    softwareTitle: 'Relay Studio Software',
    clientSoftwareTitle: 'Relay Studio Social Agent Workspace',
    softwareDescription:
      'Sign in to open Relay Studio Autopilot campaigns, evergreen queues, post composer, and connected social profiles.',
    clientSoftwareDescription:
      'Sign in with your Relay Studio brand team email to launch Autopilot and content scheduling.',
  },
  'rollero-os': {
    id: 'rollero-os',
    label: 'Rollero OS',
    hostname: 'rolleroos.rolleroassets.com',
    aliases: [
      'rolleroos.rolleroassets.com',
      'os.rolleroassets.com',
      'portal.rolleroassets.com',
      'rolleroos.web.app',
      'rolleroos.firebaseapp.com',
    ],
    querySlug: 'rolleroos',
    marketingPage: 'rollero-os',
    portalModule: 'overview',
    pageTitle: 'Rollero OS | rolleroos.rolleroassets.com',
    softwareTitle: 'Rollero OS',
    clientSoftwareTitle: 'Rollero OS Client Workspace',
    softwareDescription:
      'Sign in to Rollero OS to govern portfolio projects, stage gates, financial ledgers, and client portals.',
    clientSoftwareDescription:
      'Access your project workspace and compliance checklists governed by Rollero OS.',
  },
};

export const DOMAIN_REGISTRY_LIST: ProjectDomainConfig[] = [
  PROJECT_DOMAIN_CONFIGS.landing,
  PROJECT_DOMAIN_CONFIGS['rollero-news'],
  PROJECT_DOMAIN_CONFIGS['davi-ecosystem'],
  PROJECT_DOMAIN_CONFIGS['omni-flow'],
  PROJECT_DOMAIN_CONFIGS['relay-studio'],
  PROJECT_DOMAIN_CONFIGS['rollero-os'],
];

const QUERY_SLUG_TO_ROUTE: Record<string, DomainRouteId> = {
  landing: 'landing',
  overview: 'landing',
  www: 'landing',
  rolleromagazine: 'rollero-news',
  'rollero-magazine': 'rollero-news',
  'rollero-news': 'rollero-news',
  rolleronews: 'rollero-news',
  daviecosystem: 'davi-ecosystem',
  daviportfolioecosystem: 'davi-ecosystem',
  'davi-ecosystem': 'davi-ecosystem',
  'davi-portfolio-ecosystem': 'davi-ecosystem',
  davi: 'davi-ecosystem',
  omniflow: 'omni-flow',
  'omni-flow': 'omni-flow',
  relaystudio: 'relay-studio',
  'relay-studio': 'relay-studio',
  hivepilot: 'relay-studio',
  rolleroos: 'rollero-os',
  'rollero-os': 'rollero-os',
};

const PATH_SEGMENT_TO_PAGE: Record<string, MarketingPageId> = {
  about: 'about',
  'about-us': 'about',
  contact: 'contact',
  'contact-us': 'contact',
  rolleromagazine: 'rollero-news',
  'rollero-magazine': 'rollero-news',
  'rollero-news': 'rollero-news',
  rolleronews: 'rollero-news',
  magazine: 'rollero-news',
  daviecosystem: 'davi-ecosystem',
  daviportfolioecosystem: 'davi-ecosystem',
  'davi-ecosystem': 'davi-ecosystem',
  'davi-portfolio-ecosystem': 'davi-ecosystem',
  davi: 'davi-ecosystem',
  omniflow: 'omni-flow',
  'omni-flow': 'omni-flow',
  relaystudio: 'relay-studio',
  'relay-studio': 'relay-studio',
  hivepilot: 'relay-studio',
  rolleroos: 'rollero-os',
  'rollero-os': 'rollero-os',
};

export function normalizeHostname(hostname?: string | null): string {
  return (hostname ?? '').trim().toLowerCase().replace(/:\d+$/, '');
}

export function isRollereoCustomDomain(hostname?: string | null): boolean {
  const clean = normalizeHostname(hostname);
  return clean === PRIMARY_ROOT_DOMAIN || clean.endsWith(`.${PRIMARY_ROOT_DOMAIN}`);
}

export interface ResolvedDomainContext {
  routeId: DomainRouteId;
  config: ProjectDomainConfig;
  initialPage: MarketingPageId;
  initialSurface: 'public' | 'portal';
  portalTarget: PortalProjectTarget | null;
  matchedBy: 'query' | 'path' | 'hostname' | 'default';
}

export function resolveDomainContext(
  hostname?: string | null,
  search?: string | null,
  pathname?: string | null
): ResolvedDomainContext {
  const cleanHost = normalizeHostname(hostname);
  const cleanPath = (pathname ?? '').trim().toLowerCase();
  const pathSegments = cleanPath.split('/').filter(Boolean);
  const firstSegment = pathSegments[0] ?? '';
  const params = new URLSearchParams(search ?? '');
  const projectParam = (params.get('project') || params.get('subdomain') || '').trim().toLowerCase();
  const wantsPortal = params.get('portal') === '1' || pathSegments.includes('portal');

  if (projectParam && QUERY_SLUG_TO_ROUTE[projectParam]) {
    const routeId = QUERY_SLUG_TO_ROUTE[projectParam];
    const config = PROJECT_DOMAIN_CONFIGS[routeId];
    return {
      routeId,
      config,
      initialPage: config.marketingPage,
      initialSurface: wantsPortal ? 'portal' : 'public',
      portalTarget: routeId === 'landing' ? null : routeId,
      matchedBy: 'query',
    };
  }

  if (firstSegment && PATH_SEGMENT_TO_PAGE[firstSegment]) {
    const pageId = PATH_SEGMENT_TO_PAGE[firstSegment];
    const routeId: DomainRouteId =
      pageId === 'rollero-news' ||
      pageId === 'davi-ecosystem' ||
      pageId === 'omni-flow' ||
      pageId === 'relay-studio' ||
      pageId === 'rollero-os'
        ? pageId
        : 'landing';
    const config = PROJECT_DOMAIN_CONFIGS[routeId];
    return {
      routeId,
      config,
      initialPage: pageId,
      initialSurface: wantsPortal ? 'portal' : 'public',
      portalTarget: routeId === 'landing' ? null : routeId,
      matchedBy: 'path',
    };
  }

  for (const config of DOMAIN_REGISTRY_LIST) {
    if (config.aliases.includes(cleanHost)) {
      return {
        routeId: config.id,
        config,
        initialPage: config.marketingPage,
        initialSurface: wantsPortal ? 'portal' : 'public',
        portalTarget: config.id === 'landing' ? null : config.id,
        matchedBy: 'hostname',
      };
    }
  }

  if (
    cleanHost.startsWith('rolleromagazine.') ||
    cleanHost.startsWith('rolleronews.') ||
    cleanHost.startsWith('rollero-magazine.')
  ) {
    const config = PROJECT_DOMAIN_CONFIGS['rollero-news'];
    return {
      routeId: 'rollero-news',
      config,
      initialPage: config.marketingPage,
      initialSurface: wantsPortal ? 'portal' : 'public',
      portalTarget: 'rollero-news',
      matchedBy: 'hostname',
    };
  }

  if (
    cleanHost.startsWith('daviportfolioecosystem.') ||
    cleanHost.startsWith('daviecosystem.') ||
    cleanHost.startsWith('davi.') ||
    cleanHost.startsWith('davi-portfolio-ecosystem.')
  ) {
    const config = PROJECT_DOMAIN_CONFIGS['davi-ecosystem'];
    return {
      routeId: 'davi-ecosystem',
      config,
      initialPage: config.marketingPage,
      initialSurface: wantsPortal ? 'portal' : 'public',
      portalTarget: 'davi-ecosystem',
      matchedBy: 'hostname',
    };
  }

  if (cleanHost.startsWith('omniflow.') || cleanHost.startsWith('omni-flow.')) {
    const config = PROJECT_DOMAIN_CONFIGS['omni-flow'];
    return {
      routeId: 'omni-flow',
      config,
      initialPage: config.marketingPage,
      initialSurface: wantsPortal ? 'portal' : 'public',
      portalTarget: 'omni-flow',
      matchedBy: 'hostname',
    };
  }

  if (
    cleanHost.startsWith('relaystudio.') ||
    cleanHost.startsWith('relay-studio.') ||
    cleanHost.startsWith('hivepilot.')
  ) {
    const config = PROJECT_DOMAIN_CONFIGS['relay-studio'];
    return {
      routeId: 'relay-studio',
      config,
      initialPage: config.marketingPage,
      initialSurface: wantsPortal ? 'portal' : 'public',
      portalTarget: 'relay-studio',
      matchedBy: 'hostname',
    };
  }

  if (cleanHost.startsWith('rolleroos.')) {
    const config = PROJECT_DOMAIN_CONFIGS['rollero-os'];
    return {
      routeId: 'rollero-os',
      config,
      initialPage: config.marketingPage,
      initialSurface: wantsPortal ? 'portal' : 'public',
      portalTarget: 'rollero-os',
      matchedBy: 'hostname',
    };
  }

  const landing = PROJECT_DOMAIN_CONFIGS.landing;
  return {
    routeId: 'landing',
    config: landing,
    initialPage: landing.marketingPage,
    initialSurface: wantsPortal ? 'portal' : 'public',
    portalTarget: null,
    matchedBy: 'default',
  };
}

export function getPortalProjectFromPage(page: MarketingPageId): PortalProjectTarget | null {
  if (
    page === 'rollero-news' ||
    page === 'davi-ecosystem' ||
    page === 'omni-flow' ||
    page === 'relay-studio' ||
    page === 'rollero-os'
  ) {
    return page;
  }
  return null;
}

export function getProjectDomainConfigForPage(page: MarketingPageId): ProjectDomainConfig {
  if (
    page === 'rollero-news' ||
    page === 'davi-ecosystem' ||
    page === 'omni-flow' ||
    page === 'relay-studio' ||
    page === 'rollero-os'
  ) {
    return PROJECT_DOMAIN_CONFIGS[page];
  }
  return PROJECT_DOMAIN_CONFIGS.landing;
}

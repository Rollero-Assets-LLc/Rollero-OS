import { GovernanceModuleId } from '../types/governance';

export type MarketingPageId =
  | 'overview'
  | 'about'
  | 'davi-ecosystem'
  | 'rollero-os'
  | 'rollero-news';

export type PortalProjectTarget = 'rollero-news' | 'davi-ecosystem' | 'rollero-os';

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

export const PRIMARY_ROOT_DOMAIN = 'rolleroassets.com';
export const PRIMARY_WWW_DOMAIN = 'www.rolleroassets.com';
export const ROLLERO_NEWS_ASSET_ID_CONST = 'NEWS-001';
export const DAVI_ASSET_ID_CONST = 'ENT-001';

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
      'Sign in to manage portfolio assets, oversee Rollero Magazine, Davi Ecosystem, and client portals.',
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
    aliases: ['daviecosystem.rolleroassets.com', 'davi.rolleroassets.com'],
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
  'rollero-os': {
    id: 'rollero-os',
    label: 'Rollero OS',
    hostname: 'rolleroos.rolleroassets.com',
    aliases: ['rolleroos.rolleroassets.com', 'os.rolleroassets.com', 'portal.rolleroassets.com'],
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
  'davi-ecosystem': 'davi-ecosystem',
  davi: 'davi-ecosystem',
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
  matchedBy: 'query' | 'hostname' | 'default';
}

export function resolveDomainContext(
  hostname?: string | null,
  search?: string | null,
  pathname?: string | null
): ResolvedDomainContext {
  const cleanHost = normalizeHostname(hostname);
  const params = new URLSearchParams(search ?? '');
  const projectParam = (params.get('project') || params.get('subdomain') || '').trim().toLowerCase();
  const wantsPortal = params.get('portal') === '1' || (pathname ?? '').toLowerCase() === '/portal';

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

  // Fallback subdomain prefix matching (e.g., rolleromagazine.staging.domain)
  if (cleanHost.startsWith('rolleromagazine.') || cleanHost.startsWith('rolleronews.')) {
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

  if (cleanHost.startsWith('daviecosystem.') || cleanHost.startsWith('davi.')) {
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
  if (page === 'rollero-news' || page === 'davi-ecosystem' || page === 'rollero-os') {
    return page;
  }
  return null;
}

export function getProjectDomainConfigForPage(page: MarketingPageId): ProjectDomainConfig {
  if (page === 'rollero-news' || page === 'davi-ecosystem' || page === 'rollero-os') {
    return PROJECT_DOMAIN_CONFIGS[page];
  }
  return PROJECT_DOMAIN_CONFIGS.landing;
}

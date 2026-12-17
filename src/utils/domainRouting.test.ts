import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOMAIN_REGISTRY_LIST,
  getPortalProjectFromPage,
  getProjectDomainConfigForPage,
  isRollereoCustomDomain,
  resolveDomainContext,
} from './domainRouting';

test('resolveDomainContext routes www.rolleroassets.com and project subdomains to the matching software landing & portal target', () => {
  const wwwLanding = resolveDomainContext('www.rolleroassets.com', '');
  assert.equal(wwwLanding.routeId, 'landing');
  assert.equal(wwwLanding.initialPage, 'overview');
  assert.equal(wwwLanding.portalTarget, null);
  assert.equal(wwwLanding.matchedBy, 'hostname');

  const apexLanding = resolveDomainContext('rolleroassets.com', '');
  assert.equal(apexLanding.routeId, 'landing');
  assert.equal(apexLanding.initialPage, 'overview');

  const magazineSub = resolveDomainContext('rolleromagazine.rolleroassets.com', '');
  assert.equal(magazineSub.routeId, 'rollero-news');
  assert.equal(magazineSub.initialPage, 'rollero-news');
  assert.equal(magazineSub.portalTarget, 'rollero-news');
  assert.equal(magazineSub.config.portalModule, 'rollero-news');

  const daviSub = resolveDomainContext('daviecosystem.rolleroassets.com', '');
  assert.equal(daviSub.routeId, 'davi-ecosystem');
  assert.equal(daviSub.initialPage, 'davi-ecosystem');
  assert.equal(daviSub.portalTarget, 'davi-ecosystem');
  assert.equal(daviSub.config.preferredAssetId, 'ENT-001');

  const osSub = resolveDomainContext('rolleroos.rolleroassets.com', '');
  assert.equal(osSub.routeId, 'rollero-os');
  assert.equal(osSub.initialPage, 'rollero-os');
  assert.equal(osSub.portalTarget, 'rollero-os');
  assert.equal(osSub.config.portalModule, 'overview');
});

test('resolveDomainContext supports ?project preview routing and rejects unknown project slugs safely', () => {
  const previewDavi = resolveDomainContext('localhost:3000', '?project=daviecosystem&portal=1');
  assert.equal(previewDavi.routeId, 'davi-ecosystem');
  assert.equal(previewDavi.initialPage, 'davi-ecosystem');
  assert.equal(previewDavi.initialSurface, 'portal');
  assert.equal(previewDavi.matchedBy, 'query');

  const previewMag = resolveDomainContext('ais-dev.run.app', '?project=rolleromagazine');
  assert.equal(previewMag.routeId, 'rollero-news');
  assert.equal(previewMag.initialSurface, 'public');

  const unknownSlug = resolveDomainContext('ais-dev.run.app', '?project=https://evil.example');
  assert.equal(unknownSlug.routeId, 'landing');
  assert.equal(unknownSlug.initialPage, 'overview');
  assert.equal(unknownSlug.matchedBy, 'default');
});

test('isRollereoCustomDomain and page helpers cover all canonical domains cleanly', () => {
  assert.equal(isRollereoCustomDomain('www.rolleroassets.com'), true);
  assert.equal(isRollereoCustomDomain('rolleromagazine.rolleroassets.com'), true);
  assert.equal(isRollereoCustomDomain('daviecosystem.rolleroassets.com'), true);
  assert.equal(isRollereoCustomDomain('rolleroos.rolleroassets.com'), true);
  assert.equal(isRollereoCustomDomain('fake-rolleroassets.com'), false);

  assert.equal(DOMAIN_REGISTRY_LIST.length, 4);
  assert.equal(getPortalProjectFromPage('overview'), null);
  assert.equal(getPortalProjectFromPage('davi-ecosystem'), 'davi-ecosystem');
  assert.equal(
    getProjectDomainConfigForPage('rollero-news').hostname,
    'rolleromagazine.rolleroassets.com'
  );
});

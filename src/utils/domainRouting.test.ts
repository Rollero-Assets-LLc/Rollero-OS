import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOMAIN_REGISTRY_LIST,
  FIREBASE_HOSTING_SITES,
  FIREBASE_PROJECT_ID,
  getPortalProjectFromPage,
  getProjectDomainConfigForPage,
  isRollereoCustomDomain,
  resolveDomainContext,
} from './domainRouting';

test('resolveDomainContext routes www.rolleroassets.com, all project subdomains, and all 5 rolleroos .web.app sites cleanly', () => {
  const wwwLanding = resolveDomainContext('www.rolleroassets.com', '');
  assert.equal(wwwLanding.routeId, 'landing');
  assert.equal(wwwLanding.initialPage, 'overview');
  assert.equal(wwwLanding.portalTarget, null);
  assert.equal(wwwLanding.matchedBy, 'hostname');

  const magazineSub = resolveDomainContext('rolleromagazine.rolleroassets.com', '');
  assert.equal(magazineSub.routeId, 'rollero-news');
  assert.equal(magazineSub.portalTarget, 'rollero-news');
  assert.equal(magazineSub.config.portalModule, 'rollero-news');

  const daviSub = resolveDomainContext('daviportfolioecosystem.rolleroassets.com', '');
  assert.equal(daviSub.routeId, 'davi-ecosystem');
  assert.equal(daviSub.portalTarget, 'davi-ecosystem');

  const daviWebApp = resolveDomainContext('davi-portfolio-ecosystem.web.app', '');
  assert.equal(daviWebApp.routeId, 'davi-ecosystem');
  assert.equal(daviWebApp.portalTarget, 'davi-ecosystem');
  assert.equal(daviWebApp.config.preferredAssetId, 'ENT-001');

  const omniSub = resolveDomainContext('omniflow.rolleroassets.com', '');
  assert.equal(omniSub.routeId, 'omni-flow');
  assert.equal(omniSub.portalTarget, 'omni-flow');
  assert.equal(omniSub.config.preferredAssetId, 'ENT-004');

  const omniWebApp = resolveDomainContext('omni-flow.web.app', '');
  assert.equal(omniWebApp.routeId, 'omni-flow');
  assert.equal(omniWebApp.config.portalModule, 'omni-flow');

  const relaySub = resolveDomainContext('relaystudio.rolleroassets.com', '');
  assert.equal(relaySub.routeId, 'relay-studio');
  assert.equal(relaySub.portalTarget, 'relay-studio');
  assert.equal(relaySub.config.preferredAssetId, 'ENT-003');

  const relayWebApp = resolveDomainContext('relay-studio.web.app', '');
  assert.equal(relayWebApp.routeId, 'relay-studio');
  assert.equal(relayWebApp.config.portalModule, 'relay-studio');

  const osWebApp = resolveDomainContext('rolleroos.web.app', '');
  assert.equal(osWebApp.routeId, 'rollero-os');
  assert.equal(osWebApp.initialPage, 'rollero-os');
});

test('resolveDomainContext supports ?project preview routing and rejects unknown project slugs safely', () => {
  const previewDavi = resolveDomainContext('localhost:3000', '?project=daviecosystem&portal=1');
  assert.equal(previewDavi.routeId, 'davi-ecosystem');
  assert.equal(previewDavi.initialSurface, 'portal');
  assert.equal(previewDavi.matchedBy, 'query');

  const previewOmni = resolveDomainContext('localhost:3000', '?project=omniflow&portal=1');
  assert.equal(previewOmni.routeId, 'omni-flow');
  assert.equal(previewOmni.initialSurface, 'portal');

  const previewRelay = resolveDomainContext('localhost:3000', '?project=relaystudio&portal=1');
  assert.equal(previewRelay.routeId, 'relay-studio');
  assert.equal(previewRelay.initialSurface, 'portal');

  const unknownSlug = resolveDomainContext('ais-dev.run.app', '?project=https://evil.example');
  assert.equal(unknownSlug.routeId, 'landing');
  assert.equal(unknownSlug.matchedBy, 'default');
});

test('resolveDomainContext supports clean path routing like www.rolleroassets.com/rollero-magazine and /omni-flow', () => {
  const magPath = resolveDomainContext('www.rolleroassets.com', '', '/rollero-magazine');
  assert.equal(magPath.routeId, 'rollero-news');
  assert.equal(magPath.matchedBy, 'path');

  const omniPath = resolveDomainContext('www.rolleroassets.com', '', '/omni-flow/portal');
  assert.equal(omniPath.routeId, 'omni-flow');
  assert.equal(omniPath.initialSurface, 'portal');

  const relayPath = resolveDomainContext('www.rolleroassets.com', '', '/relay-studio');
  assert.equal(relayPath.routeId, 'relay-studio');
  assert.equal(relayPath.portalTarget, 'relay-studio');

  const aboutPath = resolveDomainContext('www.rolleroassets.com', '', '/about');
  assert.equal(aboutPath.routeId, 'landing');
  assert.equal(aboutPath.initialPage, 'about');

  const contactPath = resolveDomainContext('www.rolleroassets.com', '', '/contact');
  assert.equal(contactPath.routeId, 'landing');
  assert.equal(contactPath.initialPage, 'contact');

  const contactUsPath = resolveDomainContext('www.rolleroassets.com', '', '/contact-us');
  assert.equal(contactUsPath.routeId, 'landing');
  assert.equal(contactUsPath.initialPage, 'contact');
});

test('isRollereoCustomDomain, page helpers, and 5-site rolleroos registry cover all canonical domains cleanly', () => {
  assert.equal(isRollereoCustomDomain('www.rolleroassets.com'), true);
  assert.equal(isRollereoCustomDomain('omniflow.rolleroassets.com'), true);
  assert.equal(isRollereoCustomDomain('relaystudio.rolleroassets.com'), true);
  assert.equal(isRollereoCustomDomain('fake-rolleroassets.com'), false);

  assert.equal(FIREBASE_PROJECT_ID, 'rolleroos');
  assert.equal(FIREBASE_HOSTING_SITES.length, 5);
  assert.equal(DOMAIN_REGISTRY_LIST.length, 6);
  assert.equal(getPortalProjectFromPage('overview'), null);
  assert.equal(getPortalProjectFromPage('omni-flow'), 'omni-flow');
  assert.equal(getPortalProjectFromPage('relay-studio'), 'relay-studio');
  assert.equal(
    getProjectDomainConfigForPage('rollero-news').hostname,
    'rolleromagazine.rolleroassets.com'
  );
});

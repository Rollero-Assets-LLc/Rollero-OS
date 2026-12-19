import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BELINDA_BETA_EMAIL,
  isAuthorizedCorporateEmail,
  mapFirebaseAuthError,
  normalizeEmail,
  resolveAccessLevel,
  resolveNewsAccessPolicy,
  validateClientOnboardingEmail,
  validatePortalAuthInputs,
} from './accessControl';
import {
  DAVI_CLIENT_ROLE_PROFILES,
  getClientRoleProfilesForAsset,
  INITIAL_DAVI_SUBMODULES,
  INITIAL_ENTITIES,
  NEWS_CLIENT_ROLE_PROFILES,
  ROLLERO_NEWS_ASSET_ID,
  ROLLERO_NEWS_SUBMODULES,
  STAFF_ROLE_PROFILES,
} from '../data/rolleroPortfolio';

test('normalizeEmail trims whitespace and lowercases email addresses', () => {
  assert.equal(normalizeEmail('  Belinda@RolleroAssets.COM '), BELINDA_BETA_EMAIL);
  assert.equal(normalizeEmail(null), '');
});

test('Level 1 governing access authorizes @rolleroassets.com and bootstrap admin emails', () => {
  assert.equal(isAuthorizedCorporateEmail('belinda@rolleroassets.com'), true);
  assert.equal(isAuthorizedCorporateEmail('ALEX@ROLLEROASSETS.COM'), true);
  assert.equal(isAuthorizedCorporateEmail('crisis80215@gmail.com'), true);
  assert.equal(isAuthorizedCorporateEmail('cristian80207@gmail.com'), true);
  assert.equal(isAuthorizedCorporateEmail('director@clientproperties.com'), false);
});

test('resolveAccessLevel routes Level 1 corporate/bootstrap vs Level 2 client emails', () => {
  assert.equal(resolveAccessLevel('belinda@rolleroassets.com'), 'level-1-governing');
  assert.equal(resolveAccessLevel('client@harborview.com'), 'level-2-client');
  assert.equal(resolveAccessLevel(''), null);
});

test('validateClientOnboardingEmail rejects empty or @rolleroassets.com emails for Level 2 clients', () => {
  const rejectedCorp = validateClientOnboardingEmail('staff@rolleroassets.com');
  assert.equal(rejectedCorp.valid, false);
  assert.ok(rejectedCorp.reason?.includes('Level 2'));

  const acceptedClient = validateClientOnboardingEmail('Operations@PacificRidge.com ');
  assert.equal(acceptedClient.valid, true);
  assert.equal(acceptedClient.normalized, 'operations@pacificridge.com');
});

test('validatePortalAuthInputs enforces 2-level corporate email boundaries and password rules', () => {
  const staffRejectedClientEmail = validatePortalAuthInputs({
    level: 'level-1-governing',
    mode: 'sign-in',
    email: 'director@pacificridge.com',
    password: 'Password123!',
  });
  assert.equal(staffRejectedClientEmail.valid, false);

  const clientRejectedStaffEmail = validatePortalAuthInputs({
    level: 'level-2-client',
    mode: 'sign-in',
    email: 'belinda@rolleroassets.com',
    password: 'Password123!',
  });
  assert.equal(clientRejectedStaffEmail.valid, false);

  const weakActivate = validatePortalAuthInputs({
    level: 'level-2-client',
    mode: 'activate',
    email: 'ops@pacificridge.com',
    password: 'short',
    confirmPassword: 'short',
  });
  assert.equal(weakActivate.valid, false);

  const mismatchActivate = validatePortalAuthInputs({
    level: 'level-1-governing',
    mode: 'activate',
    email: 'alex@rolleroassets.com',
    password: 'StrongPassword1',
    confirmPassword: 'StrongPassword2',
  });
  assert.equal(mismatchActivate.valid, false);

  const validClientSignIn = validatePortalAuthInputs({
    level: 'level-2-client',
    mode: 'sign-in',
    email: '  OPS@PacificRidge.com ',
    password: 'StrongPassword1',
  });
  assert.equal(validClientSignIn.valid, true);
  assert.equal(validClientSignIn.normalizedEmail, 'ops@pacificridge.com');
});

test('mapFirebaseAuthError provides actionable messages for Email/Password auth errors', () => {
  assert.ok(
    mapFirebaseAuthError({ code: 'auth/operation-not-allowed' }).includes('Email/Password provider')
  );
  assert.ok(
    mapFirebaseAuthError({ code: 'auth/invalid-credential' }).includes('First-Time Activation')
  );
});

test('Staff and client role profiles define valid duties and asset modules', () => {
  const daviModuleIds = new Set(INITIAL_DAVI_SUBMODULES.map((m) => m.id));
  const newsModuleIds = new Set(ROLLERO_NEWS_SUBMODULES.map((m) => m.id));

  for (const profile of Object.values(STAFF_ROLE_PROFILES)) {
    assert.ok(profile.defaultDuties.length >= 3, `${profile.key} needs default duties`);
    assert.ok(profile.primaryModules.length >= 3, `${profile.key} needs primary modules`);
  }

  for (const profile of Object.values(DAVI_CLIENT_ROLE_PROFILES)) {
    assert.ok(profile.defaultDuties.length >= 3, `${profile.key} needs client duties`);
    assert.ok(profile.defaultModules.length >= 1, `${profile.key} needs Davi modules`);
    for (const modId of profile.defaultModules) {
      assert.ok(daviModuleIds.has(modId), `Unknown Davi module ${modId} on ${profile.key}`);
    }
  }

  for (const profile of Object.values(NEWS_CLIENT_ROLE_PROFILES)) {
    assert.ok(profile.defaultDuties.length >= 3, `${profile.key} needs client duties`);
    assert.ok(profile.defaultModules.length >= 1, `${profile.key} needs RolleroNews modules`);
    for (const modId of profile.defaultModules) {
      assert.ok(newsModuleIds.has(modId), `Unknown RolleroNews module ${modId} on ${profile.key}`);
    }
  }

  assert.equal(getClientRoleProfilesForAsset('ENT-001').length, 5);
  assert.equal(getClientRoleProfilesForAsset(ROLLERO_NEWS_ASSET_ID).length, 2);

  assert.deepEqual(
    INITIAL_ENTITIES.map((e) => ({ id: e.id, name: e.name })),
    [
      { id: 'ENT-001', name: 'Davi Ecosystem' },
      { id: 'ENT-002', name: 'ClarityStem' },
      { id: 'ENT-003', name: 'HivePilot' },
      { id: 'ENT-004', name: 'OmniFlow' },
    ]
  );
});

test('resolveNewsAccessPolicy enforces Rollero OS authentication, public free reading, pause, suspension, and editorial RBAC', () => {
  const unauth = resolveNewsAccessPolicy({ userLevel: null });
  assert.equal(unauth.allowed, false);
  assert.equal(unauth.canEditEditorial, false);

  const publicFree = resolveNewsAccessPolicy({ userLevel: null, allowPublicFree: true });
  assert.equal(publicFree.allowed, true);
  assert.equal(publicFree.canEditEditorial, false);
  assert.ok(publicFree.enabledModules.includes('NEWS-CURRENT'));
  assert.ok(publicFree.enabledModules.includes('NEWS-ARCHIVE'));

  const staff = resolveNewsAccessPolicy({
    userLevel: 'level-1-governing',
    assetConnectionStatus: 'Paused',
  });
  assert.equal(staff.allowed, true);
  assert.equal(staff.canEditEditorial, true);
  assert.ok(staff.enabledModules.includes('NEWS-EDITORIAL'));

  const pausedClient = resolveNewsAccessPolicy({
    userLevel: 'level-2-client',
    clientStatus: 'Active',
    clientRoleKey: 'news-contributor',
    assetConnectionStatus: 'Paused',
  });
  assert.equal(pausedClient.allowed, false);
  assert.equal(pausedClient.canEditEditorial, false);

  const suspendedClient = resolveNewsAccessPolicy({
    userLevel: 'level-2-client',
    clientStatus: 'Suspended',
    clientRoleKey: 'news-reader',
    assetConnectionStatus: 'Connected',
  });
  assert.equal(suspendedClient.allowed, false);

  const readerClient = resolveNewsAccessPolicy({
    userLevel: 'level-2-client',
    clientStatus: 'Active',
    clientRoleKey: 'news-reader',
    assetConnectionStatus: 'Connected',
  });
  assert.equal(readerClient.allowed, true);
  assert.equal(readerClient.canEditEditorial, false);
  assert.deepEqual(readerClient.enabledModules, ['NEWS-CURRENT', 'NEWS-AI', 'NEWS-DISPATCH', 'NEWS-ARCHIVE']);

  const contributorClient = resolveNewsAccessPolicy({
    userLevel: 'level-2-client',
    clientStatus: 'Beta Testing',
    clientRoleKey: 'news-contributor',
    clientModules: ['NEWS-CURRENT', 'NEWS-EDITORIAL'],
    assetConnectionStatus: 'Connected',
  });
  assert.equal(contributorClient.allowed, true);
  assert.equal(contributorClient.canEditEditorial, true);
  assert.deepEqual(contributorClient.enabledModules, ['NEWS-CURRENT', 'NEWS-EDITORIAL']);
});


import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BELINDA_BETA_EMAIL,
  isAuthorizedCorporateEmail,
  normalizeEmail,
  resolveAccessLevel,
  validateClientOnboardingEmail,
} from './accessControl';
import {
  CLIENT_ROLE_PROFILES,
  INITIAL_DAVI_SUBMODULES,
  INITIAL_ENTITIES,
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

test('Staff and client role profiles define valid duties and Davi modules', () => {
  const daviModuleIds = new Set(INITIAL_DAVI_SUBMODULES.map((m) => m.id));
  for (const profile of Object.values(STAFF_ROLE_PROFILES)) {
    assert.ok(profile.defaultDuties.length >= 3, `${profile.key} needs default duties`);
    assert.ok(profile.primaryModules.length >= 3, `${profile.key} needs primary modules`);
  }

  for (const profile of Object.values(CLIENT_ROLE_PROFILES)) {
    assert.ok(profile.defaultDuties.length >= 3, `${profile.key} needs client duties`);
    assert.ok(profile.defaultModules.length >= 1, `${profile.key} needs Davi modules`);
    for (const modId of profile.defaultModules) {
      assert.ok(daviModuleIds.has(modId), `Unknown Davi module ${modId} on ${profile.key}`);
    }
  }

  assert.equal(INITIAL_ENTITIES[0]?.id, 'ENT-001');
  assert.equal(INITIAL_ENTITIES[0]?.name, 'Davidson AI LLC');
});

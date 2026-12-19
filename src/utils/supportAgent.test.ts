import assert from 'node:assert/strict';
import test from 'node:test';
import {
  answerSupportQuestion,
  SUPPORT_QUICK_TOPICS,
} from './supportAgent';

test('pricing questions clearly state testing is ongoing and pricing is not set yet', () => {
  const res = answerSupportQuestion('How much does Davi cost and can I buy a plan?');
  assert.equal(res.category, 'Pricing & Early Access');
  assert.equal(res.escalateRecommended, true);
  assert.match(res.reply, /not finalized pricing/i);
  assert.match(res.reply, /not selling plans/i);
});

test('phone and SMS questions honestly report no live phone line yet', () => {
  const res = answerSupportQuestion('Do you have a phone number or SMS support?');
  assert.equal(res.category, 'Phone & SMS Support');
  assert.match(res.reply, /not connected yet/i);
  assert.match(res.reply, /10DLC/i);
});

test('sign-in questions explain Google Sign-In and Activate tab', () => {
  const res = answerSupportQuestion('I forgot my password and cannot log in');
  assert.equal(res.category, 'Sign-In & Access');
  assert.match(res.reply, /Portal Sign In/i);
  assert.match(res.reply, /Activate/i);
});

test('maintenance answers adapt cleanly between tenant and manager/public views', () => {
  const tenant = answerSupportQuestion('How do I report a leak?', 'tenant');
  const manager = answerSupportQuestion('How do I handle a repair?', 'manager');
  assert.equal(tenant.category, 'Maintenance & Requests');
  assert.match(tenant.reply, /Resident Portal/i);
  assert.match(manager.reply, /Frank Romero/i);
});

test('rent and lease answers mention confirmation number and Mr. Pedro Guerrero for overview', () => {
  const tenant = answerSupportQuestion('Where do I pay rent?', 'tenant');
  const publicRes = answerSupportQuestion('How do rent payments work?', 'public');
  assert.equal(tenant.category, 'Rent & Lease');
  assert.match(tenant.reply, /confirmation number/i);
  assert.match(publicRes.reply, /Pedro Guerrero/i);
});

test('unknown questions invite escalation cleanly', () => {
  const res = answerSupportQuestion('xyzzy blarg foo');
  assert.equal(res.category, 'General Help');
  assert.equal(res.escalateRecommended, true);
});

test('quick topics list is populated with non-empty prompts', () => {
  assert.ok(SUPPORT_QUICK_TOPICS.length >= 5);
  for (const topic of SUPPORT_QUICK_TOPICS) {
    assert.ok(topic.label.trim().length > 0);
    assert.ok(topic.prompt.trim().length > 0);
  }
});

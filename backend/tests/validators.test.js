import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOrderClause,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
  validateRating,
} from '../src/utils/validators.js';

test('validateName enforces 20 to 60 characters', () => {
  assert.ok(validateName('Short Name'));
  assert.equal(validateName('A'.repeat(20)), null);
  assert.equal(validateName('A'.repeat(60)), null);
  assert.ok(validateName('A'.repeat(61)));
});

test('validateAddress enforces max 400 characters', () => {
  assert.ok(validateAddress(''));
  assert.equal(validateAddress('123 Main Street'), null);
  assert.equal(validateAddress('A'.repeat(400)), null);
  assert.ok(validateAddress('A'.repeat(401)));
});

test('validatePassword enforces 8-16 chars, 1 uppercase, 1 special char', () => {
  assert.ok(validatePassword('Short@1'));
  assert.ok(validatePassword('lowercase@123'));
  assert.ok(validatePassword('Uppercase123'));
  assert.ok(validatePassword('TooLongPassword@123'));
  assert.equal(validatePassword('Valid@123'), null);
});

test('validateEmail enforces standard email format', () => {
  assert.ok(validateEmail('not-an-email'));
  assert.ok(validateEmail('missing@domain'));
  assert.equal(validateEmail('user@example.com'), null);
});

test('validateRating enforces integer 1 to 5', () => {
  assert.ok(validateRating(0));
  assert.ok(validateRating(6));
  assert.ok(validateRating(3.5));
  assert.equal(validateRating(1), null);
  assert.equal(validateRating(5), null);
});

test('buildOrderClause only allows allowlisted columns', () => {
  const allowed = { name: 'u.name', email: 'u.email' };
  assert.equal(buildOrderClause('name', 'desc', allowed, 'u.created_at'), 'u.name DESC');
  assert.equal(buildOrderClause('DROP TABLE users;', 'asc', allowed, 'u.created_at'), 'u.created_at ASC');
});

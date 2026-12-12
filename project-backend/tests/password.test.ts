import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PASSWORD_RULES,
  evaluatePassword,
} from '../src/lib/password.ts';

test('evaluates every rule for a strong password', () => {
  assert.deepEqual(evaluatePassword('Abcdef1!'), [true, true, true, true]);
});

test('enforces the 8-character minimum at the boundary', () => {
  assert.deepEqual(evaluatePassword('Abcde1!'), [false, true, true, true]);
  assert.deepEqual(evaluatePassword('Abcdef1!'), [true, true, true, true]);
  assert.deepEqual(evaluatePassword('Abcdefg1'), [true, true, true, false]);
});

test('each rule fails independently', () => {
  // lowercase only, 8+ chars, no number or special char
  assert.deepEqual(evaluatePassword('abcdefgh'), [true, false, false, false]);
  // uppercase + number + special, too short
  assert.deepEqual(evaluatePassword('A1!'), [false, true, true, true]);
  // uppercase + special + length, no number
  assert.deepEqual(evaluatePassword('Abcdefg!'), [true, true, false, true]);
});

test('returns one result per rule and preserves labels', () => {
  assert.equal(evaluatePassword('').length, PASSWORD_RULES.length);
  assert.deepEqual(
    PASSWORD_RULES.map((rule) => rule.label),
    [
      'At least 8 characters',
      'One uppercase letter',
      'One number',
      'One special character',
    ]
  );
});

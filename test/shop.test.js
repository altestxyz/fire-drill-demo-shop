import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { checkout, quote, refund, _reset } from '../src/shop.js';

const env = {};
beforeEach(() => _reset());

test('quotes a cart with tax', () => {
  assert.deepEqual(quote([{ sku: 'mug', qty: 2 }], env), { subtotal: 2400, tax: 192, total: 2592 });
});

test('rejects an empty cart and unknown items', () => {
  assert.throws(() => quote([], env), /empty/);
  assert.throws(() => quote([{ sku: 'boat', qty: 1 }], env), /Unknown item/);
});



test('the BAD_CONFIG drill fault breaks checkout', () => {
  assert.throws(() => quote([{ sku: 'mug', qty: 1 }], { FAULT: 'BAD_CONFIG' }), /Tax could not be calculated/);
});


test('refunds part of an order, then the rest', () => {
  const o = checkout([{ sku: 'tee', qty: 1 }], env);
  assert.equal(refund(o.id, 1000, env).refunded, 1000);
  assert.equal(refund(o.id, o.total - 1000, env).refunded, o.total);
});

test('the REFUNDS_ERRORS drill fault breaks refunds', () => {
  const o = checkout([{ sku: 'mug', qty: 1 }], env);
  assert.throws(() => refund(o.id, 100, { FAULT: 'REFUNDS_ERRORS' }), /ledger unavailable/);
});

test('will not refund more than was paid', () => {
  const o = checkout([{ sku: 'sticker', qty: 1 }], env);
  assert.throws(() => refund(o.id, o.total + 1, env), /more than what was paid/);
});

test('refunds can be paused with REFUNDS_ENABLED=false, and nothing is refunded while paused', () => {
  const o = checkout([{ sku: 'tee', qty: 1 }], env);
  assert.throws(() => refund(o.id, 100, { ...env, REFUNDS_ENABLED: 'false' }), (e) => e.status === 503 && /paused/.test(e.message));
  assert.equal(refund(o.id, 100, env).refunded, 100);
});

test('pausing refunds does not affect checkout', () => {
  assert.equal(checkout([{ sku: 'mug', qty: 1 }], { ...env, REFUNDS_ENABLED: 'false' }).total, 1296);
});

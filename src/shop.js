import { activeFault } from './faults.js';

const PRICES = { mug: 1200, tee: 2500, sticker: 300 }; // cents

export function config(env = process.env) {
  const fault = activeFault(env);
  const taxRate = fault === 'BAD_CONFIG' ? Number('0,08') : 0.08; // drill: a malformed config value
  return { taxRate, fault };
}

export function quote(items, env) {
  const { taxRate } = config(env);
  if (!Array.isArray(items) || items.length === 0) throw new Error('Cart is empty');
  let subtotal = 0;
  for (const { sku, qty } of items) {
    if (!(sku in PRICES)) throw new Error(`Unknown item: ${sku}`);
    if (!Number.isInteger(qty) || qty < 1) throw new Error(`Bad quantity for ${sku}`);
    subtotal += PRICES[sku] * qty;
  }
  const tax = Math.round(subtotal * taxRate);
  if (!Number.isFinite(tax)) throw new Error('Tax could not be calculated');
  return { subtotal, tax, total: subtotal + tax };
}

const orders = new Map();

export function checkout(items, env) {
  const q = quote(items, env);
  const id = `ord_${orders.size + 1}`;
  orders.set(id, { id, ...q, refunded: 0 });
  return orders.get(id);
}

/** Refunds can be paused without a redeploy: set REFUNDS_ENABLED=false. Checkout keeps working. */
export class RefundsPaused extends Error {
  constructor() { super('Refunds are paused; the request was not applied. Try again later.'); this.status = 503; }
}

export function refundsEnabled(env = process.env) {
  return String(env.REFUNDS_ENABLED ?? 'true').toLowerCase() !== 'false';
}

/** New in 4.2: partial and full refunds. */
export function refund(orderId, amount, env) {
  if (!refundsEnabled(env)) throw new RefundsPaused();
  if (activeFault(env) === 'REFUNDS_ERRORS') throw new Error('Refund ledger unavailable');
  const order = orders.get(orderId);
  if (!order) throw new Error(`No such order: ${orderId}`);
  if (!Number.isInteger(amount) || amount <= 0) throw new Error('Refund must be a positive whole number of cents');
  if (order.refunded + amount > order.total) throw new Error('Refund is more than what was paid');
  order.refunded += amount;
  return order;
}

export function _reset() { orders.clear(); }

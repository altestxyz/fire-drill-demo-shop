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

export function _reset() { orders.clear(); }

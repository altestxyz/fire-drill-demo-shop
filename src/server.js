import { createServer } from 'node:http';
import { checkout, refund } from './shop.js';
import { activeFault } from './faults.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function body(req) {
  let s = '';
  for await (const chunk of req) s += chunk;
  return s ? JSON.parse(s) : {};
}

export const server = createServer(async (req, res) => {
  const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
  try {
    if (req.url === '/health') return send(200, { ok: true, fault: activeFault() });
    if (req.method === 'POST' && req.url === '/checkout') {
      if (activeFault() === 'SLOW_CHECKOUT') await sleep(4000);
      const { items } = await body(req);
      return send(200, checkout(items));
    }
    const m = req.method === 'POST' && req.url?.match(/^\/orders\/([\w-]+)\/refunds$/);
    if (m) {
      const { amount } = await body(req);
      const order = refund(m[1], amount);
      console.log(JSON.stringify({ level: 'info', msg: 'refund', orderId: m[1], amount }));
      return send(200, order);
    }
    send(404, { error: 'Not found' });
  } catch (e) {
    console.error(JSON.stringify({ level: 'error', path: req.url, message: e.message }));
    send(e.status ?? 500, { error: e.message });
  }
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(process.env.PORT ?? 3000, () => console.log('demo shop listening'));
}

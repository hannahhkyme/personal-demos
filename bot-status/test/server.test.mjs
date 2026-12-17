import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:http';
import { createAppServer } from '../server.mjs';

let server;
let base;
before(async () => {
  server = createAppServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('serves the complete app and install assets without dependencies', async () => {
  for (const path of ['/', '/styles.css', '/app.js', '/data.json', '/q1-plan.md', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  }
  const data = await (await fetch(base + '/data.json')).json();
  assert.equal(data.bots.length, 5);
  assert.equal(data.bots.find(bot => bot.id === 'ios').waitingOn, 'Derek Wu');
  assert.match(data.methodology, /does not sync automatically/);
});

test('does not expose source files or allow writes', async () => {
  for (const path of ['/server.mjs', '/package.json', '/.git/config', '/%2e%2e/server.mjs', '/unknown']) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
  const write = await fetch(base + '/data.json', { method: 'POST', body: '{}' });
  assert.equal(write.status, 405);
  assert.equal(write.headers.get('allow'), 'GET, HEAD');
  const head = await fetch(base + '/', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

test('rejects a malformed request target without terminating the server', async () => {
  const status = await new Promise((resolve, reject) => {
    const req = request(base, { path: 'http://[' }, response => {
      response.resume();
      resolve(response.statusCode);
    });
    req.on('error', reject);
    req.end();
  });
  assert.equal(status, 400);
  assert.equal((await fetch(base + '/')).status, 200);
});

test('notification requests use fixed snapshot recipients, require same-origin JSON, and deduplicate', async () => {
  const deliveries = [];
  const notifier = createAppServer({
    notificationUrl: 'https://example.invalid/webhook', notificationSecret: 'test-only-placeholder',
    dispatch: async (url, options) => { deliveries.push({ url, options }); return { ok: true }; }
  }).listen(0, '127.0.0.1');
  await once(notifier, 'listening');
  try {
    const origin = `http://127.0.0.1:${notifier.address().port}`;
    const request = (body, from = origin) => fetch(origin + '/api/notify', { method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    assert.equal((await (await fetch(origin + '/api/notifications')).json()).configured, true);
    assert.equal((await request({ id: 'ios' }, 'https://attacker.invalid')).status, 403);
    assert.equal((await request({ id: 'unknown' })).status, 400);
    const response = await request({ id: 'ios', waitingOn: 'Untrusted recipient', nextAction: 'Do not forward this' });
    assert.equal(response.status, 202);
    assert.match((await response.json()).message, /delivery is pending/);
    assert.equal(deliveries.length, 1);
    const forwarded = JSON.parse(deliveries[0].options.body);
    assert.equal(forwarded.waitingOn, 'Derek Wu');
    assert.match(forwarded.nextAction, /review and merge the mobile parity PRs/);
    assert.equal((await request({ id: 'ios' })).status, 429);
    assert.equal(deliveries.length, 1);
  } finally { notifier.close(); }
});

test('notification setup and delivery failures never report a sent DM', async () => {
  for (const configured of [false, true]) {
    const notifier = createAppServer({ notificationUrl: configured ? 'https://example.invalid' : '', notificationSecret: configured ? 'test-only-placeholder' : '', dispatch: async () => ({ ok: false, status: 403 }) }).listen(0, '127.0.0.1');
    await once(notifier, 'listening');
    try {
      const origin = `http://127.0.0.1:${notifier.address().port}`;
      const response = await fetch(origin + '/api/notify', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ id: 'david' }) });
      assert.equal(response.status, configured ? 502 : 503);
      assert.equal(typeof (await response.json()).error, 'string');
    } finally { notifier.close(); }
  }
});

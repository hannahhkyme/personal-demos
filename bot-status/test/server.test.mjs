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
  for (const path of ['/', '/styles.css', '/app.js', '/data.json', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png']) {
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

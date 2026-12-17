import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/data.json', ['data.json', 'application/json; charset=utf-8']],
  ['/q1-plan.md', ['q1-plan.md', 'text/plain; charset=utf-8']],
  ['/manifest.webmanifest', ['manifest.webmanifest', 'application/manifest+json']],
  ['/icon.svg', ['icon.svg', 'image/svg+xml']],
  ['/icon-192.png', ['icon-192.png', 'image/png']],
  ['/icon-512.png', ['icon-512.png', 'image/png']],
]);

export function createAppServer({ notificationUrl = process.env.BOT_STATUS_NOTIFY_WEBHOOK_URL, notificationSecret = process.env.BOT_STATUS_NOTIFY_WEBHOOK_SECRET, dispatch = fetch } = {}) {
  const cooldowns = new Map();
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'");
    let pathname;
    try {
      pathname = new URL(req.url, 'http://localhost').pathname;
    } catch {
      res.writeHead(400).end('Bad request');
      return;
    }
    if (pathname === '/api/notifications' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ configured: Boolean(notificationUrl && notificationSecret) }));
      return;
    }
    if (pathname === '/api/notify' && req.method === 'POST') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      const allowedOrigins = ['https://bot-status--b6n7mh9d.preview.devinapps.com', `http://${req.headers.host}`];
      if (!allowedOrigins.includes(req.headers.origin) || req.headers['sec-fetch-site'] === 'cross-site' || req.headers['content-type'] !== 'application/json') {
        res.writeHead(403).end(JSON.stringify({ error: 'Please send reminders from the Bot status app.' }));
        return;
      }
      if (!notificationUrl || !notificationSecret) {
        res.writeHead(503).end(JSON.stringify({ error: 'Notifications are not connected yet. Please finish the Chief of Staff automation setup.' }));
        return;
      }
      try {
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 512) {
            res.writeHead(413).end(JSON.stringify({ error: 'Request is too large.' }));
            return;
          }
        }
        let input;
        try { input = JSON.parse(body); } catch {
          res.writeHead(400).end(JSON.stringify({ error: 'Choose a project to notify.' }));
          return;
        }
        const snapshot = JSON.parse(await readFile(new URL('./public/data.json', import.meta.url)));
        const bot = snapshot.bots.find(item => item.id === input?.id);
        if (!bot) {
          res.writeHead(400).end(JSON.stringify({ error: 'Unknown project.' }));
          return;
        }
        if (Date.now() - (cooldowns.get(bot.id) || 0) < 300000) {
          res.writeHead(429, { 'Retry-After': '300' }).end(JSON.stringify({ error: 'A reminder was recently requested for this project. Please wait five minutes before trying again.' }));
          return;
        }
        cooldowns.set(bot.id, Date.now());
        const response = await dispatch(notificationUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Webhook-Secret': notificationSecret },
          body: JSON.stringify({ botId: bot.botId, botName: bot.name, waitingOn: bot.waitingOn, nextAction: bot.nextAction, snapshotAsOf: snapshot.asOf }),
          signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) {
          if (response.status < 500) cooldowns.delete(bot.id);
          res.writeHead(502).end(JSON.stringify({ error: 'The bot did not accept the reminder. Please try again later.' }));
          return;
        }
        res.writeHead(202).end(JSON.stringify({ message: `Reminder requested from Chief of Staff for ${bot.waitingOn}. DM delivery is pending.` }));
      } catch {
        res.writeHead(502).end(JSON.stringify({ error: 'Could not confirm the reminder request. Check Slack before trying again.' }));
      }
      return;
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const asset = assets.get(pathname);
    if (!asset) {
      res.writeHead(404).end('Not found');
      return;
    }
    try {
      const body = await readFile(new URL(`./public/${asset[0]}`, import.meta.url));
      res.writeHead(200, { 'Content-Type': asset[1], 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(500).end('Unable to load this page. Please try again.');
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createAppServer().listen(port, '0.0.0.0', () => {
    console.log(`Bot status is listening on port ${port}`);
  });
}

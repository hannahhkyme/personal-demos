# Bot status

A small, dependency-free Devin App showing Hannah’s five bots, estimated project progress, and who each project is waiting on. Uses the blue workbench style, system fonts, and semantic HTML; no third-party scripts or analytics.

## Run

Requires Node.js 20 or later. There are no dependencies to install or build steps.

```sh
cd bot-status
npm start
```

The production HTTP server binds to `0.0.0.0:3000`. Set `PORT` to use another port. Run `npm test` for HTTP smoke and access-boundary checks.

## Data and trust

`public/data.json` is a **saved snapshot**, transcribed from the supplied Chief of Staff chart on 17 December 2026. Percentages are estimates, not measured task-completion metrics. The app does not poll bots or GitHub. The owner for iOS Engineer is **Derek Wu**, per Hannah’s correction. Next-step text condenses the pending work from that snapshot; it is not a new assignment or an action executed by the app.

To refresh it, verify the source, edit `public/data.json` (including `asOf`), commit, and redeploy under the same Devin App name. Do not imply live data by updating only the timestamp. Only display preferences (owner filter, sorting, and expanded project IDs) are kept in local browser storage; no project data is written to a database or browser storage. If storage is unavailable, the dashboard works without remembering preferences.

## Q1 planning view

Open `/?view=plan` for the proposed Q1 2027 roadmap, parity-gated migration squad, success measures, Product-alignment evidence, and research limitations. The original supplied brief is downloadable as `/q1-plan.md`. This is a dated recommendation, not an approved commitment or live task tracker. The default Bot status view and its saved snapshot and Notify controls are unchanged.

## Notify

Each row names its waiting owner and has a **Notify** button. The server forwards only the selected project's fixed snapshot fields to the Chief of Staff incoming-webhook automation; the browser cannot choose an arbitrary recipient or message. Chief of Staff checks Slack access and sends the DM. The UI reports **requested / delivery pending**, never a confirmed DM. The request may refer to an old snapshot, which is included in the bot's instructions.

Configure `BOT_STATUS_NOTIFY_WEBHOOK_URL` and `BOT_STATUS_NOTIFY_WEBHOOK_SECRET` on the production process. Neither is sent to the browser or checked into git. Until configured, buttons are disabled and clearly say setup is pending. Derek's DM permission is controlled by the bot's Slack settings, not bypassed by this app. Requests require same-origin JSON and are limited to one per project per five minutes (the in-memory cooldown resets on process restart); the automation also rate-limits incoming requests. A transport timeout is ambiguous, so check Slack before retrying.

## Deployment

Deploy the committed `bot-status` directory with `deploy_devin_app`, using `npm start` and the server port. The authenticating Devin Apps proxy controls who can open the app; no API credentials are shipped to the browser. Link the manifest with credentials because the proxy requires sign-in. No service worker is registered (Devin Apps blocks them); home-screen use requires connectivity. Do not expose the bare Node port publicly.

This session owns the production process. Sleeping is supported; archiving or ending the managing session takes the app offline until restored or deployed from another session. Use a fresh port for each deploy and retire the old server only after traffic has switched.

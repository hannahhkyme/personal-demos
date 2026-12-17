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

To refresh it, verify the source, edit `public/data.json` (including `asOf`), commit, and redeploy under the same Devin App name. Do not imply live data by updating only the timestamp. No app data is written to a database or browser storage.

## Hosting

Deploy the committed `bot-status` directory with `deploy_devin_app`, using `npm start` and the server port. The authenticating Devin Apps proxy controls who can open the app; no API credentials are shipped to the browser. Link the manifest with credentials because the proxy requires sign-in. No service worker is registered (Devin Apps blocks them); home-screen use requires connectivity. Do not expose the bare Node port publicly.

This session owns the production process. Sleeping is supported; archiving or ending the managing session takes the app offline until restored or deployed from another session. Use a fresh port for each deploy and retire the old server only after traffic has switched.

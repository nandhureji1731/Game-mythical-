# Guardians of Aetheria • V3 Complete Edition 3.9

## Update your existing Cloudflare site

The project is in C:\Users\nandh\Documents\game. The Worker name in wrangler.jsonc is **aged-star-6d8a**, taken from your dashboard screenshot. The game remains free for players. The first full deployment adds optional online services to the same Worker. The code has not been built, run, tested or published. Treat any existing release or dist folder as old output.

### 1. Protect your current version

- On the current site, use **Save slots & transfer → Export** for each occupied slot. Ask returning players to do the same. Keep using the same web address and browser. An installed app may have separate storage.
- In Cloudflare, open Workers & Pages → aged-star-6d8a. Record the current deployment ID, domain and settings. Preserve your working 3.1 source and a copy of the old release folder outside the project before rebuilding.
- Compare the live Worker name, routes and bindings with wrangler.jsonc. The supplied configuration assumes the workers.dev address and a previously static Worker. Carry over any custom routes, bindings or migrations you’ve since added. The keep-vars flag only covers variables. Keep the League class, LEAGUE binding and league-v1 migration for future releases.

### 2. Build in VS Code

Install [Node.js 24 LTS with npm](https://nodejs.org/) if npm.cmd or npx.cmd is missing. Close all VS Code windows and reopen the project after installation. No global pnpm is required when npm is available. Open Terminal → New Terminal → PowerShell.

```powershell
Set-Location 'C:\Users\nandh\Documents\game'
.\Build-Website.cmd
```

Wait for **Website ready**. The command prepares release/ with the client, icons and offline cache inventory. If preparation fails, stop and fix the error before uploading. The equivalent npm commands are npm.cmd install followed by npm.cmd run website.

### 3. Try the combined site locally

For the full game with a local league database, use [Wrangler](https://developers.cloudflare.com/workers/wrangler/install-and-update/) after building.

```powershell
npx.cmd wrangler@4 dev --config wrangler.jsonc
```

Open the address printed in the terminal. Local Worker data is separate from production. Try a spare slot and a second browser profile before replacing the live game. Press Ctrl+C when done. Start-Game.cmd and Vite alone serve guest gameplay without the online API.

### 4. Sign in to the account that owns the current Worker

```powershell
npx.cmd wrangler@4 login
npx.cmd wrangler@4 whoami
```

Approve the browser login and compare the account with your existing dashboard. If more than one account is listed, select the original account when prompted or set $env:CLOUDFLARE_ACCOUNT_ID in this PowerShell session to the correct account ID. [Cloudflare sign-in commands](https://developers.cloudflare.com/workers/wrangler/commands/general/)

### 5. Publish the full edition

Run this from the same project folder after a successful build. This updates production.

```powershell
npx.cmd wrangler@4 deploy --config wrangler.jsonc --keep-vars
```

Read the deployment summary. Stop if it targets another account or Worker, suggests creating another site or removes configuration you need. The first migration creates the SQLite-backed League class. [Cloudflare Durable Object migrations](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/) Wrangler bundles worker.js and serves the release directory via the ASSETS binding. Requests to /api/league go to the game service. Keep using the existing Worker’s Visit link. See [deploy options](https://developers.cloudflare.com/workers/wrangler/commands/workers/) and [asset routing](https://developers.cloudflare.com/workers/static-assets/binding/).

For **guest play only** on the original static host, build first and use Workers & Pages → aged-star-6d8a → New deployment to upload the fresh release folder if that option is available. index.html must be at the upload root. This leaves Linked journeys unavailable. Once the online service is active, keep deploying the combined configuration with Wrangler. Never upload the project, source ZIP, node_modules or private save files as static assets.

### 6. Confirm the update

1. Open Visit in a private browser window. Look for **V3 COMPLETE · 3.9**, 500 entries in the gallery and ten pages per regional field guide.
2. On a previously installed copy, connect to the internet, open the site, let the update download, close every tab and installed game window, then reopen. The new service worker waits for old windows to close. Avoid clearing site data, which can erase saves.
3. Try movement, battle, capture, a 3.1 save import into a spare slot, save and reload, and offline reopening. Try touch controls in landscape. Compare Low and High before turning on Cinematic or Photoreal.
4. In two different browser profiles create test accounts. Upload disposable journeys, exchange public friend codes, travel together, trade a reserve and refresh both accounts. Verify a stale upload prompts for an explicit choice. Check the raid and private score setting.
5. If something fails, retain the exported saves. Check Cloudflare’s [rollback restrictions](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) before relying on a previous deployment. Durable Object migrations can prevent a direct rollback. To restore an older client after a migration, preserve the deployed Worker code and migration history and redeploy with the known working static assets. An older game may reject newer saves. Use pre-update exports for recovery.

## What changed in the combined release

| Milestone | Included in source |
| --- | --- |
| 3.2 | 150 additional species, three new habitat markers per chapter, 100 species per region. Existing IDs stay in place. |
| 3.3 | Adventure or India time, four seasons, simulated storms, wet ground, growing snow cover, wildlife routines, currents and impact motion. |
| 3.4 | Three travelling eggs, trait inheritance and season-dependent awakenings. |
| 3.5 | Optional key-based accounts, cloud snapshots, mutual friends, shared travel, offers and an opt-in top ten. |
| 3.6 | Tara and the Collector, an opening choice, chapter challenges and camera introductions. |
| 3.7 | Eight badges, two elite matches and one championship per region. |
| 3.8 | Temple and cargo relic encounters, plus a shared daily online guardian. |
| 3.9 | Eastern strait, sailing, diving, island treasure, and flying courses through Past, Present and the Echo realm. |

Open the [player guide](public/player-guide.html) or use Website → Guide. In the valley press G or tap Atlas. The 50 chapters remain the main route. Rival, league and relic encounters are additional challenges within those chapters. Flight through time is a separate course in each chapter. There is no world-wide timeline rewrite or V4 campaign.

## Operating limits

- The three local slots remain available without accounts. New fields are initialized when a compatible older save loads. Each cloud account stores a single manual snapshot of roughly 500 KB maximum. A download, accepted trade or reward claim can replace the selected local slot. Keep JSON backups.
- The private key controls the account and is stored for the browser session. The service stores a digest of the key, a public code, uploaded game data including nicknames, contacts, offers, raid participation, score preferences and the last shared in-game position. It uses a hash of the connecting address to limit account creation. Expired counters are pruned on subsequent registrations. Players can sign out or delete the online account. Sign-out leaves the remote snapshot intact.
- Travel together polls about every 1.5 seconds during exploration. It shows up to five mutual friends in the same chapter. Battles and world changes remain local. The raid combines individual damage over a UTC day. Imported saves are trusted for progress, so trading and scores are for casual play and can be manipulated.
- The service uses one shared Durable Object. Start with a small audience and monitor requests and SQLite use in the Cloudflare dashboard. The [Durable Objects pricing and limits](https://developers.cloudflare.com/durable-objects/platform/pricing/) apply even when players pay nothing. Review abuse protection and data handling before a large public launch. No capacity, uptime or zero hosting cost is guaranteed.
- All visuals use code-generated models and materials. The roster shares twelve body families. Photoreal is a preset name, with internal resolution up to 2×. Cinematic targets 1.5×. Dynamic resolution, screen limits and GPU limits apply. Water, snow, wind, terrain contact and creature motion use real-time approximations. The India clock follows IST with simulated conditions, without a live weather feed.

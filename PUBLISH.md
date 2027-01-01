# Current host · V4 Complete Edition 4.9

For **aged-star-6d8a** use [Update the existing Worker](UPDATE-V4.md). The combined deployment includes a browser client and a Worker with a SQLite Durable Object. The older instructions below cover static hosting of the guest game only. They omit online services.

# Publish Guardians of Aetheria 3.0

The game is a static website and an installable progressive web app. Public play needs a compatible WebGL 2 browser, WebAssembly and sufficient graphics memory. There is no account server, subscription, multiplayer or cloud synchronization.

## 1. Prepare the upload on Windows

Open the folder containing package.json in VS Code. In Terminal → New Terminal, use PowerShell.

```powershell
.\Build-Website.cmd
```

The script looks for the installed Node runtime, installs missing packages if needed and prepares the **release** folder. Internet access is needed for installation. If the runtime is missing, install [Node.js 24 LTS](https://nodejs.org/), reopen VS Code and try again. The equivalent npm commands are below.

```powershell
npm.cmd install
npm.cmd run website
```

Both options regenerate release. Keep personal files outside that folder. If any step fails, stop before uploading. Only publish **release** after the success message. The folder includes index.html, assets, the web app manifest, icons, sw.js, cache headers and license notices. Keep the source ZIP, saves, node_modules and old dist folder private.

## 2. Preview locally

With npm installed, run `npm.cmd run preview:website`. Open the localhost address from the terminal. Use Ctrl+C to stop. For everyday development use `.\Start-Game.cmd`. The development server skips offline registration.

- Try Play now, walk with the arrows, open a battle and save in an empty slot. Refresh and choose Continue journey.
- On a touch device, drag the joystick, swipe to look and test Use, Jump, Battle and Attack. Hold the stick at the rim to sprint. Use Menu → Settings for fullscreen, graphics and Battery Saver.
- Export a journey and import the file into another empty slot. Verify party, chapter and inventory.
- Wait for the Install app panel to report offline readiness. Close and reopen the browser offline. Browser storage may be evicted, so keep a backup of important saves.

## 3. Publish for free with Cloudflare Pages

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/). Choose the free plan for this static project.
2. Open **Workers & Pages → Create application → Get started → Drag and drop your files**. Choose Pages if prompted.
3. Pick an available project name such as `guardians-of-aetheria`. Drag the **release folder** into the upload area. The root of the uploaded site should contain index.html.
4. Choose **Deploy site** or **Save and Deploy**. Open the actual HTTPS address shown by Cloudflare. Share that production address after checking it on desktop and mobile.
5. For updates, rebuild, select the same project, choose **Create deployment → Production** and upload the new release folder. Keep the same production address for saves. Close all open game tabs and installed app windows after the update downloads, then reopen.

Direct Upload projects cannot be switched to Git integration later. If you prefer automated Git deployments, start with a Git-integrated Pages project instead. Use `npm run website` and output directory `release`. The packager checks the 25 MiB per-file limit. See [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) and [static request pricing](https://developers.cloudflare.com/pages/functions/pricing/).

## 4. Install and transfer saves

Open the production URL online. Choose Install app. On Android and compatible desktop browsers, use Install now when offered or the browser install menu. On iPhone and iPad use Safari → Share → Add to Home Screen and enable Open as Web App if shown. Open the installed app once online and check offline readiness there. Installation support depends on the browser. This release does not produce a native APK, iOS package or store listing.

To move an existing local 2.1 save, launch 3.0 at the original local address in the same browser profile. Use **Save slots & transfer → Slot 01 → Export**. In the destination browser or installed app, open **Save slots & transfer → Import**, choose the JSON file, confirm the destination and select Continue journey. Imported saves replace the chosen slot only after confirmation. The file contains progress and companion names. Keep it private. Saves are local to the browser and origin. Clearing site data may erase them.

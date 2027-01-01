# Update Guardians of Aetheria on aged-star-6d8a

The public game uses the Cloudflare Worker **aged-star-6d8a**. Keep this Worker, its domain and its existing static upload workflow. The older Pages setup steps apply only to a separate, new site.

## Before uploading

1. Open the existing public game. Select **Save slots & transfer** and export every occupied slot. Keep these files separate from the project. Ask anyone you share the game with to do the same. Each device owns its saves.
2. Keep Aetheria-3.0-source.zip, and note the current deployment under **Workers & Pages → aged-star-6d8a → Deployments**. The 3.1 source ZIP contains development files and must stay private.
3. Open the same game folder in VS Code. Use **Terminal → New Terminal** and run the following PowerShell commands.

```powershell
Set-Location 'C:\Users\nandh\Documents\game'
.\Build-Website.cmd
```

The script replaces the generated release directory. Move any personal files out of that folder beforehand. Wait for the successful upload instruction. If compilation fails, keep the current deployment and correct the error before uploading. The existing release folder may still contain 3.0.

4. To preview the website locally with npm, run `npm.cmd run preview:website`. Open the printed localhost address. If npm is unavailable but the launcher works, use `.\Start-Game.cmd` for a development preview. Offline installation requires a production build. Check the homepage says **VERSION 3.1**. Verify movement, a spare imported save, the new gallery, touch controls and a battle. Close the preview with Ctrl+C.

## Replace the live site

1. Sign in to [Cloudflare](https://dash.cloudflare.com/). Under **Workers & Pages**, open **aged-star-6d8a** and keep **Production** selected.
2. Click **New deployment** beside **Visit**. Choose the static asset upload option. Upload the complete, freshly built **release** folder. Confirm index.html, sw.js, the manifest, icons and assets are at the deployment root. Do not upload the project directory, JSON journey backups or a source ZIP.
3. Confirm the target Worker and deploy. Use **Visit** to open the existing workers.dev address. Check the version in a private window, then in your usual browser. Keep the same public link.
4. For an installed app, open it online, allow the new files to download, close all game tabs and installed windows, and reopen. A 3.0 client might only show the update status under Install app. Avoid clearing site data because that can erase saves.

## Rollback

If necessary, go to **Deployments**, find the previous working version and select **… → Rollback**. See [Cloudflare’s rollback instructions](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/). Reopen all clients after the previous release downloads. Rolling back the host does not restore browser saves. A 3.0 client cannot read a slot with IDs 300–349. Keep both the original and updated exports and avoid overwriting a slot that appears empty after rollback.

## Living World quick guide

- **V / Ride** uses the current leader. Winged species fly at a fixed height, aquatic species swim and others run. Use V again to dismount. Open the field guide to see each travel mode.
- **M / Map** shows the expanded southern meadow and the far riverbank. Marker 13 has the new chapter species. The last two arrivals per region have night or weather restrictions. Marker 14 has a legendary during regional weather. Use the sanctuary to advance to the next weather event, then cross the bridge.
- **L / Profile & rewards** opens titles, statistics, wardrobe, daily chest, rotating challenge and workshop. Daily rewards use the device date in UTC. Two prowler defeats give ore and three successful catches give a pearl. Visit the market to trade or accept the village request.
- Visit the western cave and enter the temple. Step onto the seals in gem order and use E or Use. Jump the moving wards. Collect the altar reward once per chapter.
- **Sanctuary → Visit meadow** shows roaming companions in groups of five or eight depending on graphics quality. Feed them with E or Use. Esc or Menu changes groups or exits. Your six active party slots stay separate.
- **Creatures → New arrivals** opens the new collection. Save wallpaper exports the current game view as a PNG. The homepage also includes a landscape download and update history.
- Gameplay remains single-player. Profiles, achievements and inventory stay local. Online accounts, cloud synchronization, trading and multiplayer are future work.

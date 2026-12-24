# IVY Browser 0.6.0

Electron/Chromium browser shell for Windows 10/11 x64.

## IVY full browser feature set
- Clover-inspired browser chrome and interactive panels, configurable shapes and animated outlines.
- Seven themes, custom wallpapers, six clock styles, timezone clock, focus timer, weekly calendar and memo.
- Search engine selection, session restore, safe background-tab parking, bookmark pin rail and draggable shortcuts.
- Expanded network shield using an attributed EasyList/RU AdList exact-domain subset; see `filters/NOTICE.md`.
- Download pause/resume, per-tab context actions, and keyboard navigation.

## 0.5.0
- Added in-app update check, download progress, and restart-to-install controls powered by electron-updater.
- Added GitHub Releases publishing on version tags (`v*`) for the NSIS installer and updater metadata.
- Added IVY update center in Settings and clearer installer metadata.

## 0.4.0
- Added manual, origin-matched password autofill from the encrypted local vault. Filling is user-triggered and never submits forms.
- Added Chrome browsing-history import from a copied Chrome `History` SQLite database using sql.js; imports are stored locally in the OS-encrypted user-data vault.

## 0.3.0
- Refined UI animations: tab transitions, hover/press feedback, animated home cards and subtle ambient glow.
- Screenshot-inspired clock/date dock in the bottom-left corner of the start page.
- Clock options: four visual styles, visibility, date, seconds, 12/24-hour format.
- Optional manually configured HTTP, HTTPS or SOCKS5 proxy for the browser session. IVY does not supply a proxy service; enter only a trusted provider's endpoint.
- Appearance preferences persist locally.

## 0.3.0\n- Mountain sunset wallpaper is now the default start-page background.\n- Added staggered start-page and interaction animations with reduced-motion support.\n- Added Chrome bookmark import from the Chrome Bookmarks JSON file.\n- Added Chrome password CSV import into an OS-encrypted local vault using Electron safeStorage, with a local list of saved logins and a copy-password action. Automatic form filling is not implemented yet.\n\n## Windows installer
The Windows build produces two files:
- `IVY-Browser-<version>-setup.exe` — recommended interactive NSIS installer. It lets the user choose the install folder and creates Start Menu and Desktop shortcuts.
- `IVY-Browser-<version>-portable.exe` — portable build that does not run the installer.

The installer is per-user by default and does not require administrator rights. It supports changing the installation directory. The installer is currently unsigned; Windows SmartScreen may show a warning until the application is code-signed and has established reputation.

## Build
```powershell
npm install
npm run dist:win
```
Windows artifacts are created in `release/`.

## GitHub Actions
Push to `main` or manually run the `IVY Windows Build` workflow. Download `IVY-Installer` for the setup program or `IVY-Portable` for the portable executable from the workflow run's Artifacts section.

## Notes
The proxy setting only configures a proxy endpoint supplied by the user. It does not guarantee access to every blocked service; availability depends on the proxy provider, network policy, and target service. VPN, tracker blocking, password synchronization, and Chrome Web Store support are not implemented yet.


## Publishing an auto-update release
1. Update the version in `package.json`.
2. Commit and push to `main`.
3. Create and push a matching version tag, for example `v0.5.0`.
4. GitHub Actions builds the Windows NSIS installer and publishes the installer, `latest.yml`, and blockmaps to the GitHub Release.
5. Installed NSIS builds can check, download, and install later releases from Settings. The portable build is not configured for in-app replacement updates.

# NEXUS Browser 0.4.0

Electron/Chromium browser shell for Windows 10/11 x64.

## 0.4.0
- Added manual, origin-matched password autofill from the encrypted local vault. Filling is user-triggered and never submits forms.
- Added Chrome browsing-history import from a copied Chrome `History` SQLite database using sql.js; imports are stored locally in the OS-encrypted user-data vault.

## 0.3.0
- Refined UI animations: tab transitions, hover/press feedback, animated home cards and subtle ambient glow.
- Screenshot-inspired clock/date dock in the bottom-left corner of the start page.
- Clock options: four visual styles, visibility, date, seconds, 12/24-hour format.
- Optional manually configured HTTP, HTTPS or SOCKS5 proxy for the browser session. NEXUS does not supply a proxy service; enter only a trusted provider's endpoint.
- Appearance preferences persist locally.

## 0.3.0\n- Mountain sunset wallpaper is now the default start-page background.\n- Added staggered start-page and interaction animations with reduced-motion support.\n- Added Chrome bookmark import from the Chrome Bookmarks JSON file.\n- Added Chrome password CSV import into an OS-encrypted local vault using Electron safeStorage, with a local list of saved logins and a copy-password action. Automatic form filling is not implemented yet.\n\n## Windows installer
The Windows build produces two files:
- `NEXUS-Browser-<version>-setup.exe` — recommended interactive NSIS installer. It lets the user choose the install folder and creates Start Menu and Desktop shortcuts.
- `NEXUS-Browser-<version>-portable.exe` — portable build that does not run the installer.

The installer is per-user by default and does not require administrator rights. It supports changing the installation directory. The installer is currently unsigned; Windows SmartScreen may show a warning until the application is code-signed and has established reputation.

## Build
```powershell
npm install
npm run dist:win
```
Windows artifacts are created in `release/`.

## GitHub Actions
Push to `main` or manually run the `NEXUS Windows Build` workflow. Download `NEXUS-Installer` for the setup program or `NEXUS-Portable` for the portable executable from the workflow run's Artifacts section.

## Notes
The proxy setting only configures a proxy endpoint supplied by the user. It does not guarantee access to every blocked service; availability depends on the proxy provider, network policy, and target service. VPN, tracker blocking, password synchronization, and Chrome Web Store support are not implemented yet.

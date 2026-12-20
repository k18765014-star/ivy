# NEXUS Browser 0.2.1

Electron/Chromium browser shell for Windows 10/11 x64.

## 0.2.1
- Refined UI animations: tab transitions, hover/press feedback, animated home cards and subtle ambient glow.
- Screenshot-inspired clock/date dock in the bottom-left corner of the start page.
- Clock options: four visual styles, visibility, date, seconds, 12/24-hour format.
- Optional manually configured HTTP, HTTPS or SOCKS5 proxy for the browser session. NEXUS does not supply a proxy service; enter only a trusted provider's endpoint.
- Appearance preferences persist locally.

## Build
```powershell
npm install
npm run dist:win
```
Windows artifacts are created in `release/`.

## GitHub Actions
Push the project files to the repository and run the `NEXUS Windows Build` workflow. Download `NEXUS-Browser-0.2.0-Windows` from the workflow run's Artifacts section.

## Notes
The proxy setting only configures a proxy endpoint supplied by the user. It does not guarantee access to every blocked service; availability depends on the proxy provider, network policy, and target service. VPN, tracker blocking, password manager, sync, and Chrome Web Store support are not implemented yet.

# IVY network bypass components

The optional Windows network bypass uses the upstream [zapret-win-bundle](https://github.com/bol-van/zapret-win-bundle), pinned in the Windows workflow to commit `12ca9245f2bac518ad412268e1387698f12e89d5`.

The bundle is downloaded from the upstream repository during the Windows build and installed under `zapret/`. Its upstream README and source files are included in the installed bundle. The upstream project explicitly describes its example presets as examples, not guaranteed working configurations.

IVY's experimental profile targets YouTube and SoundCloud hostnames. It requires Windows x64, WinDivert and an administrator approval prompt. The feature is off by default. DPI behaviour depends on the ISP and network; IVY cannot guarantee that this profile works on every Rostelecom line. WinDivert may trigger security software warnings or conflict with other packet-filtering software.

Upstream project and licensing: https://github.com/bol-van/zapret-win-bundle

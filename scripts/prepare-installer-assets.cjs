const sharp = require('sharp');
const bmp = require('bmp-js');
const pngToIco = require('png-to-ico');
const fs = require('fs');
const path = require('path');

(async () => {
  const dir = path.join(__dirname, '..', 'build');
  fs.mkdirSync(dir, { recursive: true });

  // IVY tree emblem: a clean botanical mark used by the app and Windows installer.
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
<defs><linearGradient id="leaf" x1="20" y1="10" x2="105" y2="116" gradientUnits="userSpaceOnUse"><stop stop-color="#b9f18a"/><stop offset=".48" stop-color="#57c779"/><stop offset="1" stop-color="#16875f"/></linearGradient><linearGradient id="trunk" x1="52" y1="35" x2="76" y2="120" gradientUnits="userSpaceOnUse"><stop stop-color="#d5b17b"/><stop offset="1" stop-color="#8a593b"/></linearGradient></defs>
<path d="M63 113C58 91 69 75 62 57C57 43 63 28 65 16" stroke="url(#trunk)" stroke-width="8" stroke-linecap="round"/>
<path d="M63 72C47 66 36 53 27 38M65 61C82 53 91 40 99 26M62 88C44 84 32 78 20 66M67 82C85 77 99 66 109 52" stroke="url(#trunk)" stroke-width="5" stroke-linecap="round"/>
<g fill="url(#leaf)" stroke="#d4ffba" stroke-opacity=".38" stroke-width="1.2">
<path d="M24 39C7 37 8 19 24 12C41 14 43 31 24 39Z"/><path d="M42 56C25 57 20 42 32 31C49 32 54 46 42 56Z"/>
<path d="M99 28C84 25 83 9 98 4C114 9 115 23 99 28Z"/><path d="M83 51C68 49 67 34 80 26C96 31 98 44 83 51Z"/>
<path d="M20 68C4 70 0 55 12 45C29 47 33 60 20 68Z"/><path d="M108 54C94 52 92 38 104 30C120 34 122 47 108 54Z"/>
<path d="M37 88C21 91 15 77 26 66C43 67 49 80 37 88Z"/><path d="M91 78C78 76 76 62 89 55C104 59 105 72 91 78Z"/>
</g><path d="M40 118Q64 109 88 118" stroke="#8a593b" stroke-width="5" stroke-linecap="round"/>
</svg>`);

  const sidebar = await sharp(svg).resize(164, 314, { fit: 'contain', background: '#171717' })
    .flatten({ background: '#171717' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(dir, 'nexus-sidebar.bmp'),
    bmp.encode({ data: sidebar.data, width: sidebar.info.width, height: sidebar.info.height }).data);

  const iconPng = path.join(dir, 'nexus-icon.png');
  await sharp(svg).resize(256, 256).png().toFile(iconPng);
  fs.writeFileSync(path.join(dir, 'nexus.ico'), await pngToIco(iconPng));

  const header = await sharp(svg).resize(150, 57, { fit: 'contain', background: '#171717' })
    .flatten({ background: '#171717' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(dir, 'nexus-header.bmp'),
    bmp.encode({ data: header.data, width: header.info.width, height: header.info.height }).data);

  console.log('Prepared IVY tree artwork and application icon.');
})().catch(error => { console.error(error); process.exit(1); });

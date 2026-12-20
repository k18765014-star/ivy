const sharp = require('sharp');
const bmp = require('bmp-js');
const fs = require('fs');
const path = require('path');
(async () => {
  const dir = path.join(__dirname, '..', 'build');
  fs.mkdirSync(dir, { recursive: true });
  const svg = fs.readFileSync(path.join(dir, 'nexus-installer.svg'));
  const { data, info } = await sharp(svg)
    .resize(164, 314, { fit: 'cover' })
    .flatten({ background: '#17213b' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const bitmap = bmp.encode({ data, width: info.width, height: info.height });
  fs.writeFileSync(path.join(dir, 'nexus-sidebar.bmp'), bitmap.data);
  console.log('Prepared NEXUS installer artwork.');
})().catch(error => { console.error(error); process.exit(1); });

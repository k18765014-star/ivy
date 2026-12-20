const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
(async () => {
  const dir = path.join(__dirname, '..', 'build');
  fs.mkdirSync(dir, { recursive: true });
  const svg = fs.readFileSync(path.join(dir, 'nexus-installer.svg'));
  await sharp(svg).resize(164, 314, { fit: 'cover' }).flatten({ background: '#17213b' }).bmp().toFile(path.join(dir, 'nexus-sidebar.bmp'));
  console.log('Prepared NEXUS installer artwork.');
})().catch(error => { console.error(error); process.exit(1); });

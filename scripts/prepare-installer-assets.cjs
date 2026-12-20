const sharp = require('sharp');
const bmp = require('bmp-js');
const pngToIco = require('png-to-ico');
const fs = require('fs');
const path = require('path');
(async () => {
  const root = path.join(__dirname, '..');
  const dir = path.join(root, 'build');
  fs.mkdirSync(dir, { recursive: true });
  const svg = fs.readFileSync(path.join(dir, 'nexus-installer.svg'));
  const sidebar = await sharp(svg).resize(164, 314, { fit: 'cover' })
    .flatten({ background: '#17213b' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(dir, 'nexus-sidebar.bmp'),
    bmp.encode({ data: sidebar.data, width: sidebar.info.width, height: sidebar.info.height }).data);
  const mark = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#f8b77c"/><stop offset="1" stop-color="#8b5a85"/></linearGradient></defs><rect width="256" height="256" rx="56" fill="#121b33"/><path d="M28 178 88 91l35 47 43-65 62 105v34H28Z" fill="url(#g)"/><path d="M78 187V68h25l50 71V68h25v119h-24l-51-72v72Z" fill="#fff"/></svg>');
  const iconPng = path.join(dir, 'nexus-icon.png');
  await sharp(mark).resize(256,256).png().toFile(iconPng);
  fs.writeFileSync(path.join(dir, 'nexus.ico'), await pngToIco(iconPng));
  const header = await sharp(mark).resize(150,57,{fit:'contain',background:'#121b33'}).flatten({background:'#121b33'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  fs.writeFileSync(path.join(dir, 'nexus-header.bmp'), bmp.encode({data:header.data,width:header.info.width,height:header.info.height}).data);
  console.log('Prepared NEXUS sidebar, header and application icon.');
})().catch(error => { console.error(error); process.exit(1); });

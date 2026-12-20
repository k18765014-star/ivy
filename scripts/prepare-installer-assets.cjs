const sharp = require('sharp');
const bmp = require('bmp-js');
const pngToIco = require('png-to-ico');
const fs = require('fs');
const path = require('path');
(async () => {
  const root = path.join(__dirname, '..');
  const dir = path.join(root, 'build');
  fs.mkdirSync(dir, { recursive: true });
  const svg = fs.readFileSync(path.join(dir, 'sakura-installer.svg'));
  const sidebar = await sharp(svg).resize(164, 314, { fit: 'cover' })
    .flatten({ background: '#17213b' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(dir, 'sakura-sidebar.bmp'),
    bmp.encode({ data: sidebar.data, width: sidebar.info.width, height: sidebar.info.height }).data);
  const mark = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".25" stop-color="#e99fbd"/><stop offset=".5" stop-color="#f7fbff"/><stop offset=".78" stop-color="#a85e83"/><stop offset="1" stop-color="#dce6f2"/></linearGradient><linearGradient id="b" x2="1" y2="1"><stop stop-color="#f4c9da"/><stop offset="1" stop-color="#68445c"/></linearGradient></defs><rect width="256" height="256" rx="58" fill="url(#b)"/><rect x="8" y="8" width="240" height="240" rx="52" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2"/><path d="M56 190V66h29l86 82V66h29v124h-28L85 108v82Z" fill="url(#g)"/><path d="M30 46Q128 4 226 46" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round"/></svg>');
  const iconPng = path.join(dir, 'sakura-icon.png');
  await sharp(mark).resize(256,256).png().toFile(iconPng);
  fs.writeFileSync(path.join(dir, 'sakura.ico'), await pngToIco(iconPng));
  const header = await sharp(mark).resize(150,57,{fit:'contain',background:'#f2c8d9'}).flatten({background:'#e7b5ca'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  fs.writeFileSync(path.join(dir, 'sakura-header.bmp'), bmp.encode({data:header.data,width:header.info.width,height:header.info.height}).data);
  console.log('Prepared SAKURA sidebar, header and application icon.');
})().catch(error => { console.error(error); process.exit(1); });

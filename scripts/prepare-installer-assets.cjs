const sharp = require('sharp');
const bmp = require('bmp-js');
const pngToIco = require('png-to-ico');
const fs = require('fs');
const path = require('path');

(async () => {
  const dir = path.join(__dirname, '..', 'build');
  fs.mkdirSync(dir, { recursive: true });

  // Self-contained HARAKIRI emblem: no missing external artwork is required
  // for the Windows build. The supplied project tree artwork can replace it later.
  const svg = Buffer.from(`
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop stop-color="#f2f2f2"/><stop offset="1" stop-color="#c9c9c9"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="72" fill="url(#bg)"/>
      <g fill="#090909" stroke="#090909" stroke-linecap="round" stroke-linejoin="round">
        <path stroke-width="28" d="M253 420 C235 355 260 305 248 251 C238 196 257 145 252 92"/>
        <path stroke-width="18" d="M249 285 C205 248 171 217 125 193 M250 248 C294 212 331 178 370 132 M249 208 C211 174 194 137 185 92 M256 181 C292 148 310 111 319 75"/>
        <path stroke-width="14" d="M177 229 L130 229 L92 202 M207 250 L176 282 L132 289 M300 210 L346 218 L389 197 M292 161 L333 137 L348 99 M198 169 L157 151 L126 116 M305 146 L348 150 L383 127"/>
        <path stroke-width="10" d="M128 193 L105 161 L78 150 M132 289 L103 315 L75 313 M370 132 L396 101 L414 71 M346 218 L386 245 L420 241 M185 92 L166 61 L170 35 M319 75 L343 49 L344 25"/>
      </g>
      <g fill="#b10f1b">
        <path d="M246 258 C237 300 257 332 249 365 C245 384 267 397 266 422 C265 435 246 437 243 421 C240 387 221 374 226 342 C231 311 217 284 225 257Z"/>
        <path d="M364 172 C349 190 342 208 323 219 C308 228 300 242 294 257 C286 231 299 211 317 198 C337 184 343 168 364 172Z"/>
        <path d="M115 315 C102 328 101 344 96 365 C91 348 89 329 101 315Z"/>
        <path d="M401 267 C393 282 395 299 389 315 C381 296 383 279 401 267Z"/>
      </g>
      <path d="M92 450 Q256 420 420 450" fill="none" stroke="#090909" stroke-width="18" stroke-linecap="round"/>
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
  fs.writeFileSync(path.join(dir, 'sakura-header.bmp'),
    bmp.encode({ data: header.data, width: header.info.width, height: header.info.height }).data);

  console.log('Prepared HARAKIRI installer artwork and application icon.');
})().catch(error => { console.error(error); process.exit(1); });

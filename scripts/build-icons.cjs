// Draws the app icons and favicon from the logo's paths: node scripts/build-icons.cjs src/components/logo-paths.ts public/icons
const { chromium } = require('playwright');
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const pick = (name) => src.match(new RegExp(`${name}[^]*?viewBox: '([^']+)'[^]*?d: '([^']+)'`));
const kana = [...src.matchAll(/kana: '(.)', romaji: '[a-z]+', viewBox: '([^']+)', d: '([^']+)'/g)].map(m => ({ vb: m[2], d: m[3] }));
const BG = '#415cb2', INK = '#f0f7ff';
function mark(size, scale, withKana, rounded, bleed) {
  const s = size * 0.24 * scale, g = size * 0.055 * scale, w = s * 3 + g * 2, h = s + g * 4;
  const ox = (size - w) / 2, oy = (size - h) / 2, r = s * 0.28, sw = Math.max(1, s / 14);
  const pos = [[0, g * 4], [s + g, g * 2], [(s + g) * 2, 0]];
  let out = '';
  pos.forEach(([x, y], i) => {
    x += ox; y += oy;
    if (i === 0) out += `<rect x="${x + sw / 2}" y="${y + sw / 2}" width="${s - sw}" height="${s - sw}" rx="${r}" fill="none" stroke="${INK}" stroke-opacity=".85" stroke-width="${sw}" stroke-dasharray="${sw * 2.2} ${sw * 1.6}"/>`;
    if (i === 1) out += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="${INK}" fill-opacity=".45"/>`;
    if (i === 2) out += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="${INK}"/>`;
    if (withKana) {
      const k = s * 0.6, kx = x + (s - k) / 2, ky = y + (s - k) / 2;
      out += `<svg x="${kx}" y="${ky}" width="${k}" height="${k}" viewBox="${kana[i].vb}"><path d="${kana[i].d}" fill="${i === 2 ? BG : INK}"/></svg>`;
    }
  });
  const bg = bleed ? `<rect width="${size}" height="${size}" fill="${BG}"/>` : `<rect width="${size}" height="${size}" rx="${size * 0.225}" fill="${BG}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${bg}${out}</svg>`;
}
const out = process.argv[3];
const jobs = [
  ['icon-192.png', 192, 1, true, false, false],
  ['icon-512.png', 512, 1, true, false, false],
  ['maskable-512.png', 512, 0.78, true, false, true],
  ['apple-touch-icon.png', 180, 0.92, true, false, true],
];
fs.writeFileSync(`${out}/favicon.svg`, mark(32, 1.05, false, true, false));
(async () => {
  const b = await chromium.launch();
  for (const [name, size, sc, k, , bleed] of jobs) {
    const p = await b.newPage({ viewport: { width: size, height: size } });
    await p.setContent(`<html><body style="margin:0;background:transparent">${mark(size, sc, k, true, bleed)}</body></html>`);
    await p.screenshot({ path: `${out}/${name}`, omitBackground: true });
    await p.close();
  }
  await b.close();
})();

import sharp from 'sharp';

const out = 'C:/Users/sunny/.gemini/antigravity/brain/5086d2aa-d2b4-4a23-bfaf-1a3d1c7b24a9/scratch/stage-01-grid.jpg';
const m = await sharp('assets-src/stage-01.jpg').metadata();
console.log('stage-01:', m.width, 'x', m.height);

const files = [
  'tour-01-entrance.jpg',
  'tour-03-dining.jpg',
  'tour-04-kitchen.jpg',
  'tour-05-master-bedroom.jpg',
  'tour-06-kids-bedroom.jpg',
  'tour-07-pooja.jpg',
  'tour-08-wardrobe.jpg',
  'tour-09-bathroom.jpg',
  'tour-10-balcony.jpg',
  'cat-false-ceiling.jpg',
  'cat-tv-unit.jpg',
  'cat-home-office.jpg'
];
for (const f of files) {
  const mf = await sharp(`assets-src/${f}`).metadata();
  console.log(f, mf.width, 'x', mf.height);
}

const lines = [];
for (let x = 0; x <= 100; x += 2) {
  const px = (m.width * x) / 100;
  const major = x % 10 === 0;
  lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="${m.height}" stroke="${major ? '#00ff88' : 'rgba(0,255,136,0.28)'}" stroke-width="${major ? 2 : 1}"/>`);
  if (major) lines.push(`<text x="${px + 3}" y="28" fill="#00ff88" font-size="24" font-weight="bold" font-family="sans-serif">${x}</text>`);
}
for (let y = 0; y <= 100; y += 2) {
  const py = (m.height * y) / 100;
  const major = y % 10 === 0;
  lines.push(`<line x1="0" y1="${py}" x2="${m.width}" y2="${py}" stroke="${major ? '#ffdd00' : 'rgba(255,221,0,0.28)'}" stroke-width="${major ? 2 : 1}"/>`);
  if (major) lines.push(`<text x="6" y="${py - 5}" fill="#ffdd00" font-size="24" font-weight="bold" font-family="sans-serif">${y}</text>`);
}
const svg = Buffer.from(`<svg width="${m.width}" height="${m.height}" xmlns="http://www.w3.org/2000/svg">${lines.join('')}</svg>`);
await sharp('assets-src/stage-01.jpg').composite([{ input: svg }]).jpeg({ quality: 82 }).toFile(out);
console.log('saved grid:', out);

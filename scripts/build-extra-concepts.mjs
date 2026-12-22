import sharp from 'sharp';
import fs from 'node:fs';

fs.mkdirSync('public/media/portfolio', { recursive: true });

const APPROVED = [
  'extra-living-01',
  'extra-living-02',
  'extra-living-03',
  'extra-complete-02',
  'extra-kitchen-02',
  'extra-bedroom-01',
  'extra-dining-01',
  'extra-bath-01',
  'extra-bath-02',
  'extra-patio-01',
  'extra-office-03'
];

console.log(`Optimizing ${APPROVED.length} approved concept photos to WebP...`);
for (const name of APPROVED) {
  const src = `assets-src/concepts/${name}.jpg`;
  await sharp(src)
    .resize(420, 747, { fit: 'cover' })
    .webp({ quality: 78, effort: 5 })
    .toFile(`public/media/portfolio/${name}-480.webp`);

  await sharp(src)
    .resize(756, 1344, { fit: 'cover' })
    .webp({ quality: 82, effort: 5 })
    .toFile(`public/media/portfolio/${name}-900.webp`);

  const kb = Math.round(fs.statSync(`public/media/portfolio/${name}-900.webp`).size / 1024);
  console.log(`  ✓ ${name} (900w: ${kb} KB)`);
}
console.log('EXTRA CONCEPT PHOTOS READY.');

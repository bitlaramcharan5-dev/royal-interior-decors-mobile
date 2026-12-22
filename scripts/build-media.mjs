import sharp from 'sharp';
import fs from 'node:fs';

const DIRS = [
  'public/media/transform',
  'public/media/portfolio'
];
for (const d of DIRS) fs.mkdirSync(d, { recursive: true });

// 1. Transform stage images (6 stages locked to stage-01 camera angle)
const transformSources = [
  { name: 'stage-01', src: 'assets-src/stage-01.jpg' },
  { name: 'stage-02', src: 'assets-src/composed/stage-02.png' },
  { name: 'stage-03', src: 'assets-src/composed/stage-03.png' },
  { name: 'stage-04', src: 'assets-src/composed/stage-04.png' },
  { name: 'stage-05', src: 'assets-src/composed/stage-05.png' },
  { name: 'stage-06', src: 'assets-src/composed/stage-06.png' }
];

console.log('Generating responsive transform WebPs...');
for (const item of transformSources) {
  await sharp(item.src)
    .resize(540, 960, { fit: 'cover' })
    .webp({ quality: 80, effort: 5 })
    .toFile(`public/media/transform/${item.name}-720.webp`);

  await sharp(item.src)
    .resize(756, 1344, { fit: 'cover' })
    .webp({ quality: 82, effort: 5 })
    .toFile(`public/media/transform/${item.name}-1080.webp`);
}

// 2. Portfolio & 10-Room Concept Lookbook WebPs (480w thumb + 900w crisp native 756x1344)
const portfolioSources = [
  { name: 'stage-02', src: 'assets-src/composed/stage-02.png' },
  { name: 'stage-03', src: 'assets-src/composed/stage-03.png' },
  { name: 'stage-04', src: 'assets-src/composed/stage-04.png' },
  { name: 'stage-06', src: 'assets-src/composed/stage-06.png' },
  { name: 'tour-01-entrance', src: 'assets-src/tour-01-entrance.jpg' },
  { name: 'tour-03-dining', src: 'assets-src/tour-03-dining.jpg' },
  { name: 'tour-04-kitchen', src: 'assets-src/tour-04-kitchen.jpg' },
  { name: 'tour-05-master-bedroom', src: 'assets-src/tour-05-master-bedroom.jpg' },
  { name: 'tour-06-kids-bedroom', src: 'assets-src/tour-06-kids-bedroom.jpg' },
  { name: 'tour-07-pooja', src: 'assets-src/tour-07-pooja.jpg' },
  { name: 'tour-08-wardrobe', src: 'assets-src/tour-08-wardrobe.jpg' },
  { name: 'tour-09-bathroom', src: 'assets-src/tour-09-bathroom.jpg' },
  { name: 'tour-10-balcony', src: 'assets-src/tour-10-balcony.jpg' },
  { name: 'cat-false-ceiling', src: 'assets-src/cat-false-ceiling.jpg' },
  { name: 'cat-tv-unit', src: 'assets-src/cat-tv-unit.jpg' },
  { name: 'cat-home-office', src: 'assets-src/cat-home-office.jpg' },
  { name: 'cat-complete-home', src: 'assets-src/tour-03-dining.jpg' }
];

console.log('Generating responsive concept photo WebPs...');
for (const item of portfolioSources) {
  await sharp(item.src)
    .resize(420, 747, { fit: 'cover' })
    .webp({ quality: 78, effort: 5 })
    .toFile(`public/media/portfolio/${item.name}-480.webp`);

  await sharp(item.src)
    .resize(756, 1344, { fit: 'cover' })
    .webp({ quality: 82, effort: 5 })
    .toFile(`public/media/portfolio/${item.name}-900.webp`);
}

console.log('ALL CONCEPT PHOTO MEDIA BUILT SUCCESSFULLY.');

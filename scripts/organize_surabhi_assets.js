import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function organize() {
  const base = 'public/assets/projects';
  const dirs = [
    'public/assets/projects/lullaby',
    'public/assets/projects/desi-dreamscape',
    'public/assets/projects/gulabi-sheher',
    'public/assets/projects/beyond-red',
    'public/assets/projects/archive',
    'public/assets/exhibition',
    'public/assets/doors'
  ];

  dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));

  console.log('Organizing project assets from rendered 2880x1620 pages...');

  // Lullaby pages: 4, 5, 6, 7, 8, 9, 10
  for (let p = 4; p <= 10; p++) {
    const src = `public/assets/pages/page_${String(p).padStart(2, '0')}.png`;
    const dest = path.join('public/assets/projects/lullaby', `lullaby_p${p}.webp`);
    await sharp(src).webp({ quality: 90 }).toFile(dest);
    console.log(`Lullaby: page ${p} -> ${dest}`);
  }

  // Desi Dreamscape pages: 11, 12, 13, 14, 15
  for (let p = 11; p <= 15; p++) {
    const src = `public/assets/pages/page_${String(p).padStart(2, '0')}.png`;
    const dest = path.join('public/assets/projects/desi-dreamscape', `desi_p${p}.webp`);
    await sharp(src).webp({ quality: 90 }).toFile(dest);
    console.log(`Desi Dreamscape: page ${p} -> ${dest}`);
  }

  // Gulabi Sheher pages: 16, 17, 18, 19, 20
  for (let p = 16; p <= 20; p++) {
    const src = `public/assets/pages/page_${String(p).padStart(2, '0')}.png`;
    const dest = path.join('public/assets/projects/gulabi-sheher', `gulabi_p${p}.webp`);
    await sharp(src).webp({ quality: 90 }).toFile(dest);
    console.log(`Gulabi Sheher: page ${p} -> ${dest}`);
  }

  // Beyond Red pages: 21, 22, 23, 24
  for (let p = 21; p <= 24; p++) {
    const src = `public/assets/pages/page_${String(p).padStart(2, '0')}.png`;
    const dest = path.join('public/assets/projects/beyond-red', `beyond_red_p${p}.webp`);
    await sharp(src).webp({ quality: 90 }).toFile(dest);
    console.log(`Beyond Red: page ${p} -> ${dest}`);
  }

  // About & Overview pages: 1, 2, 3
  for (let p = 1; p <= 3; p++) {
    const src = `public/assets/pages/page_${String(p).padStart(2, '0')}.png`;
    const dest = path.join('public/assets/exhibition', `exhibition_p${p}.webp`);
    await sharp(src).webp({ quality: 90 }).toFile(dest);
    console.log(`Exhibition overview: page ${p} -> ${dest}`);
  }

  console.log('Project assets successfully prepared and optimized!');
}

organize().catch(console.error);

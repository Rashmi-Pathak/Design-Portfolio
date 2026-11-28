import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

async function createDoors() {
  const outDir = 'public/assets/doors';
  fs.mkdirSync(outDir, { recursive: true });

  const baseDoorSketch = 'public/textures/corridor/doors/drzwiprojekty.webp';
  const baseDoorPainted = 'public/textures/corridor/doors/drzwiprojekty_painted.webp';

  const doorConfigs = [
    {
      id: 'lullaby',
      motifPage: 'public/assets/projects/lullaby/lullaby_p6.webp',
      tintSketch: '#F5EFE7',
      tintPainted: '#87977A', // Sage
    },
    {
      id: 'desi',
      motifPage: 'public/assets/projects/desi-dreamscape/desi_p12.webp',
      tintSketch: '#F5EFE7',
      tintPainted: '#E7B83E', // Mustard
    },
    {
      id: 'gulabi',
      motifPage: 'public/assets/projects/gulabi-sheher/gulabi_p16.webp',
      tintSketch: '#F5EFE7',
      tintPainted: '#C77D91', // Dusty Rose
    },
    {
      id: 'beyond',
      motifPage: 'public/assets/projects/beyond-red/beyond_red_p23.webp',
      tintSketch: '#F5EFE7',
      tintPainted: '#E7B83E', // Golden Yellow
    },
    {
      id: 'archive',
      motifPage: 'public/assets/projects/lullaby/lullaby_p8.webp',
      tintSketch: '#F5EFE7',
      tintPainted: '#514238', // Walnut
    },
    {
      id: 'about',
      motifPage: 'public/assets/character/surabhi-character.webp',
      tintSketch: '#F5EFE7',
      tintPainted: '#9D123D', // Deep Raspberry
    },
    {
      id: 'contact',
      motifPage: 'public/assets/exhibition/exhibition_p1.webp',
      tintSketch: '#F5EFE7',
      tintPainted: '#9D123D',
    }
  ];

  for (const cfg of doorConfigs) {
    // 1. Sketch door
    const motifResized = await sharp(cfg.motifPage)
      .resize(360, 480, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .toBuffer();

    const sketchPath = path.join(outDir, `door_${cfg.id}.webp`);
    await sharp(baseDoorSketch)
      .composite([
        {
          input: motifResized,
          top: 180,
          left: 76,
          blend: 'multiply'
        }
      ])
      .webp({ quality: 90 })
      .toFile(sketchPath);

    // 2. Painted door
    const paintedPath = path.join(outDir, `door_${cfg.id}_painted.webp`);
    await sharp(baseDoorPainted)
      .composite([
        {
          input: motifResized,
          top: 180,
          left: 76,
          blend: 'over'
        }
      ])
      .webp({ quality: 90 })
      .toFile(paintedPath);

    console.log(`Created door for ${cfg.id}: ${sketchPath} & ${paintedPath}`);
  }

  console.log('All custom exhibition doors created!');
}

createDoors().catch(console.error);

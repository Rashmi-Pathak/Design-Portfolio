const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const SCRATCH_ZIP_DIR =
  'C:/Users/rashm/.gemini/antigravity/brain/2c20b4e5-8839-4d04-b372-693ad2f49160/scratch/neela_inspect';
const BG_SOURCE =
  'C:/Users/rashm/.gemini/antigravity/brain/2c20b4e5-8839-4d04-b372-693ad2f49160/.user_uploaded/media_1795187553770_4ecd7735.jpg';
const OUT_DIR = path.resolve(__dirname, '../public/assets/neela-circus');

fs.mkdirSync(OUT_DIR, { recursive: true });

// Warm archival parchment outside plates & soft porcelain interior
const PAPER_RGB = [245, 239, 227]; // #F5EFE3
const PORCELAIN_RGB = [252, 249, 244]; // #FCF9F4

/**
 * Restore a circular ceramic plate flattened onto #000000 black by JPEG export.
 * Flood-fills exterior from the 4 corners, lays a gentle studio rim shadow on warm
 * paper outside the plate, and restores the interior black void back to porcelain
 * ivory without touching deep indigo, gray, or charcoal illustration details.
 */
async function restorePlateToWebp(srcPath, outPath, size = 960) {
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const N = W * H;
  const out = Buffer.from(data);

  const isNearBlack = (idx) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    return r < 16 && g < 16 && b < 18 && Math.max(r, g, b) < 18;
  };

  // BFS flood-fill from all corners + border midpoints to capture exterior black
  const outside = new Uint8Array(N);
  const queue = new Int32Array(N);
  let head = 0;
  let tail = 0;
  const seeds = [
    [0, 0],
    [W - 1, 0],
    [0, H - 1],
    [W - 1, H - 1],
    [Math.floor(W / 2), 0],
    [Math.floor(W / 2), H - 1],
    [0, Math.floor(H / 2)],
    [W - 1, Math.floor(H / 2)],
  ];
  for (const [sx, sy] of seeds) {
    const p = sy * W + sx;
    if (!outside[p] && isNearBlack(p * 4)) {
      outside[p] = 1;
      queue[tail++] = p;
    }
  }
  while (head < tail) {
    const p = queue[head++];
    const x = p % W;
    const y = (p - x) / W;
    if (x > 0 && !outside[p - 1] && isNearBlack((p - 1) * 4)) {
      outside[p - 1] = 1;
      queue[tail++] = p - 1;
    }
    if (x < W - 1 && !outside[p + 1] && isNearBlack((p + 1) * 4)) {
      outside[p + 1] = 1;
      queue[tail++] = p + 1;
    }
    if (y > 0 && !outside[p - W] && isNearBlack((p - W) * 4)) {
      outside[p - W] = 1;
      queue[tail++] = p - W;
    }
    if (y < H - 1 && !outside[p + W] && isNearBlack((p + W) * 4)) {
      outside[p + W] = 1;
      queue[tail++] = p + W;
    }
  }

  let minX = W;
  let maxX = 0;
  let minY = H;
  let maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      if (!outside[p]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rad = Math.min(maxX - minX, maxY - minY) / 2;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      const i = p * 4;
      const dx = x - cx;
      const dy = y - cy;
      // Offset drop shadow slightly downward for natural museum lighting
      const shadowDist = Math.hypot(dx, dy - 7);
      const dist = Math.hypot(dx, dy);

      if (outside[p] || dist > rad + 1.5) {
        const edgeGap = Math.max(0, shadowDist - rad);
        let shadowAlpha = 0;
        if (edgeGap < 26) {
          shadowAlpha = Math.pow(1 - edgeGap / 26, 2) * 0.085;
        }
        out[i] = Math.round(PAPER_RGB[0] * (1 - shadowAlpha) + 37 * shadowAlpha);
        out[i + 1] = Math.round(PAPER_RGB[1] * (1 - shadowAlpha) + 58 * shadowAlpha);
        out[i + 2] = Math.round(PAPER_RGB[2] * (1 - shadowAlpha) + 90 * shadowAlpha);
        out[i + 3] = 255;
      } else {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const maxC = Math.max(r, g, b);
        const sat = maxC - Math.min(r, g, b);

        // Preserve any chromatic detail (even deep navy where b >= 18) and
        // preserve dark neutral details like mini elephants (maxC >= 11) and
        // charcoal branch shading while restoring pure JPEG black void to porcelain.
        if (maxC < 9 && sat < 8) {
          out[i] = PORCELAIN_RGB[0];
          out[i + 1] = PORCELAIN_RGB[1];
          out[i + 2] = PORCELAIN_RGB[2];
          out[i + 3] = 255;
        } else if (maxC < 16 && sat < 8) {
          const t = (maxC - 9) / 7;
          out[i] = Math.round(PORCELAIN_RGB[0] * (1 - t) + r * t);
          out[i + 1] = Math.round(PORCELAIN_RGB[1] * (1 - t) + g * t);
          out[i + 2] = Math.round(PORCELAIN_RGB[2] * (1 - t) + b * t);
          out[i + 3] = 255;
        } else {
          out[i + 3] = 255;
        }
      }
    }
  }

  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .removeAlpha()
    .resize(size, size, { kernel: 'lanczos3' })
    .webp({ quality: 90 })
    .toFile(outPath);
}

const PLATE_MAPPINGS = [
  ['WhatsApp Image 2026-11-17 at 2.10.19 AM (2).jpeg', 'plate-penguin-dotted.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.20 AM.jpeg', 'plate-penguin-ball.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.19 AM (3).jpeg', 'plate-damask-coordinate.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.21 AM (1).jpeg', 'plate-jester-solo.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.20 AM (3).jpeg', 'plate-jester-radial.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.21 AM (2).jpeg', 'plate-elephant-ball.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.21 AM (3).jpeg', 'plate-elephant-pennant.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.22 AM (3).jpeg', 'plate-elephant-repeat.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.20 AM (2).jpeg', 'plate-monkey-solo.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.21 AM.jpeg', 'plate-monkey-branch.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.20 AM (1).jpeg', 'plate-monkey-repeat.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.23 AM (1).jpeg', 'plate-tent-hero-rosette.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.23 AM.jpeg', 'plate-tent-hero-minimal.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.22 AM (1).jpeg', 'plate-tent-repeat-rosette.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.22 AM (2).jpeg', 'plate-tent-repeat-stitched.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.22 AM.jpeg', 'plate-jaipur-floral-repeat.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.24 AM.jpeg', 'plate-carousel-center.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.23 AM (3).jpeg', 'plate-horse-solo.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.23 AM (2).jpeg', 'plate-horse-repeat.webp'],
];

const MOCKUP_MAPPINGS = [
  ['WhatsApp Image 2026-11-17 at 2.10.17 AM (1).jpeg', 'mockup-wall-01.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.17 AM (2).jpeg', 'mockup-wall-02.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.17 AM (3).jpeg', 'mockup-elephant-trio.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.18 AM (1).jpeg', 'mockup-monkey-trio.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.18 AM (2).jpeg', 'mockup-tent-trio.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.18 AM (3).jpeg', 'mockup-carousel-trio.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.19 AM (1).jpeg', 'mockup-jester-trio.webp'],
  ['WhatsApp Image 2026-11-17 at 2.10.24 AM (1).jpeg', 'mockup-penguin-trio.webp'],
];

const MOTIF_CROPS = [
  // Crop boxes within the restored 960x960 plate image
  { srcPlate: 'plate-penguin-ball.webp', out: 'motif-penguin.webp', left: 310, top: 300, width: 340, height: 340 },
  { srcPlate: 'plate-jester-solo.webp', out: 'motif-jester.webp', left: 260, top: 245, width: 440, height: 440 },
  { srcPlate: 'plate-elephant-ball.webp', out: 'motif-elephant.webp', left: 265, top: 240, width: 430, height: 430 },
  { srcPlate: 'plate-monkey-solo.webp', out: 'motif-monkey.webp', left: 270, top: 270, width: 420, height: 420 },
  { srcPlate: 'plate-tent-hero-rosette.webp', out: 'motif-tent.webp', left: 270, top: 230, width: 420, height: 420 },
  { srcPlate: 'plate-carousel-center.webp', out: 'motif-carousel.webp', left: 260, top: 225, width: 440, height: 440 },
  { srcPlate: 'plate-horse-solo.webp', out: 'motif-horse.webp', left: 260, top: 270, width: 440, height: 440 },
];

async function run() {
  console.log('[prepare-neela-circus] Copying continuous background...');
  await sharp(BG_SOURCE)
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(path.join(OUT_DIR, 'neela_circus_bg.jpg'));

  console.log('[prepare-neela-circus] Processing editorial spreads...');
  await sharp(path.join(SCRATCH_ZIP_DIR, 'WhatsApp Image 2026-11-17 at 2.10.16 AM (3).jpeg'))
    .webp({ quality: 90 })
    .toFile(path.join(OUT_DIR, 'neela-note.webp'));
  await sharp(path.join(SCRATCH_ZIP_DIR, 'WhatsApp Image 2026-11-17 at 2.10.16 AM (2).jpeg'))
    .webp({ quality: 90 })
    .toFile(path.join(OUT_DIR, 'neela-moodboard.webp'));
  await sharp(path.join(SCRATCH_ZIP_DIR, 'WhatsApp Image 2026-11-17 at 2.10.16 AM (1).jpeg'))
    .webp({ quality: 90 })
    .toFile(path.join(OUT_DIR, 'neela-prints-sheet.webp'));
  await sharp(path.join(SCRATCH_ZIP_DIR, 'WhatsApp Image 2026-11-17 at 2.10.16 AM.jpeg'))
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(path.join(OUT_DIR, 'neela-lookbook-grid.jpg'));

  console.log('[prepare-neela-circus] Processing 8 styled photography mockups...');
  for (const [srcName, outName] of MOCKUP_MAPPINGS) {
    await sharp(path.join(SCRATCH_ZIP_DIR, srcName))
      .webp({ quality: 88 })
      .toFile(path.join(OUT_DIR, outName));
  }

  console.log('[prepare-neela-circus] Restoring 19 circular plate prints...');
  for (const [srcName, outName] of PLATE_MAPPINGS) {
    await restorePlateToWebp(path.join(SCRATCH_ZIP_DIR, srcName), path.join(OUT_DIR, outName), 960);
  }

  console.log('[prepare-neela-circus] Extracting 8 authentic motif studies...');
  for (const crop of MOTIF_CROPS) {
    await sharp(path.join(OUT_DIR, crop.srcPlate))
      .extract({ left: crop.left, top: crop.top, width: crop.width, height: crop.height })
      .resize(600, 600, { kernel: 'lanczos3' })
      .webp({ quality: 90 })
      .toFile(path.join(OUT_DIR, crop.out));
  }

  // Moka pot botanical motif cropped directly from Note artwork (x: 110, y: 105, w: 350, h: 430 -> 600x600 cover)
  await sharp(path.join(SCRATCH_ZIP_DIR, 'WhatsApp Image 2026-11-17 at 2.10.16 AM (3).jpeg'))
    .extract({ left: 95, top: 90, width: 370, height: 445 })
    .resize(600, 600, { fit: 'contain', background: { r: 245, g: 239, b: 227, alpha: 1 } })
    .webp({ quality: 90 })
    .toFile(path.join(OUT_DIR, 'motif-mokapot.webp'));

  const outFiles = fs.readdirSync(OUT_DIR).sort();
  console.log(`[prepare-neela-circus] Complete! Generated ${outFiles.length} assets in ${OUT_DIR}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

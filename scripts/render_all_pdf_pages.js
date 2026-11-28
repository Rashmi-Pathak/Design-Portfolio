import fs from 'fs';
import path from 'path';
import { createCanvas } from '@napi-rs/canvas';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';

async function renderPages() {
  const outDir = 'public/assets/pages';
  fs.mkdirSync(outDir, { recursive: true });

  const data = new Uint8Array(fs.readFileSync('reference/Surabhi-Chaudhari-Portfolio.pdf'));
  const doc = await pdfjsLib.getDocument({ data }).promise;
  console.log(`Rendering ${doc.numPages} pages...`);

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 2.0 }); // 2x crisp scale (~3840x2160 or ~1920x1080)
    const canvas = createCanvas(Math.round(viewport.width), Math.round(viewport.height));
    const context = canvas.getContext('2d');

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise;

    const buffer = canvas.toBuffer('image/png');
    const outPath = path.join(outDir, `page_${String(i).padStart(2, '0')}.png`);
    fs.writeFileSync(outPath, buffer);
    console.log(`Rendered page ${i}: ${canvas.width}x${canvas.height} -> ${outPath}`);
  }
  console.log('All pages rendered successfully!');
}

renderPages().catch(console.error);

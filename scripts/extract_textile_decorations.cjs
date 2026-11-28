const path = require('path');
const jimpPath = path.resolve(__dirname, '../node_modules/jimp');
const { Jimp } = require(jimpPath);

function processSketch(img, thresholdHigh = 215, thresholdLow = 140) {
    const w = img.bitmap.width;
    const h = img.bitmap.height;
    const data = img.bitmap.data;

    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // Luminance
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;

            if (lum >= thresholdHigh) {
                // Completely transparent background
                data[idx] = 0;
                data[idx + 1] = 0;
                data[idx + 2] = 0;
                data[idx + 3] = 0;
            } else if (lum <= thresholdLow) {
                // Pure dark ink
                data[idx] = Math.min(r, 45);
                data[idx + 1] = Math.min(g, 40);
                data[idx + 2] = Math.min(b, 38);
                data[idx + 3] = 255;
            } else {
                // Anti-aliased / shaded edge
                const t = (thresholdHigh - lum) / (thresholdHigh - thresholdLow);
                // Smoothstep
                const smoothT = t * t * (3 - 2 * t);
                const alpha = Math.round(smoothT * 255);

                data[idx] = Math.min(r, 55);
                data[idx + 1] = Math.min(g, 50);
                data[idx + 2] = Math.min(b, 48);
                data[idx + 3] = alpha;
            }
        }
    }
}

async function run() {
    const inputPath = 'C:/Users/rashm/.gemini/antigravity/brain/2c20b4e5-8839-4d04-b372-693ad2f49160/.user_uploaded/media_1794757714313_f031e06b.jpg';
    const img = await Jimp.read(inputPath);

    // 1. Header: "Where Threads Tell Stories"
    // From x=335 to 680, y=95 to 190
    console.log('Processing Header...');
    const header = img.clone().crop({ x: 335, y: 95, w: 345, h: 95 });
    processSketch(header, 218, 145);
    const headerPath = path.resolve(__dirname, '../public/textures/corridor/decorations/where_threads_tell_stories.png');
    await header.write(headerPath);
    console.log('Saved header to:', headerPath);

    // 2. Left Wall: Fashion Sketches (silhouette study, draping, swatches)
    // In reference image: left wall extends from x=0 to x=318, y=95 to 520
    console.log('Processing Left Wall (Fashion Sketches)...');
    const left = img.clone().crop({ x: 0, y: 95, w: 318, h: 425 });
    processSketch(left, 218, 140);
    const leftPath = path.resolve(__dirname, '../public/textures/corridor/decorations/fashion_sketch_left.png');
    await left.write(leftPath);
    console.log('Saved left wall to:', leftPath);

    // 3. Right Wall: Textile Studio (scissors, loom, spools, tape, hoop, patterns)
    // In reference image: right wall extends from x=705 to x=1024, y=95 to 520
    console.log('Processing Right Wall (Textile Studio)...');
    const right = img.clone().crop({ x: 705, y: 95, w: 319, h: 425 });
    processSketch(right, 218, 140);
    const rightPath = path.resolve(__dirname, '../public/textures/corridor/decorations/textile_studio_right.png');
    await right.write(rightPath);
    console.log('Saved right wall to:', rightPath);

    console.log('All textures extracted successfully!');
}

run().catch(console.error);

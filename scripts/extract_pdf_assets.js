import fs from 'fs';
import path from 'path';
import { PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';

async function extract() {
  const bytes = fs.readFileSync('reference/Surabhi-Chaudhari-Portfolio.pdf');
  const doc = await PDFDocument.load(bytes);
  console.log('Pages count:', doc.getPageCount());

  const enumerated = doc.context.enumerateIndirectObjects();
  let imgCount = 0;
  const outDir = 'public/assets/extracted';
  fs.mkdirSync(outDir, { recursive: true });

  for (const [ref, obj] of enumerated) {
    if (obj instanceof PDFRawStream) {
      const dict = obj.dict;
      const subtype = dict.get(PDFName.of('Subtype'));
      if (subtype === PDFName.of('Image')) {
        imgCount++;
        const wObj = dict.get(PDFName.of('Width'));
        const hObj = dict.get(PDFName.of('Height'));
        const width = wObj?.asNumber ? wObj.asNumber() : Number(wObj);
        const height = hObj?.asNumber ? hObj.asNumber() : Number(hObj);
        const filter = dict.get(PDFName.of('Filter'));
        const filterName = filter ? filter.toString() : '';

        // Check format
        let ext = 'bin';
        if (filterName.includes('DCTDecode')) {
          ext = 'jpg';
        } else if (filterName.includes('FlateDecode')) {
          ext = 'png';
        } else if (filterName.includes('JPXDecode')) {
          ext = 'jp2';
        }

        const filename = `img_${String(imgCount).padStart(3, '0')}_${width}x${height}.${ext}`;
        if (ext === 'jpg') {
          // Direct JPEG stream
          fs.writeFileSync(path.join(outDir, filename), obj.contents);
        }
        console.log(`Image ${imgCount}: ${width}x${height}, filter: ${filterName} -> ${filename}`);
      }
    }
  }
  console.log('Total images found in PDF:', imgCount);
}

extract().catch(console.error);

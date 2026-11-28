/**
 * ============================================================================
 * GULABI SEHER — COMPLETE 35-PHOTOGRAPH + HERO VIDEO MANIFEST
 * ============================================================================
 * 1 Finished Lehenga Hero Video
 * 23 Lehenga Making-Process Photographs
 * 12 Individual Embroidered Swatch Photographs
 */

export const GULABI_HERO_VIDEO = '/gulabi-seher/lehenga-hero.mp4';

const PROCESS_FILES = [
  'WhatsApp Image 2026-11-28 at 11.07.41 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.41 PM (1).jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.42 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.42 PM (1).jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.42 PM (2).jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.42 PM (3).jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.43 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.43 PM (1).jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.43 PM (2).jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.43 PM (3).jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.44 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.07.44 PM (1).jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.54 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.55 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.55 PM (1).jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.55 PM (2).jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.56 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.56 PM (1).jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.56 PM (2).jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.57 PM.jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.57 PM (1).jpeg',
  'WhatsApp Image 2026-11-28 at 11.10.57 PM (2).jpeg',
  'WhatsApp Image 2026-11-28 at 11.11.00 PM.jpeg',
];

const PROCESS_LABELS = [
  'The embroidery study',
  'The hands behind the craft',
  'Motifs in progress',
  'Detailing the fabric',
  'The finishing touches',
];

export const GULABI_PROCESS_IMAGES = PROCESS_FILES.map((filename, idx) => ({
  id: `gs-process-${String(idx + 1).padStart(2, '0')}`,
  number: String(idx + 1).padStart(2, '0'),
  originalFilename: filename,
  src: `/gulabi-seher/process/${filename}`,
  title: `${PROCESS_LABELS[idx % PROCESS_LABELS.length]} · ${String(idx + 1).padStart(2, '0')}`,
  caption: PROCESS_LABELS[idx % PROCESS_LABELS.length],
}));

export const GULABI_SWATCH_IMAGES = [
  {
    id: 'gs-swatch-01',
    number: '01',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.00 PM.jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.00 PM.jpeg',
  },
  {
    id: 'gs-swatch-02',
    number: '02',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.00 PM (1).jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.00 PM (1).jpeg',
  },
  {
    id: 'gs-swatch-03',
    number: '03',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.00 PM (2).jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.00 PM (2).jpeg',
  },
  {
    id: 'gs-swatch-04',
    number: '04',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.01 PM.jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.01 PM.jpeg',
  },
  {
    id: 'gs-swatch-05',
    number: '05',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.01 PM (1).jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.01 PM (1).jpeg',
  },
  {
    id: 'gs-swatch-06',
    number: '06',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.01 PM (2).jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.01 PM (2).jpeg',
  },
  {
    id: 'gs-swatch-07',
    number: '07',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.01 PM (3).jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.01 PM (3).jpeg',
  },
  {
    id: 'gs-swatch-08',
    number: '08',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.02 PM.jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.02 PM.jpeg',
  },
  {
    id: 'gs-swatch-09',
    number: '09',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.03 PM.jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.03 PM.jpeg',
  },
  {
    id: 'gs-swatch-10',
    number: '10',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.19.04 PM.jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.19.04 PM.jpeg',
  },
  {
    id: 'gs-swatch-11',
    number: '11',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.21.20 PM.jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.21.20 PM.jpeg',
  },
  {
    id: 'gs-swatch-12',
    number: '12',
    originalFilename: 'WhatsApp Image 2026-11-28 at 11.21.39 PM.jpeg',
    src: '/gulabi-seher/swatches/WhatsApp Image 2026-11-28 at 11.21.39 PM.jpeg',
  },
];

export function validateGulabiManifest() {
  const processSet = new Set(GULABI_PROCESS_IMAGES.map((i) => i.originalFilename));
  const swatchSet = new Set(GULABI_SWATCH_IMAGES.map((i) => i.originalFilename));
  return {
    valid: processSet.size === 23 && swatchSet.size === 12,
    processCount: GULABI_PROCESS_IMAGES.length,
    swatchCount: GULABI_SWATCH_IMAGES.length,
    totalCount: GULABI_PROCESS_IMAGES.length + GULABI_SWATCH_IMAGES.length,
  };
}

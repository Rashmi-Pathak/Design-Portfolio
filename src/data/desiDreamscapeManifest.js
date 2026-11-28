/**
 * ============================================================================
 * DESI DREAMSCAPE — 7-PRINT EXHIBITION MANIFEST
 * ============================================================================
 * Exactly 7 original textile print designs from the uploaded ZIP, each with
 * its own dedicated exhibition section (01 through 07).
 * Titles, calligraphic subtitles, and descriptions are centralized here for easy editing.
 */

export const DESI_HERO_VIDEO = '/desi-dreamscape/hero-video.mp4';

export const DESI_TABLE_LAMP = {
  id: 'table-lamp',
  name: 'Desi Dreamscape Table Lamp',
  modelPath: '/desi-dreamscape/lamp-models/table-lamp.glb',
  // Inspected vertex profile: y in [-0.502, 0.502]; conical shade is y in [0.209, 0.502]
  shadeMinY: 0.209,
  shadeMaxY: 0.502,
  baseScale: 2.35,
  baseY: -0.08,
};

export const DESI_SEVEN_PRINTS = [
  {
    id: 'print-01',
    number: '01',
    originalFilename: 'WhatsApp Image 2026-11-28 at 8.35.24 PM (1).jpeg',
    src: '/desi-dreamscape/seven-prints/WhatsApp Image 2026-11-28 at 8.35.24 PM (1).jpeg',
    dimensions: { width: 1600, height: 1134 },
    orientation: 'landscape',
    dominantColors: ['#7BBDB0', '#B31C4A', '#EFE5CA', '#3E1644'],
    provisionalName: 'Moonlit Courtyard',
    titleImage: '/desi-dreamscape/titles/title-01.png',
    calligraphicSubtitle: 'Teal-edged lozenges framing scrolled ivory hearts.',
    description:
      'Mint-teal and deep plum scalloped diamond frames enclosing warm parchment scroll medallions, bordered by delicate rose shell fans.',
    uvRepeat: [4.5, 1.0],
  },
  {
    id: 'print-02',
    number: '02',
    originalFilename: 'WhatsApp Image 2026-11-28 at 8.35.24 PM (2).jpeg',
    src: '/desi-dreamscape/seven-prints/WhatsApp Image 2026-11-28 at 8.35.24 PM (2).jpeg',
    dimensions: { width: 1600, height: 1134 },
    orientation: 'landscape',
    dominantColors: ['#3E1344', '#B51748', '#89C5B9', '#F4E970'],
    provisionalName: 'Color Caravan',
    titleImage: '/desi-dreamscape/titles/title-02.png',
    calligraphicSubtitle: 'Jewel-toned quatrefoils alive with calligraphic loops.',
    description:
      'Scalloped quatrefoil tiles alternating in aubergine, carmine, seafoam, lemon, and ivory, each cradling intricate swirling paisley ribbons.',
    uvRepeat: [4.5, 1.0],
  },
  {
    id: 'print-03',
    number: '03',
    originalFilename: 'WhatsApp Image 2026-11-28 at 8.35.24 PM.jpeg',
    src: '/desi-dreamscape/seven-prints/WhatsApp Image 2026-11-28 at 8.35.24 PM.jpeg',
    dimensions: { width: 1600, height: 1134 },
    orientation: 'landscape',
    dominantColors: ['#F4E06D', '#6E1839', '#E68FA8', '#EFE6CE'],
    provisionalName: 'Marigold Magic',
    titleImage: '/desi-dreamscape/titles/title-03.png',
    calligraphicSubtitle: 'Golden ribbons drifting behind ceremonial blooms.',
    description:
      'Sunlit saffron-mustard vertical waves weaving behind layered plum, dusty rose, and ivory royal canopy stars.',
    uvRepeat: [4.5, 1.0],
  },
  {
    id: 'print-04',
    number: '04',
    originalFilename: 'WhatsApp Image 2026-11-28 at 8.35.25 PM.jpeg',
    src: '/desi-dreamscape/seven-prints/WhatsApp Image 2026-11-28 at 8.35.25 PM.jpeg',
    dimensions: { width: 1600, height: 1134 },
    orientation: 'landscape',
    dominantColors: ['#7EC2B4', '#B41B4A', '#F3E56C', '#3F1445'],
    provisionalName: 'Seafoam Skies',
    titleImage: '/desi-dreamscape/titles/title-04.png',
    calligraphicSubtitle: 'Cool mint grids accented with lemon-yellow curves.',
    description:
      'Seafoam-ruled courtyard tiles framing four-way scalloped lotus shells in plum and dusty rose with sunlit yellow borders.',
    uvRepeat: [4.5, 1.0],
  },
  {
    id: 'print-05',
    number: '05',
    originalFilename: 'WhatsApp Image 2026-11-28 at 8.40.59 PM.jpeg',
    src: '/desi-dreamscape/seven-prints/WhatsApp Image 2026-11-28 at 8.40.59 PM.jpeg',
    dimensions: { width: 1600, height: 1134 },
    orientation: 'landscape',
    dominantColors: ['#3F1445', '#B41B4A', '#E68FA8', '#89C5B9'],
    provisionalName: 'Plum Skies',
    titleImage: '/desi-dreamscape/titles/title-05.png',
    calligraphicSubtitle: 'Fine plum-ruled squares enclosing blooming shells.',
    description:
      'Deep plum courtyard grid framing four-way scalloped lotus shells with seafoam and carmine ornamental corners.',
    uvRepeat: [4.5, 1.0],
  },
  {
    id: 'print-06',
    number: '06',
    originalFilename: 'WhatsApp Image 2026-11-28 at 8.41.44 PM.jpeg',
    src: '/desi-dreamscape/seven-prints/WhatsApp Image 2026-11-28 at 8.41.44 PM.jpeg',
    dimensions: { width: 1280, height: 904 },
    orientation: 'landscape',
    dominantColors: ['#F4EB6A', '#7CC2B5', '#B21E4B', '#FFFFFF'],
    provisionalName: 'Garden of Dreams',
    titleImage: '/desi-dreamscape/titles/title-06.png',
    calligraphicSubtitle: 'Spinning paisley wheels inside sunlit ogee arches.',
    description:
      'Radiant circular paisley sunbursts framed within bright lemon-yellow and seafoam ogee curves and diamond filigree.',
    uvRepeat: [4.5, 1.0],
  },
  {
    id: 'print-07',
    number: '07',
    originalFilename: 'WhatsApp Image 2026-11-28 at 8.45.46 PM.jpeg',
    src: '/desi-dreamscape/seven-prints/WhatsApp Image 2026-11-28 at 8.45.46 PM.jpeg',
    dimensions: { width: 1280, height: 904 },
    orientation: 'landscape',
    dominantColors: ['#DF7F9D', '#F4DF6E', '#8EC7BA', '#75183E'],
    provisionalName: 'Dancing Shadows',
    titleImage: '/desi-dreamscape/titles/title-07.png',
    calligraphicSubtitle: 'Painterly ogee garlands cradling royal medallions.',
    description:
      'Hand-brushed rose, saffron, and seafoam ogival frames encircling nested plum and cream royal canopy stars.',
    uvRepeat: [4.5, 1.0],
  },
];

export function validateDesiManifest() {
  const uniqueOriginals = new Set(DESI_SEVEN_PRINTS.map((item) => item.originalFilename));
  const errors = [];
  if (DESI_SEVEN_PRINTS.length !== 7) {
    errors.push(`Expected 7 print items, found ${DESI_SEVEN_PRINTS.length}`);
  }
  if (uniqueOriginals.size !== 7) {
    errors.push(`Expected 7 unique original filenames, found ${uniqueOriginals.size}`);
  }
  return {
    valid: errors.length === 0,
    totalCount: DESI_SEVEN_PRINTS.length,
    errors,
  };
}

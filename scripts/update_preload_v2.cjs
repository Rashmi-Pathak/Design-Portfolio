const fs = require('fs');
const path = 'interactive-3d-portfolio/src/config/texturePreloadList.js';
let content = fs.readFileSync(path, 'utf8');

const newEntrance = `export const ENTRANCE_TEXTURES = [
    // Core
    '/textures/paper-texture.webp',
    '/assets/character/surabhi-character.webp',
    '/assets/doors/door_lullaby.webp',
    '/assets/doors/door_lullaby_painted.webp',
    '/assets/doors/door_desi.webp',
    '/assets/doors/door_desi_painted.webp',
    '/assets/doors/door_gulabi.webp',
    '/assets/doors/door_gulabi_painted.webp',
    '/assets/doors/door_beyond.webp',
    '/assets/doors/door_beyond_painted.webp',
    '/assets/doors/door_archive.webp',
    '/assets/doors/door_archive_painted.webp',
    '/assets/doors/door_about.webp',
    '/assets/doors/door_about_painted.webp',
    '/assets/doors/door_contact.webp',
    '/assets/doors/door_contact_painted.webp',
    // Surabhi Entrance Atelier V2 Assets
    '/assets/entrance/offwhite_brick_wall.jpg',
    '/assets/entrance/natural_wood_floor.jpg',
    '/assets/entrance/surabhi_jhula.png',
    '/assets/entrance/surabhi_door_frame.png',
    '/assets/entrance/surabhi_door_left.png',
    '/assets/entrance/surabhi_door_right.png',
    '/assets/entrance/main_nameplate.png',
    '/assets/entrance/decorative_planter.png',
    '/assets/entrance/decorative_vase.png',
    '/assets/entrance/gallery_cat.png',
    '/assets/entrance/foreground_lotus_rangoli.png',
    // Doors fallback & edge
    '/textures/doors/pien.webp',
    '/textures/entrance/floor_paper.webp',
    '/textures/entrance/speech_bubble.webp',
];`;

content = content.replace(/export const ENTRANCE_TEXTURES = \[[\s\S]*?\];/, newEntrance);
fs.writeFileSync(path, content, 'utf8');
console.log('texturePreloadList.js updated successfully!');

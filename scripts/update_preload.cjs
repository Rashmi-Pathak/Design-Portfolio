const fs = require('fs');
let code = fs.readFileSync('src/config/texturePreloadList.js', 'utf8');

const newEntrance = `// Entrance scene textures
export const ENTRANCE_TEXTURES = [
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
    // Surabhi Entrance Atelier Assets
    '/assets/entrance/surabhi_door_frame.png',
    '/assets/entrance/surabhi_door_left.png',
    '/assets/entrance/surabhi_door_right.png',
    '/assets/entrance/flowering_tree.png',
    '/assets/entrance/hanging_creeper.png',
    '/assets/entrance/large_foliage.png',
    '/assets/entrance/decorative_planter.png',
    '/assets/entrance/jasmine_flowers.png',
    '/assets/entrance/main_nameplate.png',
    '/assets/entrance/hanging_lantern.png',
    '/assets/entrance/vintage_window_frame.png',
    '/assets/entrance/surabhi_character.png',
    '/assets/entrance/surabhi_portrait.png',
    '/assets/entrance/gallery_cat.png',
    '/assets/entrance/textile_mouse_ornament.png',
    '/assets/entrance/decorative_vase.png',
    '/assets/entrance/exhibition_easel.png',
    '/assets/entrance/embroidery_hoop.png',
    '/assets/entrance/handloom_station.png',
    '/assets/entrance/vintage_sewing_machine.png',
    '/assets/entrance/textile_suitcase_trunk.png',
    '/assets/entrance/carved_floral_frame.png',
    '/assets/entrance/hanging_birdcage.png',
    '/assets/entrance/textile_display_cabinet.png',
    '/assets/entrance/standing_vintage_mirror.png',
    '/assets/entrance/ceramic_watering_can.png',
    '/assets/entrance/foreground_lotus_rangoli.png',
    '/assets/entrance/tassel_garland.png',
    // Doors fallback & edge
    '/textures/doors/pien.webp',
    // Environment
    '/textures/entrance/wall_bricks_2.webp',
    '/textures/entrance/stone-path.webp',
    '/textures/entrance/floor_paper.webp',
    '/textures/entrance/speech_bubble.webp',
];`;

code = code.replace(/\/\/ Entrance scene textures[\s\S]*?export const ENTRANCE_TEXTURES = \[[\s\S]*?\];/, newEntrance);
fs.writeFileSync('src/config/texturePreloadList.js', code, 'utf8');
console.log('Successfully updated ENTRANCE_TEXTURES in texturePreloadList.js');

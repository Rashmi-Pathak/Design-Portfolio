const fs = require('fs');

// 1. Update texturePreloadList.js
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
    '/assets/entrance/dusty_rose_brick_wall.jpg',
    '/assets/entrance/dusty_rose_stone_path.png',
    '/assets/entrance/surabhi_door_frame.png',
    '/assets/entrance/surabhi_door_left.png',
    '/assets/entrance/surabhi_door_right.png',
    '/assets/entrance/main_nameplate.png',
    '/assets/entrance/flowering_tree.png',
    '/assets/entrance/hanging_birdcage.png',
    '/assets/entrance/handloom_station.png',
    '/assets/entrance/decorative_planter.png',
    '/assets/entrance/vintage_window_frame.png',
    '/assets/entrance/surabhi_character.png',
    '/assets/entrance/textile_display_cabinet.png',
    '/assets/entrance/standing_vintage_mirror.png',
    '/assets/entrance/gallery_cat.png',
    '/assets/entrance/foreground_lotus_rangoli.png',
    // Doors fallback & edge
    '/textures/doors/pien.webp',
    '/textures/entrance/floor_paper.webp',
    '/textures/entrance/speech_bubble.webp',
];`;

code = code.replace(/\/\/ Entrance scene textures[\s\S]*?export const ENTRANCE_TEXTURES = \[[\s\S]*?\];/, newEntrance);
fs.writeFileSync('src/config/texturePreloadList.js', code, 'utf8');
console.log('Updated texturePreloadList.js');

// 2. Update site.config.js
let siteConfigCode = fs.readFileSync('src/site.config.js', 'utf8');
const newOutdoor = `    // =====================================================================
    // Outdoor — Entrance Doors
    // =====================================================================
    outdoor: {
        content: {
            sign: 'THE ART OF\\nHER IMAGINATION',
            designerName: 'SURABHI CHAUDHARY',
            designerSubtitle: 'TEXTILE DESIGNER',
            designerInstitution: 'NIFT DAMAN',
            tagline: '"A collector of colours, patterns, stories, and ideas."',
            tutorialTitle: 'EXHIBITION ENTRANCE',
            tutorialLabel: 'Step inside my world of colours, patterns, and heritage. Click the double doors to enter the exhibition.',
            music: '/sounds/cfl_turningpages-belem-breeze-487596.ogg',
            textures: {
                brickWall: '/assets/entrance/dusty_rose_brick_wall.jpg',
                stonePath: '/assets/entrance/dusty_rose_stone_path.png',
                sign: '/assets/entrance/main_nameplate.png',
                doorFrame: '/assets/entrance/surabhi_door_frame.png',
                doorLeft: '/assets/entrance/surabhi_door_left.png',
                doorRight: '/assets/entrance/surabhi_door_right.png',
                floweringTree: '/assets/entrance/flowering_tree.png',
                birdcage: '/assets/entrance/hanging_birdcage.png',
                handloom: '/assets/entrance/handloom_station.png',
                planter: '/assets/entrance/decorative_planter.png',
                vintageWindow: '/assets/entrance/vintage_window_frame.png',
                surabhiCharacter: '/assets/entrance/surabhi_character.png',
                displayCabinet: '/assets/entrance/textile_display_cabinet.png',
                standingMirror: '/assets/entrance/standing_vintage_mirror.png',
                galleryCat: '/assets/entrance/gallery_cat.png',
                lotusRangoli: '/assets/entrance/foreground_lotus_rangoli.png',
                speechBubble: '/textures/entrance/speech_bubble.webp',
            },
        },
    },`;

siteConfigCode = siteConfigCode.replace(/\/\/ =+\s*\/\/ Outdoor[^\n]*\n\s*\/\/ =+[\s\S]*?outdoor:\s*\{[\s\S]*?\},(?=\s*\/\/ =+\s*\/\/ Exhibition Rooms)/, newOutdoor);
fs.writeFileSync('src/site.config.js', siteConfigCode, 'utf8');
console.log('Updated site.config.js');

const fs = require('fs');
let code = fs.readFileSync('src/site.config.js', 'utf8');

const outdoorConfig = `    // =====================================================================
    // Outdoor — Entrance Doors
    // =====================================================================
    outdoor: {
        content: {
            sign: 'THE ART OF\\nHER IMAGINATION',
            designerName: 'SURABHI CHAUDHARI',
            designerSubtitle: 'TEXTILE DESIGNER · NIFT DAMAN',
            tagline: '"A collector of colours, patterns, stories, and ideas."',
            tutorialTitle: 'EXHIBITION ENTRANCE',
            tutorialLabel: 'Step inside my world of colours, patterns, and heritage. Click the double doors to enter the exhibition.',
            music: '/sounds/cfl_turningpages-belem-breeze-487596.ogg',
            textures: {
                sign: '/assets/entrance/main_nameplate.png',
                doorFrame: '/assets/entrance/surabhi_door_frame.png',
                doorLeft: '/assets/entrance/surabhi_door_left.png',
                doorRight: '/assets/entrance/surabhi_door_right.png',
                floweringTree: '/assets/entrance/flowering_tree.png',
                hangingCreeper: '/assets/entrance/hanging_creeper.png',
                largeFoliage: '/assets/entrance/large_foliage.png',
                decorativePlanter: '/assets/entrance/decorative_planter.png',
                jasmineFlowers: '/assets/entrance/jasmine_flowers.png',
                hangingLantern: '/assets/entrance/hanging_lantern.png',
                vintageWindow: '/assets/entrance/vintage_window_frame.png',
                surabhiCharacter: '/assets/entrance/surabhi_character.png',
                surabhiPortrait: '/assets/entrance/surabhi_portrait.png',
                galleryCat: '/assets/entrance/gallery_cat.png',
                textileMouse: '/assets/entrance/textile_mouse_ornament.png',
                decorativeVase: '/assets/entrance/decorative_vase.png',
                easel: '/assets/entrance/exhibition_easel.png',
                embroideryHoop: '/assets/entrance/embroidery_hoop.png',
                handloom: '/assets/entrance/handloom_station.png',
                sewingMachine: '/assets/entrance/vintage_sewing_machine.png',
                textileTrunk: '/assets/entrance/textile_suitcase_trunk.png',
                carvedFrame: '/assets/entrance/carved_floral_frame.png',
                birdcage: '/assets/entrance/hanging_birdcage.png',
                displayCabinet: '/assets/entrance/textile_display_cabinet.png',
                standingMirror: '/assets/entrance/standing_vintage_mirror.png',
                wateringCan: '/assets/entrance/ceramic_watering_can.png',
                lotusRangoli: '/assets/entrance/foreground_lotus_rangoli.png',
                tasselGarland: '/assets/entrance/tassel_garland.png',
                brickWall: '/textures/entrance/wall_bricks_2.webp',
                stonePath: '/textures/entrance/stone-path.webp',
                speechBubble: '/textures/entrance/speech_bubble.webp',
            },
        },
    },`;

code = code.replace(/\/\/ =+\s*\/\/ Outdoor[^\n]*\n\s*\/\/ =+[\s\S]*?outdoor:\s*\{[\s\S]*?\},(?=\s*\/\/ =+\s*\/\/ Exhibition Rooms)/, outdoorConfig);
fs.writeFileSync('src/site.config.js', code, 'utf8');
console.log('Successfully updated outdoor in site.config.js');

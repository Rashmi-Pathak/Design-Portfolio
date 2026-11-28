/**
 * =============================================================================
 * SITE CONFIG — SURABHI CHAUDHARY : THE ART OF HER IMAGINATION
 * =============================================================================
 *
 * Immersive 3D Textile Design Exhibition Portfolio
 * National Institute of Fashion Technology (NIFT), Daman
 *
 * Colors:
 * - Gallery Ivory: #F5EFE7
 * - Deep Raspberry: #9D123D
 * - Dusty Rose: #C77D91
 * - Blush: #DDB7B9
 * - Sage: #87977A
 * - Mustard: #E7B83E
 * - Walnut: #514238
 * - Ink Black: #252323
 * =============================================================================
 */

const DEFAULT_THEME_ID = 'textile-sketch';

const baseSiteConfig = {
    // =====================================================================
    // Brand
    // =====================================================================
    brand: {
        name: 'Surabhi Chaudhary',
        displayName: 'Surabhi',
        tagline: 'Textile Designer · NIFT Daman',
        author: 'Surabhi Chaudhary',
        domain: 'https://surabhichaudhary.design',
        favicon: '/favico.png',
        console: {
            title: 'SURABHI CHAUDHARY',
            subtitle: 'THE ART OF HER IMAGINATION',
            color: '#9D123D',
            message: 'Welcome to my 3D textile design exhibition. "A collector of colours, patterns, stories, and ideas."',
        },
    },

    // =====================================================================
    // SEO
    // =====================================================================
    seo: {
        title: 'Surabhi Chaudhary | Textile Designer — The Art of Her Imagination',
        description:
            'Interactive 3D textile design exhibition by Surabhi Chaudhary (NIFT Daman). Explore bespoke collections, botanical prints, Indian heritage embroidery, and creative surface ornamentation in a tactile hand-drawn museum gallery.',
        keywords: [
            'Surabhi Chaudhary', 'Textile Designer', 'NIFT Daman', 'Textile Portfolio',
            '3D Portfolio', 'Surface Pattern Design', 'Print Design', 'Indian Textiles',
            'Lullaby Collection', 'Desi Dreamscape', 'Gulabi Sheher', 'Beyond Red',
        ],
        robots: 'index, follow',
    },

    // =====================================================================
    // Theme
    // =====================================================================
    theme: {
        id: DEFAULT_THEME_ID,
        label: 'Tactile Hand-Drawn Exhibition',

        colors: {
            background: '#F5EFE7', // Ivory background
            ink: '#252323',        // Ink Black
            paper: '#F5EFE7',      // Warm Gallery Ivory
            accent: '#9D123D',     // Deep Raspberry
            fog: '#F5EFE7',        // Warm 3D Fog
            wallTint: '#EADFD5',   // Warm Exhibition Wall
            roomFloor: '#EFE7DE',
            roomCeiling: '#FAF7F2',
            roomWall: '#F2EBE3',
            roomBackWall: '#ECE3DB',
        },

        fonts: {
            display3D: '/fonts/CabinSketch-Bold.ttf',
            body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
            selectedEnglish: 'sketch',
            selectedChinese: 'longcang',
        },

        assets: {
            // Scene textures
            paperTexture: '/textures/paper-texture.webp',

            // Entrance
            entranceSign: '/textures/entrance/sign.webp',
            entranceMount: '/textures/entrance/belka.webp',

            // Corridor basics
            wallTexture: '/textures/corridor/wall_texture.webp',
            floorTexture: '/assets/corridor/final_horizontal_wood_floor.jpg',
            ceilingTexture: '/assets/corridor/coffered_ceiling_3x3.jpg',
            baseboardTexture: '/textures/corridor/texturadoprogow.webp',
            emptySignTexture: '/textures/corridor/pustatabliczka.webp',
            arrowTexture: '/textures/corridor/strzalka.webp',

            // Door fixtures
            doorFrameTexture: '/textures/corridor/doors/ramkasingledoors.webp',
            doorHandleTexture: '/textures/corridor/doors/klamkadodrzwi.webp',
            doorHandlePaintedTexture: '/textures/corridor/doors/klamkadodrzwi_painted.webp',
            doorBackTexture: '/textures/corridor/doors/backsingledoors.webp',

            // Map UI
            map: '/assets/map/atelier-parchment-bg.jpg',
            pin: '/images/pin.webp',
            pinSlot: '/images/pin-slot.webp',
        },
    },

    // =====================================================================
    // Corridor
    // =====================================================================
    corridor: {
        segmentLength: 118,
        startZ: 10,
        textures: {
            floor: '/assets/corridor/final_horizontal_wood_floor.jpg',
            ceiling: '/assets/heritage/heritage_coffered_ceiling.jpg',
            wall: '/assets/heritage/heritage_wood_slat_wall.jpg',
            lampA: '/assets/heritage/heritage_lamp_tall_cropped.png',
            lampB: '/assets/heritage/heritage_lamp_gold_cropped.png',
            baseboard: '/assets/heritage/heritage_walnut_baseboard.jpg',
            frame: '/textures/corridor/ramkanazdjecieduza.webp',
            framePainted: '/textures/corridor/ramkanazdjecieduza_painted.webp',
            standingFrame: '/textures/corridor/ramkanazdjeciemala.webp',
            tree: '/textures/corridor/drzewkowdoniczce.webp',
            grate: '/textures/corridor/kratkawentylacyjna.webp',
            flower: '/textures/corridor/kwiatekwdoniczce.webp',
            lampGrille: '/textures/corridor/kratanalampy.webp',
            lampSide: '/textures/corridor/bokilampy.webp',
            wood: '/textures/corridor/texturadrewnadonozekbiurka.webp',
            tableTop: '/textures/corridor/gorastolika.webp',
            cabinetFront: '/textures/corridor/szafkaprzod.webp',
            cabinetRest: '/textures/corridor/szafkaprzodgora.webp',
            doorFrame: '/textures/corridor/doors/ramkasingledoors.webp',
            doorHandle: '/textures/corridor/doors/klamkadodrzwi.webp',
            doorHandlePainted: '/textures/corridor/doors/klamkadodrzwi_painted.webp',
            doorBack: '/textures/corridor/doors/backsingledoors.webp',
            arrow: '/textures/corridor/strzalka.webp',
            emptySign: '/assets/heritage/heritage_scalloped_door_sign.png',
            segFrame: '/textures/corridor/doors/frame_sketch.webp',
            segDoorLeft: '/assets/heritage/heritage_studded_door_left.png',
            segDoorRight: '/assets/heritage/heritage_studded_door_right.png',
            segHandleLeft: '/textures/corridor/doors/handle_left_sketch.webp',
            segHandleRight: '/textures/corridor/doors/handle_right_sketch.webp',
            segDoorBack: '/textures/corridor/doors/door_back.webp',
            segEdge: '/textures/corridor/doors/pien.webp',
            decorWhileTrue: '/textures/corridor/decorations/where_threads_tell_stories.png',
            decorCoffee: '/textures/corridor/decorations/textile_studio_right.png',
            decorIdea: '/textures/corridor/decorations/fashion_sketch_left.png',
            decorPlatesLeft: '/assets/heritage/heritage_wall_plates_left.jpg',
            decorPlatesRight: '/assets/heritage/heritage_wall_plates_right.jpg',
            sofaChaise: '/assets/heritage/heritage_chaise_lounge_sofa.png',
            sofaCreamGold: '/assets/heritage/heritage_sofa_cream_gold.png',
            hoopsPrints: '/assets/heritage/heritage_framed_hoops_art.jpg',
        },
    },

    // =====================================================================
    // Home — Corridor Entrance
    // =====================================================================
    home: {
        content: {
            title: 'SURABHI',
            tagline: 'TEXTILE DESIGNER · NIFT DAMAN',
            avatarFrames: [
                '/assets/character/surabhi-character.webp',
            ],
            frames: [
                {
                    id: 'frame-1',
                    relZ: 8,
                    side: 'right',
                    width: 2.6,
                    height: 1.30,
                    y: 0.3,
                    offsetFromWall: 0.1,
                    image: '/assets/projects/lullaby/lullaby_moodboard_final.jpg',
                    imageWidth: 2.11,
                    imageHeight: 0.91,
                    signature: '',
                },
                {
                    id: 'frame-2',
                    relZ: 22,
                    side: 'left',
                    width: 2.6,
                    height: 1.30,
                    y: 0.25,
                    offsetFromWall: 0.1,
                    image: '/assets/projects/desi-dreamscape/desi_dreamscape_moodboard.jpg',
                    imageWidth: 2.11,
                    imageHeight: 0.91,
                    signature: '',
                },
                {
                    id: 'frame-3',
                    relZ: 36,
                    side: 'right',
                    width: 2.6,
                    height: 1.30,
                    y: 0.25,
                    offsetFromWall: 0.1,
                    image: '/assets/neela-circus/neela-lookbook-grid.jpg',
                    imageWidth: 2.11,
                    imageHeight: 0.91,
                    signature: '',
                },
                {
                    id: 'frame-4',
                    relZ: 50,
                    side: 'left',
                    width: 2.6,
                    height: 1.30,
                    y: 0.25,
                    offsetFromWall: 0.1,
                    image: '/assets/projects/gulabi-sheher/gulabi_seher_moodboard.jpg',
                    imageWidth: 2.11,
                    imageHeight: 0.91,
                    signature: '',
                },
                {
                    id: 'frame-5',
                    relZ: 74,
                    side: 'left',
                    width: 2.6,
                    height: 1.30,
                    y: 0.25,
                    offsetFromWall: 0.1,
                    image: '/assets/projects/beyond-red/beyond_red_moodboard.jpg',
                    imageWidth: 2.11,
                    imageHeight: 0.91,
                    signature: '',
                },
            ],
        },
    },

            // =====================================================================
    // Outdoor — Entrance Doors
    // =====================================================================
    outdoor: {
        content: {
            sign: 'THE ART OF\nHER IMAGINATION',
            designerName: 'SURABHI CHAUDHARY',
            designerSubtitle: 'TEXTILE DESIGNER',
            designerInstitution: 'NIFT DAMAN',
            tagline: '"A collector of colours, patterns, stories, and ideas."',
            tutorialTitle: 'EXHIBITION ENTRANCE',
            tutorialLabel: 'Step inside my world of colours, patterns, and heritage. Click the double doors to enter the exhibition.',
            music: '/sounds/cfl_turningpages-belem-breeze-487596.ogg',
            textures: {
                brickWall: '/assets/entrance/entrance_wood_slat_wallpaper.jpg',
                entranceDoor: '/assets/heritage/heritage_studded_rect_door_full.png',
                doorLeft: '/assets/heritage/heritage_studded_rect_door_left.png',
                doorRight: '/assets/heritage/heritage_studded_rect_door_right.png',
                hangingLamp: '/assets/heritage/heritage_hanging_lamp.png',
                woodFloor: '/assets/entrance/final_horizontal_wood_floor.jpg',
                floralInstallation: '/assets/entrance/traditional_floral_installation.png',
                jhula: '/assets/entrance/surabhi_jhula.png',
                decorativeVase: '/assets/entrance/decorative_vase.png',
                
                sign: '/assets/heritage/heritage_hanging_sign_tall.png',
                doorFrame: '/assets/entrance/surabhi_door_frame.png',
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
    },

    // =====================================================================
    // Exhibition Rooms
    // =====================================================================
    rooms: [
        {
            id: 'lullaby',
            type: 'lullaby',
            label: 'LULLABY',
            shortLabel: 'Lullaby',
            path: '/lullaby',
            side: 'left',
            relativeZ: -14,
            icon: '🌸',
            color: '#F5EFE7',
            enterDistance: 8,
            sign: { style: 'single', fontSize: 0.21 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 26, y: 76,
                paintedImage: '/assets/projects/lullaby/lullaby_overview_01.webp',
                clipPath: 'polygon(10% 60%, 45% 60%, 45% 95%, 10% 95%)',
                labelPos: { x: 24, y: 92 },
            },
            subtitle: 'Wildflowers, Sleepy Meadows & Botanical Prints',
            meta: {
                title: 'Lullaby Collection — Surabhi Chaudhary',
                description:
                    'Explore the Lullaby textile collection: botanical illustrations, delicate floral repeats, hand-painted moodboards, and tender bedroom styling.',
            },
            content: {},
        },
        {
            id: 'desi-dreamscape',
            type: 'desi-dreamscape',
            label: 'DESI DREAMSCAPE',
            shortLabel: 'Desi',
            path: '/desi-dreamscape',
            side: 'right',
            relativeZ: -26,
            icon: '✨',
            color: '#F9F1E8',
            enterDistance: 8,
            sign: { style: 'two-line', fontSize: 0.135 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 74, y: 70,
                paintedImage: '/assets/projects/desi-dreamscape/desi_overview_01.webp',
                clipPath: 'polygon(55% 55%, 90% 55%, 90% 85%, 55% 85%)',
                labelPos: { x: 74, y: 84 },
            },
            subtitle: 'Nostalgic Indian Life, Street Culture & Playful Motifs',
            meta: {
                title: 'Desi Dreamscape — Surabhi Chaudhary',
                description:
                    'Explore Desi Dreamscape: quirky Indian nostalgia, auto-rickshaws, chai stalls, cutting chai prints, and modern street aesthetics.',
            },
            content: {},
        },
        {
            id: 'archive',
            type: 'archive',
            label: 'NEELA CIRCUS',
            shortLabel: 'Neela Circus',
            path: '/neela-circus',
            side: 'left',
            relativeZ: -40,
            icon: '🎪',
            color: '#F3EBDD',
            enterDistance: 8,
            sign: { style: 'two-line', fontSize: 0.155 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 28, y: 54,
                paintedImage: '/assets/neela-circus/mockup-elephant-trio.webp',
                clipPath: 'polygon(10% 42%, 45% 42%, 45% 64%, 10% 64%)',
                labelPos: { x: 24, y: 60 },
            },
            subtitle: 'Jaipur Blue Pottery Meets Carnival Whimsy',
            meta: {
                title: 'Neela Circus — Surabhi Chaudhary',
                description:
                    'Neela Circus combines the charm of Jaipur blue pottery with the playful spirit of a carnival — whimsical prints, motifs, repeat studies, and luxury dining ware by Surabhi Chaudhary.',
            },
            content: {},
        },
        {
            id: 'gulabi-sheher',
            type: 'gulabi-sheher',
            label: 'GULABI SHEHER',
            shortLabel: 'Gulabi',
            path: '/gulabi-sheher',
            side: 'right',
            relativeZ: -52,
            icon: '🕌',
            color: '#FBF0F2',
            enterDistance: 8,
            sign: { style: 'two-line', fontSize: 0.155 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 74, y: 50,
                paintedImage: '/assets/projects/gulabi-sheher/gulabi_overview_01.webp',
                clipPath: 'polygon(55% 38%, 90% 38%, 90% 60%, 55% 60%)',
                labelPos: { x: 74, y: 56 },
            },
            subtitle: 'Jaipur Pink City Architecture & Royal Ghagra Ensembles',
            meta: {
                title: 'Gulabi Sheher — Surabhi Chaudhary',
                description:
                    'Explore Gulabi Sheher: royal Rajasthani architecture, Hawa Mahal jharokhas, hand-embellished ghagras, and traditional zardozi embroidery.',
            },
            content: {},
        },
        {
            id: 'la-dolce-vita',
            type: 'la-dolce-vita',
            label: 'LA DOLCE VITA',
            shortLabel: 'La Dolce Vita',
            path: '/la-dolce-vita',
            side: 'left',
            relativeZ: -66,
            icon: '🍋',
            color: '#FDF6E9',
            enterDistance: 8,
            sign: { style: 'two-line', lines: ['LA DOLCE', 'VITA'], fontSize: 0.148 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 28, y: 38,
                clipPath: 'polygon(10% 26%, 45% 26%, 45% 44%, 10% 44%)',
                labelPos: { x: 24, y: 42 },
            },
            subtitle: 'Sun-Drenched Italian Summer, Botanicals & Coastal Elegance',
            meta: {
                title: 'La Dolce Vita — Surabhi Chaudhary',
                description:
                    'Explore La Dolce Vita by Surabhi Chaudhary: sun-drenched Mediterranean motifs, coastal botanicals, and playful textile storytelling.',
            },
            content: {},
        },
        {
            id: 'beyond-red',
            type: 'beyond-red',
            label: 'BEYOND RED',
            shortLabel: 'Beyond',
            path: '/beyond-red',
            side: 'right',
            relativeZ: -78,
            icon: '🌻',
            color: '#FDF7E7',
            enterDistance: 8,
            sign: { style: 'two-line', fontSize: 0.155 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 74, y: 34,
                paintedImage: '/assets/projects/beyond-red/beyond_overview_01.webp',
                clipPath: 'polygon(55% 22%, 90% 22%, 90% 40%, 55% 40%)',
                labelPos: { x: 74, y: 38 },
            },
            subtitle: 'Sunflower Repeats, Cozy Interiors & Modern Love',
            meta: {
                title: 'Beyond Red — Surabhi Chaudhary',
                description:
                    'Explore Beyond Red: golden sunflowers, geometric surface prints, warm homeware fabrics, and storytelling through repeat design.',
            },
            content: {},
        },
        {
            id: 'about',
            type: 'about',
            label: 'THE DESIGNER',
            shortLabel: 'About',
            path: '/about',
            side: 'left',
            relativeZ: -92,
            icon: '🧵',
            color: '#F5EBEB',
            enterDistance: 8,
            sign: { style: 'two-line', fontSize: 0.148 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 30, y: 22,
                paintedImage: '/assets/character/surabhi-character.webp',
                clipPath: 'polygon(10% 10%, 45% 10%, 45% 28%, 10% 28%)',
                labelPos: { x: 26, y: 26 },
            },
            subtitle: 'Creative Journey, NIFT Daman & Textile Toolkit',
            meta: {
                title: 'About Surabhi Chaudhary | Textile Designer',
                description:
                    'Discover Surabhi Chaudhary\'s biography, design philosophy, educational foundation at NIFT Daman, industry internships, and creative skills.',
            },
            content: {
                intro: {
                    name: 'SURABHI CHAUDHARY',
                    brand: 'TEXTILE DESIGNER · NIFT DAMAN',
                    avatar: '/assets/character/surabhi-character.webp',
                    motto1: '"A collector of colours, patterns,',
                    motto2: 'stories, and ideas."',
                },
                awards: {
                    featured: {
                        id: 'collections-featured',
                        layout: 'certificate_grid',
                        title: 'Signature Textile Collections',
                        items: [
                            { label: 'Lullaby Collection', date: '2025', image: '/assets/projects/lullaby/lullaby_overview_01.webp', url: '#/lullaby' },
                            { label: 'Desi Dreamscape', date: '2025', image: '/assets/projects/desi-dreamscape/desi_overview_01.webp', url: '#/desi-dreamscape' },
                            { label: 'Gulabi Sheher', date: '2024', image: '/assets/projects/gulabi-sheher/gulabi_overview_01.webp', url: '#/gulabi-sheher' },
                            { label: 'Beyond Red', date: '2024', image: '/assets/projects/beyond-red/beyond_overview_01.webp', url: '#/beyond-red' },
                        ],
                        platformConfig: { label: 'COLLECTION', color: '#9D123D', icon: '🌸' },
                    },
                    sotd: {
                        id: 'academic-honors',
                        layout: 'certificate_grid',
                        title: 'Academic & Industry Experience',
                        items: [
                            { label: 'NIFT Daman — Textile Design', date: 'Graduating 2025', image: '/assets/character/surabhi-character.webp', url: '#/about' },
                            { label: 'Pantaloons — Kidswear Intern', date: '2024', image: '/assets/projects/lullaby/lullaby_palette_01.webp', url: '#/about' },
                            { label: 'Aptapaas — Print & Surface', date: '2024', image: '/assets/projects/desi-dreamscape/desi_palette_01.webp', url: '#/about' },
                            { label: 'Beads & Co. — Ornamentation', date: '2023', image: '/assets/projects/gulabi-sheher/gulabi_palette_01.webp', url: '#/about' },
                        ],
                        platformConfig: { label: 'EXPERIENCE', color: '#9D123D', icon: '🧵' },
                    },
                    sotm: {
                        id: 'exhibitions-showcases',
                        layout: 'certificate_grid',
                        title: 'Design Showcases',
                        items: [],
                        platformConfig: { label: 'SHOWCASE', color: '#9D123D', icon: '🏛️' },
                    },
                    other: {
                        id: 'recognitions-other',
                        layout: 'certificate_grid',
                        title: 'Workshops & Craft Research',
                        items: [],
                        platformConfig: { label: 'CRAFT', color: '#9D123D', icon: '✨' },
                    },
                },
                journey: {
                    title: 'MY CREATIVE JOURNEY',
                    subtitle: 'From NIFT Daman to Industry Internships',
                    islands: [
                        {
                            id: 'nift',
                            label: 'NIFT DAMAN',
                            period: '2021-2025',
                            image: '/assets/character/surabhi-character.webp',
                        },
                        {
                            id: 'pantaloons',
                            label: 'PANTALOONS',
                            period: 'KIDSWEAR INTERN',
                            image: '/assets/projects/lullaby/lullaby_overview_01.webp',
                        },
                        {
                            id: 'aptapaas',
                            label: 'APTAPAAS',
                            period: 'PRINT DESIGN',
                            image: '/assets/projects/desi-dreamscape/desi_overview_01.webp',
                        },
                    ],
                },
                skills: {
                    title: 'CREATIVE TOOLKIT',
                    subtitle: 'Textile craft, surface design & digital software',
                    items: [
                        { label: 'Print Design', texture: '/textures/about/reactduzybalon.webp', paintedTexture: '/textures/about/reactduzybalon_painted.webp', size: 'large', x: -2.5, y: 2, z: 0.3, phase: 0 },
                        { label: 'Surface Design', texture: '/textures/about/threejsduzybalon.webp', paintedTexture: '/textures/about/threejsduzybalon_painted.webp', size: 'large', x: 2.5, y: 2.5, z: 0.2, phase: 1.5 },
                        { label: 'Weaving & Dyeing', texture: '/textures/about/GSAPduzybalon.webp', paintedTexture: '/textures/about/GSAPduzybalon_painted.webp', size: 'large', x: 0, y: 3, z: 0.5, phase: 3 },
                        { label: 'Illustrator', texture: '/textures/about/JSSREDNIBALON.webp', paintedTexture: '/textures/about/JSSREDNIBALON_painted.webp', size: 'medium', x: -4, y: 1, z: -0.3, phase: 0.8 },
                        { label: 'Photoshop', texture: '/textures/about/csssrednibalon.webp', paintedTexture: '/textures/about/csssrednibalon_painted.webp', size: 'medium', x: 4, y: 1.5, z: -0.2, phase: 2.2 },
                        { label: 'InDesign', texture: '/textures/about/nextjssrednibalon.webp', paintedTexture: '/textures/about/nextjssrednibalon_painted.webp', size: 'medium', x: 0, y: 0.5, z: -0.4, phase: 4 },
                        { label: 'Repeat Pattern', texture: '/textures/about/htmlmalybalon.webp', paintedTexture: '/textures/about/htmlmalybalon_painted.webp', size: 'small', x: -5.5, y: 2.5, z: -0.8, phase: 1.2 },
                        { label: 'Embroidery', texture: '/textures/about/gitmalybalon.webp', paintedTexture: '/textures/about/gitmalybalon_painted.webp', size: 'small', x: 5.5, y: 3, z: -0.7, phase: 2.8 },
                        { label: 'Trend Forecast', texture: '/textures/about/figmamalybalon.webp', paintedTexture: '/textures/about/figmamalybalon_painted.webp', size: 'small', x: -3, y: 4.5, z: -0.5, phase: 3.5 },
                        { label: 'Colour Story', texture: '/textures/about/firebasemalybalon.webp', paintedTexture: '/textures/about/firebasemalybalon_painted.webp', size: 'small', x: 3.5, y: 4, z: -0.6, phase: 4.5 },
                    ],
                },
            },
        },
        {
            id: 'contact',
            type: 'contact',
            label: 'GET IN TOUCH',
            shortLabel: 'Contact',
            path: '/contact',
            side: 'right',
            relativeZ: -104,
            icon: '✉',
            color: '#F5E6E6',
            enterDistance: 8,
            sign: { style: 'two-line', lines: ['GET IN', 'TOUCH'], fontSize: 0.155 },
            textures: {
                door: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
                doorPainted: '/assets/heritage/heritage_fluted_arch_rect_door.jpg',
            },
            map: {
                x: 50, y: 12,
                paintedImage: '/assets/character/surabhi-character.webp',
                clipPath: 'polygon(35% 0%, 65% 0%, 65% 15%, 35% 15%)',
                labelPos: { x: 50, y: 6 },
            },
            subtitle: 'Collaborations, Commissions & Inquiries',
            meta: {
                title: 'Contact — Surabhi Chaudhary',
                description:
                    'Connect with Surabhi Chaudhary for textile design opportunities, bespoke commissions, pattern licensing, or collaborative projects.',
            },
            content: {
                backgroundImage: '/assets/contact/contact-atelier-bg.jpg',
                email: 'surabhi.chaudhari@nift.ac.in',
                personalEmail: 'surabhic510@gmail.com',
                phone: '+91 9653412024',
                socials: [
                    { id: 'behance', label: 'BEHANCE', url: 'https://www.behance.net/surabhichaudha3' },
                    { id: 'linkedin', label: 'LINKEDIN', url: 'https://www.linkedin.com/in/surabhi-chaudhari' },
                    { id: 'instagram-personal', label: 'INSTAGRAM (PERSONAL)', url: 'https://www.instagram.com/_sure.a.bee_?avpt=MWU2NjJwcmgwc2Rwaw==' },
                    { id: 'instagram-work', label: 'INSTAGRAM (WORK)', url: 'https://www.instagram.com/sour.werks?gwpx=MjdvM2lzeDdod3k3' },
                    { id: 'email', label: 'NIFT EMAIL', url: 'mailto:surabhi.chaudhari@nift.ac.in' },
                ],
            },
        },
    ],
};

export const siteConfig = baseSiteConfig;

export default siteConfig;

if (import.meta.hot) {
    import.meta.hot.accept(() => {
        import.meta.hot.invalidate('site.config changed — full reload');
    });
}

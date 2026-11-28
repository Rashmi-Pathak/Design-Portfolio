const fs = require('fs');

// 1. Update CorridorWalls.jsx
let cw = fs.readFileSync('interactive-3d-portfolio/src/components/canvas/corridor/CorridorWalls.jsx', 'utf8');

cw = cw.replace(
  "const floorTexture = useTexture(corridorTextures?.floor || '/textures/corridor/kawalekpodlogi.webp');\n    floorTexture.wrapS = floorTexture.wrapT = THREE.ClampToEdgeWrapping;",
  "const floorTexture = useTexture(corridorTextures?.floor || '/assets/corridor/whitewashed_wood_floor.jpg');\n    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping;"
);

cw = cw.replace(
  "const wallTexture = useTexture(corridorTextures?.wall || '/textures/corridor/wall_texture.webp');",
  "const wallTexture = useTexture(corridorTextures?.wall || '/assets/corridor/whitewashed_brick_wall.jpg');"
);

// Replace #e0e0e0 with #ffffff for bright, clean presentation of materials
cw = cw.split('color="#e0e0e0"').join('color="#ffffff"');

fs.writeFileSync('interactive-3d-portfolio/src/components/canvas/corridor/CorridorWalls.jsx', cw, 'utf8');
console.log('CorridorWalls.jsx updated with whitewashed textures and clean white tint');

// 2. Update EntranceDoors.jsx
let ed = fs.readFileSync('interactive-3d-portfolio/src/components/canvas/entrance/EntranceDoors.jsx', 'utf8');
ed = ed.replace(
  "const woodFloorTexture = useTexture('/assets/entrance/natural_wood_floor.jpg');",
  "const woodFloorTexture = useTexture(outdoorContent?.textures?.woodFloor || '/assets/entrance/whitewashed_wood_floor.jpg');"
);
fs.writeFileSync('interactive-3d-portfolio/src/components/canvas/entrance/EntranceDoors.jsx', ed, 'utf8');
console.log('EntranceDoors.jsx updated with whitewashed wood floor');

// 3. Update site.config.js
let sc = fs.readFileSync('interactive-3d-portfolio/src/site.config.js', 'utf8');
sc = sc.replace(
  "floor: '/textures/corridor/kawalekpodlogi.webp',",
  "floor: '/assets/corridor/whitewashed_wood_floor.jpg',"
);
sc = sc.replace(
  "wall: '/textures/corridor/wall_texture.webp',",
  "wall: '/assets/corridor/whitewashed_brick_wall.jpg',"
);
sc = sc.replace(
  "woodFloor: '/assets/entrance/natural_wood_floor.jpg',",
  "woodFloor: '/assets/entrance/whitewashed_wood_floor.jpg',"
);
fs.writeFileSync('interactive-3d-portfolio/src/site.config.js', sc, 'utf8');
console.log('site.config.js updated with corridor and entrance whitewashed textures');

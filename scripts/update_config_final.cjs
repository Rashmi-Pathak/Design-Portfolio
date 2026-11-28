const fs = require('fs');
const path = 'interactive-3d-portfolio/src/site.config.js';
let content = fs.readFileSync(path, 'utf8');

// Replace floor references with final horizontal wood floor
content = content.replace(
  "floor: '/assets/corridor/whitewashed_wood_floor.jpg',",
  "floor: '/assets/corridor/final_horizontal_wood_floor.jpg',"
);
content = content.replace(
  "woodFloor: '/assets/entrance/whitewashed_wood_floor.jpg',",
  "woodFloor: '/assets/entrance/final_horizontal_wood_floor.jpg',\n                floralInstallation: '/assets/entrance/traditional_floral_installation.png',"
);

// Replace ceiling reference with 3x3 coffered ceiling
content = content.replace(
  "ceiling: '/textures/corridor/ceiling_texture.webp',",
  "ceiling: '/assets/corridor/coffered_ceiling_3x3.jpg',"
);
content = content.replace(
  "ceilingTexture: '/textures/corridor/ceiling_texture.webp',",
  "ceilingTexture: '/assets/corridor/coffered_ceiling_3x3.jpg',"
);
content = content.replace(
  "floorTexture: '/textures/corridor/kawalekpodlogi.webp',",
  "floorTexture: '/assets/corridor/final_horizontal_wood_floor.jpg',"
);

fs.writeFileSync(path, content, 'utf8');
console.log('site.config.js updated successfully!');

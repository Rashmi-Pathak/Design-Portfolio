const fs = require('fs');
const path = 'interactive-3d-portfolio/src/config/texturePreloadList.js';
let content = fs.readFileSync(path, 'utf8');

if (!content.includes('whitewashed_wood_floor.jpg')) {
  content = content.replace(
    "'/assets/entrance/natural_wood_floor.jpg',",
    "'/assets/entrance/natural_wood_floor.jpg',\n    '/assets/entrance/whitewashed_wood_floor.jpg',\n    '/assets/corridor/whitewashed_wood_floor.jpg',\n    '/assets/corridor/whitewashed_brick_wall.jpg',\n    '/assets/branding/surabhi_calligraphy.png',\n    '/assets/character/surabhi_standing.png',"
  );
  fs.writeFileSync(path, content, 'utf8');
  console.log('texturePreloadList.js updated with new assets');
} else {
  console.log('texturePreloadList.js already up to date');
}

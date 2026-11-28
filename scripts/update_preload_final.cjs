const fs = require('fs');
const path = 'interactive-3d-portfolio/src/config/texturePreloadList.js';
let content = fs.readFileSync(path, 'utf8');

if (!content.includes('final_horizontal_wood_floor.jpg')) {
  content = content.replace(
    "'/assets/entrance/whitewashed_wood_floor.jpg',",
    "'/assets/entrance/final_horizontal_wood_floor.jpg',\n    '/assets/corridor/final_horizontal_wood_floor.jpg',\n    '/assets/corridor/coffered_ceiling_3x3.jpg',\n    '/assets/entrance/traditional_floral_installation.png',\n    '/assets/entrance/whitewashed_wood_floor.jpg',"
  );
  fs.writeFileSync(path, content, 'utf8');
  console.log('texturePreloadList.js updated successfully!');
} else {
  console.log('texturePreloadList.js already includes final assets');
}

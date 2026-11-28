const fs = require('fs');
const path = 'interactive-3d-portfolio/src/site.config.js';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(
    "brickWall: '/assets/entrance/dusty_rose_brick_wall.jpg',",
    "brickWall: '/assets/entrance/offwhite_brick_wall.jpg',\n                woodFloor: '/assets/entrance/natural_wood_floor.jpg',\n                jhula: '/assets/entrance/surabhi_jhula.png',\n                decorativeVase: '/assets/entrance/decorative_vase.png',"
);

content = content.replace("stonePath: '/assets/entrance/dusty_rose_stone_path.png',", "");

fs.writeFileSync(path, content, 'utf8');
console.log('site.config.js updated successfully!');

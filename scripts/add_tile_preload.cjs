const fs = require('fs');
let code = fs.readFileSync('src/config/texturePreloadList.js', 'utf8');
if (!code.includes('/assets/entrance/dusty_rose_floor_tile.jpg')) {
  code = code.replace("'/assets/entrance/dusty_rose_stone_path.png',", "'/assets/entrance/dusty_rose_stone_path.png',\n    '/assets/entrance/dusty_rose_floor_tile.jpg',");
  fs.writeFileSync('src/config/texturePreloadList.js', code, 'utf8');
  console.log('Added floor tile to preload list');
} else {
  console.log('Floor tile already in preload list');
}

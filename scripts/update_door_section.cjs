const fs = require('fs');
let code = fs.readFileSync('interactive-3d-portfolio/src/components/canvas/corridor/DoorSection.jsx', 'utf8');
code = code.replace(
  "corridorTextures?.wall || '/textures/corridor/wall_texture.webp'",
  "corridorTextures?.wall || '/assets/corridor/whitewashed_brick_wall.jpg'"
);
fs.writeFileSync('interactive-3d-portfolio/src/components/canvas/corridor/DoorSection.jsx', code, 'utf8');
console.log('DoorSection.jsx updated with whitewashed brick wall fallback');

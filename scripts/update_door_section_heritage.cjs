const fs = require('fs');
const filePath = 'interactive-3d-portfolio/src/components/canvas/corridor/DoorSection.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(/\r\n/g, '\n');

// 1. Update fallback door textures
content = content.replace(
    "roomConfig.textures?.door || '/textures/corridor/doors/drzwiprojekty.webp'",
    "roomConfig.textures?.door || '/assets/heritage/heritage_studded_door_full.png'"
);
content = content.replace(
    "roomConfig.textures?.doorPainted || '/textures/corridor/doors/drzwiprojekty_painted.webp'",
    "roomConfig.textures?.doorPainted || '/assets/heritage/heritage_studded_door_full.png'"
);

// 2. Update default doorRatio to 0.504 to match traditional door
content = content.replace(
    "const doorRatio = roomConfig.doorRatio ?? 0.376;",
    "const doorRatio = roomConfig.doorRatio ?? 0.504;"
);

// 3. Update door materials to color="#ffffff"
content = content.replace(
    '<meshBasicMaterial color="#e0e0e0"\n                                map={doorPaintedTexture}',
    '<meshBasicMaterial color="#ffffff"\n                                map={doorPaintedTexture}'
);
content = content.replace(
    '<revealMaterial color="#e0e0e0"\n                                ref={doorMaterialRef}',
    '<revealMaterial color="#ffffff"\n                                ref={doorMaterialRef}'
);
content = content.replace(
    '<meshBasicMaterial color="#e0e0e0"\n                            map={frameTexture}',
    '<meshBasicMaterial color="#ffffff"\n                            map={frameTexture}'
);

// 4. If using heritage studded door, hide redundant modern silver lever handle
content = content.replace(
    "const hasHandle = true;", // if any
    "const hasHandle = !doorTexturePath.includes('heritage_studded');"
);

// In handle group rendering:
content = content.replace(
    "{/* Handle Layer - pivot at screw position */}\n                        <group ref={handleRef}",
    "{/* Handle Layer - hidden for traditional studded doors with built-in ring knockers */}\n                        {!doorTexturePath.includes('heritage_studded') && <group ref={handleRef}"
);
content = content.replace(
    "</group>\n                    </group>",
    "</group>}\n                    </group>"
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated DoorSection.jsx for Heritage Studded Door!');

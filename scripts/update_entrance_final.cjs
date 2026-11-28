const fs = require('fs');
const path = 'interactive-3d-portfolio/src/components/canvas/entrance/EntranceDoors.jsx';
let code = fs.readFileSync(path, 'utf8');

// 1. Update floor texture
code = code.replace(
  /const woodFloorTexture = useTexture\([^)]+\);/,
  "const woodFloorTexture = useTexture(outdoorContent?.textures?.woodFloor || '/assets/entrance/final_horizontal_wood_floor.jpg');"
);

// 2. Add floralInstallationTexture import
if (!code.includes('floralInstallationTexture')) {
  code = code.replace(
    "const vaseTexture = useTexture(outdoorContent?.textures?.decorativeVase || '/assets/entrance/decorative_vase.png');",
    "const vaseTexture = useTexture(outdoorContent?.textures?.decorativeVase || '/assets/entrance/decorative_vase.png');\n    const floralInstallationTexture = useTexture(outdoorContent?.textures?.floralInstallation || '/assets/entrance/traditional_floral_installation.png');"
  );
}

// 3. Update Left Side decoration
const oldLeft = `{/* === 6. LEFT SIDE (Clean & Curated: Decorative Ceramic Textile Vase) === */}
            <mesh position={[-2.4, floorY + 0.72, 0.9]}>
                <planeGeometry args={[1.0, 1.5]} />
                <meshBasicMaterial color="#ffffff" map={vaseTexture} transparent={true} depthWrite={false} />
            </mesh>`;

const newLeft = `{/* === 6. LEFT SIDE: TRADITIONAL INDIAN FLORAL INSTALLATION (image 20261115-113013) === */}
            {/* Large decorative installation: banana leaves, white/pink flowers, golden pots, carved stands, golden elephant */}
            <mesh position={[-3.8, floorY + 1.5, 0.75]}>
                <planeGeometry args={[3.34, 3.0]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={floralInstallationTexture}
                    transparent={true}
                    depthWrite={false}
                />
            </mesh>`;

if (code.includes('LEFT SIDE (Clean & Curated: Decorative Ceramic Textile Vase)')) {
  code = code.replace(oldLeft, newLeft);
}

fs.writeFileSync(path, code, 'utf8');
console.log('EntranceDoors.jsx updated with final floor texture and traditional floral installation!');

const fs = require('fs');
const path = 'interactive-3d-portfolio/src/components/canvas/corridor/CorridorWalls.jsx';
let code = fs.readFileSync(path, 'utf8');

// 1. Floor texture
code = code.replace(
  "useTexture(corridorTextures?.floor || '/assets/corridor/whitewashed_wood_floor.jpg')",
  "useTexture(corridorTextures?.floor || '/assets/corridor/final_horizontal_wood_floor.jpg')"
);

// 2. Ceiling texture
code = code.replace(
  "useTexture(corridorTextures?.ceiling || '/textures/corridor/ceiling_texture.webp')",
  "useTexture(corridorTextures?.ceiling || '/assets/corridor/coffered_ceiling_3x3.jpg')"
);

// 3. Update Ceiling section to include warm golden illumination and clean [1, 1] mapping
const oldCeilingSection = `{/* Ceiling with texture - alternating tiles for seamless pattern */}
            {(() => {
                const tileLength = 10; // Match floor tile length
                const tileWidth = 7;   // Ceiling width (matching corridor)
                const tiles = [];
                const ceilingY = corridorHeight / 2;

                // Use same global Z alignment as floor
                const segmentEndZ = effectiveStart - effectiveLength;

                // First tile position with fine-tuned offset (same as floor)
                const CEILING_START_OFFSET = 2; // Match floor offset
                const firstTileIndex = Math.floor(effectiveStart / tileLength);
                let tileZ = firstTileIndex * tileLength - tileLength / 2 + CEILING_START_OFFSET;

                while (tileZ + tileLength / 2 > segmentEndZ) {
                    // Use global tile index for alternating pattern
                    const globalTileIndex = Math.round(tileZ / tileLength);
                    const isMirrored = Math.abs(globalTileIndex) % 2 === 1;

                    tiles.push(
                        <mesh
                            key={\`ceiling-tile-\${tileZ.toFixed(1)}\`}
                            position={[0, ceilingY, tileZ]}
                            rotation={[Math.PI / 2, 0, isMirrored ? Math.PI : 0]}
                            scale={[isMirrored ? -1 : 1, 1, 1]}
                        >
                            <planeGeometry args={[tileWidth, tileLength]} />
                            <meshBasicMaterial color="#ffffff"
                                map={ceilingTexture}
                                map-repeat={[tileWidth / 2, tileLength / 2]}
                                side={THREE.DoubleSide}
                                roughness={1}
                                metalness={0}
                            />
                        </mesh>
                    );
                    tileZ -= tileLength;
                }
                return tiles;
            })()}`;

const newCeilingSection = `{/* === 3x3 COFFERED WOODEN ILLUMINATED CEILING (IMG_0254.PNG) === */}
            {(() => {
                const tileLength = 8;  // Elegant modular length for coffered 3x3 grid
                const tileWidth = 7;   // Matching corridor width
                const tiles = [];
                const ceilingY = corridorHeight / 2;
                const segmentEndZ = effectiveStart - effectiveLength;
                const CEILING_START_OFFSET = 2;
                const firstTileIndex = Math.floor(effectiveStart / tileLength);
                let tileZ = firstTileIndex * tileLength - tileLength / 2 + CEILING_START_OFFSET;

                while (tileZ + tileLength / 2 > segmentEndZ) {
                    tiles.push(
                        <group key={\`ceiling-panel-\${tileZ.toFixed(1)}\`}>
                            {/* 3x3 Coffered Wooden Ceiling Panel */}
                            <mesh
                                position={[0, ceilingY, tileZ]}
                                rotation={[Math.PI / 2, 0, 0]}
                            >
                                <planeGeometry args={[tileWidth, tileLength]} />
                                <meshBasicMaterial
                                    color="#ffffff"
                                    map={ceilingTexture}
                                    side={THREE.DoubleSide}
                                    roughness={0.9}
                                    metalness={0.05}
                                />
                            </mesh>

                            {/* Warm Golden LED Illumination */}
                            <pointLight
                                position={[0, ceilingY - 0.25, tileZ]}
                                color="#ffb855"
                                intensity={0.4}
                                distance={8}
                            />
                        </group>
                    );
                    tileZ -= tileLength;
                }
                return tiles;
            })()}`;

if (code.includes('Ceiling with texture - alternating tiles for seamless pattern')) {
  code = code.replace(oldCeilingSection, newCeilingSection);
}

fs.writeFileSync(path, code, 'utf8');
console.log('CorridorWalls.jsx updated with final floor and 3x3 illuminated ceiling!');

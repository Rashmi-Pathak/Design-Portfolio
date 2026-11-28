const fs = require('fs');
const filePath = 'interactive-3d-portfolio/src/components/canvas/corridor/SegmentDoors.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace textures fallbacks
content = content.replace(
    "corridorTextures?.decorWhileTrue || '/textures/corridor/decorations/while_true_loop.webp'",
    "corridorTextures?.decorWhileTrue || '/textures/corridor/decorations/where_threads_tell_stories.png'"
);
content = content.replace(
    "corridorTextures?.decorCoffee || '/textures/corridor/decorations/coffee_debug.webp'",
    "corridorTextures?.decorCoffee || '/textures/corridor/decorations/textile_studio_right.png'"
);
content = content.replace(
    "corridorTextures?.decorIdea || '/textures/corridor/decorations/idea_process.webp'",
    "corridorTextures?.decorIdea || '/textures/corridor/decorations/fashion_sketch_left.png'"
);

// Replace left wall panel and decoration
const oldLeftBlock = `            {/* === LEFT WALL PANEL (Brainstorming) === */}
            <mesh position={[-(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, corridorHeight, wallThickness]} />
                <meshBasicMaterial color="#e0e0e0" map={wallTexture} roughness={0.95} />
            </mesh>
            {/* Decoration Left (Idea Process) */}
            {/* 
                EDYCJA GRAFIKI LEWEJ (Idea):
                - rotation={[x, y, z]} -> Obrót (np. z = 0.1 to lekki przechył)
                - args={[Szerokość, Wysokość]} -> Rozmiar
            */}
            <mesh
                position={[-(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0.07]}
                rotation={[0, 0, 0.05]}
            >
                <planeGeometry args={[1.2, 1.2 / 0.402]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={ideaTexture}
                    transparent={true}
                    roughness={0.9}
                    alphaTest={0.1}
                />
            </mesh>`;

const newLeftBlock = `            {/* === LEFT WALL PANEL (Fashion Sketches & Draping) === */}
            <mesh position={[-(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, corridorHeight, wallThickness]} />
                <meshBasicMaterial color="#ffffff" map={wallTexture} roughness={0.95} />
            </mesh>
            {/* Decoration Left: Fashion Illustration & Draping Sketches */}
            <mesh
                position={[-(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY + 0.05, 0.07]}
                rotation={[0, 0, 0]}
            >
                <planeGeometry args={[2.14, 2.85]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={ideaTexture}
                    transparent={true}
                    depthWrite={false}
                />
            </mesh>`;

content = content.replace(oldLeftBlock, newLeftBlock);

// Replace right wall panel and decoration
const oldRightBlock = `            {/* === RIGHT WALL PANEL (Coffee & Bug) === */}
            <mesh position={[(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, corridorHeight, wallThickness]} />
                <meshBasicMaterial color="#e0e0e0" map={wallTexture} roughness={0.95} />
            </mesh>
            {/* Decoration Right (Coffee) */}
            {/* 
                EDYCJA GRAFIKI PRAWEJ (Coffee):
            */}
            <mesh
                position={[(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0.08]}
                rotation={[0, 0, -0.05]}
            >
                <planeGeometry args={[2.2, 2.2 / 1.833]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={coffeeTexture}
                    transparent={true}
                    roughness={0.9}
                    alphaTest={0.1}
                />
            </mesh>`;

const newRightBlock = `            {/* === RIGHT WALL PANEL (Textile Design Studio) === */}
            <mesh position={[(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, corridorHeight, wallThickness]} />
                <meshBasicMaterial color="#ffffff" map={wallTexture} roughness={0.95} />
            </mesh>
            {/* Decoration Right: Textile Design Studio, Loom & Tools */}
            <mesh
                position={[(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY + 0.05, 0.07]}
                rotation={[0, 0, 0]}
            >
                <planeGeometry args={[2.14, 2.85]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={coffeeTexture}
                    transparent={true}
                    depthWrite={false}
                />
            </mesh>`;

content = content.replace(oldRightBlock, newRightBlock);

// Replace top wall panel and decoration
const oldTopBlock = `            {/* === TOP WALL PANEL (While True) === */}
            <mesh position={[0, topWallCenterY, 0]}>
                <boxGeometry args={[doorOpeningWidth, topWallHeight, wallThickness]} />
                <meshBasicMaterial color="#e0e0e0" map={wallTexture} roughness={0.95} />
            </mesh>
            {/* Decoration Top (While True) */}
            <mesh position={[0, topWallCenterY, 0.07]}>
                <planeGeometry args={[1.4, 1.4 / 1.833]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={whileTrueTexture}
                    transparent={true}
                    roughness={0.9}
                    alphaTest={0.1}
                />
            </mesh>`;

const newTopBlock = `            {/* === TOP WALL PANEL === */}
            <mesh position={[0, topWallCenterY, 0]}>
                <boxGeometry args={[doorOpeningWidth, topWallHeight, wallThickness]} />
                <meshBasicMaterial color="#ffffff" map={wallTexture} roughness={0.95} />
            </mesh>
            {/* Decoration Top: "Where Threads Tell Stories" Script */}
            <mesh position={[0, topWallCenterY + 0.05, 0.08]}>
                <planeGeometry args={[2.0, 0.55]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={whileTrueTexture}
                    transparent={true}
                    depthWrite={false}
                />
            </mesh>`;

content = content.replace(oldTopBlock, newTopBlock);

// Frame
content = content.replace(
    `<meshBasicMaterial color="#e0e0e0"\n                    map={frameTexture}\n                    transparent={true}\n                    alphaTest={0.1}\n                    roughness={0.9}\n                    depthWrite={false}\n                />`,
    `<meshBasicMaterial color="#ffffff"\n                    map={frameTexture}\n                    transparent={true}\n                    alphaTest={0.05}\n                    roughness={0.9}\n                    depthWrite={false}\n                />`
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Updated SegmentDoors.jsx successfully');

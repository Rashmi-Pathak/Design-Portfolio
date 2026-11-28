const fs = require('fs');
const filePath = 'interactive-3d-portfolio/src/components/canvas/entrance/EntranceDoors.jsx';
let content = fs.readFileSync(filePath, 'utf8');

content = content.replace(/\r\n/g, '\n');

// 1. Update door textures to studded door leaves
content = content.replace(
    "const doorLeftTexture = useTexture(outdoorContent?.textures?.doorLeft || '/assets/entrance/surabhi_door_left.png');",
    "const doorLeftTexture = useTexture(outdoorContent?.textures?.doorLeft || '/assets/heritage/heritage_studded_door_left.png');"
);
content = content.replace(
    "const doorRightTexture = useTexture(outdoorContent?.textures?.doorRight || '/assets/entrance/surabhi_door_right.png');",
    "const doorRightTexture = useTexture(outdoorContent?.textures?.doorRight || '/assets/heritage/heritage_studded_door_right.png');"
);

// 2. Adjust dimensions for grand studded double doors
content = content.replace("const doorWidth = 0.854;", "const doorWidth = 0.78;");
content = content.replace("const doorHeight = 2.4;", "const doorHeight = 2.85;");
content = content.replace("const doorBottomY = floorY + 0.38;", "const doorBottomY = floorY + 0.15;");

// 3. Replace door rendering section in JSX
const oldDoorSection = `            {/* === 5. SPECIAL HERITAGE ARCHED ENTRANCE DOOR === */}
            {/* Matching Symmetrical Floral Planters Flanking Entrance Steps */}
            <mesh position={[-1.9, floorY + 0.48, 0.75]}>
                <planeGeometry args={[0.95, 0.95]} />
                <meshBasicMaterial color="#ffffff" map={planterTexture} transparent={true} depthWrite={false} />
            </mesh>
            <mesh position={[1.9, floorY + 0.48, 0.75]}>
                <planeGeometry args={[0.95, 0.95]} />
                <meshBasicMaterial color="#ffffff" map={planterTexture} transparent={true} depthWrite={false} />
            </mesh>

            {/* Architectural Outer Wooden Arch Frame Shadow & Border */}
            <mesh position={[0, floorY + 1.55, 0.08]}>
                <planeGeometry args={[1.56, 3.25]} />
                <meshBasicMaterial color="#2d1d13" transparent={true} opacity={0.45} depthWrite={false} />
            </mesh>

            {/* Focal Arched Wooden Door with Fluted Detailing and Brass Handle */}
            <group ref={leftDoorRef} position={[-0.65, floorY + 1.55, 0.12]}>
                {/* Clickable Interactive Door Panel */}
                <mesh
                    position={[0.65, 0, 0.02]}
                    onClick={handleClick}
                    onPointerEnter={handlePointerEnter}
                    onPointerLeave={handlePointerLeave}
                >
                    <planeGeometry args={[1.32, 1.32 * (924 / 379)]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={archedDoorTexture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                    />
                </mesh>

                {/* 3D Door Body Thickness */}
                <mesh position={[0.65, 0, -0.015]}>
                    <boxGeometry args={[1.28, 1.28 * (924 / 379) * 0.98, 0.04]} />
                    <meshBasicMaterial color="#7a4f35" roughness={0.7} />
                </mesh>
            </group>`;

const newDoorSection = `            {/* === 5. SPECIAL HERITAGE STUDDED ARCHED ENTRANCE DOUBLE DOORS === */}
            {/* Matching Symmetrical Floral Planters Flanking Entrance Steps */}
            <mesh position={[-1.9, floorY + 0.48, 0.75]}>
                <planeGeometry args={[0.95, 0.95]} />
                <meshBasicMaterial color="#ffffff" map={planterTexture} transparent={true} depthWrite={false} />
            </mesh>
            <mesh position={[1.9, floorY + 0.48, 0.75]}>
                <planeGeometry args={[0.95, 0.95]} />
                <meshBasicMaterial color="#ffffff" map={planterTexture} transparent={true} depthWrite={false} />
            </mesh>

            {/* Architectural Outer Wooden Arch Frame Shadow & Trim */}
            <mesh position={[0, doorCenterY, 0.08]}>
                <planeGeometry args={[doorOpeningWidth + 0.16, doorHeight + 0.14]} />
                <meshBasicMaterial color="#2d1d13" transparent={true} opacity={0.55} depthWrite={false} />
            </mesh>

            {/* LEFT STUDDED DOOR PANEL (Hinged at left edge) */}
            <group ref={leftDoorRef} position={[-doorWidth, doorCenterY, 0.12]}>
                <mesh
                    position={[doorWidth / 2, 0, 0.02]}
                    onClick={handleClick}
                    onPointerEnter={handlePointerEnter}
                    onPointerLeave={handlePointerLeave}
                >
                    <planeGeometry args={[doorWidth, doorHeight]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={doorLeftTexture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                    />
                </mesh>
                <mesh position={[doorWidth / 2, 0, -0.015]}>
                    <boxGeometry args={[doorWidth * 0.96, doorHeight * 0.98, 0.04]} />
                    <meshBasicMaterial color="#4a2e1d" roughness={0.7} />
                </mesh>
            </group>

            {/* RIGHT STUDDED DOOR PANEL (Hinged at right edge) */}
            <group ref={rightDoorRef} position={[doorWidth, doorCenterY, 0.12]}>
                <mesh
                    position={[-doorWidth / 2, 0, 0.02]}
                    onClick={handleClick}
                    onPointerEnter={handlePointerEnter}
                    onPointerLeave={handlePointerLeave}
                >
                    <planeGeometry args={[doorWidth, doorHeight]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={doorRightTexture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                    />
                </mesh>
                <mesh position={[-doorWidth / 2, 0, -0.015]}>
                    <boxGeometry args={[doorWidth * 0.96, doorHeight * 0.98, 0.04]} />
                    <meshBasicMaterial color="#4a2e1d" roughness={0.7} />
                </mesh>
            </group>`;

content = content.replace(oldDoorSection, newDoorSection);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated EntranceDoors.jsx with Heritage Studded Double Doors!');

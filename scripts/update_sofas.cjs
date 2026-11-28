const fs = require('fs');
const path = require('path');

const file = path.resolve(__dirname, '../src/components/canvas/corridor/CorridorDecorations.jsx');
let content = fs.readFileSync(file, 'utf8');

const normalize = s => s.replace(/\r\n/g, '\n');
content = normalize(content);

const oldSofas = `    // Sofas placed before EVERY door, on the SAME SIDE of the corridor as the door
    // Sized grandly (3.24m x 1.72m) as requested
    const doorSofas = useMemo(() => {
        return [
            // Before Lullaby (door at zOffset - 12, side left)
            { z: zOffset - 7.2, side: 'left' },
            // Before Desi Dreamscape (door at zOffset - 24, side right)
            { z: zOffset - 19.5, side: 'right' },
            // Before Gulabi Sheher (door at zOffset - 38, side left)
            { z: zOffset - 33.5, side: 'left' },
            // Before Beyond Red (door at zOffset - 50, side right)
            { z: zOffset - 45.5, side: 'right' },
            // Before Design Archive (door at zOffset - 64, side left)
            { z: zOffset - 59.5, side: 'left' },
            // Before The Designer / About (door at zOffset - 76, side right)
            { z: zOffset - 71.5, side: 'right' },
            // Before Collections Featured (door at zOffset - 88, side left)
            { z: zOffset - 83.5, side: 'left' },
        ];
    }, [zOffset]);`;

const newSofas = `    // Sofas placed before EVERY door, on the SAME SIDE of the corridor as the door
    // Sized grandly (3.24m - 3.25m wide)
    // Desi Dreamscape, Beyond Red, and The Designer use the new cream & gold settee sofa
    const doorSofas = useMemo(() => {
        return [
            // Before Lullaby (door at zOffset - 12, side left)
            { id: 'lullaby', z: zOffset - 7.2, side: 'left', model: 'chaise' },
            // Before Desi Dreamscape (door at zOffset - 24, side right) -> New cream-gold sofa
            { id: 'desi_dreamscape', z: zOffset - 19.5, side: 'right', model: 'cream_gold' },
            // Before Gulabi Sheher (door at zOffset - 38, side left)
            { id: 'gulabi_sheher', z: zOffset - 33.5, side: 'left', model: 'chaise' },
            // Before Beyond Red (door at zOffset - 50, side right) -> New cream-gold sofa
            { id: 'beyond_red', z: zOffset - 45.5, side: 'right', model: 'cream_gold' },
            // Before Design Archive (door at zOffset - 64, side left)
            { id: 'design_archive', z: zOffset - 59.5, side: 'left', model: 'chaise' },
            // Before The Designer / About (door at zOffset - 76, side right) -> New cream-gold sofa
            { id: 'the_designer', z: zOffset - 71.5, side: 'right', model: 'cream_gold' },
            // Before Collections Featured (door at zOffset - 88, side left)
            { id: 'collections_featured', z: zOffset - 83.5, side: 'left', model: 'chaise' },
        ];
    }, [zOffset]);`;

const oldRender = `{/* === HERITAGE LUXURY CHAISE LOUNGE SETTEE SOFAS (BEFORE EVERY DOOR, ON SAME SIDE) === */}
            {doorSofas.filter(s => s.z <= zClip).map((sofa, idx) => {
                const isLeft = sofa.side === 'left';
                const sofaX = isLeft ? -wallX + 0.65 : wallX - 0.65;
                const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;

                return (
                    <group key={\`door-sofa-\${idx}\`} position={[sofaX, floorY, sofa.z]} rotation={[0, rotY, 0]}>
                        {/* Floor Contact Shadow */}
                        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                            <planeGeometry args={[3.4, 1.1]} />
                            <meshBasicMaterial color="#140d07" transparent={true} opacity={0.35} depthWrite={false} />
                        </mesh>
                        {/* Carved Wood Chaise Lounge with Patterned Cushions (1024x545) — Grand 3.24m x 1.72m */}
                        <mesh position={[0, 1.72 / 2, 0]}>
                            <planeGeometry args={[3.24, 1.72]} />
                            <meshBasicMaterial
                                color="#ffffff"
                                map={chaiseSofaTexture}
                                transparent={true}
                                alphaTest={0.05}
                                depthWrite={false}
                                side={THREE.DoubleSide}
                            />
                        </mesh>
                    </group>
                );
            })}`;

const newRender = `{/* === HERITAGE LUXURY CHAISE LOUNGE & CREAM-GOLD SETTEE SOFAS (BEFORE EVERY DOOR, ON SAME SIDE) === */}
            {doorSofas.filter(s => s.z <= zClip).map((sofa, idx) => {
                const isLeft = sofa.side === 'left';
                const sofaX = isLeft ? -wallX + 0.65 : wallX - 0.65;
                const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;
                const isCreamGold = sofa.model === 'cream_gold';
                const sofaWidth = isCreamGold ? 3.25 : 3.24;
                const sofaHeight = isCreamGold ? 1.62 : 1.72;
                const texture = isCreamGold ? creamGoldSofaTexture : chaiseSofaTexture;

                return (
                    <group key={\`door-sofa-\${idx}\`} position={[sofaX, floorY, sofa.z]} rotation={[0, rotY, 0]}>
                        {/* Floor Contact Shadow */}
                        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                            <planeGeometry args={[3.4, 1.1]} />
                            <meshBasicMaterial color="#140d07" transparent={true} opacity={0.35} depthWrite={false} />
                        </mesh>
                        {/* Luxury Sofa Mesh */}
                        <mesh position={[0, sofaHeight / 2, 0]}>
                            <planeGeometry args={[sofaWidth, sofaHeight]} />
                            <meshBasicMaterial
                                color="#ffffff"
                                map={texture}
                                transparent={true}
                                alphaTest={0.05}
                                depthWrite={false}
                                side={THREE.DoubleSide}
                            />
                        </mesh>
                    </group>
                );
            })}`;

if (!content.includes(oldSofas)) {
    console.error('oldSofas not found!');
    process.exit(1);
}
content = content.replace(oldSofas, newSofas);

if (!content.includes(oldRender)) {
    console.error('oldRender not found!');
    process.exit(1);
}
content = content.replace(oldRender, newRender);

fs.writeFileSync(file, content, 'utf8');
console.log('Successfully updated sofas in CorridorDecorations.jsx!');

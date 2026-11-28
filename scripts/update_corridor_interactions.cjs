const fs = require('fs');
const path = require('path');

const file = path.resolve(__dirname, '../src/components/canvas/corridor/CorridorDecorations.jsx');
let content = fs.readFileSync(file, 'utf8');

const normalize = s => s.replace(/\r\n/g, '\n');
content = normalize(content);

// 1. Add hoopsPrintsUrl definition
if (!content.includes('hoopsPrintsUrl')) {
    content = content.replace(
        "const creamGoldSofaUrl = '/assets/heritage/heritage_sofa_cream_gold.png';",
        "const creamGoldSofaUrl = '/assets/heritage/heritage_sofa_cream_gold.png';\nconst hoopsPrintsUrl = '/assets/heritage/heritage_embroidery_hoops_prints.png';"
    );
}

// 2. Add hoopsPrintsTexture in CorridorDecorations
if (!content.includes('hoopsPrintsTexture')) {
    content = content.replace(
        "const creamGoldSofaTexture = useTexture(corridorTextures?.sofaCreamGold || creamGoldSofaUrl);",
        "const creamGoldSofaTexture = useTexture(corridorTextures?.sofaCreamGold || creamGoldSofaUrl);\n    const hoopsPrintsTexture = useTexture(corridorTextures?.hoopsPrints || hoopsPrintsUrl);"
    );
}

// 3. Update InspectableFrame implementation
const oldInspectableRegex = /const InspectableFrame = \(\{[\s\S]*?return \(\s*<group[\s\S]*?<\/group>\s*\);\s*\};/;

const newInspectable = `const InspectableFrame = ({ frame, wallX, frameTexture, framePaintedTexture, setCameraOverride }) => {
    const { camera, viewport } = useThree();
    const { fontForText } = useSiteConfig();
    const groupRef = useRef();
    const frameMaterialRef = useRef();
    const framePaintedRef = useRef();
    const compileFramesRef = useRef(0);
    const hideDelayRef = useRef();

    // Original position & rotation on the corridor wall
    const originalPos = useMemo(() => new THREE.Vector3(
        frame.side === 'left' ? -wallX + (frame.offsetFromWall || 0) : wallX - (frame.offsetFromWall || 0),
        frame.y,
        frame.z
    ), [frame, wallX]);

    const originalRot = useMemo(() => new THREE.Euler(
        0, frame.side === 'left' ? Math.PI / 2 : -Math.PI / 2, 0
    ), [frame.side]);

    const [isHovered, setIsHovered] = useState(false);
    const [isInspected, setIsInspected] = useState(false);

    const isTouch = useMemo(() => isTouchDevice(), []);
    const isMobile = isTouch && (typeof window !== 'undefined' ? window.innerWidth < 768 : false);

    // Turn off camera override when component unmounts
    useEffect(() => {
        return () => {
            if (isInspected) {
                if (setCameraOverride) setCameraOverride(false);
                window.dispatchEvent(new CustomEvent('inspectChange', { detail: false }));
            }
        };
    }, [isInspected, setCameraOverride]);

    // Press Escape to return inspected frame to the wall
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isInspected) {
                setIsInspected(false);
                if (setCameraOverride) setCameraOverride(false);
                window.dispatchEvent(new CustomEvent('inspectChange', { detail: false }));
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isInspected, setCameraOverride]);

    // Cursor pointer on hover or inspected
    useEffect(() => {
        if ((isHovered || isInspected) && !isMobile) document.body.style.cursor = 'pointer';
        else document.body.style.cursor = 'auto';
    }, [isHovered, isInspected, isMobile]);

    // Color reveal transition on hover or inspect
    useEffect(() => {
        if (!frameMaterialRef.current) return;

        const shouldBePainted = isHovered || isInspected;

        if (shouldBePainted) {
            if (hideDelayRef.current) hideDelayRef.current.kill();
            if (framePaintedRef.current) framePaintedRef.current.visible = true;

            gsap.to(frameMaterialRef.current, {
                uProgress: 1.0,
                duration: 0.6,
                ease: 'power2.out',
                overwrite: true
            });
        } else {
            gsap.to(frameMaterialRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });

            hideDelayRef.current = gsap.delayedCall(0.55, () => {
                if (framePaintedRef.current) framePaintedRef.current.visible = false;
            });
        }

        return () => {
            if (hideDelayRef.current) hideDelayRef.current.kill();
        };
    }, [isHovered, isInspected]);

    useFrame((state, delta) => {
        if (!groupRef.current) return;

        if (compileFramesRef.current < 2) {
            compileFramesRef.current++;
            if (compileFramesRef.current === 2) {
                if (!isHovered && !isInspected && framePaintedRef.current) {
                    framePaintedRef.current.visible = false;
                }
            }
        }

        if (isInspected) {
            // Float smoothly in front of the camera
            camera.getWorldDirection(tempCamDir);

            const baseDistance = 1.4;
            const aspectOffset = Math.max(0, 1.8 - viewport.aspect) * 1.2;
            const distance = Math.min(2.5, Math.max(1.3, baseDistance + aspectOffset));

            tempPos.copy(camera.position).add(tempCamDir.multiplyScalar(distance));
            tempRot.copy(camera.quaternion);

            // Responsive 3D Card tilt with mouse movement
            const tiltX = -state.pointer.y * 0.35;
            const tiltY = state.pointer.x * 0.35;
            tempEuler.set(tiltX, tiltY, 0);
            tempQuat.setFromEuler(tempEuler);
            tempRot.multiply(tempQuat);

            tempScale.set(1.25, 1.25, 1.25);
        } else if (isHovered && !isMobile) {
            // Hover tilt directly on the wall!
            tempPos.copy(originalPos).add(new THREE.Vector3(frame.side === 'left' ? 0.06 : -0.06, 0, 0));
            tempRot.setFromEuler(originalRot);

            // Subtle dynamic card tilt when hovering on the wall
            const tiltPitch = -state.pointer.y * 0.14;
            const tiltYaw = (frame.side === 'left' ? 1 : -1) * state.pointer.x * 0.14;
            tempEuler.set(tiltPitch, tiltYaw, 0);
            tempQuat.setFromEuler(tempEuler);
            tempRot.multiply(tempQuat);

            tempScale.set(1.04, 1.04, 1.04);
        } else {
            // Return to rest position on wall
            tempPos.copy(originalPos);
            tempRot.setFromEuler(originalRot);
            tempScale.set(1, 1, 1);
        }

        const factor = delta * 7;
        groupRef.current.position.lerp(tempPos, factor);
        groupRef.current.quaternion.slerp(tempRot, factor);
        groupRef.current.scale.lerp(tempScale, factor);
    });

    return (
        <group
            ref={groupRef}
            position={originalPos}
            rotation={originalRot}
        >
            {/* INVISIBLE HITBOX to catch pointer events smoothly */}
            <mesh
                position={[0, 0, 0.05]}
                onClick={(e) => {
                    e.stopPropagation();
                    setIsInspected((prev) => {
                        const next = !prev;
                        if (setCameraOverride) setCameraOverride(next);
                        window.dispatchEvent(new CustomEvent('inspectChange', { detail: next }));
                        return next;
                    });
                }}
                onPointerEnter={(e) => {
                    e.stopPropagation();
                    if (!isInspected && !isMobile) setIsHovered(true);
                }}
                onPointerLeave={(e) => {
                    e.stopPropagation();
                    setIsHovered(false);
                }}
            >
                <planeGeometry args={[frame.width * 1.08, frame.height * 1.08]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* RAMKA PAINTED (rich color revealed on hover/inspect) */}
            <mesh ref={framePaintedRef} position={[0, 0, -0.001]} scale={[0.99, 0.99, 1]}>
                <planeGeometry args={[frame.width, frame.height]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={framePaintedTexture}
                    transparent={true}
                    alphaTest={0.08}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* RAMKA SKETCH OVERLAY (front) */}
            <mesh position={[0, 0, 0]}>
                <planeGeometry args={[frame.width, frame.height]} />
                <revealMaterial
                    color="#ffffff"
                    ref={frameMaterialRef}
                    map={frameTexture}
                    transparent={true}
                    alphaTest={0.05}
                    side={THREE.DoubleSide}
                    uProgress={0.0}
                />
            </mesh>

            {/* OBRAZEK WEWNĄTRZ */}
            {frame.image && (
                <PictureContent
                    imagePath={frame.image}
                    imagePaintedPath={!isTouch ? frame.imagePainted : null}
                    width={frame.imageWidth || frame.width * 0.7}
                    height={frame.imageHeight || frame.height * 0.7}
                    isPainted={isHovered || isInspected}
                />
            )}

            {/* PODPIS */}
            {frame.signature && (
                <Text
                    position={[
                        frame.signatureX !== undefined ? frame.signatureX : (frame.width / 2 - 0.1),
                        frame.signatureY !== undefined ? frame.signatureY : (-frame.height / 2 + 0.15),
                        0.02
                    ]}
                    fontSize={frame.signatureSize || 0.12}
                    font={fontForText(frame.signature)}
                    color={frame.signatureColor || "#333333"}
                    anchorX="center"
                    anchorY="middle"
                    maxWidth={frame.width * 0.9}
                    textAlign="center"
                    overflowWrap={/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/.test(frame.signature || '') ? 'break-word' : 'normal'}
                >
                    {frame.signature}
                </Text>
            )}
        </group>
    );
};`;

if (oldInspectableRegex.test(content)) {
    content = content.replace(oldInspectableRegex, newInspectable);
    console.log('Replaced InspectableFrame successfully!');
} else {
    console.error('oldInspectableRegex did not match!');
    process.exit(1);
}

// 4. Remove ventilation grates and add embroidery hoops prints above every sofa
const oldGratesRegex = /\{\/\* === KRATKI WENTYLACYJNE \(VENTILATION GRATES\) === \*\/\}[\s\S]*?<\/group >/;

const newPrintsBlock = `{/* === HERITAGE EMBROIDERY HOOPS TEXTILE PRINTS (ABOVE EVERY SOFA ON THE WALL) === */}
            {doorSofas.filter(s => s.z <= zClip).map((sofa, idx) => {
                const isLeft = sofa.side === 'left';
                const wallPrintX = isLeft ? -wallX + 0.02 : wallX - 0.02;
                const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;
                const printW = 2.40;
                const printH = 1.20; // 2:1 ratio (778 x 388)
                const printY = 0.65; // Positioned on wall above the sofa

                return (
                    <group key={\`sofa-wall-print-\${idx}\`} position={[wallPrintX, printY, sofa.z]} rotation={[0, rotY, 0]}>
                        {/* Soft ambient wall contact shadow */}
                        <mesh position={[0, -0.02, -0.005]}>
                            <planeGeometry args={[printW * 1.02, printH * 1.02]} />
                            <meshBasicMaterial color="#1a120b" transparent={true} opacity={0.25} depthWrite={false} />
                        </mesh>
                        {/* Embroidery Hoops Artwork Mesh */}
                        <mesh position={[0, 0, 0]}>
                            <planeGeometry args={[printW, printH]} />
                            <meshBasicMaterial
                                color="#ffffff"
                                map={hoopsPrintsTexture}
                                transparent={true}
                                alphaTest={0.05}
                                depthWrite={false}
                                side={THREE.DoubleSide}
                            />
                        </mesh>
                    </group>
                );
            })}

        </group >`;

if (oldGratesRegex.test(content)) {
    content = content.replace(oldGratesRegex, newPrintsBlock);
    console.log('Replaced ventilation grates with embroidery hoops prints successfully!');
} else {
    console.error('oldGratesRegex did not match!');
    process.exit(1);
}

fs.writeFileSync(file, content, 'utf8');
console.log('CorridorDecorations.jsx updated completely!');

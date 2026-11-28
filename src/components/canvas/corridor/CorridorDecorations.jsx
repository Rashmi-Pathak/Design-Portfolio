import HeritageLamp from './HeritageLamp';
import { useMemo, useState, useRef, useEffect } from 'react';
import { useTexture, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import '../shaders/RevealMaterial';
import { isTouchDevice } from '../../../utils/deviceDetect';
import { useSiteConfig } from '../../../context/SiteConfigContext';
/**
 * CorridorDecorations - Dekoracje korytarza.
 * 
 * Proste płaskie plane'y z teksturami - styl rysunkowy 2D w świecie 3D.
 * 
 * Korytarz (per segment, 80 units):
 *   Drzwi: relZ -18 (left), -32 (right), -48 (left), -62 (right)
 *   corridorWidth: ~3.5 per side
 *   corridorHeight: 3.5
 *   Bezpieczne strefy dekoracji: -5 do -15, -20 do -30, -34 do -46, -50 do -60, -64 do -75
 */

// Globalne zmienne dla useFrame, aby uniknąć alokacji pamięci w każdej klatce i zapobiec ścinkom (GC stalls)
const tempPos = new THREE.Vector3();
const tempRot = new THREE.Quaternion();
const tempScale = new THREE.Vector3();
const tempCamDir = new THREE.Vector3();
const tempEuler = new THREE.Euler();
const tempQuat = new THREE.Quaternion();


// 字体按内容自动选择：中文用中文字体、英文用英文字体（fontForText 全局统一）
const PictureContent = ({ imagePath, imagePaintedPath, width, height, isPainted }) => {
    const texture = useTexture(imagePath);
    // Render nothing if no painted path, but we still call the hook unconditionally to respect hook rules
    const paintedTexture = useTexture(imagePaintedPath || imagePath);

    const materialRef = useRef();

    useEffect(() => {
        if (!materialRef.current || !imagePaintedPath) return;

        if (isPainted) {
            gsap.to(materialRef.current, {
                uProgress: 1.0,
                duration: 0.8,
                ease: 'power2.out',
                overwrite: true
            });
        } else {
            gsap.to(materialRef.current, {
                uProgress: 0.0,
                duration: 0.5,
                ease: 'power2.out',
                overwrite: true
            });
        }
    }, [isPainted, imagePaintedPath]);

    return (
        <group position={[0, 0, 0.01]}> {/* Lekko przed ramką */}
            {imagePaintedPath && (
                <mesh position={[0, 0, -0.001]}>
                    <planeGeometry args={[width, height]} />
                    <meshBasicMaterial color="#e0e0e0"
                        map={paintedTexture}
                        transparent={true}
                        alphaTest={0.5}
                        side={THREE.DoubleSide}
                        roughness={0.9}
                    />
                </mesh>
            )}
            <mesh position={[0, 0, 0]}>
                <planeGeometry args={[width, height]} />
                {imagePaintedPath ? (
                    <revealMaterial color="#e0e0e0"
                        ref={materialRef}
                        map={texture}
                        transparent={true}
                        alphaTest={0.1}
                        side={THREE.DoubleSide}
                        roughness={0.9}
                        uProgress={0.0}
                    />
                ) : (
                    <meshBasicMaterial color="#e0e0e0"
                        map={texture}
                        transparent={true}
                        alphaTest={0.1} // KLUCZOWE: Naprawia przezroczystość (wycina tło)
                        side={THREE.DoubleSide}
                        roughness={0.5}
                    />
                )}
            </mesh>
        </group>
    );
};

const InspectableFrame = ({ frame, wallX, frameTexture, framePaintedTexture, setCameraOverride }) => {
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
                    overflowWrap={/[　-〿㐀-鿿＀-￯]/.test(frame.signature || '') ? 'break-word' : 'normal'}
                >
                    {frame.signature}
                </Text>
            )}
        </group>
    );
};

const plantStandUrl = '/assets/heritage/heritage_potted_plant_stand.png';
const standingMirrorUrl = '/assets/heritage/heritage_standing_mirror.png';
const chaiseSofaUrl = '/assets/heritage/heritage_chaise_lounge_sofa.png';
const creamGoldSofaUrl = '/assets/heritage/heritage_sofa_cream_gold.png';
const hoopsPrintsUrl = '/assets/heritage/heritage_framed_hoops_art.jpg';

const CorridorDecorations = ({ segmentLength, zOffset, corridorWidth = 4, corridorHeight = 3.5, zClip = 100000, setCameraOverride }) => {

    const { homeContent, corridorTextures } = useSiteConfig();

    const wallX = corridorWidth / 2 - 0.01;
    const floorY = -corridorHeight / 2;
    const ceilingY = corridorHeight / 2;

    // =============================================
    // TEKSTURY DEKORACJI
    // =============================================
    const frameTexture = useTexture(corridorTextures?.frame || '/textures/corridor/ramkanazdjecieduza.webp');
    const framePaintedTexture = useTexture(corridorTextures?.framePainted || '/textures/corridor/ramkanazdjecieduza_painted.webp');
    const standingFrameTexture = useTexture(corridorTextures?.standingFrame || '/textures/corridor/ramkanazdjeciemala.webp');
    const treeTexture = useTexture(corridorTextures?.tree || '/textures/corridor/drzewkowdoniczce.webp');
    const grateTexture = useTexture(corridorTextures?.grate || '/textures/corridor/kratkawentylacyjna.webp');
    const flowerTexture = useTexture(corridorTextures?.flower || '/textures/corridor/kwiatekwdoniczce.webp');

    // --- Ceiling Lights (punkty światła) ---
    // Tekstury lamp
    const lampGrilleTexture = useTexture(corridorTextures?.lampGrille || '/textures/corridor/kratanalampy.webp');
    // lampGrilleTexture.wrapS = lampGrilleTexture.wrapT = THREE.RepeatWrapping; 
    // lampGrilleTexture.repeat.set(1, 1);

    const lampSideTexture = useTexture(corridorTextures?.lampSide || '/textures/corridor/bokilampy.webp');
    lampSideTexture.wrapS = lampSideTexture.wrapT = THREE.RepeatWrapping;
    // Dopasowanie UV dla długiego boku
    lampSideTexture.repeat.set(1, 1);

    const lights = useMemo(() => {
        const items = [];
        // ===== REGULACJA ŚWIATEŁ =====
        const LIGHT_SPACING = 15;      // Odstęp między lampami
        const LIGHT_START_OFFSET = -5;  // Start z zapasem od początku (bo tam są drzwi poprzedniego segmentu)

        const startZ = zOffset + LIGHT_START_OFFSET;
        const endZ = zOffset - segmentLength + 10; // Zapas od końca (SegmentDoors jest na -75)

        for (let z = startZ; z > endZ; z -= LIGHT_SPACING) {
            items.push({ z });
        }
        return items;
    }, [segmentLength, zOffset]);

    // =============================================
    // RAMKI NA ZDJĘCIA (PICTURE FRAMES)
    // =============================================
    // 壁画配置来自首页内容 homeContent.frames（编辑器「走廊」tab 可改），
    // 缺省回退到下方 DEFAULT_FRAMES。relZ 为相对段首的 Z 位置。
    const DEFAULT_FRAMES = [
        {
            z: zOffset - 10,         // Między startem a Gallery (relZ -5 do -15)
            side: 'right',
            width: 2.6,              // Szerokość ramki
            height: 1.30,            // 2:1 ratio matching frame texture
            y: 0.3,                  // Wysokość na ścianie
            id: 'frame-1',
            image: '/assets/projects/lullaby/lullaby_moodboard_final.jpg',
            imageWidth: 2.11,
            imageHeight: 0.91,
            offsetFromWall: 0.1,
            signature: '',
        },
        {
            z: zOffset - 25,         // Między Gallery a Studio (relZ -20 do -30)
            side: 'left',
            width: 2.6,
            height: 1.30,
            y: 0.25,
            id: 'frame-2',
            image: '/assets/projects/desi-dreamscape/desi_dreamscape_moodboard.jpg',
            imageWidth: 2.11,
            imageHeight: 0.91,
            offsetFromWall: 0.1,
            signature: '',
        },
        {
            z: zOffset - 40,         // Między Studio a About (relZ -34 do -46)
            side: 'right',
            width: 2.6,
            height: 1.30,
            y: 0.25,
            id: 'frame-3',
            image: '/assets/projects/gulabi-sheher/gulabi_seher_moodboard.jpg',
            imageWidth: 2.11,
            imageHeight: 0.91,
            offsetFromWall: 0.1,
            signature: '',
        },
        {
            z: zOffset - 55,         // Między About a Connect (relZ -50 do -60)
            side: 'left',
            width: 2.6,
            height: 1.30,
            y: 0.25,
            id: 'frame-4',
            image: '/assets/projects/beyond-red/beyond_red_moodboard.jpg',
            imageWidth: 2.11,
            imageHeight: 0.91,
            offsetFromWall: 0.1,
            signature: '',
        },
        {
            z: zOffset - 63,         // Across from Neela Circus
            side: 'right',
            width: 2.6,
            height: 1.30,
            y: 0.25,
            id: 'frame-5',
            image: '/assets/neela-circus/neela-lookbook-grid.jpg',
            imageWidth: 2.11,
            imageHeight: 0.91,
            offsetFromWall: 0.1,
            signature: '',
        },
    ];

    // 优先用编辑面板配置的壁画；每帧 relZ → 绝对 z
    const frames = useMemo(() => {
        const cfgFrames = homeContent?.frames;
        const base = (cfgFrames && cfgFrames.length > 0) ? cfgFrames : DEFAULT_FRAMES;
        return base.map((f) => ({
            ...f,
            z: zOffset - (f.relZ !== undefined ? f.relZ : (zOffset - f.z)),
            width: f.width,
            height: f.height !== undefined ? f.height : (f.width || 2.5) / 1.785,
            offsetFromWall: f.offsetFromWall || 0,
            signatureX: f.signatureX !== undefined ? f.signatureX : ((f.width || 2.5) / 2 - 0.1),
            signatureY: f.signatureY !== undefined ? f.signatureY : (-(f.height !== undefined ? f.height : (f.width || 2.5) / 1.785) / 2 + 0.15),
            signatureSize: f.signatureSize || 0.12,
            signatureColor: f.signatureColor || '#333333',
        }));
    }, [zOffset, homeContent]);

    // =============================================
    // STOLIK (TABLE)
    // =============================================
    const woodTexture = useTexture(corridorTextures?.wood || '/textures/corridor/texturadrewnadonozekbiurka.webp');
    const plantStandTexture = useTexture(plantStandUrl);
    const standingMirrorTexture = useTexture(standingMirrorUrl);
    const chaiseSofaTexture = useTexture(corridorTextures?.sofaChaise || chaiseSofaUrl);
    const creamGoldSofaTexture = useTexture(corridorTextures?.sofaCreamGold || creamGoldSofaUrl);
    const hoopsPrintsTexture = useTexture(corridorTextures?.hoopsPrints || hoopsPrintsUrl);
    const tableTopTexture = useTexture(corridorTextures?.tableTop || '/textures/corridor/gorastolika.webp');

    // =============================================
    // HERITAGE DECORATIVE LAMPS (STRICT ALTERNATION: RIGHT / LEFT DOWN THE ENTIRE HALLWAY)
    // =============================================
    
    // =============================================
    // HERITAGE FLORAL PLANT STANDS (PLACED RHYTHMICALLY DOWN THE HALLWAY)
    // =============================================
    const plantStands = useMemo(() => {
        return [
            { z: zOffset - 2.5, side: 'right' },
            { z: zOffset - 14.5, side: 'left' },
            { z: zOffset - 27.0, side: 'right' },
            { z: zOffset - 40.5, side: 'left' },
            { z: zOffset - 53.0, side: 'right' },
            { z: zOffset - 66.5, side: 'left' },
            { z: zOffset - 79.0, side: 'right' },
            { z: zOffset - 92.0, side: 'left' },
            { z: zOffset - 105.0, side: 'right' },
        ];
    }, [zOffset]);

    const lamps = useMemo(() => {
        return [
            { z: zOffset - 12, side: 'right', type: 'A' },
            { z: zOffset - 26, side: 'left', type: 'B' },
            { z: zOffset - 40, side: 'right', type: 'A' },
            { z: zOffset - 54.5, side: 'left', type: 'B' },
            { z: zOffset - 68, side: 'right', type: 'A' },
            { z: zOffset - 80, side: 'left', type: 'B' },
            { z: zOffset - 92, side: 'right', type: 'A' },
            { z: zOffset - 104, side: 'left', type: 'B' },
        ];
    }, [zOffset]);

    // Sofas placed before EVERY door, on the SAME SIDE of the corridor as the door
    // Sized grandly (3.24m - 3.25m wide)
    const doorSofas = useMemo(() => {
        return [
            // Before Lullaby (door at zOffset - 14, side left)
            { id: 'lullaby', z: zOffset - 7.2, side: 'left', model: 'chaise' },
            // Before Desi Dreamscape (door at zOffset - 26, side right)
            { id: 'desi_dreamscape', z: zOffset - 19.5, side: 'right', model: 'cream_gold' },
            // Before Neela Circus (door at zOffset - 40, side left)
            { id: 'neela_circus', z: zOffset - 33.5, side: 'left', model: 'chaise' },
            // Before Gulabi Sheher (door at zOffset - 52, side right)
            { id: 'gulabi_sheher', z: zOffset - 45.5, side: 'right', model: 'cream_gold' },
            // Before La Dolce Vita (door at zOffset - 66, side left)
            { id: 'la_dolce_vita', z: zOffset - 59.5, side: 'left', model: 'chaise' },
            // Before Beyond Red (door at zOffset - 78, side right)
            { id: 'beyond_red', z: zOffset - 71.5, side: 'right', model: 'cream_gold' },
            // Before The Designer (door at zOffset - 92, side left)
            { id: 'the_designer', z: zOffset - 85.5, side: 'left', model: 'chaise' },
            // Before Get In Touch (door at zOffset - 104, side right)
            { id: 'contact', z: zOffset - 97.5, side: 'right', model: 'cream_gold' },
        ];
    }, [zOffset]);

    return (
        <group>
            
            {/* === HERITAGE STANDING CHEVAL OVAL MIRROR (AT THE START JUST BEFORE LULLABY DOOR, NO OVERLAP) === */}
            {(zOffset - 3.6) <= zClip && (
                <group position={[-wallX + 0.52, floorY, zOffset - 3.6]} rotation={[0, Math.PI / 10, 0]}>
                    {/* Floor Contact Shadow */}
                    <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                        <circleGeometry args={[0.46, 24]} />
                        <meshBasicMaterial color="#140d07" transparent={true} opacity={0.35} depthWrite={false} />
                    </mesh>
                    {/* Carved Wood Cheval Mirror Mesh (Enlarged vertically to 2.35m tall) */}
                    <mesh position={[0, 2.35 / 2, 0]}>
                        <planeGeometry args={[1.20, 2.35]} />
                        <meshBasicMaterial
                            color="#ffffff"
                            map={standingMirrorTexture}
                            transparent={true}
                            alphaTest={0.05}
                            depthWrite={false}
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                </group>
            )}

            {/* === HERITAGE LUXURY CHAISE LOUNGE & CREAM-GOLD SETTEE SOFAS (BEFORE EVERY DOOR, ON SAME SIDE) === */}
            {doorSofas.filter(s => s.z <= zClip).map((sofa, idx) => {
                const isLeft = sofa.side === 'left';
                const sofaX = isLeft ? -wallX + 0.65 : wallX - 0.65;
                const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;
                const isCreamGold = sofa.model === 'cream_gold';
                const sofaWidth = isCreamGold ? 3.25 : 3.24;
                const sofaHeight = isCreamGold ? 1.62 : 1.72;
                const texture = isCreamGold ? creamGoldSofaTexture : chaiseSofaTexture;

                return (
                    <group key={`door-sofa-${idx}`} position={[sofaX, floorY, sofa.z]} rotation={[0, rotY, 0]}>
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
            })}

            {/* === HERITAGE FLORAL PLANT STANDS (BRASS VASE ON CARVED WOOD STAND) === */}
            {plantStands.filter(p => p.z <= zClip).map((plant, i) => {
                const isLeft = plant.side === 'left';
                const plantX = isLeft ? -wallX + 0.48 : wallX - 0.48;
                const rotY = isLeft ? Math.PI / 10 : -Math.PI / 10;
                const plantW = 0.95;
                const plantH = 1.42;

                return (
                    <group key={`heritage-plant-${i}`} position={[plantX, floorY, plant.z]} rotation={[0, rotY, 0]}>
                        {/* Floor Contact Shadow */}
                        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                            <circleGeometry args={[0.32, 24]} />
                            <meshBasicMaterial
                                color="#140d07"
                                transparent={true}
                                opacity={0.35}
                                depthWrite={false}
                            />
                        </mesh>
                        {/* Crisp Transparent Plant Stand Mesh */}
                        <mesh position={[0, plantH / 2, 0]}>
                            <planeGeometry args={[plantW, plantH]} />
                            <meshBasicMaterial
                                color="#ffffff"
                                map={plantStandTexture}
                                transparent={true}
                                alphaTest={0.05}
                                depthWrite={false}
                                side={THREE.DoubleSide}
                            />
                        </mesh>
                    </group>
                );
            })}

            {/* === HERITAGE DECORATIVE FLOOR LAMPS (Lamp A & Lamp B) === */}
            {lamps.filter(lamp => lamp.z <= zClip).map((lamp, i) => {
                const isLeft = lamp.side === 'left';
                const lampX = isLeft ? -wallX + 0.55 : wallX - 0.55;
                const rotY = isLeft ? Math.PI / 8 : -Math.PI / 8;

                return (
                    <HeritageLamp
                        key={`heritage-lamp-${i}`}
                        type={lamp.type}
                        position={[lampX, floorY, lamp.z]}
                        rotationY={rotY}
                        intensity={corridorTextures?.lampIntensity || 1.15}
                        lightDistance={4.2}
                    />
                );
            })}

            

            {/* =============================================
                RAMKI NA ZDJĘCIA NA ŚCIANACH
                =============================================
                Każda ramka to płaski plane z teksturą "ramka na zdjecie.png".
                Są przyczepione do ścian na przemian (lewa/prawa).
                
                Żeby zmienić pozycję/rozmiar konkretnej ramki,
                edytuj odpowiedni obiekt w tablicy 'frames' powyżej.
            */}
            {frames.filter(frame => frame.z <= zClip).map((frame) => (
                <InspectableFrame
                    key={frame.id}
                    frame={frame}
                    wallX={wallX}
                    frameTexture={frameTexture}
                    framePaintedTexture={framePaintedTexture}
                    setCameraOverride={setCameraOverride}
                />
            ))}

            {/* === HERITAGE EMBROIDERY HOOPS TEXTILE PRINTS (ABOVE EVERY SOFA ON THE WALL) === */}
            {doorSofas.filter(s => s.z <= zClip).map((sofa, idx) => {
                const isLeft = sofa.side === 'left';
                const wallPrintX = isLeft ? -wallX + 0.02 : wallX - 0.02;
                const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;
                const printW = 2.40;
                const printH = 1.20; // 2:1 ratio (778 x 388)
                const printY = 0.65; // Positioned on wall above the sofa

                return (
                    <group key={`sofa-wall-print-${idx}`} position={[wallPrintX, printY, sofa.z]} rotation={[0, rotY, 0]}>
                        {/* Soft ambient wall contact shadow */}
                        <mesh position={[0, -0.02, -0.005]}>
                            <planeGeometry args={[printW * 1.02, printH * 1.02]} />
                            <meshBasicMaterial color="#1a120b" transparent={true} opacity={0.25} depthWrite={false} />
                        </mesh>
                        {/* Framed Hoops Artwork Mesh */}
                        <mesh position={[0, 0, 0]}>
                            <planeGeometry args={[printW, printH]} />
                            <meshBasicMaterial
                                color="#ffffff"
                                map={hoopsPrintsTexture}
                                side={THREE.DoubleSide}
                            />
                        </mesh>
                    </group>
                );
            })}

        </group >
    );
};

export default CorridorDecorations;

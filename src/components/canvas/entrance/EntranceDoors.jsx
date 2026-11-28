import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { playBackgroundMusic } from '../../../utils/audioManager';
import { useAchievements } from '../../../context/AchievementsContext';
import { useSiteConfig } from '../../../context/SiteConfigContext';
import { isTouchDevice } from '../../../utils/deviceDetect';

/**
 * EntranceDoors Component — Vintage Indian Textile Atelier Entrance
 *
 * Surabhi Chaudhary — Textile Designer (The Art of Her Imagination)
 *
 * Curated, sophisticated entrance courtyard:
 * - Natural off-white brick wall facade (IMG_0223)
 * - Natural oak/beech wood plank flooring (IMG_0207)
 * - Handcrafted Indian Jhula with Surabhi sitting cross-legged (IMG_0219)
 * - Grand double doors with carved arch and realistic 3D opening interaction
 * - Symmetrical decorative planters framing the door steps
 * - Decorative Indian textile ceramic vase on the left
 * - White gallery cat with interactive pupil tracking on the right
 * - Foreground lotus rangoli with flickering brass diyas
 */
const EntranceDoors = ({
    position = [0, 0, 22],
    onComplete,
    corridorHeight = 8,
    corridorWidth = 15
}) => {
    const leftDoorRef = useRef();
    const rightDoorRef = useRef();
    const groupRef = useRef();
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    
    // Jhula interaction
    const [isJhulaHovered, setIsJhulaHovered] = useState(false);
    const jhulaGroupRef = useRef();
    const speechBubbleRef = useRef();
    
    const { camera } = useThree();
    const { unlockAchievement } = useAchievements();
    const { outdoorContent } = useSiteConfig();

    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        setIsMobile(isTouchDevice() || window.innerWidth < 1000);
    }, []);

    // 1. Wall Texture — Light Oak Vertical Wood Slat Wallpaper
    const wallTexture = useTexture(outdoorContent?.textures?.brickWall || '/assets/entrance/entrance_wood_slat_wallpaper.jpg');
    const entranceWallTexture = useMemo(() => {
        const tex = wallTexture.clone();
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(8.0, 2.5); // Natural architectural proportion for the vertical slat wallpaper
        tex.needsUpdate = true;
        return tex;
    }, [wallTexture]);

    // 2. Floor Texture — Natural Wood Flooring (IMG_0207)
    const woodFloorTexture = useTexture(outdoorContent?.textures?.woodFloor || '/assets/entrance/final_horizontal_wood_floor.jpg');
    woodFloorTexture.wrapS = THREE.RepeatWrapping;
    woodFloorTexture.wrapT = THREE.RepeatWrapping;
    woodFloorTexture.repeat.set(6.0, 4.0);

    // 3. Doors & Architectural Frame
    const frameTexture = useTexture(outdoorContent?.textures?.doorFrame || '/assets/entrance/surabhi_door_frame.png');
    const archedDoorTexture = useTexture(outdoorContent?.textures?.entranceDoor || '/assets/heritage/heritage_arched_entrance_door.png');
    const doorLeftTexture = useTexture(outdoorContent?.textures?.doorLeft || '/assets/heritage/heritage_studded_rect_door_left.png');
    const doorRightTexture = useTexture(outdoorContent?.textures?.doorRight || '/assets/heritage/heritage_studded_rect_door_right.png');
    const edgeTexture = useTexture('/textures/doors/pien.webp');

    // 4. Curated Decorative Elements
    const planterTexture = useTexture(outdoorContent?.textures?.planter || '/assets/entrance/decorative_planter.png');
    const vaseTexture = useTexture(outdoorContent?.textures?.decorativeVase || '/assets/entrance/decorative_vase.png');
    const floralInstallationTexture = useTexture(outdoorContent?.textures?.floralInstallation || '/assets/entrance/traditional_floral_installation.png');
    const lotusUrliTexture = useTexture(outdoorContent?.textures?.lotusUrliStand || '/assets/entrance/entrance_lotus_urli_stand.png');
    const jhulaTexture = useTexture('/assets/entrance/surabhi_jhula.png');
    const catTexture = useTexture(outdoorContent?.textures?.galleryCat || '/assets/entrance/gallery_cat.png');
    const rangoliTexture = useTexture(outdoorContent?.textures?.lotusRangoli || '/assets/entrance/foreground_lotus_rangoli.png');
    const speechBubbleTexture = useTexture(outdoorContent?.textures?.speechBubble || '/textures/entrance/speech_bubble.webp');

    // Cat Eye Tracking Refs
    const leftPupilRef = useRef();
    const rightPupilRef = useRef();
    const catGroupRef = useRef();

    // Diya Lights Refs
    const diyaLightRef1 = useRef();
    const diyaLightRef2 = useRef();

    // Dimensions — Grand Architectural Studded Double Doors
    const floorY = -1.75;
    const doorWidth = 1.35; // Each door leaf 1.35m -> total opening 2.70m
    const doorHeight = 3.90; // Grand 3.90m height (leaves ample space above for visible horizontal nameplate)
    const doorOpeningWidth = doorWidth * 2; // 2.70m
    const wallThickness = 0.07;

    const doorBottomY = floorY;
    const doorCenterY = doorBottomY + doorHeight / 2; // 0.20m

    const wallCenterY = floorY + corridorHeight / 2;
    const topWallHeight = corridorHeight - doorHeight;
    const topWallCenterY = doorBottomY + doorHeight + topWallHeight / 2;
    const sideWallWidth = (corridorWidth - doorOpeningWidth) / 2;

    // Wall geometry with precise doorway cutout (open into exhibition corridor when doors open)
    const wallFacadeGeometry = useMemo(() => {
        const wallShape = new THREE.Shape();
        const halfW = 14.0;
        const halfH = 4.75;

        wallShape.moveTo(-halfW, -halfH);
        wallShape.lineTo(halfW, -halfH);
        wallShape.lineTo(halfW, halfH);
        wallShape.lineTo(-halfW, halfH);
        wallShape.lineTo(-halfW, -halfH);

        const holePath = new THREE.Path();
        const hw = doorWidth - 0.06; // 6cm overlap on sides so doors completely cover opening
        const bottomY = floorY - wallCenterY;
        const topY = bottomY + doorHeight - 0.06; // 6cm overlap on top

        holePath.moveTo(-hw, bottomY);
        holePath.lineTo(hw, bottomY);
        holePath.lineTo(hw, topY);
        holePath.lineTo(-hw, topY);
        holePath.lineTo(-hw, bottomY);

        wallShape.holes.push(holePath);

        return new THREE.ShapeGeometry(wallShape);
    }, [doorWidth, doorHeight, floorY, wallCenterY]);

    // Double Doors Click Interaction
    const handleClick = (e) => {
        e.stopPropagation();
        if (isOpen || isAnimating) return;

        document.body.style.cursor = "auto";
        setIsOpen(true);
        setIsAnimating(true);
        playBackgroundMusic(outdoorContent?.music);
        unlockAchievement('corridor_enter');

        const tl = gsap.timeline({
            onComplete: () => {
                onComplete?.();
            }
        });

        // Open doors outward smoothly with natural stagger
        tl.to(leftDoorRef.current.rotation, {
            y: -Math.PI * 0.55,
            duration: 1.0,
            ease: 'power2.out'
        }, 0.05);

        tl.to(rightDoorRef.current.rotation, {
            y: Math.PI * 0.55,
            duration: 1.0,
            ease: 'power2.out'
        }, 0.12);

        // Camera flight forward through the open doors into exhibition corridor
        tl.to(camera.position, {
            z: 11,
            y: 0.2,
            duration: 1.8,
            ease: 'power2.inOut'
        }, 0.25);
    };

    // Door Hover
    const handlePointerEnter = () => {
        if (isOpen || isAnimating || isMobile) return;
        setIsHovered(true);
        document.body.style.cursor = "pointer";

        gsap.to(leftDoorRef.current.rotation, {
            y: -0.08,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });
        gsap.to(rightDoorRef.current.rotation, {
            y: 0.08,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });
    };

    const handlePointerLeave = () => {
        if (isOpen || isAnimating || isMobile) return;
        setIsHovered(false);
        document.body.style.cursor = "auto";

        gsap.to(leftDoorRef.current.rotation, {
            y: 0,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });
        gsap.to(rightDoorRef.current.rotation, {
            y: 0,
            duration: 0.3,
            ease: 'power2.out',
            overwrite: true
        });
    };

    // Jhula with Surabhi Hover & Tap Interaction
    const handleJhulaEnter = (e) => {
        e.stopPropagation();
        setIsJhulaHovered(true);
        document.body.style.cursor = "pointer";

        if (speechBubbleRef.current) {
            gsap.to(speechBubbleRef.current.scale, {
                x: 1,
                y: 1,
                z: 1,
                duration: 0.35,
                ease: 'back.out(1.7)'
            });
        }
    };

    const handleJhulaLeave = (e) => {
        e.stopPropagation();
        setIsJhulaHovered(false);
        document.body.style.cursor = "auto";

        if (speechBubbleRef.current) {
            gsap.to(speechBubbleRef.current.scale, {
                x: 0,
                y: 0,
                z: 0,
                duration: 0.25,
                ease: 'power2.in'
            });
        }
    };

    // Physics & Idle Animations
    useFrame((state) => {
        const time = state.clock.elapsedTime;

        // Subtle jhula idle sway
        if (jhulaGroupRef.current) {
            jhulaGroupRef.current.rotation.z = Math.sin(time * 1.4) * 0.012;
        }

        // Cat pupil tracking cursor
        if (leftPupilRef.current && rightPupilRef.current) {
            const { x, y } = state.pointer;
            const MAX_EYE_MOVEMENT = 0.012;
            const targetX = x * MAX_EYE_MOVEMENT;
            const targetY = y * MAX_EYE_MOVEMENT;

            leftPupilRef.current.position.x = THREE.MathUtils.lerp(leftPupilRef.current.position.x, -0.042 + targetX, 0.1);
            leftPupilRef.current.position.y = THREE.MathUtils.lerp(leftPupilRef.current.position.y, 0.12 + targetY, 0.1);

            rightPupilRef.current.position.x = THREE.MathUtils.lerp(rightPupilRef.current.position.x, 0.042 + targetX, 0.1);
            rightPupilRef.current.position.y = THREE.MathUtils.lerp(rightPupilRef.current.position.y, 0.12 + targetY, 0.1);
        }

        // Diya flickering warm glow
        if (diyaLightRef1.current) {
            diyaLightRef1.current.intensity = 0.45 + Math.sin(time * 7) * 0.12 + Math.cos(time * 13) * 0.08;
        }
        if (diyaLightRef2.current) {
            diyaLightRef2.current.intensity = 0.45 + Math.cos(time * 8) * 0.12 + Math.sin(time * 11) * 0.08;
        }
    });

    return (
        <group ref={groupRef} position={[position[0], 0, position[2]]}>

            {/* === 1. NATURAL WOOD FLOORING (Full Screen Coverage) === */}
            <mesh
                position={[0, floorY + 0.01, 5.0]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[28.0, 14.0]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={woodFloorTexture}
                />
            </mesh>

            {/* === 2. FOREGROUND LOTUS RANGOLI WITH FLICKERING DIYAS === */}
            <group position={[0, floorY + 0.035, 3.2]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[3.6, 2.4]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={rangoliTexture}
                        transparent={true}
                        depthWrite={false}
                    />
                </mesh>
                {/* Brass Diya Light Points */}
                <pointLight
                    ref={diyaLightRef1}
                    position={[-0.85, 0.18, 0.3]}
                    color="#ffaa44"
                    distance={2.5}
                    intensity={0.5}
                />
                <pointLight
                    ref={diyaLightRef2}
                    position={[0.85, 0.18, -0.3]}
                    color="#ffaa44"
                    distance={2.5}
                    intensity={0.5}
                />
            </group>

            {/* === 3. STRUCTURAL WALL PANELS === */}
            <mesh position={[-(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, corridorHeight, wallThickness]} />
                <meshBasicMaterial color="#f0ede8" />
            </mesh>
            <mesh position={[(doorOpeningWidth / 2 + sideWallWidth / 2), wallCenterY, 0]}>
                <boxGeometry args={[sideWallWidth, corridorHeight, wallThickness]} />
                <meshBasicMaterial color="#f0ede8" />
            </mesh>
            <mesh position={[0, topWallCenterY, 0]}>
                <boxGeometry args={[doorOpeningWidth, topWallHeight, wallThickness]} />
                <meshBasicMaterial color="#f0ede8" />
            </mesh>

            {/* === 4. VERTICAL WOOD SLAT WALL FACADE (Matching Hallway Wall) === */}
            <mesh position={[0, wallCenterY, 0.06]} geometry={wallFacadeGeometry}>
                <meshBasicMaterial
                    color="#ffffff"
                    map={entranceWallTexture}
                    side={THREE.DoubleSide}
                />
            </mesh>

            {/* Architectural Deep Walnut Inner Door Frame Jambs (Trimming the cutout) */}
            <group position={[0, 0, 0.05]}>
                {/* Top Jamb */}
                <mesh position={[0, doorBottomY + doorHeight - 0.03, 0]}>
                    <boxGeometry args={[doorOpeningWidth + 0.04, 0.06, 0.12]} />
                    <meshBasicMaterial color="#2d1c12" />
                </mesh>
                {/* Left Jamb */}
                <mesh position={[-doorWidth + 0.03, doorCenterY, 0]}>
                    <boxGeometry args={[0.06, doorHeight, 0.12]} />
                    <meshBasicMaterial color="#2d1c12" />
                </mesh>
                {/* Right Jamb */}
                <mesh position={[doorWidth - 0.03, doorCenterY, 0]}>
                    <boxGeometry args={[0.06, doorHeight, 0.12]} />
                    <meshBasicMaterial color="#2d1c12" />
                </mesh>
            </group>

            {/* === 5. GRAND HERITAGE STUDDED RECTANGULAR ENTRANCE DOUBLE DOORS === */}
            {/* LEFT STUDDED DOOR LEAF (Hinged at left edge: -doorWidth) */}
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
                {/* 3D Door Thickness — 100% full coverage in rich teak/walnut wood */}
                <mesh position={[doorWidth / 2, 0, -0.015]}>
                    <boxGeometry args={[doorWidth, doorHeight, 0.04]} />
                    <meshBasicMaterial color="#3a2214" roughness={0.7} />
                </mesh>
                {/* Overlapping Center Astragal / Meeting Seam Strip */}
                <mesh position={[doorWidth - 0.01, 0, 0.01]}>
                    <boxGeometry args={[0.04, doorHeight, 0.02]} />
                    <meshBasicMaterial color="#2a170c" roughness={0.7} />
                </mesh>
            </group>

            {/* RIGHT STUDDED DOOR LEAF (Hinged at right edge: +doorWidth) */}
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
                {/* 3D Door Thickness — 100% full coverage in rich teak/walnut wood */}
                <mesh position={[-doorWidth / 2, 0, -0.015]}>
                    <boxGeometry args={[doorWidth, doorHeight, 0.04]} />
                    <meshBasicMaterial color="#3a2214" roughness={0.7} />
                </mesh>
            </group>

            {/* === 6. CARVED WOODEN PEDESTAL STANDS WITH LOTUS URLI BOWLS (FRAMING BOTH SIDES OF ENTRANCE GATE) === */}
            {/* Left Entrance Lotus Urli Stand */}
            <group position={[-2.05, floorY, 0.40]}>
                {/* Floor Contact Shadow */}
                <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.36, 24]} />
                    <meshBasicMaterial color="#140d07" transparent={true} opacity={0.35} depthWrite={false} />
                </mesh>
                {/* Carved Stand & Lotus Urli Pot Mesh */}
                <mesh position={[0, 1.57 / 2, 0]}>
                    <planeGeometry args={[0.90, 1.57]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={lotusUrliTexture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                    />
                </mesh>
            </group>

            {/* Right Entrance Lotus Urli Stand */}
            <group position={[2.05, floorY, 0.40]}>
                {/* Floor Contact Shadow */}
                <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.36, 24]} />
                    <meshBasicMaterial color="#140d07" transparent={true} opacity={0.35} depthWrite={false} />
                </mesh>
                {/* Carved Stand & Lotus Urli Pot Mesh */}
                <mesh position={[0, 1.57 / 2, 0]}>
                    <planeGeometry args={[0.90, 1.57]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={lotusUrliTexture}
                        transparent={true}
                        alphaTest={0.05}
                        depthWrite={false}
                    />
                </mesh>
            </group>

            {/* === 7. LEFT SIDE: TRADITIONAL INDIAN FLORAL INSTALLATION (image 20261115-113013) === */}
            {/* Large decorative installation: banana leaves, white/pink flowers, golden pots, carved stands, golden elephant */}
            <mesh position={[-5.3, floorY + 1.5, 0.75]}>
                <planeGeometry args={[3.34, 3.0]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={floralInstallationTexture}
                    transparent={true}
                    depthWrite={false}
                />
            </mesh>

            {/* === 7. RIGHT SIDE: ILLUSTRATED JHULA WITH SURABHI (IMG_0219) === */}
            <group
                ref={jhulaGroupRef}
                position={[5.2, floorY + 1.85, 0.7]}
                onPointerEnter={handleJhulaEnter}
                onPointerLeave={handleJhulaLeave}
                onClick={handleJhulaEnter}
            >
                {/* Carved Jhula Swing with Surabhi sitting cross-legged */}
                <mesh position={[0, 0, 0]}>
                    <planeGeometry args={[3.7, 3.7]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={jhulaTexture}
                        transparent={true}
                        depthWrite={false}
                    />
                </mesh>

                {/* Friendly Greeting Speech Bubble (Positioned clearly in front) */}
                <group
                    ref={speechBubbleRef}
                    position={[-0.45, 1.15, 0.45]}
                    scale={[0, 0, 0]}
                    renderOrder={100}
                >
                    <mesh>
                        <planeGeometry args={[2.5, 1.3]} />
                        <meshBasicMaterial
                            color="#ffffff"
                            map={speechBubbleTexture}
                            transparent={true}
                            depthWrite={false}
                        />
                    </mesh>
                    <Text
                        position={[0, 0.12, 0.02]}
                        fontSize={0.085}
                        color="#2a1b14"
                        anchorX="center"
                        anchorY="middle"
                        font="/fonts/Bodoni-CondensedBold.ttf"
                        maxWidth={2.1}
                        textAlign="center"
                    >
                        {"Welcome to my textile gallery!\nStep inside & explore my world of colours,\npatterns and craftsmanship."}
                    </Text>
                </group>
            </group>

            {/* === 8. WHITE GALLERY CAT NEAR ENTRANCE (with interactive pupils) === */}
            <group ref={catGroupRef} position={[3.5, floorY + 0.38, 1.4]}>
                <mesh>
                    <planeGeometry args={[0.95, 1.05]} />
                    <meshBasicMaterial color="#ffffff" map={catTexture} transparent={true} depthWrite={false} />
                </mesh>
                {/* Pupils tracking pointer */}
                <mesh ref={leftPupilRef} position={[-0.042, 0.12, -0.01]}>
                    <circleGeometry args={[0.015, 24]} />
                    <meshBasicMaterial color="#1a1a1a" />
                </mesh>
                <mesh ref={rightPupilRef} position={[0.042, 0.12, -0.01]}>
                    <circleGeometry args={[0.015, 24]} />
                    <meshBasicMaterial color="#1a1a1a" />
                </mesh>
            </group>

        </group>
    );
};

export default EntranceDoors;

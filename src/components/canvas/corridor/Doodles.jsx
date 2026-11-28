import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { usePerformance } from '../../../context/PerformanceContext';

/**
 * Doodles Component - Hand-drawn Sketch Elements
 * 
 * WOW Effects for Awwwards SOTD:
 * - Sketchy paper elements (paper ball, airplane, pencil, coffee)
 * - Floating animations with physics-like feel
 * - Consistent hand-drawn aesthetic
 * - (Interaction removed for performance)
 */
const Doodles = () => {
    const groupRef = useRef();
    const { tier } = usePerformance();
    const isLowTier = tier === 'LOW';

    // Load all sketch textures
    const textures = useTexture({
        paperAirplane: '/textures/corridor/decorations/paper_airplane.webp',
        applePencil: '/assets/character/surabhi_apple_pencil.png',
    });

    // Set color space for all textures
    Object.values(textures).forEach(tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
    });

    return (
        <group ref={groupRef}>
            {/* Paper Airplane - above head */}
            <SketchElement
                texture={textures.paperAirplane}
                position={[0.5, 0.8, 0.3]}
                scale={0.55}
                rotationSpeed={0.15}
                floatSpeed={0.7}
                floatAmount={0.04}
            />

            {/* Floating Apple Pencil (engraved "SURABHI" Apple Pencil Pro) */}
            <FloatingApplePencil
                texture={textures.applePencil}
                position={[0.72, -0.45, 0.4]}
                scale={0.88}
                initialRotation={-0.45}
            />

            {/* Minor decorative elements - HIDDEN on LOW tier for performance */}
            {!isLowTier && (
                <>
                    {/* Animated hand-drawn stars */}
                    <AnimatedStar position={[-1.5, 1.2, 0]} scale={0.1} speed={0.4} />
                    <AnimatedStar position={[1.6, 0.8, -0.5]} scale={0.08} speed={0.5} />
                    <AnimatedStar position={[-1.2, 0.1, 0.5]} scale={0.06} speed={0.3} />
                    <AnimatedStar position={[1.3, 1.4, -1]} scale={0.07} speed={0.6} />

                    {/* Hand-drawn circles */}
                    <DoodleCircle position={[1.2, -0.2, 0.2]} scale={0.05} />
                    <DoodleCircle position={[-1.3, 1.0, 0.3]} scale={0.04} />

                    {/* Squiggly decorative lines */}
                    <Squiggle position={[-1.6, 0.5, -0.3]} rotation={0.2} />
                    <Squiggle position={[1.4, 0.3, 0.2]} rotation={-0.3} />

                    {/* Thought bubble near avatar */}
                    <ThoughtBubble position={[0.9, 0.7, 0.5]} />
                </>
            )}
        </group>
    );
};

/**
 * Floating Apple Pencil with engraved "SURABHI" and Apple Pencil Pro branding
 */
const FloatingApplePencil = ({
    texture,
    position = [0.72, -0.45, 0.4],
    scale = 0.88,
    initialRotation = -0.45
}) => {
    const ref = useRef();
    // 28 x 378 aspect ratio
    const width = scale * (28 / 378);
    const height = scale;

    useFrame((state) => {
        if (!ref.current) return;
        const time = state.clock.elapsedTime;
        // Smooth gentle floating bobbing
        ref.current.position.y = position[1] + Math.sin(time * 1.4) * 0.035;
        // Subtle tilt sway
        ref.current.rotation.z = initialRotation + Math.sin(time * 0.9) * 0.07;
        ref.current.rotation.x = Math.cos(time * 0.7) * 0.04;
    });

    return (
        <group ref={ref} position={position}>
            {/* Subtle floating shadow behind pencil */}
            <mesh position={[0.015, -0.015, -0.01]}>
                <planeGeometry args={[width, height]} />
                <meshBasicMaterial
                    color="#000000"
                    map={texture}
                    transparent={true}
                    opacity={0.22}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    alphaTest={0.05}
                />
            </mesh>
            {/* Pure crisp Apple Pencil */}
            <mesh>
                <planeGeometry args={[width, height]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={texture}
                    transparent={true}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    alphaTest={0.05}
                />
            </mesh>
        </group>
    );
};

/**
 * Sketch Element - textured 2D element with floating animation
 */
const SketchElement = ({
    texture,
    position,
    scale = 0.3,
    rotationSpeed = 0.1,
    floatSpeed = 0.5,
    floatAmount = 0.03,
    initialRotation = 0
}) => {
    const ref = useRef();
    const [dimensions, setDimensions] = useState({ width: 1, height: 1 });

    // Calculate dimensions from texture
    useEffect(() => {
        if (texture.image) {
            const aspectRatio = texture.image.width / texture.image.height;
            setDimensions({
                width: scale * aspectRatio,
                height: scale
            });
        }
    }, [texture, scale]);

    useFrame((state) => {
        if (!ref.current) return;

        const time = state.clock.elapsedTime;

        // Simple gentle float
        ref.current.position.y = position[1] + Math.sin(time * floatSpeed + position[0]) * floatAmount;

        // Rotation animation
        ref.current.rotation.z = initialRotation + Math.sin(time * rotationSpeed) * 0.1;

        // Subtle scale pulse
        const pulse = 1 + Math.sin(time * 1.5 + position[0] * 2) * 0.03;
        ref.current.scale.setScalar(pulse);
    });

    return (
        <group ref={ref} position={position}>
            {/* Shadow layer */}
            <mesh position={[0.01, -0.01, -0.01]}>
                <planeGeometry args={[dimensions.width, dimensions.height]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={texture}
                    transparent={true}
                    opacity={0.15}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    alphaTest={0.5}
                />
            </mesh>
            {/* Main element */}
            <mesh>
                <planeGeometry args={[dimensions.width, dimensions.height]} />
                <meshBasicMaterial color="#e0e0e0"
                    map={texture}
                    transparent={true}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    alphaTest={0.5}
                />
            </mesh>
        </group>
    );
};


/**
 * Animated rotating star - hand-drawn style
 */
const AnimatedStar = ({ position, scale = 0.1, speed = 0.5 }) => {
    const ref = useRef();

    useFrame((state) => {
        if (ref.current) {
            const time = state.clock.elapsedTime;
            ref.current.rotation.z = time * speed;
            ref.current.position.y = position[1] + Math.sin(time * 0.8 + position[0]) * 0.03;
            ref.current.scale.setScalar(scale * (1 + Math.sin(time * 2) * 0.15));
        }
    });

    return (
        <group ref={ref} position={position} scale={scale}>
            {[0, 1, 2, 3].map((i) => (
                <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
                    <planeGeometry args={[1, 0.12]} />
                    <meshBasicMaterial color="#2a2a2a" transparent opacity={0.7} side={2} />
                </mesh>
            ))}
        </group>
    );
};

/**
 * Squiggly hand-drawn line
 */
const Squiggle = ({ position, rotation = 0 }) => {
    const ref = useRef();

    useFrame((state) => {
        if (ref.current) {
            const time = state.clock.elapsedTime;
            ref.current.position.x = position[0] + Math.sin(time * 0.5) * 0.02;
        }
    });

    return (
        <group ref={ref} position={position} rotation={[0, 0, rotation]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <mesh key={i} position={[i * 0.07, Math.sin(i * 1.5) * 0.035, 0]}>
                    <circleGeometry args={[0.015, 8]} />
                    <meshBasicMaterial color="#444" transparent opacity={0.5} />
                </mesh>
            ))}
        </group>
    );
};

/**
 * Hand-drawn circle with pulsing animation
 */
const DoodleCircle = ({ position, scale = 0.08 }) => {
    const ref = useRef();

    useFrame((state) => {
        if (ref.current) {
            const time = state.clock.elapsedTime;
            const pulse = 1 + Math.sin(time * 2) * 0.1;
            ref.current.scale.setScalar(scale * pulse);
        }
    });

    return (
        <mesh ref={ref} position={position}>
            <ringGeometry args={[0.6, 1, 12]} />
            <meshBasicMaterial color="#333" transparent opacity={0.4} side={2} />
        </mesh>
    );
};

/**
 * Thought bubble - comic style with animated content
 */
const ThoughtBubble = ({ position }) => {
    const ref = useRef();
    const contentRef = useRef();

    useFrame((state) => {
        if (ref.current) {
            const time = state.clock.elapsedTime;
            ref.current.position.y = position[1] + Math.sin(time * 0.6) * 0.02;
        }

        if (contentRef.current) {
            // Pulsing content inside bubble
            const pulse = 0.8 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
            contentRef.current.material.opacity = pulse;
        }
    });

    return (
        <group ref={ref} position={position}>
            {/* Main bubble */}
            <mesh>
                <circleGeometry args={[0.12, 16]} />
                <meshBasicMaterial color="#fff" />
            </mesh>
            <mesh>
                <ringGeometry args={[0.11, 0.13, 16]} />
                <meshBasicMaterial color="#333" />
            </mesh>

            {/* Small bubbles leading to main */}
            <mesh position={[-0.1, -0.1, 0]}>
                <circleGeometry args={[0.035, 8]} />
                <meshBasicMaterial color="#fff" />
            </mesh>
            <mesh position={[-0.1, -0.1, 0]}>
                <ringGeometry args={[0.03, 0.04, 8]} />
                <meshBasicMaterial color="#333" />
            </mesh>

            {/* Content inside bubble - code icon */}
            <mesh ref={contentRef} position={[0, 0, 0.01]}>
                <planeGeometry args={[0.05, 0.06]} />
                <meshBasicMaterial color="#111111" transparent opacity={0.9} />
            </mesh>
        </group>
    );
};

export default Doodles;

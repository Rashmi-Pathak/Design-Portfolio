import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Avatar Component — Welcoming Standing Illustration
 * 
 * Surabhi Chaudhary — Textile Designer Portfolio
 * 
 * Uses exact supplied illustration: LS20261115164458.png
 * - Authentic transparent PNG
 * - Standing adult woman in dark suit with glasses and coffee cup
 * - Feet naturally meet the wooden floor
 * - Realistic soft contact ground shadow
 * - Interactive dodge logic when camera moves forward into corridor
 */
const Avatar = ({ position = [0, -0.60, 0.2] }) => {
    const meshRef = useRef();
    const groupRef = useRef();
    const shadowRef = useRef();
    const { camera } = useThree();

    // Dodge animation state
    const dodgeX = useRef(0);
    const targetDodgeX = useRef(0);
    const worldPosVec = useRef(new THREE.Vector3());

    // Exact Standing Illustration PNG
    const characterTexture = useTexture('/assets/character/surabhi_standing.png');
    characterTexture.colorSpace = THREE.SRGBColorSpace;

    // Height 2.3, width derived from 315x1024 aspect ratio (0.308)
    const baseHeight = 2.3;
    const baseWidth = baseHeight * (315 / 1024); // ~0.71

    // Main animation loop: Camera distance dodge + subtle breathing float
    useFrame((state) => {
        if (!groupRef.current || !meshRef.current) return;

        // === CAMERA DODGE LOGIC ===
        groupRef.current.getWorldPosition(worldPosVec.current);
        const distance = camera.position.z - worldPosVec.current.z;

        const DODGE_START = 3.5;
        const DODGE_PEAK = 0.5;
        const DODGE_END = -2.0;
        const DODGE_AMOUNT = -1.4;

        if (distance > DODGE_PEAK && distance < DODGE_START) {
            const t = (DODGE_START - distance) / (DODGE_START - DODGE_PEAK);
            targetDodgeX.current = DODGE_AMOUNT * (t * (2 - t));
        } else if (distance <= DODGE_PEAK && distance > DODGE_END) {
            const t = (distance - DODGE_END) / (DODGE_PEAK - DODGE_END);
            targetDodgeX.current = DODGE_AMOUNT * (t * (2 - t));
        } else {
            targetDodgeX.current = 0;
        }

        dodgeX.current = THREE.MathUtils.lerp(dodgeX.current, targetDodgeX.current, 0.08);

        groupRef.current.position.x = position[0] + dodgeX.current;
        groupRef.current.position.y = position[1];
        groupRef.current.position.z = position[2];

        // Subtle gentle breathing micro-animation
        const time = state.clock.elapsedTime;
        meshRef.current.position.y = Math.sin(time * 2.0) * 0.008;
    });

    return (
        <group ref={groupRef} position={position}>
            {/* === NATURAL GROUND CONTACT SHADOW === */}
            {/* Positioned at feet level (-height/2) resting directly on floor */}
            <mesh
                ref={shadowRef}
                position={[0, -baseHeight / 2 + 0.01, 0.05]}
                rotation={[-Math.PI / 2, 0, 0]}
            >
                <planeGeometry args={[0.65, 0.28]} />
                <meshBasicMaterial
                    color="#000000"
                    transparent={true}
                    opacity={0.32}
                    depthWrite={false}
                />
            </mesh>

            {/* === STANDING ILLUSTRATION (LS20261115164458.png) === */}
            <mesh ref={meshRef} position={[0, 0, 0.05]}>
                <planeGeometry args={[baseWidth, baseHeight]} />
                <meshBasicMaterial
                    map={characterTexture}
                    transparent={true}
                    alphaTest={0.05}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
};

export default Avatar;

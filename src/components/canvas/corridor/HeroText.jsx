import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture, Text } from '@react-three/drei';
import * as THREE from 'three';

/**
 * HeroText Component — Interior Hallway Branding
 * 
 * Surabhi Chaudhary — Textile Designer Exhibition
 * 
 * Features:
 * 1. Exact SURABHI transparent calligraphy lettering (IMG_0233.PNG)
 * 2. Elegant black calligraphic supporting typography:
 *    - TEXTILE DESIGNER (Calligraphic script)
 *    - NIFT DAMAN (Supporting script)
 * 3. Elevated in the central upper hallway so the standing illustration
 *    in the foreground never obscures the lettering.
 */
const HeroText = ({ position = [0, 0.4, -1.6] }) => {
    const groupRef = useRef();
    
    // Exact Calligraphy Lettering PNG provided by Surabhi
    const calligraphyTexture = useTexture('/assets/branding/surabhi_calligraphy.png');
    calligraphyTexture.colorSpace = THREE.SRGBColorSpace;

    // Subtle gentle floating motion
    useFrame((state) => {
        if (groupRef.current) {
            const t = state.clock.elapsedTime;
            groupRef.current.position.y = position[1] + Math.sin(t * 1.2) * 0.02;
        }
    });

    return (
        <group ref={groupRef} position={position}>
            {/* === 1. EXACT SURABHI CALLIGRAPHY LETTERING (IMG_0233.PNG) === */}
            {/* Positioned high in the upper corridor view */}
            <mesh position={[0, 0.82, 0]}>
                <planeGeometry args={[2.6, 2.6]} />
                <meshBasicMaterial
                    map={calligraphyTexture}
                    transparent={true}
                    alphaTest={0.02}
                    depthWrite={false}
                    color="#ffffff"
                />
            </mesh>

            {/* === 2. SUPPORTING CALLIGRAPHIC TYPOGRAPHY === */}
            {/* TEXTILE DESIGNER */}
            <Text
                position={[0, -0.22, 0.05]}
                fontSize={0.17}
                color="#111111"
                anchorX="center"
                anchorY="middle"
                font="/fonts/LucidaCalligraphy.ttf"
                letterSpacing={0.06}
            >
                TEXTILE DESIGNER
            </Text>

            {/* NIFT DAMAN */}
            <Text
                position={[0, -0.38, 0.05]}
                fontSize={0.11}
                color="#333333"
                anchorX="center"
                anchorY="middle"
                font="/fonts/LucidaCalligraphy.ttf"
                letterSpacing={0.08}
            >
                NIFT DAMAN
            </Text>
        </group>
    );
};

export default HeroText;

import { useRef, useMemo } from 'react';
import { useTexture, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSiteConfig } from '../../../context/SiteConfigContext';

/**
 * SignSystem Component — Heritage Indian Gallery Entrance
 *
 * Suspended Walnut Wooden Nameplate:
 * - Enlarged grand scale (2.10m wide).
 * - Shifted upwards so it cleanly clears the top of the grand entrance door with zero overlap.
 * - Long suspension strings coming down continuously from the top of the screen.
 * - Gentle pendulum sway animation.
 * - Bold, elegant designer typography: "SURABHI CHAUDHARY" & "TEXTILE DESIGNER · NIFT DAMAN".
 */
const SignSystem = (props) => {
    const groupRef = useRef();
    const { outdoorContent } = useSiteConfig();

    const boardTexture = useTexture(outdoorContent?.textures?.signBoard || '/assets/heritage/heritage_board_plaque.png');
    const ropeTexture = useTexture(outdoorContent?.textures?.signRope || '/assets/heritage/heritage_rope_strip.png');
    
    // Set repeating texture for continuous vertical ropes
    const ropeMaterialTexture = useMemo(() => {
        const tex = ropeTexture.clone();
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 4.0);
        tex.needsUpdate = true;
        return tex;
    }, [ropeTexture]);

    // Gentle idle rope sway
    const timeOffset = useMemo(() => Math.random() * 100, []);

    useFrame((state) => {
        const time = state.clock.elapsedTime + timeOffset;

        if (groupRef.current) {
            const windSwayX = Math.sin(time * 0.9) * 0.007;
            const windSwayZ = Math.cos(time * 0.7) * 0.004;
            groupRef.current.rotation.x = windSwayX;
            groupRef.current.rotation.z = windSwayZ;
        }
    });

    // Wooden Nameplate Board Dimensions — Grand, Vertically Substantial Scale
    // Texture is 1024 x 452 (2.265 : 1 ratio)
    // Board is 2.95m wide x 1.30m high, providing generous vertical presence
    const boardWidth = 2.95;
    const boardHeight = 1.30;
    const boardY = 2.85; // Center of board in world Y

    // Suspension Ropes: reach from the top hooks of the board up past the screen top (y = 5.0m)
    const ropeTopY = 5.0;
    const ropeBottomY = boardY + boardHeight / 2 - 0.02; // 3.48m
    const ropeLength = ropeTopY - ropeBottomY; // 1.52m
    const ropeCenterY = ropeBottomY + ropeLength / 2; // 4.24m
    const ropeX = 0.61; // Aligns with hooks at x = -0.61m and +0.61m
    const ropeWidth = 0.045;

    return (
        <group {...props}>
            <group ref={groupRef} position={[0, 0, 0.2]}>
                {/* Suspension Rope Left */}
                <mesh position={[-ropeX, ropeCenterY, -0.01]}>
                    <planeGeometry args={[ropeWidth, ropeLength]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={ropeMaterialTexture}
                        transparent={true}
                        alphaTest={0.05}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                    />
                </mesh>

                {/* Suspension Rope Right */}
                <mesh position={[ropeX, ropeCenterY, -0.01]}>
                    <planeGeometry args={[ropeWidth, ropeLength]} />
                    <meshBasicMaterial
                        color="#ffffff"
                        map={ropeMaterialTexture}
                        transparent={true}
                        alphaTest={0.05}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                    />
                </mesh>

                {/* Grand Wooden Nameplate Plaque */}
                <group position={[0, boardY, 0]}>
                    <mesh position={[0, 0, 0]}>
                        <planeGeometry args={[boardWidth, boardHeight]} />
                        <meshBasicMaterial
                            color="#ffffff"
                            map={boardTexture}
                            transparent={true}
                            alphaTest={0.05}
                            side={THREE.DoubleSide}
                            depthWrite={false}
                        />
                    </mesh>

                    {/* Designer Typography - Perfectly centered on the wooden board */}
                    <Text
                        position={[0, 0.07, 0.02]}
                        fontSize={0.175}
                        color="#f5ede3"
                        anchorX="center"
                        anchorY="middle"
                        font="/fonts/Bodoni-Bold.ttf"
                        letterSpacing={0.06}
                    >
                        SURABHI CHAUDHARY
                    </Text>
                    <Text
                        position={[0, -0.09, 0.02]}
                        fontSize={0.080}
                        color="#dfcfbe"
                        anchorX="center"
                        anchorY="middle"
                        font="/fonts/Bodoni-Regular.ttf"
                        letterSpacing={0.14}
                    >
                        TEXTILE DESIGNER · NIFT DAMAN
                    </Text>
                </group>
            </group>
        </group>
    );
};

export default SignSystem;

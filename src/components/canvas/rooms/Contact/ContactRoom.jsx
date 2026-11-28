import { useEffect } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const ContactRoom = ({ showRoom, onReady, isWarmup }) => {
    useEffect(() => {
        if (showRoom || isWarmup || onReady) {
            onReady?.();
        }
    }, [showRoom, isWarmup, onReady]);

    return (
        <group position={[0, 0, -2]}>
            <mesh position={[0, 4.5, -12]}>
                <planeGeometry args={[26, 12]} />
                <meshBasicMaterial color="#EBDAC2" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -1.2, -8]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[26, 20]} />
                <meshBasicMaterial color="#DEC9AC" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 8.5, -8]} rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[26, 20]} />
                <meshBasicMaterial color="#F2E4CE" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-13, 4.5, -8]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[20, 12]} />
                <meshBasicMaterial color="#E6D2B7" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[13, 4.5, -8]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[20, 12]} />
                <meshBasicMaterial color="#E6D2B7" side={THREE.DoubleSide} />
            </mesh>

            <group position={[0, 2.3, -11.6]}>
                <Text
                    position={[0, 0.35, 0]}
                    fontSize={1.08}
                    color="#2B1E1A"
                    anchorX="center"
                    anchorY="middle"
                    font="/fonts/Gabriola.ttf"
                >
                    Get In Touch
                </Text>
                <Text
                    position={[0, -0.55, 0]}
                    fontSize={0.24}
                    color="#7C3F49"
                    anchorX="center"
                    anchorY="middle"
                    letterSpacing={0.08}
                >
                    Surabhi Chaudhary · Textile Atelier
                </Text>
            </group>
        </group>
    );
};

export default ContactRoom;

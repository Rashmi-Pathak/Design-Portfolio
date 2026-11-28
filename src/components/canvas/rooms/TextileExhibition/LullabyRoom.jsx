import { useEffect } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const LullabyRoom = ({ showRoom, onReady, isWarmup }) => {
  useEffect(() => {
    if (showRoom || isWarmup || onReady) {
      onReady?.();
    }
  }, [showRoom, isWarmup, onReady]);

  return (
    <group position={[0, 0, -2]}>
      {/* Room Shell: Gallery Ivory & Sage */}
      <mesh position={[0, 4.5, -12]} rotation={[0, 0, 0]}>
        <planeGeometry args={[26, 12]} />
        <meshBasicMaterial color="#F5EFE7" side={THREE.DoubleSide} />
      </mesh>
      {/* Floor */}
      <mesh position={[0, -1.2, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#EDE5DC" side={THREE.DoubleSide} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 8.5, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#FAF6F0" side={THREE.DoubleSide} />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-13, 4.5, -8]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#EFE8DF" side={THREE.DoubleSide} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[13, 4.5, -8]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#EFE8DF" side={THREE.DoubleSide} />
      </mesh>

      {/* Calligraphic Welcome Header */}
      <group position={[0, 2.3, -11.6]}>
        <Text
          position={[0, 0.35, 0]}
          fontSize={1.15}
          color="#9D123D"
          anchorX="center"
          anchorY="middle"
          font="/fonts/Gabriola.ttf"
        >
          Welcome to Lullaby
        </Text>
        <Text
          position={[0, -0.55, 0]}
          fontSize={0.24}
          color="#6F7D63"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
        >
          A Botanical &amp; Dream-Inspired Textile Collection · Surabhi Chaudhary
        </Text>
      </group>
    </group>
  );
};

export default LullabyRoom;

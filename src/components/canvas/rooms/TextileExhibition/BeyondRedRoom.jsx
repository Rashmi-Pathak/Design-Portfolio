import { useEffect } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const BeyondRedRoom = ({ showRoom, onReady, isWarmup }) => {
  useEffect(() => {
    if (showRoom || isWarmup || onReady) {
      onReady?.();
    }
  }, [showRoom, isWarmup, onReady]);

  return (
    <group position={[0, 0, -2]}>
      {/* Room Shell: Contemporary Ivory & Charcoal */}
      <mesh position={[0, 4.5, -12]} rotation={[0, 0, 0]}>
        <planeGeometry args={[26, 12]} />
        <meshBasicMaterial color="#FAF6F0" side={THREE.DoubleSide} />
      </mesh>
      {/* Floor */}
      <mesh position={[0, -1.2, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#EAE4DC" side={THREE.DoubleSide} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 8.5, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#FAF6F0" side={THREE.DoubleSide} />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-13, 4.5, -8]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#E3DDD3" side={THREE.DoubleSide} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[13, 4.5, -8]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#E3DDD3" side={THREE.DoubleSide} />
      </mesh>

      {/* Calligraphic Welcome Header */}
      <group position={[0, 2.3, -11.6]}>
        <Text
          position={[0, 0.35, 0]}
          fontSize={1.1}
          color="#252323"
          anchorX="center"
          anchorY="middle"
          font="/fonts/Gabriola.ttf"
        >
          Welcome to Beyond Red
        </Text>
        <Text
          position={[0, -0.55, 0]}
          fontSize={0.24}
          color="#C9961A"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
        >
          Love, Home, Belonging &amp; Sunflowers · Surabhi Chaudhary
        </Text>
      </group>
    </group>
  );
};

export default BeyondRedRoom;

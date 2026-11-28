import { useEffect } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

const LaDolceVitaRoom = ({ showRoom, onReady, isWarmup }) => {
  useEffect(() => {
    if (showRoom || isWarmup || onReady) {
      onReady?.();
    }
  }, [showRoom, isWarmup, onReady]);

  return (
    <group position={[0, 0, -2]}>
      <mesh position={[0, 4.5, -12]}>
        <planeGeometry args={[26, 12]} />
        <meshBasicMaterial color="#DCEAF5" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -1.2, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#F6EFE6" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 8.5, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#FAF6F0" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-13, 4.5, -8]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#E6F0F8" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[13, 4.5, -8]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#E6F0F8" side={THREE.DoubleSide} />
      </mesh>

      <group position={[0, 2.3, -11.6]}>
        <Text
          position={[0, 0.35, 0]}
          fontSize={1.08}
          color="#6B1D2F"
          anchorX="center"
          anchorY="middle"
          font="/fonts/Gabriola.ttf"
        >
          La Dolce Vita
        </Text>
        <Text
          position={[0, -0.55, 0]}
          fontSize={0.24}
          color="#1E2C47"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
        >
          Italian Summer Swimwear · Surabhi Chaudhary
        </Text>
      </group>
    </group>
  );
};

export default LaDolceVitaRoom;

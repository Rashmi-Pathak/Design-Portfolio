import { useEffect, useMemo } from 'react';
import { Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * NeelaCircusRoom — Lightweight 3D vestibule chamber seen behind the NEELA CIRCUS door.
 * Renders warm parchment enclosure, the Neela Circus striped canvas backdrop,
 * and a calligraphic welcome header during door-opening and camera fly-in.
 */
const NeelaCircusRoom = ({ showRoom, onReady, isWarmup }) => {
  const loadedBg = useTexture('/assets/neela-circus/neela_stripes_bg.png');

  const bgTexture = useMemo(() => {
    const tex = loadedBg.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [loadedBg]);

  useEffect(() => {
    if ((showRoom || isWarmup) && onReady) {
      onReady();
    }
  }, [bgTexture, showRoom, isWarmup, onReady]);

  return (
    <group position={[0, 0, -2]}>
      {/* Crisp Off-White Floor */}
      <mesh position={[0, -1.25, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#F7F8FA" side={THREE.DoubleSide} />
      </mesh>

      {/* Pure White Ceiling */}
      <mesh position={[0, 7.5, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#FFFFFF" side={THREE.DoubleSide} />
      </mesh>

      {/* Left & Right Off-White Walls */}
      <mesh position={[-12, 3.2, -8]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 11]} />
        <meshBasicMaterial color="#FAFAFA" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[12, 3.2, -8]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 11]} />
        <meshBasicMaterial color="#FAFAFA" side={THREE.DoubleSide} />
      </mesh>

      {/* Back Backdrop Wall — seamlessly echoes the continuous Neela Circus canvas */}
      <mesh position={[0, 2.2, -13]}>
        <planeGeometry args={[23, 13]} />
        <meshBasicMaterial map={bgTexture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Calligraphic Welcome Header */}
      <group position={[0, 2.3, -11.6]}>
        <Text
          position={[0, 0.35, 0]}
          fontSize={1.1}
          color="#132247"
          anchorX="center"
          anchorY="middle"
          font="/fonts/Gabriola.ttf"
        >
          Welcome to Neela Circus
        </Text>
        <Text
          position={[0, -0.55, 0]}
          fontSize={0.24}
          color="#2D4A8A"
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.08}
        >
          A Hand-Painted Textile Exhibition · Surabhi Chaudhary
        </Text>
      </group>
    </group>
  );
};

export default NeelaCircusRoom;

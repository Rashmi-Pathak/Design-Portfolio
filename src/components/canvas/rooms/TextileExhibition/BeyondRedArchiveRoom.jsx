import { useEffect, useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * BeyondRedArchiveRoom — Lightweight dark exhibition vestibule seen behind the BEYOND RED door.
 * Renders deep charcoal enclosure and the blurred black-and-gold atmosphere backdrop
 * during door-opening and camera fly-in, calling onReady() once mounted.
 * The rich editorial DOM exhibition (BeyondRedPage) mounts AFTER the room entry transition finishes.
 */
const BeyondRedArchiveRoom = ({ showRoom, onReady, isWarmup }) => {
  const loadedBg = useTexture('/assets/beyond-red/beyond_red_bg.jpg');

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
      {/* Deep Charcoal Floor */}
      <mesh position={[0, -1.25, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#0A0A09" side={THREE.DoubleSide} />
      </mesh>

      {/* Near Black Ceiling */}
      <mesh position={[0, 7.5, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26, 20]} />
        <meshBasicMaterial color="#080808" side={THREE.DoubleSide} />
      </mesh>

      {/* Left & Right Charcoal Walls */}
      <mesh position={[-12, 3.2, -8]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 11]} />
        <meshBasicMaterial color="#10100F" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[12, 3.2, -8]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 11]} />
        <meshBasicMaterial color="#10100F" side={THREE.DoubleSide} />
      </mesh>

      {/* Back Backdrop Wall — seamlessly echoes the black-and-gold exhibition atmosphere */}
      <mesh position={[0, 2.2, -13]}>
        <planeGeometry args={[23, 13]} />
        <meshBasicMaterial map={bgTexture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export default BeyondRedArchiveRoom;

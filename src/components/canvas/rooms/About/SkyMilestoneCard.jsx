import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

/**
 * SkyMilestoneCard
 * A floating display card in 3D space with frosted ivory parchment and high-contrast typography.
 * Strictly non-interactive (display only) so scrolling never gets stuck.
 */
const SkyMilestoneCard = ({
  position = [0, 0, 0],
  width = 2.4,
  height = 1.4,
  title = '',
  subtitle = '',
  tag = '',
  accentColor = '#e8927c'
}) => {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Idle floating bob
    const idleY = Math.sin(t * 1.5 + position[0]) * 0.05;
    groupRef.current.position.y = position[1] + idleY;
  });

  return (
    <group
      ref={groupRef}
      position={position}
    >
      {/* 1. Soft Ambient Depth Shadow (gives card a gentle 3D lift) */}
      <mesh position={[0.04, -0.04, -0.008]}>
        <planeGeometry args={[width + 0.08, height + 0.08]} />
        <meshBasicMaterial
          color="#381720"
          transparent
          opacity={0.08}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 2. Premium Frosted Ivory Parchment Surface (Ensures 100% crisp text readability & occludes distant milestones) */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          color="#fffdf9"
          transparent
          opacity={0.93}
          side={THREE.DoubleSide}
          depthWrite={true}
        />
      </mesh>

      {/* 3. Top Accent Color Strip */}
      <mesh position={[0, height / 2 - 0.025, 0.006]}>
        <planeGeometry args={[width, 0.05]} />
        <meshBasicMaterial color={accentColor} side={THREE.DoubleSide} />
      </mesh>

      {/* 4. Elegant Metallic / Accent Card Frame Border */}
      <lineSegments position={[0, 0, 0.008]}>
        <edgesGeometry args={[new THREE.PlaneGeometry(width, height)]} />
        <lineBasicMaterial
          color="#d4af37"
          transparent
          opacity={0.55}
          linewidth={2}
        />
      </lineSegments>

      {/* 5. Tag Badge Pill (Colored background for maximum contrast) */}
      {tag && (
        <group position={[0, height / 2 - 0.26, 0.012]}>
          <mesh>
            <planeGeometry args={[Math.min(width * 0.88, 2.4), 0.22]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.14} side={THREE.DoubleSide} />
          </mesh>
          <Text
            position={[0, 0, 0.005]}
            fontSize={0.11}
            color={accentColor}
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
            letterSpacing={0.06}
          >
            {tag}
          </Text>
        </group>
      )}

      {/* 6. Card Main Title (High contrast deep rich plum) */}
      <Text
        position={[0, tag ? 0.04 : 0.14, 0.012]}
        fontSize={0.21}
        color="#261016"
        anchorX="center"
        anchorY="middle"
        maxWidth={width * 0.9}
        textAlign="center"
        fontWeight="bold"
      >
        {title}
      </Text>

      {/* 7. Card Subtitle / Description (Clean and comfortable to read) */}
      {subtitle && (
        <Text
          position={[0, tag ? -0.28 : -0.16, 0.012]}
          fontSize={0.125}
          color="#52323c"
          anchorX="center"
          anchorY="middle"
          maxWidth={width * 0.92}
          textAlign="center"
          lineHeight={1.25}
        >
          {subtitle}
        </Text>
      )}
    </group>
  );
};

export default SkyMilestoneCard;

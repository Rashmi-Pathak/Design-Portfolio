import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * SurabhiCharacterInSky
 * Renders Surabhi sitting and standing with smooth cross-fade,
 * and the animated Apple Pencil that writes the story and docks to her iPad.
 */
const SurabhiCharacterInSky = ({ sequenceState, transitionProgress = 0 }) => {
  const textures = useTexture([
    '/assets/character/surabhi_sitting.png',
    '/assets/character/surabhi_standing_with_pencil.png',
    '/assets/character/surabhi_apple_pencil_pro.png',
    '/assets/about/decorative_sparkles.png'
  ]);

  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [textures]);

  const [sittingTex, standingTex, pencilTex, sparkleTex] = textures;

  const sittingMeshRef = useRef();
  const standingMeshRef = useRef();
  const pencilGroupRef = useRef();
  const sparkleTipRef = useRef();

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const idleY = Math.sin(t * 1.2) * 0.04;

    // 1. Character Cross-fade based on sequenceState
    if (sittingMeshRef.current && standingMeshRef.current) {
      if (
        sequenceState === 'corridor' ||
        sequenceState === 'approaching_door' ||
        sequenceState === 'door_opening' ||
        sequenceState === 'entering_room' ||
        sequenceState === 'interior_reveal' ||
        sequenceState === 'pencil_entering' ||
        sequenceState === 'introduction_writing' ||
        sequenceState === 'pencil_returning'
      ) {
        // Sitting fully visible
        sittingMeshRef.current.material.opacity = 1.0;
        sittingMeshRef.current.position.y = -0.15 + idleY;
        standingMeshRef.current.material.opacity = 0.0;
        standingMeshRef.current.position.y = -0.15 + idleY;
      } else if (sequenceState === 'character_transition') {
        // Smooth crossfade between sitting and standing
        const p = THREE.MathUtils.clamp(transitionProgress, 0, 1);
        sittingMeshRef.current.material.opacity = 1.0 - p;
        standingMeshRef.current.material.opacity = p;
        sittingMeshRef.current.position.y = -0.15 + idleY;
        standingMeshRef.current.position.y = -0.15 + idleY;
      } else {
        // 'designer_environment' - Standing fully visible
        sittingMeshRef.current.material.opacity = 0.0;
        standingMeshRef.current.material.opacity = 1.0;
        standingMeshRef.current.position.y = -0.15 + idleY;
      }
    }

    // 2. Apple Pencil Animation
    if (pencilGroupRef.current) {
      if (
        sequenceState === 'corridor' ||
        sequenceState === 'approaching_door' ||
        sequenceState === 'door_opening' ||
        sequenceState === 'entering_room' ||
        sequenceState === 'interior_reveal'
      ) {
        pencilGroupRef.current.visible = false;
        if (sparkleTipRef.current) sparkleTipRef.current.visible = false;
      } else if (sequenceState === 'pencil_entering') {
        pencilGroupRef.current.visible = true;
        const p = THREE.MathUtils.clamp(transitionProgress, 0, 1);
        pencilGroupRef.current.position.x = THREE.MathUtils.lerp(3.2, 0.8, p);
        pencilGroupRef.current.position.y = THREE.MathUtils.lerp(1.2, 0.2, p);
        pencilGroupRef.current.position.z = -3.8;
        pencilGroupRef.current.rotation.z = THREE.MathUtils.lerp(-0.2, -0.65, p);

        if (sparkleTipRef.current) {
          sparkleTipRef.current.visible = true;
          sparkleTipRef.current.scale.setScalar(0.6 + Math.sin(t * 8.0) * 0.2);
        }
      } else if (sequenceState === 'introduction_writing') {
        pencilGroupRef.current.visible = true;
        const writeWaveX = Math.sin(t * 4.0) * 0.3;
        const writeWaveY = Math.cos(t * 6.0) * 0.08;
        pencilGroupRef.current.position.x = 0.8 + writeWaveX;
        pencilGroupRef.current.position.y = 0.2 + writeWaveY;
        pencilGroupRef.current.position.z = -3.8;
        pencilGroupRef.current.rotation.z = -0.65;

        if (sparkleTipRef.current) {
          sparkleTipRef.current.visible = true;
          sparkleTipRef.current.scale.setScalar(0.7 + Math.sin(t * 8.0) * 0.3);
        }
      } else if (sequenceState === 'pencil_returning') {
        const p = THREE.MathUtils.clamp(transitionProgress, 0, 1);
        pencilGroupRef.current.visible = p < 0.95;
        const startX = 0.8;
        const startY = 0.2;
        const targetX = -0.45; // iPad attachment position
        const targetY = 0.45;

        pencilGroupRef.current.position.x = THREE.MathUtils.lerp(startX, targetX, p);
        pencilGroupRef.current.position.y = THREE.MathUtils.lerp(startY, targetY, p) + Math.sin(p * Math.PI) * 0.3;
        pencilGroupRef.current.position.z = -4.2;
        pencilGroupRef.current.rotation.z = THREE.MathUtils.lerp(-0.65, 0.1, p);

        if (sparkleTipRef.current) {
          sparkleTipRef.current.visible = p < 0.85;
        }
      } else {
        // 'character_transition' & 'designer_environment'
        pencilGroupRef.current.visible = false;
        if (sparkleTipRef.current) sparkleTipRef.current.visible = false;
      }
    }
  });

  return (
    <group position={[0, 0, -5.0]}>
      {/* 1. Sitting Surabhi (Aspect ratio 0.743 -> 2.23 x 3.0) */}
      <mesh ref={sittingMeshRef} position={[0, -0.15, 0]}>
        <planeGeometry args={[2.23, 3.0]} />
        <meshBasicMaterial
          map={sittingTex}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 2. Standing Surabhi with Apple Pencil (Aspect ratio 0.346 -> 1.38 x 4.0) */}
      <mesh ref={standingMeshRef} position={[0, -0.15, 0]}>
        <planeGeometry args={[1.38, 4.0]} />
        <meshBasicMaterial
          map={standingTex}
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 3. Floating Animated Apple Pencil Pro */}
      <group ref={pencilGroupRef} position={[3.2, 1.2, 1.0]} visible={false}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[0.12, 2.0]} />
          <meshBasicMaterial
            map={pencilTex}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Golden writing sparkle at nib */}
        <mesh ref={sparkleTipRef} position={[0, -1.05, 0.02]} visible={false}>
          <planeGeometry args={[0.5, 0.25]} />
          <meshBasicMaterial
            map={sparkleTex}
            transparent
            opacity={0.9}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};

export default SurabhiCharacterInSky;

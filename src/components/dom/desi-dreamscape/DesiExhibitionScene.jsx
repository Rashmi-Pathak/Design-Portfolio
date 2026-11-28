import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import DesiLampModel from './DesiLampModel';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Maps printProgress (0 at Print 01 center -> 1 at Print 07 center)
 * to simultaneous 360° rotation + diagonal horizontal/vertical travel:
 *   01 (slot 0) -> LEFT  (-1.05)
 *   02 (slot 1) -> RIGHT (+1.05)
 *   03 (slot 2) -> LEFT  (-1.05)
 *   ...
 *   07 (slot 6) -> LEFT  (-1.05)
 */
function computeLampTransform(printProgress, totalPrints = 7) {
  const p = THREE.MathUtils.clamp(printProgress, 0, 1);
  const raw = p * (totalPrints - 1);
  const slot = Math.min(totalPrints - 2, Math.floor(raw));
  const transT = raw - slot; // 0..1 continuously between Print slot and Print slot+1
  const easedMove = easeInOutCubic(transT);

  const fromSide = slot % 2 === 0 ? -1 : 1;
  const toSide = (slot + 1) % 2 === 0 ? -1 : 1;

  // Simultaneous horizontal travel + full 360-degree rotation
  const x = THREE.MathUtils.lerp(fromSide * 1.42, toSide * 1.42, easedMove);
  const rotY = Math.PI * 0.2 + (slot + easedMove) * Math.PI * 2;

  // Phase 1: Lift (+0.22) -> Phase 2: Diagonal downward glide (-0.07) -> Phase 3: Settle (0)
  let y = 0;
  if (transT > 0 && transT < 1) {
    if (transT < 0.25) {
      y = smoothstep(0, 0.25, transT) * 0.22;
    } else if (transT < 0.8) {
      const k = (transT - 0.25) / 0.55;
      y = THREE.MathUtils.lerp(0.22, -0.07, k);
    } else {
      const k = (transT - 0.8) / 0.2;
      y = THREE.MathUtils.lerp(-0.07, 0, k);
    }
  }

  const mixFactor = smoothstep(0.18, 0.82, transT);
  const glowIntensity =
    transT > 0 && transT < 1 ? 0.92 + Math.sin(transT * Math.PI) * 0.22 : 0.92;

  return {
    fromIndex: slot,
    toIndex: slot + 1,
    x,
    y,
    rotY,
    mixFactor,
    glowIntensity,
  };
}

const DesiExhibitionScene = ({
  lampVisibleRef,
  printProgressRef,
  prints,
  textureMap,
  manualSpinRef,
}) => {
  const lampGroupRef = useRef(null);
  const lastBucketRef = useRef({ fromIndex: -1, mixBucket: -1 });
  const [renderSync, setRenderSync] = useState({
    fromIndex: 0,
    toIndex: 1,
    mixFactor: 0,
    glowIntensity: 0.92,
  });

  useFrame((state, delta) => {
    const p = printProgressRef.current ?? 0;
    const visible = lampVisibleRef.current ?? 0;
    const ch = computeLampTransform(p, prints.length);
    const damp = Math.min(1, delta * 10);

    if (lampGroupRef.current) {
      const floatY = Math.sin(state.clock.elapsedTime * 1.45) * 0.025;
      lampGroupRef.current.position.x = THREE.MathUtils.lerp(
        lampGroupRef.current.position.x,
        ch.x,
        damp
      );
      lampGroupRef.current.position.y = THREE.MathUtils.lerp(
        lampGroupRef.current.position.y,
        ch.y + floatY,
        damp
      );
      lampGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        lampGroupRef.current.rotation.y,
        ch.rotY + (manualSpinRef.current || 0),
        damp
      );
      const targetScale = THREE.MathUtils.lerp(0.001, 1.0, visible);
      const s = THREE.MathUtils.lerp(lampGroupRef.current.scale.x, targetScale, damp);
      lampGroupRef.current.scale.setScalar(s);
    }

    const mixBucket = Math.round(ch.mixFactor * 24);
    if (
      lastBucketRef.current.fromIndex !== ch.fromIndex ||
      lastBucketRef.current.mixBucket !== mixBucket
    ) {
      lastBucketRef.current = { fromIndex: ch.fromIndex, mixBucket };
      setRenderSync({
        fromIndex: ch.fromIndex,
        toIndex: ch.toIndex,
        mixFactor: ch.mixFactor,
        glowIntensity: ch.glowIntensity,
      });
    }
  });

  const metaA = prints[renderSync.fromIndex] || prints[0];
  const metaB = prints[renderSync.toIndex] || metaA;

  return (
    <>
      <ambientLight intensity={1.2} color="#fff6ea" />
      <directionalLight position={[4, 6, 5]} intensity={1.05} color="#ffe8cb" />
      <directionalLight position={[-4, 3, -3]} intensity={0.45} color="#e8c7a3" />

      <group ref={lampGroupRef} position={[-1.42, 0, 0]} scale={0.001}>
        <DesiLampModel
          texA={textureMap[metaA.id]}
          texB={textureMap[metaB.id]}
          metaA={metaA}
          metaB={metaB}
          mixFactor={renderSync.mixFactor}
          glowIntensity={renderSync.glowIntensity}
        />
      </group>
    </>
  );
};

export default DesiExhibitionScene;

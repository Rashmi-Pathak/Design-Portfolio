import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { DESI_TABLE_LAMP } from '../../../data/desiDreamscapeManifest';

useGLTF.preload(DESI_TABLE_LAMP.modelPath);

/**
 * Attaches a shade-only Y-split crossfade shader to `table-lamp.glb` (`geometry_0`).
 * - y >= 0.209: Conical lampshade -> completely replaces default shade texture with
 *   cylindrically mapped textile artwork + warm internal glow + woven fabric roughness.
 * - y < 0.205: Sculpted stand / base -> preserves original GLB material untouched.
 */
function attachTableLampShadeShader(mat) {
  const { shadeMinY, shadeMaxY } = DESI_TABLE_LAMP;
  const uniforms = {
    uTexA: { value: null },
    uTexB: { value: null },
    uHasA: { value: 0.0 },
    uHasB: { value: 0.0 },
    uMix: { value: 0.0 },
    uRepeatA: { value: new THREE.Vector2(4.5, 1.0) },
    uRepeatB: { value: new THREE.Vector2(4.5, 1.0) },
    uGlowColor: { value: new THREE.Color('#ffcf87') },
    uGlowIntensity: { value: 0.9 },
  };

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLampLocalPos;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vLampLocalPos = position;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLampLocalPos;
        uniform sampler2D uTexA;
        uniform sampler2D uTexB;
        uniform float uHasA;
        uniform float uHasB;
        uniform float uMix;
        uniform vec2 uRepeatA;
        uniform vec2 uRepeatB;
        uniform vec3 uGlowColor;
        uniform float uGlowIntensity;`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float isShade = smoothstep(${(shadeMinY - 0.006).toFixed(4)}, ${(shadeMinY + 0.004).toFixed(4)}, vLampLocalPos.y);
        vec3 shadePrintLinear = diffuseColor.rgb;
        if (isShade > 0.001) {
          float angle = atan(vLampLocalPos.z, vLampLocalPos.x);
          float uBase = angle / 6.2831853 + 0.5;
          float vCoord = clamp((vLampLocalPos.y - ${shadeMinY.toFixed(4)}) / ${(shadeMaxY - shadeMinY).toFixed(4)}, 0.0, 1.0);
          vec2 uvA = vec2(fract(uBase * uRepeatA.x), vCoord);
          vec2 uvB = vec2(fract(uBase * uRepeatB.x), vCoord);
          vec3 colA = uHasA > 0.5 ? pow(texture2D(uTexA, uvA).rgb, vec3(2.2)) : vec3(0.95, 0.91, 0.84);
          vec3 colB = uHasB > 0.5 ? pow(texture2D(uTexB, uvB).rgb, vec3(2.2)) : colA;
          shadePrintLinear = mix(colA, colB, clamp(uMix, 0.0, 1.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, shadePrintLinear, isShade);
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.92, isShade);`
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        metalnessFactor = mix(metalnessFactor, 0.0, isShade);`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        if (isShade > 0.001) {
          totalEmissiveRadiance += shadePrintLinear * uGlowColor * (uGlowIntensity * 0.55) * isShade;
        }`
      );
  };

  mat.customProgramCacheKey = () => 'desi-table-lamp-shade-v1';
  return uniforms;
}

const DesiLampModel = ({
  texA,
  texB,
  metaA,
  metaB,
  mixFactor = 0,
  glowIntensity = 0.9,
}) => {
  const { scene } = useGLTF(DESI_TABLE_LAMP.modelPath);
  const groupRef = useRef(null);

  const repeatA = metaA?.uvRepeat || [4.5, 1.0];
  const repeatB = metaB?.uvRepeat || [4.5, 1.0];

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (!child.isMesh) return;
      const mat = child.material.clone();
      child.userData.shadeUniforms = attachTableLampShadeShader(mat);
      child.material = mat;
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.traverse((child) => {
      const u = child.userData?.shadeUniforms;
      if (!u) return;
      u.uTexA.value = texA || null;
      u.uTexB.value = texB || null;
      u.uHasA.value = texA ? 1.0 : 0.0;
      u.uHasB.value = texB ? 1.0 : 0.0;
      u.uMix.value = mixFactor;
      u.uRepeatA.value.set(repeatA[0], repeatA[1]);
      u.uRepeatB.value.set(repeatB[0], repeatB[1]);
      u.uGlowIntensity.value = glowIntensity;
    });
  }, [texA, texB, mixFactor, repeatA, repeatB, glowIntensity]);

  return (
    <group>
      <group
        ref={groupRef}
        scale={DESI_TABLE_LAMP.baseScale}
        position={[0, DESI_TABLE_LAMP.baseY, 0]}
      >
        <primitive object={clonedScene} />
      </group>
      <pointLight
        position={[0, 0.65, 0.35]}
        intensity={2.1 * glowIntensity}
        distance={6.0}
        decay={2}
        color="#ffcf8a"
      />
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.48, 48]} />
        <meshBasicMaterial
          color="#0a0605"
          transparent
          opacity={0.38}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

export default DesiLampModel;

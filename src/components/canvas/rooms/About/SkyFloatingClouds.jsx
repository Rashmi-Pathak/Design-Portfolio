import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * SkyFloatingClouds
 * Renders the 5 watercolor clouds with gentle depth bobbing, twinkling sparkles,
 * and interactive hover/click anchors.
 */
const SkyFloatingClouds = ({ onSelectCloud, isInteractive }) => {
  const textures = useTexture([
    '/assets/about/cloud_peach_01.png',
    '/assets/about/cloud_lavender_02.png',
    '/assets/about/cloud_sage_03.png',
    '/assets/about/cloud_rose_04.png',
    '/assets/about/cloud_blue_05.png',
    '/assets/about/decorative_sparkles.png'
  ]);

  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
  }, [textures]);

  const [peachTex, lavenderTex, sageTex, roseTex, blueTex, sparklesTex] = textures;

  const peachRef = useRef();
  const lavenderRef = useRef();
  const sageRef = useRef();
  const roseRef = useRef();
  const blueRef = useRef();
  const sparkles1Ref = useRef();
  const sparkles2Ref = useRef();

  // Floating bobbing animations
  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (peachRef.current) {
      peachRef.current.position.y = 2.1 + Math.sin(t * 0.9) * 0.12;
      peachRef.current.position.x = -4.3 + Math.cos(t * 0.7) * 0.08;
    }
    if (lavenderRef.current) {
      lavenderRef.current.position.y = -1.2 + Math.sin(t * 0.8 + 1.2) * 0.14;
      lavenderRef.current.position.x = -4.5 + Math.cos(t * 0.6 + 1.5) * 0.1;
    }
    if (sageRef.current) {
      sageRef.current.position.y = 2.0 + Math.sin(t * 0.85 + 2.1) * 0.13;
      sageRef.current.position.x = 4.3 + Math.cos(t * 0.75 + 2.0) * 0.09;
    }
    if (roseRef.current) {
      roseRef.current.position.y = -1.3 + Math.sin(t * 0.75 + 3.0) * 0.15;
      roseRef.current.position.x = 4.5 + Math.cos(t * 0.65 + 2.8) * 0.1;
    }
    if (blueRef.current) {
      blueRef.current.position.y = -2.4 + Math.sin(t * 0.85 + 4.0) * 0.1;
      blueRef.current.position.x = 0.0 + Math.cos(t * 0.6 + 3.5) * 0.08;
    }
    if (sparkles1Ref.current) {
      sparkles1Ref.current.rotation.z = Math.sin(t * 0.5) * 0.08;
      sparkles1Ref.current.material.opacity = 0.65 + Math.sin(t * 2.0) * 0.25;
    }
    if (sparkles2Ref.current) {
      sparkles2Ref.current.rotation.z = -Math.cos(t * 0.4) * 0.08;
      sparkles2Ref.current.material.opacity = 0.65 + Math.cos(t * 1.8) * 0.25;
    }
  });

  return (
    <group>
      {/* Decorative Sparkles Clusters */}
      <mesh ref={sparkles1Ref} position={[-2.8, 1.2, -5.2]}>
        <planeGeometry args={[2.5, 1.27]} />
        <meshBasicMaterial
          map={sparklesTex}
          transparent
          opacity={0.8}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={sparkles2Ref} position={[3.0, 0.8, -5.2]}>
        <planeGeometry args={[2.5, 1.27]} />
        <meshBasicMaterial
          map={sparklesTex}
          transparent
          opacity={0.8}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Cloud 1 (Peach) - About Me: Top Left */}
      <group
        ref={peachRef}
        position={[-4.3, 2.1, -6.5]}
        onClick={(e) => {
          if (!isInteractive) return;
          e.stopPropagation();
          onSelectCloud('about');
        }}
        onPointerOver={() => {
          if (isInteractive) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <planeGeometry args={[4.2, 1.96]} />
          <meshBasicMaterial
            map={peachTex}
            transparent
            opacity={0.96}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Cloud 2 (Lavender) - Experience: Bottom Left */}
      <group
        ref={lavenderRef}
        position={[-4.5, -1.2, -6.3]}
        onClick={(e) => {
          if (!isInteractive) return;
          e.stopPropagation();
          onSelectCloud('experience');
        }}
        onPointerOver={() => {
          if (isInteractive) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <planeGeometry args={[4.2, 2.07]} />
          <meshBasicMaterial
            map={lavenderTex}
            transparent
            opacity={0.96}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Cloud 3 (Sage Green) - Education: Top Right */}
      <group
        ref={sageRef}
        position={[4.3, 2.0, -6.5]}
        onClick={(e) => {
          if (!isInteractive) return;
          e.stopPropagation();
          onSelectCloud('education');
        }}
        onPointerOver={() => {
          if (isInteractive) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <planeGeometry args={[4.2, 2.08]} />
          <meshBasicMaterial
            map={sageTex}
            transparent
            opacity={0.96}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Cloud 4 (Dusty Rose) - Skills & Craft: Bottom Right */}
      <group
        ref={roseRef}
        position={[4.5, -1.3, -6.3]}
        onClick={(e) => {
          if (!isInteractive) return;
          e.stopPropagation();
          onSelectCloud('skills');
        }}
        onPointerOver={() => {
          if (isInteractive) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <planeGeometry args={[4.5, 1.62]} />
          <meshBasicMaterial
            map={roseTex}
            transparent
            opacity={0.96}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Cloud 5 (Powder Blue) - Software & Let's Connect: Bottom Center */}
      <group
        ref={blueRef}
        position={[0, -2.4, -5.6]}
        onClick={(e) => {
          if (!isInteractive) return;
          e.stopPropagation();
          onSelectCloud('contact');
        }}
        onPointerOver={() => {
          if (isInteractive) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <planeGeometry args={[4.5, 2.1]} />
          <meshBasicMaterial
            map={blueTex}
            transparent
            opacity={0.94}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
};

export default SkyFloatingClouds;

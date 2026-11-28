import { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, useTexture, Float } from '@react-three/drei';
import * as THREE from 'three';
import { useScene } from '../../../../context/SceneContext';
import { useSiteConfig } from '../../../../context/SiteConfigContext';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'INSPIRATION',
    desc: 'Everyday life, cultural architecture, nature, Indian traditions & emotions.',
    image: '/assets/projects/gulabi-sheher/gulabi_p16.webp'
  },
  {
    step: '02',
    title: 'RESEARCH',
    desc: 'Exploring historical textiles, folk craft, museum archives, and cultural symbols.',
    image: '/assets/projects/gulabi-sheher/gulabi_p17.webp'
  },
  {
    step: '03',
    title: 'MOODBOARD',
    desc: 'Synthesizing visual direction, tactile textures, silhouettes, and aesthetic atmosphere.',
    image: '/assets/projects/lullaby/lullaby_p4.webp'
  },
  {
    step: '04',
    title: 'COLOUR DEVELOPMENT',
    desc: 'Curating seasonal palettes, emotional colour associations, and jewel tone harmonies.',
    image: '/assets/projects/desi-dreamscape/desi_p11.webp'
  },
  {
    step: '05',
    title: 'MOTIF DEVELOPMENT',
    desc: 'Hand-drawing botanical, ornamental, and narrative elements into stylized repeat units.',
    image: '/assets/projects/lullaby/lullaby_p7.webp'
  },
  {
    step: '06',
    title: 'PRINT DEVELOPMENT',
    desc: 'Creating seamless repeats, coordinates, layouts, engineered placements, and border designs.',
    image: '/assets/projects/beyond-red/beyond_red_p24.webp'
  },
  {
    step: '07',
    title: 'FINAL MOCKUP',
    desc: 'Applying surface designs to real-world products: kidswear, cushions, ghagras, and lamps.',
    image: '/assets/projects/lullaby/lullaby_p10.webp'
  }
];

const DesignArchiveRoom = ({ showRoom, onReady, isExiting }) => {
  const { openOverlay } = useScene();
  const { fontForText } = useSiteConfig();
  const textures = useTexture(WORKFLOW_STEPS.map(s => s.image));

  useEffect(() => {
    textures.forEach(t => {
      t.colorSpace = THREE.SRGBColorSpace;
    });
    onReady?.();
  }, [textures, onReady]);

  const handleStepClick = (idx) => {
    const s = WORKFLOW_STEPS[idx];
    openOverlay({
      title: `${s.step}. ${s.title}`,
      description: s.desc,
      image: s.image,
      layout: 'certificate_grid',
      items: WORKFLOW_STEPS.map(item => ({
        label: `${item.step}. ${item.title}`,
        date: 'Design Workflow',
        image: item.image,
        clickAction: 'zoom'
      })),
      platformConfig: { label: 'TEXTILE DESIGN WORKFLOW' }
    });
  };

  return (
    <group position={[0, 0, -2]}>
      {/* Studio Shell: Warm Walnut & Linen */}
      <mesh position={[0, 4.5, -12]} rotation={[0, 0, 0]}>
        <planeGeometry args={[28, 12]} />
        <meshBasicMaterial color="#F5EFE7" side={THREE.DoubleSide} />
      </mesh>
      {/* Floor */}
      <mesh position={[0, -1.2, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 20]} />
        <meshBasicMaterial color="#E8DED2" side={THREE.DoubleSide} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 8.5, -8]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 20]} />
        <meshBasicMaterial color="#FAF6F0" side={THREE.DoubleSide} />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-14, 4.5, -8]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#EDE3D7" side={THREE.DoubleSide} />
      </mesh>
      {/* Right Wall */}
      <mesh position={[14, 4.5, -8]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[20, 12]} />
        <meshBasicMaterial color="#EDE3D7" side={THREE.DoubleSide} />
      </mesh>

      {/* Header */}
      <group position={[0, 5.2, -11.8]}>
        <Text
          position={[0, 0.4, 0]}
          fontSize={0.52}
          color="#514238"
          anchorX="center"
          anchorY="middle"
          font={fontForText('THE DESIGN ARCHIVE')}
        >
          THE DESIGN ARCHIVE
        </Text>
        <Text
          position={[0, -0.15, 0]}
          fontSize={0.2}
          color="#9D123D"
          anchorX="center"
          anchorY="middle"
          font={fontForText('Creative Workflow & Process Methodology · Surabhi Chaudhary')}
        >
          Creative Workflow & Process Methodology · Surabhi Chaudhary
        </Text>
      </group>

      {/* 7 Workflow Step Panels */}
      <group position={[0, 1.8, -8]}>
        {WORKFLOW_STEPS.map((step, idx) => {
          const count = WORKFLOW_STEPS.length;
          const spacing = 3.4;
          const x = (idx - (count - 1) / 2) * spacing;
          const z = -Math.abs(x) * 0.16;
          const rotY = -(x / 14) * 0.35;
          const tex = textures[idx];

          return (
            <group
              key={step.step}
              position={[x, 0, z]}
              rotation={[0, rotY, 0]}
            >
              {/* Studio Frame */}
              <mesh
                onClick={() => handleStepClick(idx)}
                onPointerEnter={() => { document.body.style.cursor = 'pointer'; }}
                onPointerLeave={() => { document.body.style.cursor = 'auto'; }}
              >
                <boxGeometry args={[2.9, 1.9, 0.08]} />
                <meshBasicMaterial color="#514238" />
              </mesh>

              {/* Mat */}
              <mesh position={[0, 0, 0.045]}>
                <planeGeometry args={[2.74, 1.74]} />
                <meshBasicMaterial color="#FAF6F0" />
              </mesh>

              {/* Artwork */}
              <mesh position={[0, 0, 0.05]}>
                <planeGeometry args={[2.6, 1.6]} />
                <meshBasicMaterial map={tex} transparent={false} />
              </mesh>

              {/* Label */}
              <group position={[0, -1.22, 0.05]}>
                <mesh>
                  <planeGeometry args={[2.74, 0.42]} />
                  <meshBasicMaterial color="#FAF6F0" />
                </mesh>
                <Text
                  position={[0, 0.08, 0.01]}
                  fontSize={0.11}
                  color="#9D123D"
                  anchorX="center"
                  anchorY="middle"
                  font={fontForText(`${step.step}. ${step.title}`)}
                >
                  {step.step}. {step.title}
                </Text>
                <Text
                  position={[0, -0.09, 0.01]}
                  fontSize={0.075}
                  color="#514238"
                  anchorX="center"
                  anchorY="middle"
                  font={fontForText('Explore Process Step')}
                >
                  Explore Process Step (Click)
                </Text>
              </group>
            </group>
          );
        })}
      </group>

      {/* Floating Studio Swatch */}
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
        <mesh position={[-6.8, 0.3, -6]} rotation={[0.1, 0.3, 0]}>
          <planeGeometry args={[1.0, 1.2]} />
          <meshBasicMaterial color="#514238" side={THREE.DoubleSide} transparent opacity={0.8} />
        </mesh>
      </Float>
      <Float speed={1.7} rotationIntensity={0.25} floatIntensity={0.35}>
        <mesh position={[6.8, 0.2, -6]} rotation={[-0.1, -0.3, 0]}>
          <planeGeometry args={[1.0, 1.2]} />
          <meshBasicMaterial color="#9D123D" side={THREE.DoubleSide} transparent opacity={0.8} />
        </mesh>
      </Float>
    </group>
  );
};

export default DesignArchiveRoom;

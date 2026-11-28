import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  LULLABY_COLLECTIONS,
  LULLABY_CUSHION_MODEL_PATH,
} from './lullabyCollectionsManifest';
import { CushionTextureController } from './CushionTextureController';

/**
 * Lightweight zero-cost radial ground shadow under the floating cushion
 * (replaces heavy per-frame ContactShadows render-target passes).
 */
const SoftGroundShadow = () => {
  const shadowTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(42, 31, 25, 0.34)');
    grad.addColorStop(0.55, 'rgba(42, 31, 25, 0.12)');
    grad.addColorStop(1, 'rgba(42, 31, 25, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => () => shadowTex?.dispose(), [shadowTex]);

  if (!shadowTex) return null;

  return (
    <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[3.4, 2.2]} />
      <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
    </mesh>
  );
};

/**
 * Inner Three.js scene that loads B074VM8DGX.glb once, strips its original
 * striped material, and smoothly lerps rotation/scale/texture at 60fps.
 */
const CushionMeshRig = ({ animStateRef, onModelReady, onModelError }) => {
  const { gl } = useThree();
  const pivotRef = useRef(null);
  const floatRef = useRef(null);
  const materialsRef = useRef([]);
  const appliedTexPathRef = useRef(null);
  const onReadyRef = useRef(onModelReady);
  const onErrorRef = useRef(onModelError);

  useEffect(() => {
    onReadyRef.current = onModelReady;
    onErrorRef.current = onModelError;
  }, [onModelReady, onModelError]);

  const [cushionScene, setCushionScene] = useState(null);

  const textureController = useMemo(() => {
    const maxAniso = gl?.capabilities?.getMaxAnisotropy?.() || 8;
    return new CushionTextureController(maxAniso, gl);
  }, [gl]);

  useEffect(() => {
    textureController.preloadCollection(LULLABY_COLLECTIONS[0]);
    textureController.preloadCollection(LULLABY_COLLECTIONS[1]);
    return () => {
      textureController.disposeAll();
    };
  }, [textureController]);

  useEffect(() => {
    let cancelled = false;

    const initialPath =
      animStateRef.current?.texturePath || LULLABY_COLLECTIONS[0].prints[0].path;
    const initialRepeat =
      animStateRef.current?.textureRepeat || LULLABY_COLLECTIONS[0].textureRepeat || [1, 1];
    const initialTexPromise = textureController.load(initialPath, initialRepeat);

    const loadGlb = async () => {
      try {
        if (MeshoptDecoder?.ready) {
          await MeshoptDecoder.ready;
        }
        if (cancelled) return;

        const loader = new GLTFLoader();
        loader.setMeshoptDecoder(MeshoptDecoder);

        loader.load(
          LULLABY_CUSHION_MODEL_PATH,
          async (gltf) => {
            if (cancelled) return;
            const root = gltf.scene;

            root.updateMatrixWorld(true);
            const box = new THREE.Box3().setFromObject(root);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const normScale = 2.45 / maxDim;

            const wrapper = new THREE.Group();
            root.position.sub(center);
            wrapper.add(root);
            wrapper.scale.setScalar(normScale);

            const currentDesired = animStateRef.current?.texturePath || initialPath;
            const currentRepeat = animStateRef.current?.textureRepeat || initialRepeat;
            const firstTex =
              currentDesired === initialPath
                ? await initialTexPromise
                : await textureController.load(currentDesired, currentRepeat);

            if (cancelled) return;

            const freshMats = [];
            root.traverse((obj) => {
              if (!obj.isMesh) return;
              const oldMats = Array.isArray(obj.material) ? obj.material : [obj.material];
              oldMats.forEach((oldMat) => {
                if (!oldMat) return;
                if (oldMat.map) oldMat.map.dispose();
                oldMat.dispose();
              });

              const textileMat = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: firstTex || null,
                roughness: 0.86,
                metalness: 0.02,
                envMapIntensity: 0.45,
              });
              obj.material = textileMat;
              freshMats.push(textileMat);
            });

            materialsRef.current = freshMats;
            appliedTexPathRef.current = currentDesired;
            setCushionScene(wrapper);
            onReadyRef.current?.();
          },
          undefined,
          (err) => {
            if (cancelled) return;
            console.error('[Lullaby] Failed to load B074VM8DGX.glb:', err);
            onErrorRef.current?.(err);
          }
        );
      } catch (err) {
        if (cancelled) return;
        console.error('[Lullaby] MeshoptDecoder/GLTFLoader init error:', err);
        onErrorRef.current?.(err);
      }
    };

    loadGlb();

    return () => {
      cancelled = true;
      materialsRef.current.forEach((m) => m.dispose());
      materialsRef.current = [];
    };
  }, [animStateRef, textureController]);

  useFrame((state, delta) => {
    const pivot = pivotRef.current;
    const floatGrp = floatRef.current;
    const anim = animStateRef.current;
    const mats = materialsRef.current;
    if (!pivot || !floatGrp || !anim || mats.length === 0) return;

    const dt = Math.min(delta, 0.05);
    const lerpFactor = 1 - Math.exp(-11 * dt);

    pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, anim.rotationY, lerpFactor);
    const targetScale = anim.scale ?? 1;
    const nextScale = THREE.MathUtils.lerp(pivot.scale.x, targetScale, lerpFactor);
    pivot.scale.setScalar(nextScale);
    pivot.position.x = THREE.MathUtils.lerp(pivot.position.x, anim.offsetX ?? 0, lerpFactor);

    if (!anim.reducedMotion) {
      const t = state.clock.elapsedTime;
      floatGrp.position.y = Math.sin(t * 1.1) * 0.04;
      floatGrp.rotation.x = Math.sin(t * 0.75) * 0.02 + 0.06;
      floatGrp.rotation.z = Math.cos(t * 0.65) * 0.015;
    } else {
      floatGrp.position.y = 0;
      floatGrp.rotation.x = 0.05;
      floatGrp.rotation.z = 0;
    }

    const desiredPath = anim.texturePath;
    if (desiredPath && desiredPath !== appliedTexPathRef.current) {
      appliedTexPathRef.current = desiredPath;

      const colIdx = anim.activeCollectionIndex ?? 0;
      textureController.preloadCollection(LULLABY_COLLECTIONS[colIdx]);
      if (LULLABY_COLLECTIONS[colIdx + 1]) {
        textureController.preloadCollection(LULLABY_COLLECTIONS[colIdx + 1]);
      }
      textureController.pruneDistantCollections(LULLABY_COLLECTIONS, colIdx);

      const applyTex = (tex) => {
        if (!tex || appliedTexPathRef.current !== desiredPath) return;
        materialsRef.current.forEach((mat) => {
          mat.map = tex;
          mat.color.setHex(0xffffff);
          mat.needsUpdate = true;
        });
      };

      const cached = textureController.getCached(desiredPath);
      const desiredRepeat = anim.textureRepeat || [1, 1];
      if (cached) {
        textureController.configureTexture(cached, desiredRepeat);
        applyTex(cached);
      } else {
        textureController.load(desiredPath, desiredRepeat).then(applyTex);
      }
    }
  });

  if (!cushionScene) return null;

  return (
    <group ref={pivotRef}>
      <group ref={floatRef}>
        <primitive object={cushionScene} />
      </group>
    </group>
  );
};

/**
 * Cushion3DViewer
 * Dedicated exhibition lighting, R3F Canvas, and previous/next colourway arrow buttons.
 */
const Cushion3DViewer = ({
  animStateRef,
  onPrevPrint,
  onNextPrint,
  canGoPrev = true,
  canGoNext = true,
}) => {
  const [modelLoaded, setModelLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className="lullaby-cushion-viewer">
      {!modelLoaded && !hasError && (
        <div className="lullaby-cushion-viewer__loading" aria-live="polite">
          <span>Preparing 3D Textile Cushion…</span>
        </div>
      )}

      {hasError && (
        <div className="lullaby-cushion-viewer__loading" role="alert">
          <span>Unable to load 3D cushion model.</span>
        </div>
      )}

      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.15, 4.35], fov: 36, near: 0.1, far: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.88} color="#fffaf2" />
        <hemisphereLight args={['#fff9ef', '#d8c8b8', 0.68]} />
        <directionalLight position={[3.5, 4.5, 4.8]} intensity={1.12} color="#fff5e4" />
        <directionalLight position={[-3.2, 2.0, -2.5]} intensity={0.45} color="#f5d9dc" />
        <directionalLight position={[0, -2.5, 2.5]} intensity={0.25} color="#f3e6d6" />

        <CushionMeshRig
          animStateRef={animStateRef}
          onModelReady={() => setModelLoaded(true)}
          onModelError={() => setHasError(true)}
        />

        <SoftGroundShadow />
      </Canvas>

      <button
        type="button"
        className="lullaby-cushion-arrow is-prev"
        onClick={onPrevPrint}
        disabled={!canGoPrev}
        aria-label="Previous colourway"
        title="Previous colourway"
      >
        ‹
      </button>

      <button
        type="button"
        className="lullaby-cushion-arrow is-next"
        onClick={onNextPrint}
        disabled={!canGoNext}
        aria-label="Next colourway"
        title="Next colourway"
      >
        ›
      </button>
    </div>
  );
};

export default Cushion3DViewer;

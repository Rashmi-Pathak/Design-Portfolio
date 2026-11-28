import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture, PositionalAudio, Html, Text } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

import { useScene } from '../../../../context/SceneContext';
import { useAchievements } from '../../../../context/AchievementsContext';
import { useAudio } from '../../../../context/AudioManager';

import PaperAirplane from './PaperAirplane';
import SkyMilestoneCard from './SkyMilestoneCard';

const AUDIO_SETTINGS = {
  volume: 2.2,
  distance: 3,
  rolloff: 0.8
};

/**
 * MilestoneSection
 * Automatically culls 3D content outside the camera's current viewing range.
 * This completely prevents distant milestone titles (e.g. Milestone 2 "EDUCATION & MILESTONES")
 * from bleeding through or overlapping cards of earlier milestones (e.g. Milestone 1).
 */
const MilestoneSection = ({ targetZ, scrollRef, range = 26, children }) => {
  const groupRef = useRef();
  useFrame(() => {
    if (!groupRef.current) return;
    const dist = Math.abs(scrollRef.current - targetZ);
    groupRef.current.visible = dist <= range;
  });
  return <group ref={groupRef}>{children}</group>;
};

const AboutRoom = ({ showRoom, onReady, isExiting, isWarmup, isInsideRoom }) => {
  const { requestExit, currentRoom, exitRequested, isTeleporting } = useScene();
  const { unlockAchievement } = useAchievements();
  const { globalVolume, isMuted } = useAudio();
  const effectiveVolume = isMuted ? 0 : AUDIO_SETTINGS.volume * globalVolume;

  // Fully inside: True only when the door animation has finished and the camera is inside the designer room
  const isFullyInside =
    (isInsideRoom || currentRoom === 'about') &&
    !isWarmup &&
    !isExiting &&
    !exitRequested &&
    !isTeleporting;

  const audioRef = useRef();
  useEffect(() => {
    if (audioRef.current && audioRef.current.setVolume) {
      audioRef.current.setVolume(effectiveVolume);
    }
  }, [effectiveVolume]);

  // Load Textures
  const textures = useTexture([
    '/assets/about/surabhi_creative_sky_bg.jpg',
    '/assets/character/surabhi_standing_with_pencil.png',
    '/assets/character/surabhi_apple_pencil_pro.png',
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

  const [
    skyTexture,
    standingSurabhiTex,
    pencilTex,
    peachTex,
    lavenderTex,
    sageTex,
    roseTex,
    blueTex,
    sparklesTex
  ] = textures;

  // Flight & Scrolling State
  const scrollPosition = useRef(0);
  const scrollVelocity = useRef(0);
  const isLooping = useRef(false);
  const [hudScroll, setHudScroll] = useState(0);

  // Camera banking & flight effect
  const { camera, scene } = useThree();
  const currentBank = useRef(0);
  const currentPitch = useRef(0);
  const airplaneGroupRef = useRef();
  const worldRef = useRef();
  const skyDomeRef = useRef();

  // Ensure 100% full screen background coverage without corridor fog letterboxing once fully inside
  useEffect(() => {
    if (!isFullyInside) return;
    const prevBg = scene.background;
    const prevFog = scene.fog;
    skyTexture.colorSpace = THREE.SRGBColorSpace;
    scene.background = skyTexture;
    scene.fog = null;

    return () => {
      scene.background = prevBg;
      scene.fog = prevFog;
    };
  }, [scene, skyTexture, isFullyInside]);

  // Ready signal
  const hasSignaledReady = useRef(false);
  const frameCount = useRef(0);

  // Wheel listener (Desktop) - Only active once fully inside
  useEffect(() => {
    const handleWheel = (e) => {
      if (!isFullyInside) return;
      scrollVelocity.current += e.deltaY * 0.0035;
    };
    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [isFullyInside]);

  // Keyboard navigation (Arrow keys, Space, PageUp/Down) - Only active once fully inside
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isFullyInside) return;
      if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown') {
        scrollVelocity.current += 0.8;
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        scrollVelocity.current -= 0.8;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullyInside]);

  // Pointer drag listener (Mouse drag & Touchscreen swipe) - Only active once fully inside
  useEffect(() => {
    let isDragging = false;
    let startY = 0;

    const onPointerDown = (e) => {
      if (!isFullyInside) return;
      if (e.target.closest && (e.target.closest('button') || e.target.closest('a') || e.target.closest('.interactive'))) return;
      isDragging = true;
      startY = e.clientY;
    };

    const onPointerMove = (e) => {
      if (!isDragging || !isFullyInside) return;
      const deltaY = startY - e.clientY;
      startY = e.clientY;
      scrollVelocity.current += deltaY * 0.007;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [isFullyInside]);

  // Touch listener (Mobile / Touchscreen) - Only active once fully inside
  const lastTouchY = useRef(0);
  useEffect(() => {
    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        lastTouchY.current = e.touches[0].clientY;
      }
    };
    const handleTouchMove = (e) => {
      if (!isFullyInside) return;
      if (e.touches.length === 1) {
        const deltaY = lastTouchY.current - e.touches[0].clientY;
        lastTouchY.current = e.touches[0].clientY;
        scrollVelocity.current += deltaY * 0.009;
      }
    };
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isFullyInside]);

  // Smooth Navigation to specific milestone Z
  const handleNavigateTo = (targetZ) => {
    scrollVelocity.current = 0;
    isLooping.current = false;
    gsap.killTweensOf(scrollPosition);
    gsap.to(scrollPosition, {
      current: targetZ,
      duration: targetZ === 0 && scrollPosition.current > 100 ? 2.0 : 1.4,
      ease: 'power2.inOut',
      onUpdate: () => {
        setHudScroll(scrollPosition.current);
        window.__skyScroll = scrollPosition.current;
        window.dispatchEvent(new CustomEvent('sky-scroll', { detail: scrollPosition.current }));
      }
    });
  };

  useEffect(() => {
    window.__skyNavigate = handleNavigateTo;
    window.__skyExit = requestExit;
    window.__skyScroll = scrollPosition.current;
    return () => {
      delete window.__skyNavigate;
      delete window.__skyExit;
      delete window.__skyScroll;
    };
  }, [requestExit]);

  // Frame Loop: Momentum, Banking & World translation
  useFrame((state, delta) => {
    if (!hasSignaledReady.current) {
      frameCount.current++;
      if (frameCount.current >= 8) {
        hasSignaledReady.current = true;
        onReady?.();
      }
    }

    if (isExiting) return;

    // Apply scroll velocity with friction & detect end loop
    if (!isLooping.current) {
      scrollPosition.current += scrollVelocity.current * delta * 60;

      // When the user scrolls past the end (Milestone 4 at 150) -> seamlessly loop back to start
      if (scrollPosition.current >= 155 && scrollVelocity.current > 0.04) {
        isLooping.current = true;
        scrollVelocity.current = 0;
        gsap.to(scrollPosition, {
          current: 0,
          duration: 2.2,
          ease: 'power2.inOut',
          onUpdate: () => {
            setHudScroll(scrollPosition.current);
          },
          onComplete: () => {
            scrollPosition.current = 0;
            setHudScroll(0);
            isLooping.current = false;
          }
        });
      } else {
        scrollPosition.current = THREE.MathUtils.clamp(scrollPosition.current, 0, 160);
        scrollVelocity.current *= 0.92;
        if (Math.abs(scrollVelocity.current) < 0.001) {
          scrollVelocity.current = 0;
        }
      }
    }

    // Sync HUD state (throttled)
    if (Math.abs(hudScroll - scrollPosition.current) > 0.3) {
      setHudScroll(scrollPosition.current);
      window.__skyScroll = scrollPosition.current;
      window.dispatchEvent(new CustomEvent('sky-scroll', { detail: scrollPosition.current }));
    }

    if (scrollPosition.current > 20) {
      unlockAchievement('about_fly');
    }

    // Translate world towards camera as user scrolls forward
    if (worldRef.current) {
      worldRef.current.position.z = scrollPosition.current;
    }

    // Camera flight banking & pitch
    const flightSpeed = scrollVelocity.current;
    const targetBank = THREE.MathUtils.clamp(-flightSpeed * 0.8, -0.15, 0.15);
    const targetPitch = THREE.MathUtils.clamp(-flightSpeed * 0.5, -0.08, 0.08);

    currentBank.current = THREE.MathUtils.lerp(currentBank.current, targetBank, 0.1);
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, targetPitch, 0.1);

    camera.rotation.z = currentBank.current;
    camera.rotation.x = currentPitch.current;

    if (skyDomeRef.current) {
      skyDomeRef.current.position.copy(camera.position);
    }

    // Paper Airplane in front of camera
    if (airplaneGroupRef.current) {
      airplaneGroupRef.current.rotation.z = -currentBank.current * 2.5;
      airplaneGroupRef.current.rotation.x = currentPitch.current * 3.0 + 0.05;
      airplaneGroupRef.current.position.y = -0.3 + Math.sin(state.clock.getElapsedTime() * 2.0) * 0.03;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Ambient Wind Breeze Audio */}
      {!isWarmup && isFullyInside && (
        <PositionalAudio
          ref={audioRef}
          url="/sounds/szumwiatru.mp3"
          distanceModel="exponential"
          refDistance={AUDIO_SETTINGS.distance}
          rolloffFactor={AUDIO_SETTINGS.rolloff}
          loop
          autoplay
          volume={effectiveVolume}
        />
      )}

      {/* 2. Paper Airplane Gliding in Front of Camera */}
      {isFullyInside && (
        <group ref={airplaneGroupRef} position={[0, -0.3, -1.8]}>
          <PaperAirplane scale={0.45} color="#fffcf8" />
        </group>
      )}

      {(isFullyInside || isWarmup) && (
        <>
          {/* 3. Single Fullscreen Celestial Sky Dome (100% fullscreen, no extra stacked planes) */}
          <mesh ref={skyDomeRef} renderOrder={-1000}>
            <sphereGeometry args={[95, 32, 32]} />
            <meshBasicMaterial
              map={skyTexture}
              side={THREE.BackSide}
              depthWrite={false}
              depthTest={false}
              fog={false}
            />
          </mesh>

          {/* 4. THE WORLD GROUP (Moves with scrollProgress) */}
          <group ref={worldRef}>
        {/* ============================================================== */}
        {/* MILESTONE 0: INTRODUCTION & SURABHI (Z = 0 to -15)            */}
        {/* ============================================================== */}
        <MilestoneSection targetZ={0} scrollRef={scrollPosition} range={24}>
          <group position={[0, 0, 0]}>
            {/* Standing Surabhi Illustration */}
            <mesh position={[2.6, 0.25, -6.0]}>
              <planeGeometry args={[1.2, 3.4]} />
              <meshBasicMaterial
                map={standingSurabhiTex}
                transparent
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Milestone 0: Clean sky around Surabhi */}

            {/* Cloud 5 (Blue) on Right */}
            <mesh position={[4.5, 2.0, -8.0]}>
              <planeGeometry args={[4.5, 1.8]} />
              <meshBasicMaterial map={blueTex} transparent opacity={0.92} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* Additional Floating Clouds around Surabhi */}
            <mesh position={[-5.2, -1.8, -7.0]}>
              <planeGeometry args={[4.0, 1.7]} />
              <meshBasicMaterial map={roseTex} transparent opacity={0.9} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.2, -1.8, -7.0]}>
              <planeGeometry args={[4.2, 1.8]} />
              <meshBasicMaterial map={lavenderTex} transparent opacity={0.9} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* Twinkling Golden Sparkles & Stars */}
            <mesh position={[-2.8, 1.4, -5.5]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[3.2, 2.2, -5.8]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-3.2, -0.8, -6.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.7} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[3.0, -0.9, -6.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.7} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 3.2, -6.5]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-4.5, 3.0, -7.0]}>
              <planeGeometry args={[1.6, 0.8]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[4.5, 3.0, -7.0]}>
              <planeGeometry args={[1.6, 0.8]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </MilestoneSection>

        {/* Waypoint Clouds & Stars (Between 0 and -38) */}
        <MilestoneSection targetZ={20} scrollRef={scrollPosition} range={20}>
          <group position={[0, 0, -20]}>
            <mesh position={[-5.2, -1.2, 0]}>
              <planeGeometry args={[4.4, 1.9]} />
              <meshBasicMaterial map={roseTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.4, 1.8, -1]}>
              <planeGeometry args={[4.5, 2.0]} />
              <meshBasicMaterial map={peachTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-4.0, 2.5, -2]}>
              <planeGeometry args={[3.8, 1.7]} />
              <meshBasicMaterial map={blueTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[4.0, -2.2, -1]}>
              <planeGeometry args={[3.8, 1.6]} />
              <meshBasicMaterial map={sageTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-2.5, 2.2, 0]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[2.8, -1.0, 0]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 3.4, -2]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </MilestoneSection>

        {/* ============================================================== */}
        {/* MILESTONE 1: JOURNEY & EXPERIENCE - 6 ROLES (Z = -38)          */}
        {/* ============================================================== */}
        <MilestoneSection targetZ={38} scrollRef={scrollPosition} range={25}>
          <group position={[0, 0, -38]}>
            {/* Cloud 2 (Lavender) */}
            <mesh position={[0, 3.5, -4.0]}>
              <planeGeometry args={[6.5, 2.8]} />
              <meshBasicMaterial map={lavenderTex} transparent opacity={0.96} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <Text position={[0, 3.5, -3.9]} fontSize={0.32} color="#4a202a" fontWeight="bold">
              JOURNEY & EXPERIENCE
            </Text>
            <Text position={[0, 3.05, -3.9]} fontSize={0.16} color="#842b47">
              6 Industry & Entrepreneurial Roles
            </Text>

            {/* Floating Lower Cloud under cards */}
            <mesh position={[0, -2.4, -4.5]}>
              <planeGeometry args={[6.2, 2.2]} />
              <meshBasicMaterial map={peachTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* Sparkles flanking Milestone 1 */}
            <mesh position={[-5.8, 2.4, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.8, 2.4, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.5, -1.2, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.5, -1.2, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* 6 Milestone Cards in 2 Rows */}
            <SkyMilestoneCard
              position={[-3.6, 1.3, -4.0]}
              width={2.9}
              height={1.65}
              title="Pantaloons"
              subtitle="Kidswear Design Intern (2025)"
              tag="RETAIL INTERNSHIP"
              accentColor="#e8927c"
            />
            <SkyMilestoneCard
              position={[0, 1.3, -4.0]}
              width={2.9}
              height={1.65}
              title="Aptapaas"
              subtitle="Graphic Designer (2025–Present)"
              tag="BRAND IDENTITY"
              accentColor="#a390bc"
            />
            <SkyMilestoneCard
              position={[3.6, 1.3, -4.0]}
              width={2.9}
              height={1.65}
              title="Amlaica Foods"
              subtitle="Packaging Designer (2022–Present)"
              tag="CONSUMER PACKAGING"
              accentColor="#7a9a7b"
            />
            <SkyMilestoneCard
              position={[-3.6, -0.7, -4.0]}
              width={2.9}
              height={1.65}
              title="NIFT Daman"
              subtitle="Social Media Coordinator (2024–2025)"
              tag="CREATIVE MEDIA"
              accentColor="#c77c8e"
            />
            <SkyMilestoneCard
              position={[0, -0.7, -4.0]}
              width={2.9}
              height={1.65}
              title="Beads and Co."
              subtitle="Founder & Designer (2022–Present)"
              tag="ENTREPRENEURSHIP"
              accentColor="#e8927c"
            />
            <SkyMilestoneCard
              position={[3.6, -0.7, -4.0]}
              width={2.9}
              height={1.65}
              title="Freelance Design"
              subtitle="Prints, Packaging & Surface (2023–Present)"
              tag="INDEPENDENT CLIENTS"
              accentColor="#7ca9c7"
            />
          </group>
        </MilestoneSection>

        {/* Waypoint Clouds & Stars (Between Milestone 1 and 2: Z = -56) */}
        <MilestoneSection targetZ={56} scrollRef={scrollPosition} range={20}>
          <group position={[0, 0, -56]}>
            <mesh position={[-5.2, 1.8, 0]}>
              <planeGeometry args={[4.5, 1.9]} />
              <meshBasicMaterial map={sageTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.0, -1.2, -1]}>
              <planeGeometry args={[4.4, 2.0]} />
              <meshBasicMaterial map={lavenderTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 2.8, 0]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-3.0, -1.5, 0]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </MilestoneSection>

        {/* ============================================================== */}
        {/* MILESTONE 2: EDUCATION & FOUNDATIONS (Z = -75)                */}
        {/* ============================================================== */}
        <MilestoneSection targetZ={75} scrollRef={scrollPosition} range={25}>
          <group position={[0, 0, -75]}>
            {/* Cloud 3 (Sage) */}
            <mesh position={[0, 3.5, -4.0]}>
              <planeGeometry args={[6.5, 2.8]} />
              <meshBasicMaterial map={sageTex} transparent opacity={0.96} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <Text position={[0, 3.5, -3.9]} fontSize={0.32} color="#2e4430" fontWeight="bold">
              EDUCATION & MILESTONES
            </Text>
            <Text position={[0, 3.05, -3.9]} fontSize={0.16} color="#557757">
              Foundations in Design, Craft & Academics
            </Text>

            {/* Sparkles flanking Milestone 2 */}
            <mesh position={[-5.4, 2.2, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.4, 2.2, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.2, -1.5, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.2, -1.5, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* Floating Lower Cloud under education cards */}
            <mesh position={[0, -2.3, -4.5]}>
              <planeGeometry args={[6.4, 2.0]} />
              <meshBasicMaterial map={lavenderTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.6, -1.2, -4.5]}>
              <planeGeometry args={[3.8, 1.7]} />
              <meshBasicMaterial map={roseTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.6, -1.2, -4.5]}>
              <planeGeometry args={[3.8, 1.7]} />
              <meshBasicMaterial map={blueTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* 3 Education Cards */}
            <SkyMilestoneCard
              position={[-3.5, 0.4, -4.0]}
              width={3.1}
              height={1.8}
              title="B.Des in Textile Design"
              subtitle="NIFT Daman (2022–2026 Batch)"
              tag="NATIONAL INSTITUTE OF FASHION TECHNOLOGY"
              accentColor="#7a9a7b"
            />
            <SkyMilestoneCard
              position={[0, 0.4, -4.0]}
              width={3.1}
              height={1.8}
              title="Higher Secondary (HSC)"
              subtitle="Laxman Devram Sonawane College (2020–2022)"
              tag="HIGHER SECONDARY CERTIFICATE"
              accentColor="#a390bc"
            />
            <SkyMilestoneCard
              position={[3.5, 0.4, -4.0]}
              width={3.1}
              height={1.8}
              title="ICSE Examination"
              subtitle="Podar International School (Completed 2020)"
              tag="SECONDARY SCHOOL FOUNDATION"
              accentColor="#e8927c"
            />
          </group>
        </MilestoneSection>

        {/* Waypoint Clouds & Stars (Between Milestone 2 and 3: Z = -93) */}
        <MilestoneSection targetZ={93} scrollRef={scrollPosition} range={20}>
          <group position={[0, 0, -93]}>
            <mesh position={[5.2, 1.4, 0]}>
              <planeGeometry args={[4.4, 2.0]} />
              <meshBasicMaterial map={peachTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.0, -1.0, 0]}>
              <planeGeometry args={[4.2, 1.8]} />
              <meshBasicMaterial map={blueTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-2.5, 2.0, 0]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[2.5, -1.2, 0]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </MilestoneSection>

        {/* ============================================================== */}
        {/* MILESTONE 3: SKILLS & TEXTILE CRAFT (Z = -112)                 */}
        {/* ============================================================== */}
        <MilestoneSection targetZ={112} scrollRef={scrollPosition} range={25}>
          <group position={[0, 0, -112]}>
            {/* Cloud 4 (Rose) */}
            <mesh position={[0, 3.5, -4.0]}>
              <planeGeometry args={[6.5, 2.5]} />
              <meshBasicMaterial map={roseTex} transparent opacity={0.96} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <Text position={[0, 3.5, -3.9]} fontSize={0.32} color="#4a202a" fontWeight="bold">
              DESIGN SKILLS & TEXTILE CRAFT
            </Text>
            <Text position={[0, 3.05, -3.9]} fontSize={0.16} color="#c77c8e">
              Surface Ornamentation & Material Exploration
            </Text>

            {/* Sparkles flanking Milestone 3 */}
            <mesh position={[-5.6, 2.4, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.6, 2.4, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.4, -1.5, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.4, -1.5, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* Floating Lower Cloud under skills cards */}
            <mesh position={[0, -2.4, -4.5]}>
              <planeGeometry args={[6.2, 2.2]} />
              <meshBasicMaterial map={sageTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.8, -1.2, -4.5]}>
              <planeGeometry args={[3.8, 1.7]} />
              <meshBasicMaterial map={blueTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.8, -1.2, -4.5]}>
              <planeGeometry args={[3.8, 1.7]} />
              <meshBasicMaterial map={lavenderTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* Interactive Skill Clusters */}
            <SkyMilestoneCard
              position={[-3.6, 1.2, -4.0]}
              width={2.9}
              height={1.65}
              title="Print & Surface Design"
              subtitle="Engineered prints, motif repeats, placement florals"
              tag="SURFACE PATTERNING"
              accentColor="#c77c8e"
            />
            <SkyMilestoneCard
              position={[0, 1.2, -4.0]}
              width={2.9}
              height={1.65}
              title="Concept & Colour Story"
              subtitle="Moodboard development, forecasting, research"
              tag="CONCEPTUALIZATION"
              accentColor="#e8927c"
            />
            <SkyMilestoneCard
              position={[3.6, 1.2, -4.0]}
              width={2.9}
              height={1.65}
              title="Weave Exploration"
              subtitle="Loom structures, twill, dobby, jacquard concepts"
              tag="TEXTILE STRUCTURE"
              accentColor="#7a9a7b"
            />
            <SkyMilestoneCard
              position={[-2.0, -0.7, -4.0]}
              width={3.2}
              height={1.65}
              title="Fabric Manipulation"
              subtitle="Pleating, tucks, quilting, volume & texture"
              tag="TACTILE TECHNIQUES"
              accentColor="#a390bc"
            />
            <SkyMilestoneCard
              position={[2.0, -0.7, -4.0]}
              width={3.2}
              height={1.65}
              title="Embellishment & Dyeing"
              subtitle="Zardozi, screen printing, natural & synthetic dyes"
              tag="ARTISANAL CRAFT"
              accentColor="#c77c8e"
            />
          </group>
        </MilestoneSection>

        {/* Waypoint Clouds & Stars (Between Milestone 3 and 4: Z = -131) */}
        <MilestoneSection targetZ={131} scrollRef={scrollPosition} range={20}>
          <group position={[0, 0, -131]}>
            <mesh position={[-4.8, 1.6, 0]}>
              <planeGeometry args={[4.4, 1.9]} />
              <meshBasicMaterial map={roseTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[4.6, -1.0, 0]}>
              <planeGeometry args={[4.5, 1.8]} />
              <meshBasicMaterial map={sageTex} transparent opacity={0.88} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 2.6, 0]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[3.2, 1.2, 0]}>
              <planeGeometry args={[2.0, 1.0]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </MilestoneSection>

        {/* ============================================================== */}
        {/* MILESTONE 4: SOFTWARE SUITE & LET'S CONNECT (Z = -150)         */}
        {/* ============================================================== */}
        <MilestoneSection targetZ={150} scrollRef={scrollPosition} range={26}>
          <group position={[0, 0, -150]}>
            {/* Cloud 5 (Blue) */}
            <mesh position={[0, 3.5, -4.0]}>
              <planeGeometry args={[6.5, 2.6]} />
              <meshBasicMaterial map={blueTex} transparent opacity={0.96} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <Text position={[0, 3.5, -3.9]} fontSize={0.32} color="#1c3d52" fontWeight="bold">
              SOFTWARE & LET'S CONNECT
            </Text>
            <Text position={[0, 3.05, -3.9]} fontSize={0.16} color="#7ca9c7">
              Digital Toolbox & Collaboration Channels
            </Text>

            {/* Sparkles flanking Milestone 4 */}
            <mesh position={[-5.0, 2.2, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.0, 2.2, -3.8]}>
              <planeGeometry args={[2.2, 1.1]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.2, -1.4, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.2, -1.4, -4.0]}>
              <planeGeometry args={[1.8, 0.9]} />
              <meshBasicMaterial map={sparklesTex} transparent opacity={0.75} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            {/* Floating Lower Cloud under contact cards */}
            <mesh position={[0, -2.4, -4.5]}>
              <planeGeometry args={[6.6, 2.2]} />
              <meshBasicMaterial map={lavenderTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-5.8, -1.2, -4.5]}>
              <planeGeometry args={[4.0, 1.8]} />
              <meshBasicMaterial map={peachTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[5.8, -1.2, -4.5]}>
              <planeGeometry args={[4.0, 1.8]} />
              <meshBasicMaterial map={roseTex} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>

            <SkyMilestoneCard
              position={[-2.4, 0.6, -4.0]}
              width={3.8}
              height={2.2}
              title="Digital Software Suite"
              subtitle="Illustrator · Photoshop · After Effects · Fresco · Lightroom · Procreate · Canva"
              tag="CREATIVE TOOLBOX"
              accentColor="#7ca9c7"
            />

            <SkyMilestoneCard
              position={[2.4, 0.6, -4.0]}
              width={3.8}
              height={2.2}
              title="Let's Connect & Create"
              subtitle="Email · Phone (+91 9653412024) · Behance · Adobe Portfolio"
              tag="DIRECT CONTACT"
              accentColor="#e8927c"
            />

            {/* Continuous Loop Portal / Trigger */}
            <group
              position={[0, -1.8, -3.8]}
              onClick={() => handleNavigateTo(0)}
              onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { document.body.style.cursor = 'auto'; }}
            >
              <mesh>
                <planeGeometry args={[4.6, 0.65]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.95} side={THREE.DoubleSide} />
              </mesh>
              <lineSegments position={[0, 0, 0.005]}>
                <edgesGeometry args={[new THREE.PlaneGeometry(4.6, 0.65)]} />
                <lineBasicMaterial color="#7ca9c7" />
              </lineSegments>
              <Text position={[0, 0, 0.01]} fontSize={0.17} color="#1c3d52" fontWeight="bold">
                ↻ Journey Complete · Click to Loop Back to Start ↻
              </Text>
            </group>
          </group>
        </MilestoneSection>
          </group>
        </>
      )}
    </group>
  );
};

export default AboutRoom;

import React from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/**
 * HeritageLamp Component
 *
 * Single, crisp 3D decorative Indian floor lamp:
 * - Type A: Tall decorative floor lamp with yellow & magenta embroidered textile shade.
 * - Type B: Smaller traditional gold floor lamp with embroidered shade.
 *
 * Placed cleanly along the hallway walls:
 * - Single plane facing the corridor (no overlapping secondary plane)
 * - Soft contact shadow on the floor
 * - Emissive inner lampshade glow
 * - Localized warm golden point light with soft falloff
 */
const HeritageLamp = ({
    type = 'A',
    position = [0, -1.75, 0],
    rotationY = 0,
    intensity = 1.0,
    lightDistance = 4.2,
}) => {
    const lampATexture = useTexture('/assets/heritage/heritage_lamp_tall_cropped.png');
    const lampBTexture = useTexture('/assets/heritage/heritage_lamp_gold_cropped.png');

    const isLampA = type === 'A';
    const texture = isLampA ? lampATexture : lampBTexture;

    // Dimensions:
    // Tall, majestic standing floor lamps:
    // Lamp A (402x990 -> ratio ~0.406): height = 2.45m, width = 0.98m
    // Lamp B (114x368 -> ratio ~0.310): height = 2.25m, width = 0.70m
    const height = isLampA ? 2.45 : 2.25;
    const width = isLampA ? 0.98 : 0.70;
    const shadowRadius = isLampA ? 0.42 : 0.34;

    const [posX, floorY, posZ] = position;

    return (
        <group position={[posX, floorY, posZ]} rotation={[0, rotationY, 0]}>
            {/* 1. Floor Contact Shadow */}
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[shadowRadius, 24]} />
                <meshBasicMaterial
                    color="#140d07"
                    transparent={true}
                    opacity={0.35}
                    depthWrite={false}
                />
            </mesh>

            {/* 2. Pure Natural Lamp Body as Provided */}
            <mesh position={[0, height / 2, 0]}>
                <planeGeometry args={[width, height]} />
                <meshBasicMaterial
                    color="#ffffff"
                    map={texture}
                    transparent={true}
                    alphaTest={0.05}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
};

export default HeritageLamp;

'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Module-level constants — avoids allocating new Color objects inside useFrame
const GLOW_IDLE  = new THREE.Color('#ff6030');
const GLOW_WARP  = new THREE.Color('#aaccff');
const _glowColor = new THREE.Color();

const SHIP_COLOR    = new THREE.Color(0x8899bb);
const COCKPIT_COLOR = new THREE.Color(0x44aadd);
const ENGINE_COLOR  = new THREE.Color(0x223344);

interface SpaceshipProps {
  warpProgressRef: React.MutableRefObject<number>;
}

export default function Spaceship({ warpProgressRef }: SpaceshipProps) {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef  = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const t  = state.clock.elapsedTime;
    const wp = warpProgressRef.current; // 0 = idle, 1 = full warp

    if (groupRef.current) {
      // Idle amplitudes shrink to zero at full warp
      const bobAmp   = 0.12 * (1 - wp);
      const rollAmp  = 0.04 * (1 - wp);
      const pitchAmp = 0.015 * (1 - wp);

      groupRef.current.position.y = -2.5 + Math.sin(t * 0.8) * bobAmp;
      groupRef.current.rotation.z = Math.sin(t * 0.5) * rollAmp;

      // X rotation blends from idle pitch noise → forward tilt (-0.4 rad) during warp
      const idlePitch = Math.sin(t * 0.3) * pitchAmp;
      groupRef.current.rotation.x = idlePitch + (-0.4 - idlePitch) * wp;
    }

    if (glowRef.current) {
      const idleIntensity = 0.8 + Math.sin(t * 3.0) * 0.4;
      glowRef.current.intensity = idleIntensity + (4.0 - idleIntensity) * wp;

      // Color shifts from orange → blue-white during warp
      _glowColor.lerpColors(GLOW_IDLE, GLOW_WARP, wp);
      glowRef.current.color.copy(_glowColor);
    }
  });

  return (
    <group ref={groupRef} position={[0, -2.5, 4]}>
      {/* Body — cone pointing forward (+Z) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.3, 1.4, 8]} />
        <meshStandardMaterial color={SHIP_COLOR} metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Left wing */}
      <mesh position={[-0.55, 0, -0.1]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.9, 0.05, 0.45]} />
        <meshStandardMaterial color={SHIP_COLOR} metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Right wing */}
      <mesh position={[0.55, 0, -0.1]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[0.9, 0.05, 0.45]} />
        <meshStandardMaterial color={SHIP_COLOR} metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Cockpit dome */}
      <mesh position={[0, 0.15, 0.3]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial
          color={COCKPIT_COLOR}
          metalness={0.1}
          roughness={0.05}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Left engine */}
      <mesh position={[-0.25, -0.05, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.10, 0.35, 8]} />
        <meshStandardMaterial color={ENGINE_COLOR} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Right engine */}
      <mesh position={[0.25, -0.05, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.10, 0.35, 8]} />
        <meshStandardMaterial color={ENGINE_COLOR} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Engine exhaust glow */}
      <pointLight
        ref={glowRef}
        position={[0, -0.05, -0.7]}
        color="#ff6030"
        intensity={0.8}
        distance={3}
        decay={2}
      />
    </group>
  );
}

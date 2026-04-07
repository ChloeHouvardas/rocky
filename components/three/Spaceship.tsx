'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SHIP_COLOR = new THREE.Color(0x8899bb);
const COCKPIT_COLOR = new THREE.Color(0x44aadd);
const ENGINE_COLOR = new THREE.Color(0x223344);

export default function Spaceship() {
  const groupRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = -2.5 + Math.sin(t * 0.8) * 0.12;
      groupRef.current.rotation.z = Math.sin(t * 0.5) * 0.04;
      groupRef.current.rotation.x = Math.sin(t * 0.3) * 0.015;
    }
    if (glowRef.current) {
      glowRef.current.intensity = 0.8 + Math.sin(t * 3.0) * 0.4;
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

'use client';

import { useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import StarField from './StarField';
import PlanetSystem from './PlanetSystem';
import Spaceship from './Spaceship';

const SCENE_BG = new THREE.Color(0x030014);

export default function SceneWrapper() {
  const parallaxTarget = useRef({ x: 0, y: 0 });
  const parallaxOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      parallaxTarget.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      parallaxTarget.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <Canvas
      camera={{ fov: 60, near: 0.1, far: 1000, position: [0, 0, 10] }}
      gl={{
        antialias: true,
        logarithmicDepthBuffer: true,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      scene={{ background: SCENE_BG }}
      style={{ width: '100%', height: '100%' }}
    >
      {/* Ambient + directional light for the spaceship's PBR materials */}
      <ambientLight intensity={0.15} />
      <directionalLight
        position={[6, 4, 10]}
        intensity={1.2}
        color="#ffffff"
      />

      <StarField
        count={8000}
        parallaxTarget={parallaxTarget}
        parallaxOffset={parallaxOffset}
      />

      <PlanetSystem />

      <Spaceship />
    </Canvas>
  );
}

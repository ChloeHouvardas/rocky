'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import type { WarpState, WarpTarget } from '@/types';
import styles from './SceneWrapper.module.css';
import StarField from './StarField';
import PlanetSystem from './PlanetSystem';
import Spaceship from './Spaceship';
import CameraController from './CameraController';

const SCENE_BG = new THREE.Color(0x030014);

export default function SceneWrapper() {
  // ── Parallax (unchanged from Phase 1) ──────────────────────────────────
  const parallaxTarget = useRef({ x: 0, y: 0 });
  const parallaxOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      parallaxTarget.current.x = (e.clientX / window.innerWidth  - 0.5) * 2;
      parallaxTarget.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // ── Warp state machine (all in refs — no re-renders from useFrame writes) ──
  const warpStateRef    = useRef<WarpState>('IDLE');
  const warpTargetRef   = useRef<WarpTarget | null>(null);
  const warpProgressRef = useRef(0);

  // The only React state: drives the Framer Motion vignette overlay
  const [vignetteActive, setVignetteActive] = useState(false);

  // Called by CameraController at state transitions
  const handleStateChange = useCallback((next: WarpState) => {
    warpStateRef.current = next;
    if (next === 'ORBITING') {
      setVignetteActive(false);
    }
  }, []);

  // Called by PlanetSystem when a planet mesh is clicked
  const handlePlanetClick = useCallback((worldPosition: THREE.Vector3, planetId: string) => {
    if (warpStateRef.current !== 'IDLE') return;
    warpTargetRef.current   = { planetId, worldPosition };
    warpStateRef.current    = 'WARPING';
    warpProgressRef.current = 0;
    setVignetteActive(true);
  }, []);

  return (
    <div className={styles.wrapper}>
      <Canvas
        camera={{ fov: 60, near: 0.1, far: 1000, position: [0, 0, 10] }}
        gl={{
          antialias: true,
          logarithmicDepthBuffer: true,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        scene={{ background: SCENE_BG }}
        className={styles.canvas}
      >
        {/* Lights for spaceship PBR materials */}
        <ambientLight intensity={0.15} />
        <directionalLight position={[6, 4, 10]} intensity={1.2} color="#ffffff" />

        <StarField
          count={8000}
          parallaxTarget={parallaxTarget}
          parallaxOffset={parallaxOffset}
          warpProgressRef={warpProgressRef}
        />

        <PlanetSystem onPlanetClick={handlePlanetClick} />

        <Spaceship warpProgressRef={warpProgressRef} />

        <CameraController
          warpStateRef={warpStateRef}
          warpTargetRef={warpTargetRef}
          warpProgressRef={warpProgressRef}
          onStateChange={handleStateChange}
        />
      </Canvas>

      {/* ── Vignette overlay — lives outside Canvas, composites on top ── */}
      <AnimatePresence>
        {vignetteActive && (
          <motion.div
            key="vignette"
            className={styles.vignette}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeIn' }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

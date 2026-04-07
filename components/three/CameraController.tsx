'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WarpState, WarpTarget } from '@/types';

const WARP_DURATION_S   = 1.8;
const ARRIVE_DURATION_S = 0.5;
const CAMERA_LERP_SPEED = 2.5;  // higher = snappier arrival
const APPROACH_OFFSET   = 4.0;  // world units in front of planet toward camera

const _dest = new THREE.Vector3();

interface CameraControllerProps {
  warpStateRef:    React.MutableRefObject<WarpState>;
  warpTargetRef:   React.MutableRefObject<WarpTarget | null>;
  warpProgressRef: React.MutableRefObject<number>;
  onStateChange:   (next: WarpState) => void;
}

export default function CameraController({
  warpStateRef,
  warpTargetRef,
  warpProgressRef,
  onStateChange,
}: CameraControllerProps) {

  // Tracks whether we've already fired the state transition this phase
  // to avoid calling onStateChange multiple times per transition
  const firedRef = useRef(false);

  useFrame(({ camera }, delta) => {
    const phase = warpStateRef.current;

    if (phase === 'IDLE') {
      firedRef.current = false;
      return;
    }

    if (phase === 'WARPING') {
      firedRef.current = false;

      // Advance progress 0 → 1
      warpProgressRef.current = Math.min(
        warpProgressRef.current + delta / WARP_DURATION_S,
        1.0
      );

      // Lerp camera toward the orbit destination
      const target = warpTargetRef.current;
      if (target) {
        _dest.copy(target.worldPosition);
        _dest.z += APPROACH_OFFSET;
        camera.position.lerp(_dest, CAMERA_LERP_SPEED * delta);
      }

      // Transition to ARRIVING once progress hits 1
      if (warpProgressRef.current >= 1.0 && !firedRef.current) {
        firedRef.current = true;
        onStateChange('ARRIVING');
      }
    }

    if (phase === 'ARRIVING') {
      firedRef.current = false;

      // Drain progress 1 → 0
      warpProgressRef.current = Math.max(
        warpProgressRef.current - delta / ARRIVE_DURATION_S,
        0.0
      );

      // Transition to ORBITING once lines have fully snapped back
      if (warpProgressRef.current <= 0.0 && !firedRef.current) {
        firedRef.current = true;
        onStateChange('ORBITING');
      }
    }

    // ORBITING: camera holds position, no movement in Phase 2
  });

  return null;
}

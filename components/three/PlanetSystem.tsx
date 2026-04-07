'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANETS } from '@/data/planets';
import Planet from './Planet';

interface PlanetSystemProps {
  onPlanetClick: (worldPosition: THREE.Vector3, planetId: string) => void;
}

const _worldPos = new THREE.Vector3();

export default function PlanetSystem({ onPlanetClick }: PlanetSystemProps) {
  const groupRefs = useRef<(THREE.Group | null)[]>(
    PLANETS.map(() => null)
  );
  const angleRefs = useRef<number[]>(
    PLANETS.map((p) => p.orbitPhaseOffset)
  );

  useFrame((_, delta) => {
    PLANETS.forEach((config, i) => {
      angleRefs.current[i] += delta * config.orbitSpeed;
      const angle = angleRefs.current[i] + config.orbitTilt;

      const group = groupRefs.current[i];
      if (!group) return;

      group.position.x =
        config.basePosition[0] + Math.cos(angle) * config.orbitRadius;
      group.position.y =
        config.basePosition[1] +
        Math.sin(angle * 0.5) * config.orbitRadius * 0.4;
      group.position.z =
        config.basePosition[2] + Math.sin(angle) * config.orbitRadius;

      group.rotation.y += delta * config.rotationSpeed;
    });
  });

  return (
    <>
      {PLANETS.map((config, i) => (
        <group
          key={config.id}
          ref={(el) => { groupRefs.current[i] = el; }}
          position={config.basePosition}
        >
          <Planet
            config={config}
            onPointerDown={() => {
              groupRefs.current[i]?.getWorldPosition(_worldPos);
              onPlanetClick(_worldPos.clone(), config.id);
            }}
          />
        </group>
      ))}
    </>
  );
}

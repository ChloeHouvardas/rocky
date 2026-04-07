'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface StarFieldProps {
  count?: number;
  parallaxTarget: React.MutableRefObject<{ x: number; y: number }>;
  parallaxOffset: React.MutableRefObject<{ x: number; y: number }>;
}

export default function StarField({
  count = 8000,
  parallaxTarget,
  parallaxOffset,
}: StarFieldProps) {
  const groupRef = useRef<THREE.Group>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 150 + Math.random() * 50;
      arr[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  const sizes = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      arr[i] = Math.random() * 1.5 + 0.3;
    }
    return arr;
  }, [count]);

  useFrame(() => {
    const STRENGTH = 2.0;
    const LERP = 0.04;

    parallaxOffset.current.x +=
      (parallaxTarget.current.x * STRENGTH - parallaxOffset.current.x) * LERP;
    parallaxOffset.current.y +=
      (parallaxTarget.current.y * STRENGTH - parallaxOffset.current.y) * LERP;

    if (groupRef.current) {
      groupRef.current.position.x = parallaxOffset.current.x;
      groupRef.current.position.y = -parallaxOffset.current.y;
    }
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-size"
            args={[sizes, 1]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.8}
          sizeAttenuation={true}
          color="#ffffff"
          transparent={true}
          opacity={0.85}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

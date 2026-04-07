'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import ringsVert from '@/shaders/rings.vert.glsl';
import ringsFrag from '@/shaders/rings.frag.glsl';

interface RingsProps {
  innerRadius: number;
  outerRadius: number;
  color: [number, number, number];
}

export default function Rings({ innerRadius, outerRadius, color }: RingsProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uRingColor: { value: new THREE.Color(...color) },
      uInnerRadius: { value: innerRadius },
      uOuterRadius: { value: outerRadius },
      uTime: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={0} raycast={() => null}>
      <ringGeometry args={[innerRadius, outerRadius, 128]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={ringsVert}
        fragmentShader={ringsFrag}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

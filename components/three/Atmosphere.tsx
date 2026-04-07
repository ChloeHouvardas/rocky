'use client';

import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import atmosphereVert from '@/shaders/atmosphere.vert.glsl';
import atmosphereFrag from '@/shaders/atmosphere.frag.glsl';

interface AtmosphereProps {
  planetRadius: number;
  color: [number, number, number];
  opacity: number;
  fresnelPower?: number;
}

export default function Atmosphere({
  planetRadius,
  color,
  opacity,
  fresnelPower = 2.5,
}: AtmosphereProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uAtmosphereColor: { value: new THREE.Color(...color) },
      uAtmosphereOpacity: { value: opacity },
      uFresnelPower: { value: fresnelPower },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <mesh renderOrder={2} raycast={() => null}>
      <sphereGeometry args={[planetRadius * 1.12, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={atmosphereVert}
        fragmentShader={atmosphereFrag}
        uniforms={uniforms}
        side={THREE.BackSide}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { PlanetConfig } from '@/types';
import Atmosphere from './Atmosphere';
import Rings from './Rings';
import planetVert from '@/shaders/planet.vert.glsl';
import planetFrag from '@/shaders/planet.frag.glsl';

const LIGHT_DIRECTION = new THREE.Vector3(0.6, 0.4, 1.0).normalize();

interface PlanetProps {
  config: PlanetConfig;
  onPointerDown?: (e: ThreeEvent<PointerEvent>) => void;
}

export default function Planet({ config, onPointerDown }: PlanetProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { shaderUniforms: su } = config;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(...su.uColorA) },
      uColorB: { value: new THREE.Color(...su.uColorB) },
      uColorC: { value: new THREE.Color(...su.uColorC) },
      uBandFrequency: { value: su.uBandFrequency },
      uNoiseScale: { value: su.uNoiseScale },
      uNoiseStrength: { value: su.uNoiseStrength },
      uSpecularStrength: { value: su.uSpecularStrength },
      uCraterDensity: { value: su.uCraterDensity },
      uAtmosphereRim: { value: su.uAtmosphereRim },
      uLightDirection: { value: LIGHT_DIRECTION },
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
    <>
      <mesh renderOrder={config.renderOrder ?? 1} onPointerDown={onPointerDown}>
        <sphereGeometry args={[config.radius, config.segments, config.segments]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={planetVert}
          fragmentShader={planetFrag}
          uniforms={uniforms}
        />
      </mesh>

      {config.hasAtmosphere &&
        config.atmosphereColor &&
        config.atmosphereOpacity != null && (
          <Atmosphere
            planetRadius={config.radius}
            color={config.atmosphereColor}
            opacity={config.atmosphereOpacity}
            fresnelPower={config.atmosphereFresnelPower}
          />
        )}

      {config.hasRings &&
        config.ringInnerRadius != null &&
        config.ringOuterRadius != null &&
        config.ringColor && (
          <Rings
            innerRadius={config.ringInnerRadius}
            outerRadius={config.ringOuterRadius}
            color={config.ringColor}
          />
        )}
    </>
  );
}

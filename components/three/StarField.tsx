'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import warpVert from '@/shaders/warp-stars.vert.glsl';
import warpFrag from '@/shaders/warp-stars.frag.glsl';

interface StarFieldProps {
  count?: number;
  parallaxTarget:  React.MutableRefObject<{ x: number; y: number }>;
  parallaxOffset:  React.MutableRefObject<{ x: number; y: number }>;
  warpProgressRef: React.MutableRefObject<number>;
}

export default function StarField({
  count = 8000,
  parallaxTarget,
  parallaxOffset,
  warpProgressRef,
}: StarFieldProps) {
  const groupRef       = useRef<THREE.Group>(null);
  const pointsMatRef   = useRef<THREE.PointsMaterial>(null);
  const warpLinesMatRef = useRef<THREE.ShaderMaterial>(null);

  // ── Star positions (spherical distribution, shared by both geometries) ──
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 150 + Math.random() * 50;
      arr[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  // ── Point sizes (used only by the <points> geometry) ──
  const sizes = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      arr[i] = Math.random() * 1.5 + 0.3;
    }
    return arr;
  }, [count]);

  // ── Line geometry: count*2 vertices, interleaved base+tip pairs ──
  // Each star becomes a line segment:
  //   vertex[i*2]   = star position  (aStretch = 0, the base)
  //   vertex[i*2+1] = star position  (aStretch = 1, shader moves tip toward camera)
  const { linePositions, lineStretch } = useMemo(() => {
    const linePositions = new Float32Array(count * 2 * 3);
    const lineStretch   = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      // Base vertex
      linePositions[i * 6]     = x;
      linePositions[i * 6 + 1] = y;
      linePositions[i * 6 + 2] = z;
      lineStretch[i * 2]       = 0;
      // Tip vertex (same position — shader displaces it)
      linePositions[i * 6 + 3] = x;
      linePositions[i * 6 + 4] = y;
      linePositions[i * 6 + 5] = z;
      lineStretch[i * 2 + 1]   = 1;
    }
    return { linePositions, lineStretch };
  }, [positions, count]);

  // ── Warp shader uniforms ──
  const warpUniforms = useMemo(() => ({
    uWarpProgress:  { value: 0 },
    uStretchAmount: { value: 80 },
    uLineOpacity:   { value: 0 },
  }), []);

  useFrame(() => {
    const STRENGTH = 2.0;
    const LERP     = 0.04;

    // Parallax
    parallaxOffset.current.x +=
      (parallaxTarget.current.x * STRENGTH - parallaxOffset.current.x) * LERP;
    parallaxOffset.current.y +=
      (parallaxTarget.current.y * STRENGTH - parallaxOffset.current.y) * LERP;

    if (groupRef.current) {
      groupRef.current.position.x =  parallaxOffset.current.x;
      groupRef.current.position.y = -parallaxOffset.current.y;
    }

    // Warp crossfade
    const wp = warpProgressRef.current;

    if (pointsMatRef.current) {
      pointsMatRef.current.opacity = 0.85 * (1 - wp);
    }

    if (warpLinesMatRef.current) {
      warpLinesMatRef.current.uniforms.uWarpProgress.value = wp;
      // Line opacity ramps to 1 quickly (at wp=0.33 it's already full)
      warpLinesMatRef.current.uniforms.uLineOpacity.value  = Math.min(wp * 3, 1);
    }
  });

  return (
    <group ref={groupRef}>
      {/* ── Normal star points — fade out during warp ── */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-size"     args={[sizes, 1]} />
        </bufferGeometry>
        <pointsMaterial
          ref={pointsMatRef}
          size={0.8}
          sizeAttenuation={true}
          color="#ffffff"
          transparent={true}
          opacity={0.85}
          depthWrite={false}
        />
      </points>

      {/* ── Warp line segments — fade in and stretch during warp ── */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
          <bufferAttribute attach="attributes-aStretch" args={[lineStretch, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={warpLinesMatRef}
          vertexShader={warpVert}
          fragmentShader={warpFrag}
          uniforms={warpUniforms}
          transparent={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}

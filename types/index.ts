import type * as THREE from 'three';

export type WarpState = 'IDLE' | 'WARPING' | 'ARRIVING' | 'ORBITING';

export interface WarpTarget {
  planetId: string;
  worldPosition: THREE.Vector3;
}

export interface PlanetUniforms {
  uColorA: [number, number, number];
  uColorB: [number, number, number];
  uColorC: [number, number, number];
  uBandFrequency: number;
  uNoiseScale: number;
  uNoiseStrength: number;
  uSpecularStrength: number;
  uCraterDensity: number;
  uAtmosphereRim: number;
}

export interface PlanetConfig {
  id: string;

  // Geometry
  radius: number;
  segments: number;

  // Orbital drift (around own basePosition)
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhaseOffset: number;
  orbitTilt: number;

  // Axial rotation
  rotationSpeed: number;

  // Base position in scene (orbit is additive)
  basePosition: [number, number, number];

  // Shader uniforms
  shaderUniforms: PlanetUniforms;

  // Atmosphere
  hasAtmosphere: boolean;
  atmosphereColor?: [number, number, number];
  atmosphereOpacity?: number;
  atmosphereFresnelPower?: number;

  // Rings
  hasRings: boolean;
  ringInnerRadius?: number;
  ringOuterRadius?: number;
  ringColor?: [number, number, number];

  renderOrder?: number;
}

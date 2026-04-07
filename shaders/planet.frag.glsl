// ── Noise utilities (sine-free hash, value noise, 3D FBM) ──────────────────

float hash3f(vec3 p) {
  p = fract(p * vec3(127.1, 311.7, 74.7));
  p += dot(p, p + 19.31);
  return fract(p.x * p.y * p.z);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(hash3f(i + vec3(0,0,0)), hash3f(i + vec3(1,0,0)), u.x),
      mix(hash3f(i + vec3(0,1,0)), hash3f(i + vec3(1,1,0)), u.x),
      u.y
    ),
    mix(
      mix(hash3f(i + vec3(0,0,1)), hash3f(i + vec3(1,0,1)), u.x),
      mix(hash3f(i + vec3(0,1,1)), hash3f(i + vec3(1,1,1)), u.x),
      u.y
    ),
    u.z
  );
}

float fbm3(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 6; i++) {
    value += amplitude * noise3(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.1;
  }
  return value;
}

// ── Uniforms ───────────────────────────────────────────────────────────────

uniform float uTime;
uniform vec3  uColorA;
uniform vec3  uColorB;
uniform vec3  uColorC;
uniform float uBandFrequency;
uniform float uNoiseScale;
uniform float uNoiseStrength;
uniform float uSpecularStrength;
uniform float uCraterDensity;
uniform float uAtmosphereRim;
uniform vec3  uLightDirection;

// ── Varyings ───────────────────────────────────────────────────────────────

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;

// ── Main ───────────────────────────────────────────────────────────────────

void main() {
  // Slowly animate surface by drifting noise sample point
  vec3 samplePos = vWorldPosition * uNoiseScale + vec3(uTime * 0.04, uTime * 0.02, 0.0);

  // Latitude bands distorted by low-frequency noise
  float distortion = fbm3(vWorldPosition * 0.8 + uTime * 0.01) * 2.0;
  float bands = sin(vWorldPosition.y * uBandFrequency + distortion);
  bands = bands * 0.5 + 0.5;

  // High-frequency surface FBM
  float surfaceNoise = fbm3(samplePos);

  // Crater pattern: ring-valley shapes via folded fbm
  float craterNoise = 0.0;
  if (uCraterDensity > 0.0) {
    vec3 cp = vWorldPosition * 4.0;
    float cf = fbm3(cp);
    craterNoise = 1.0 - abs(cf * 2.0 - 1.0);
    craterNoise = pow(craterNoise, 3.0) * uCraterDensity;
  }

  // Blend surface color
  float t = mix(bands, surfaceNoise, uNoiseStrength);
  vec3 baseColor = mix(uColorA, uColorB, clamp(t, 0.0, 1.0));
  baseColor = mix(baseColor, uColorC, clamp(craterNoise, 0.0, 1.0));

  // Diffuse lighting (Lambertian)
  vec3 lightDir = normalize(uLightDirection);
  float NdotL = max(dot(vWorldNormal, lightDir), 0.0);
  float ambient = 0.08;
  float diffuse = ambient + NdotL * (1.0 - ambient);

  // Specular (Blinn-Phong)
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  vec3 halfDir = normalize(lightDir + viewDir);
  float spec = pow(max(dot(vWorldNormal, halfDir), 0.0), 32.0) * uSpecularStrength;

  // Fresnel rim glow (for planets without a separate atmosphere mesh)
  float rimFactor = 0.0;
  if (uAtmosphereRim > 0.0) {
    float rimDot = 1.0 - abs(dot(vWorldNormal, viewDir));
    rimFactor = pow(rimDot, uAtmosphereRim) * 0.5;
  }

  vec3 finalColor = baseColor * diffuse + vec3(spec) + uColorC * rimFactor;
  gl_FragColor = vec4(finalColor, 1.0);
}

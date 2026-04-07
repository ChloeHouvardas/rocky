// ── Noise utilities ────────────────────────────────────────────────────────

float hash2f(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 19.31);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash2f(i + vec2(0,0)), hash2f(i + vec2(1,0)), u.x),
    mix(hash2f(i + vec2(0,1)), hash2f(i + vec2(1,1)), u.x),
    u.y
  );
}

float fbm2(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  float frequency = 1.0;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise2(p * frequency);
    amplitude *= 0.5;
    frequency *= 2.1;
  }
  return value;
}

// ── Uniforms ───────────────────────────────────────────────────────────────

uniform vec3  uRingColor;
uniform float uInnerRadius;
uniform float uOuterRadius;
uniform float uTime;

// ── Varyings ───────────────────────────────────────────────────────────────

varying vec2 vUv;
varying vec3 vWorldPosition;

// ── Main ───────────────────────────────────────────────────────────────────

void main() {
  float r = length(vWorldPosition.xz);

  // Hard radial mask
  float mask = step(uInnerRadius, r) * step(r, uOuterRadius);
  if (mask < 0.5) discard;

  // Radial gradient: denser near inner edge
  float t = (r - uInnerRadius) / (uOuterRadius - uInnerRadius);
  float density = 1.0 - t * 0.6;

  // Azimuthal band noise for detail
  float angle = atan(vWorldPosition.z, vWorldPosition.x);
  float bandNoise = fbm2(vec2(angle * 8.0, r * 4.0) + uTime * 0.01);

  float alpha = density * (0.4 + bandNoise * 0.4);

  gl_FragColor = vec4(uRingColor, alpha);
}

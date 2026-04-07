attribute float aStretch;

uniform float uWarpProgress;
uniform float uStretchAmount;

varying float vStretch;

void main() {
  // Cubic ease-in: subtle early, slams at the end
  float eased = uWarpProgress * uWarpProgress * uWarpProgress;

  // Direction from each star toward world origin (approximately toward camera)
  // Stars are at r=150-200, camera at z=10 — normalizing -position is a
  // close enough approximation of "toward camera" for all stars
  vec3 dir = normalize(-position);

  // Tip vertex (aStretch=1) moves along that direction; base stays put
  vec3 pos = position + dir * aStretch * eased * uStretchAmount;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);

  vStretch = aStretch;
}

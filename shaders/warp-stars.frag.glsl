uniform float uLineOpacity;

varying float vStretch;

void main() {
  // Base vertex (vStretch=0) is slightly dimmer; tip (vStretch=1) is bright
  // This creates a gradient along the length of each warp line
  float alpha = mix(0.6, 1.0, vStretch) * uLineOpacity;
  gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
}

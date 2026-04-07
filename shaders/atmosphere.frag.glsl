uniform vec3 uAtmosphereColor;
uniform float uAtmosphereOpacity;
uniform float uFresnelPower;

varying vec3 vNormal;
varying vec3 vWorldPosition;

void main() {
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  float rim = 1.0 - max(dot(vNormal, viewDir), 0.0);
  float fresnel = pow(rim, uFresnelPower);
  gl_FragColor = vec4(uAtmosphereColor, fresnel * uAtmosphereOpacity);
}

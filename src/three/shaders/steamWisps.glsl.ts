export const steamWispsVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const steamWispsFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uTint;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.1, 289.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 uv = vUv;
    float sway = sin(uv.y * 4.5 - uTime * 1.1) * 0.09 * uv.y;
    vec2 p = vec2((uv.x - 0.5 + sway) * 3.2, uv.y * 2.8 - uTime * 0.55);

    float n = noise(p) * 0.65 + noise(p * 2.1 + vec2(1.7, -uTime * 0.4)) * 0.35;

    // Taper smoothly at bottom, top, and sides
    float xMask = smoothstep(0.5, 0.08, abs(uv.x - 0.5 + sway * 0.6));
    float yMask = smoothstep(0.0, 0.25, uv.y) * smoothstep(1.0, 0.35, uv.y);

    float alpha = smoothstep(0.35, 0.85, n) * xMask * yMask * uOpacity;
    gl_FragColor = vec4(uTint, alpha);
  }
`;

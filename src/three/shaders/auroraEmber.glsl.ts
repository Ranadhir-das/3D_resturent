export const auroraEmberVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0);
  }
`;

export const auroraEmberFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorBg;
  uniform vec3 uColorGlow;
  uniform vec3 uColorAccent;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.16;

    float n1 = noise(uv * 2.4 + vec2(t, -t * 0.5));
    float n2 = noise(uv * 4.0 - vec2(t * 0.5, t * 0.3) + n1 * 0.7);
    float silk = smoothstep(0.15, 0.88, n1 * 0.55 + n2 * 0.45);

    // Bright, luminous warm spotlight behind the 3D turntable
    vec2 glowCenter = vec2(0.55 + sin(t) * 0.03, 0.52 + cos(t * 0.7) * 0.03);
    float dist = length((uv - glowCenter) * vec2(1.05, 1.0));
    float radial = exp(-dist * 1.65);

    vec3 col = mix(uColorBg, uColorGlow, radial * 0.72 + silk * 0.2);
    col = mix(col, uColorAccent, pow(radial, 2.4) * silk * 0.24);

    // Gentle sunlit vignette (never crushes the image dark!)
    float vig = smoothstep(1.45, 0.25, length(uv - 0.5));
    col *= (0.86 + 0.14 * vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const footerSilkVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0);
  }
`;

export const footerSilkFragment = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float wave(vec2 p, float t) {
    return sin(p.x * 3.0 + t) * cos(p.y * 2.2 - t * 0.65) * 0.5 + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.24;

    float w1 = wave(uv + vec2(0.0, sin(uv.x * 2.2 + t) * 0.18), t);
    float w2 = wave(uv * 1.55 - vec2(t * 0.28, -w1 * 0.42), -t * 0.75);

    // Reference-harmonized Royal Claret + Deep Ruby + Warm Saffron Gold silk (matching Video 00:57–00:59!)
    vec3 rubyDeep = vec3(0.38, 0.08, 0.13);
    vec3 claretRich = vec3(0.58, 0.14, 0.20);
    vec3 paprikaGlow = vec3(0.72, 0.24, 0.18);
    vec3 saffronSilk = vec3(0.88, 0.56, 0.20);

    vec3 col = mix(rubyDeep, claretRich, smoothstep(0.1, 0.9, w1) * 0.88);
    col = mix(col, paprikaGlow, smoothstep(0.42, 0.95, w2) * 0.45);
    float ribbon = pow(smoothstep(0.48, 0.96, w1 * w2), 2.1);
    col = mix(col, saffronSilk, ribbon * 0.35);

    gl_FragColor = vec4(col, 1.0);
  }
`;

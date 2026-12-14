export const emberParticlesVertex = /* glsl */ `
  attribute float aSeed;
  attribute float aScale;
  uniform float uTime;
  varying float vLife;
  varying float vSeed;

  void main() {
    vSeed = aSeed;
    float speed = 0.22 + fract(aSeed * 13.7) * 0.28;
    float life = fract(aSeed + uTime * speed);
    vLife = life;

    vec3 pos = position;
    pos.y = mix(-2.6, 2.8, life);
    pos.x += sin(uTime * 1.3 + aSeed * 18.0) * 0.38 * life;
    pos.z += cos(uTime * 1.1 + aSeed * 11.0) * 0.25 * life;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float fadeScale = sin(life * 3.14159);
    gl_PointSize = aScale * (260.0 / -mvPos.z) * (0.45 + 0.75 * fadeScale);
  }
`;

export const emberParticlesFragment = /* glsl */ `
  varying float vLife;
  varying float vSeed;

  void main() {
    vec2 centered = gl_PointCoord - 0.5;
    float d = length(centered);
    if (d > 0.5) discard;

    float core = exp(-d * 6.5);
    float fade = smoothstep(0.0, 0.16, vLife) * smoothstep(1.0, 0.35, vLife);

    vec3 hotCore = vec3(1.0, 0.93, 0.72);
    vec3 saffron = vec3(0.88, 0.57, 0.20);
    vec3 ember = vec3(0.76, 0.24, 0.16);

    vec3 color = mix(hotCore, saffron, smoothstep(0.0, 0.45, vLife));
    color = mix(color, ember, smoothstep(0.45, 0.95, vLife));

    gl_FragColor = vec4(color, core * fade * 0.92);
  }
`;

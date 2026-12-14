export const pageCurlVertex = /* glsl */ `
  uniform float uFlip;      // 0.0 (flat right) -> 1.0 (flat left)
  uniform float uPageWidth;
  uniform float uDepthOffset;

  varying vec2 vUv;
  varying float vBendShade;

  const float PI = 3.14159265359;

  void main() {
    vUv = uv;
    float u = clamp(position.x / uPageWidth, 0.0, 1.0);
    float r = position.x;

    // Smooth hinge rotation around spine x = 0 with graceful outer-edge paper trail curl.
    // ZERO resting arch when flat so adjacent leaves stay strictly parallel and NEVER clip!
    float midTurn = sin(uFlip * PI);
    float theta = uFlip * PI;
    float trail = midTurn * 0.52 * pow(u, 1.3);
    float bendAngle = clamp(theta - trail, 0.0, PI);

    vec3 transformed = position;
    transformed.x = cos(bendAngle) * r;
    // Graceful mid-turn paper billow lifting smoothly over the spine
    float billow = sin(u * PI) * midTurn * 0.12;
    transformed.z = sin(bendAngle) * r + billow + uDepthOffset;

    // Subtle specular lighting modulation along the curling crest
    vBendShade = midTurn * sin(u * PI);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

export const pageCurlFragment = /* glsl */ `
  uniform sampler2D uFrontMap;
  uniform sampler2D uBackMap;
  uniform float uFlip;

  varying vec2 vUv;
  varying float vBendShade;

  void main() {
    // Raw ShaderMaterial samples CanvasTexture directly in display sRGB —
    // DO NOT apply #include <colorspace_fragment> or it double-gamma washes out ink!
    vec2 sampleUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = gl_FrontFacing
      ? texture2D(uFrontMap, sampleUv)
      : texture2D(uBackMap, sampleUv);

    // Subtle realistic spine gutter crease shadow near x = 0
    float gutterAO = mix(0.82, 1.0, smoothstep(0.0, 0.13, vUv.x));

    // Gentle paper sheen only while actively curling mid-air
    vec3 color = tex.rgb * gutterAO + vec3(vBendShade * 0.045);

    gl_FragColor = vec4(color, 1.0);
  }
`;

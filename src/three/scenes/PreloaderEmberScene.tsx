import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { emberParticlesFragment, emberParticlesVertex } from '../shaders/emberParticles.glsl';

interface PreloaderEmberSceneProps {
  count?: number;
}

export function PreloaderEmberScene({ count = 160 }: PreloaderEmberSceneProps) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Deterministic golden-angle distribution for uniform hearth sparks
      const p1 = Math.sin(i * 12.9898) * 43758.5453;
      const p2 = Math.sin(i * 78.233) * 43758.5453;
      const p3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = p1 - Math.floor(p1);
      const r2 = p2 - Math.floor(p2);
      const r3 = p3 - Math.floor(p3);

      positions[i * 3] = (r1 - 0.5) * 4.4;
      positions[i * 3 + 1] = (r2 - 0.5) * 4.2;
      positions[i * 3 + 2] = (r3 - 0.5) * 2.4;
      seeds[i] = r1;
      scales[i] = 0.06 + r3 * 0.14;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        vertexShader={emberParticlesVertex}
        fragmentShader={emberParticlesFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

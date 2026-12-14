import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { footerSilkFragment, footerSilkVertex } from '../shaders/footerSilk.glsl';
import { useRestaurantStore } from '../../store/useRestaurantStore';

export function FooterMeshScene({ isVisible }: { isVisible: boolean }) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);

  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, delta) => {
    if (!isVisible || motionPaused || !matRef.current) return;
    matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={footerSilkVertex}
        fragmentShader={footerSilkFragment}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

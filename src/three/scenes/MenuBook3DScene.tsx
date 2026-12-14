import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { pageCurlFragment, pageCurlVertex } from '../shaders/pageCurl.glsl';
import { BOOK_SHEETS, buildBookSheetTextures } from '../utils/bookTextures';
import { useRestaurantStore } from '../../store/useRestaurantStore';

const PAGE_W = 1.66;
const PAGE_H = 2.24;
const COVER_W = PAGE_W + 0.08;
const COVER_H = PAGE_H + 0.09;
const COVER_THICKNESS = 0.036;
const INNER_COUNT = BOOK_SHEETS.length - 2; // sheets 1..5 are supple cotton paper leaves

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * True solid 3D spine-hinged hardcover board (front cover or back cover).
 * Swings smoothly around x = 0 like a real hardcover book — ZERO page poke-through,
 * ZERO popping backing rectangles, crisp embossed leather on outside & bright page inside!
 */
function SolidHardcoverBoard({
  targetFlipped,
  restRightZ,
  restLeftZ,
  frontMap,
  backMap,
  isFrontCover,
  onClickBoard,
}: {
  targetFlipped: boolean;
  restRightZ: number;
  restLeftZ: number;
  frontMap: THREE.Texture;
  backMap: THREE.Texture;
  isFrontCover: boolean;
  onClickBoard: (side: 'next' | 'prev') => void;
}) {
  const pivotRef = useRef<THREE.Group | null>(null);
  const flipRef = useRef(targetFlipped ? 1 : 0);

  // BoxGeometry materials: [+X, -X, +Y, -Y, +Z (front), -Z (back)]
  const materials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({
      color: '#261610',
      roughness: 0.48,
      metalness: 0.16,
    });
    // Outer embossed leather gets subtle 3D studio light sheen;
    // Inner cotton paper face uses toneMapped=false so it matches inner GLSL pages 1:1!
    const frontMat = isFrontCover
      ? new THREE.MeshStandardMaterial({
          map: frontMap,
          roughness: 0.38,
          metalness: 0.12,
        })
      : new THREE.MeshBasicMaterial({ map: frontMap, toneMapped: false });

    const backMat = isFrontCover
      ? new THREE.MeshBasicMaterial({ map: backMap, toneMapped: false })
      : new THREE.MeshStandardMaterial({
          map: backMap,
          roughness: 0.38,
          metalness: 0.12,
        });

    return [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat];
  }, [frontMap, backMap, isFrontCover]);

  useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose());
      document.body.style.cursor = 'auto';
    };
  }, [materials]);

  useLayoutEffect(() => {
    if (pivotRef.current) {
      const f = targetFlipped ? 1 : 0;
      pivotRef.current.rotation.y = -f * Math.PI;
      pivotRef.current.position.z = f > 0.5 ? restLeftZ : restRightZ;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = targetFlipped ? 1 : 0;
    flipRef.current = damp(flipRef.current, target, 5.6, dt);
    if (Math.abs(flipRef.current - target) < 0.001) {
      flipRef.current = target;
    }

    if (pivotRef.current) {
      const f = flipRef.current;
      pivotRef.current.rotation.y = -f * Math.PI;
      // Lift cleanly forward mid-swing so hardcover arcs smoothly around spine & paper block
      const lift = Math.sin(f * Math.PI) * 0.08;
      pivotRef.current.position.z = THREE.MathUtils.lerp(restRightZ, restLeftZ, f) + lift;
    }
  });

  return (
    <group ref={pivotRef}>
      <mesh
        position={[COVER_W / 2, 0, 0]}
        material={materials}
        onClick={(e) => {
          e.stopPropagation();
          onClickBoard(flipRef.current > 0.5 ? 'prev' : 'next');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[COVER_W, COVER_H, COVER_THICKNESS]} />
      </mesh>
    </group>
  );
}

/**
 * Supple cotton-paper interior leaf with custom GLSL 3D curl physics.
 * Sandwiched strictly between Front Hardcover (+0.115) and Back Hardcover (-0.015).
 */
function CurvedPaperSheet({
  innerIndex,
  targetFlipped,
  frontMap,
  backMap,
  geometry,
  onClickSheet,
}: {
  innerIndex: number; // 0 .. INNER_COUNT - 1 (sheets 1..5)
  targetFlipped: boolean;
  frontMap: THREE.Texture;
  backMap: THREE.Texture;
  geometry: THREE.PlaneGeometry;
  onClickSheet: (side: 'next' | 'prev') => void;
}) {
  const matRef = useRef<THREE.ShaderMaterial | null>(null);
  const flipRef = useRef(targetFlipped ? 1 : 0);

  const uniforms = useMemo(
    () => ({
      uFlip: { value: targetFlipped ? 1 : 0 },
      uPageWidth: { value: PAGE_W },
      uDepthOffset: { value: 0 },
      uFrontMap: { value: frontMap },
      uBackMap: { value: backMap },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [frontMap, backMap]
  );

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = targetFlipped ? 1 : 0;
    flipRef.current = damp(flipRef.current, target, 6.2, dt);
    if (Math.abs(flipRef.current - target) < 0.001) {
      flipRef.current = target;
    }

    if (matRef.current) {
      matRef.current.uniforms.uFlip.value = flipRef.current;

      // Strict non-overlapping stack Z heights between front cover (+0.115) and back cover (-0.015):
      // Right stack: innerIndex 0 (Dim Sum) sits highest (+0.075), innerIndex 4 sits lowest (+0.015)
      // Left stack: innerIndex 4 sits highest (+0.075), innerIndex 0 sits lowest (+0.015)
      const rightZ = 0.015 + (INNER_COUNT - 1 - innerIndex) * 0.015;
      const leftZ = 0.015 + innerIndex * 0.015;
      const midLift = Math.sin(flipRef.current * Math.PI) * 0.14;
      matRef.current.uniforms.uDepthOffset.value =
        THREE.MathUtils.lerp(rightZ, leftZ, flipRef.current) + midLift;
    }
  });

  return (
    <mesh
      geometry={geometry}
      onClick={(e) => {
        e.stopPropagation();
        onClickSheet(flipRef.current > 0.5 ? 'prev' : 'next');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <shaderMaterial
        ref={matRef}
        vertexShader={pageCurlVertex}
        fragmentShader={pageCurlFragment}
        uniforms={uniforms}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

interface MenuBook3DSceneProps {
  currentPage: number; // 0 = closed cover, 1..6 = open spreads, 7 = back seal
  onStepPage: (dir: -1 | 1) => void;
  isVisible: boolean;
}

export function MenuBook3DScene({
  currentPage,
  onStepPage,
  isVisible,
}: MenuBook3DSceneProps) {
  const bookRootRef = useRef<THREE.Group | null>(null);
  const leftStackRef = useRef<THREE.Mesh | null>(null);
  const rightStackRef = useRef<THREE.Mesh | null>(null);

  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const tier = useRestaurantStore((s) => s.graphicsTier);
  const { size } = useThree();

  // Exact aspect-aware scale so open 2-page spreads NEVER clip horizontally on 360px phones or narrow tablets!
  const aspect = size.width / Math.max(1, size.height);
  const halfH = 4.02 * Math.tan(THREE.MathUtils.degToRad(19));
  const halfW = halfH * aspect;
  const maxOpenScale = Math.min(1.04, (halfW * 0.9) / COVER_W, (halfH * 0.88) / (COVER_H * 0.5));
  const maxClosedScale = Math.min(
    1.06,
    (halfW * 0.86) / (COVER_W * 0.5),
    (halfH * 0.88) / (COVER_H * 0.5)
  );

  const sharedPageGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, 36, 8);
    geo.translate(PAGE_W / 2, 0, 0);
    return geo;
  }, []);

  useEffect(() => {
    return () => sharedPageGeo.dispose();
  }, [sharedPageGeo]);

  const [textureBundle, setTextureBundle] = useState(() => buildBookSheetTextures());

  useEffect(() => {
    const fresh = buildBookSheetTextures();
    setTextureBundle((prev) => {
      prev.dispose();
      return fresh;
    });
    return () => fresh.dispose();
  }, []);

  useFrame((state, delta) => {
    if (!isVisible || !bookRootRef.current) return;
    const dt = Math.min(delta, 0.05);

    const isClosedFront = currentPage === 0;
    const isClosedBack = currentPage >= BOOK_SHEETS.length;
    const targetScale = isClosedFront || isClosedBack ? maxClosedScale : maxOpenScale;
    const targetX = isClosedFront
      ? -COVER_W * 0.5 * targetScale
      : isClosedBack
        ? COVER_W * 0.5 * targetScale
        : 0;

    bookRootRef.current.position.x = damp(bookRootRef.current.position.x, targetX, 5.8, dt);
    const s = damp(bookRootRef.current.scale.x, targetScale, 5.8, dt);
    bookRootRef.current.scale.setScalar(s);

    const targetRotY = motionPaused
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.48) * (isClosedFront ? 0.065 : 0.025);
    const targetRotX = motionPaused
      ? -0.1
      : -0.1 + Math.cos(state.clock.elapsedTime * 0.4) * 0.01;
    bookRootRef.current.rotation.y = damp(bookRootRef.current.rotation.y, targetRotY, 5, dt);
    bookRootRef.current.rotation.x = damp(bookRootRef.current.rotation.x, targetRotX, 5, dt);

    // Subtle 3D ivory paper stack thickness strictly behind active inner leaves
    const leftCount = Math.max(0, Math.min(INNER_COUNT, currentPage - 1));
    const rightCount = Math.max(0, Math.min(INNER_COUNT, BOOK_SHEETS.length - 1 - currentPage));

    if (leftStackRef.current) {
      const thickness = Math.max(0.008, leftCount * 0.012);
      leftStackRef.current.scale.z = damp(leftStackRef.current.scale.z, thickness, 7, dt);
      leftStackRef.current.position.z = leftStackRef.current.scale.z * 0.5 + 0.002;
      leftStackRef.current.visible = leftCount > 0;
    }
    if (rightStackRef.current) {
      const thickness = Math.max(0.008, rightCount * 0.012);
      rightStackRef.current.scale.z = damp(rightStackRef.current.scale.z, thickness, 7, dt);
      rightStackRef.current.position.z = rightStackRef.current.scale.z * 0.5 + 0.002;
      rightStackRef.current.visible = rightCount > 0;
    }
  });

  useLayoutEffect(() => {
    if (bookRootRef.current) {
      bookRootRef.current.position.set(-COVER_W * 0.5, 0.04, 0);
      bookRootRef.current.rotation.set(-0.1, 0, 0);
      bookRootRef.current.scale.setScalar(1.06);
    }
  }, []);

  const lastIdx = BOOK_SHEETS.length - 1;

  return (
    <>
      <ambientLight intensity={1.55} color="#FFFDF8" />
      <directionalLight position={[2.2, 4.5, 6]} intensity={1.45} color="#FFF6E8" />
      <pointLight position={[-3.2, 2.2, 3.5]} intensity={0.5} color="#FFD180" />

      <group ref={bookRootRef}>
        {/* Sculpted Walnut-Leather Spine Cylinder Sitting Cleanly Behind the Open Pages */}
        <mesh position={[0, 0, -0.018]}>
          <cylinderGeometry args={[0.044, 0.044, COVER_H, 28]} />
          <meshStandardMaterial color="#261610" roughness={0.48} metalness={0.18} />
        </mesh>
        {[-0.86, -0.44, 0.44, 0.86].map((bandY) => (
          <mesh key={bandY} position={[0, bandY, -0.056]}>
            <boxGeometry args={[0.072, 0.022, 0.02]} />
            <meshStandardMaterial color="#E5AA52" metalness={0.86} roughness={0.22} />
          </mesh>
        ))}

        {/* Crimson Satin Bookmark Ribbon Peeking Cleanly Beneath Spine */}
        <mesh position={[0.03, -COVER_H * 0.52, -0.005]} rotation={[0, 0, -0.07]}>
          <planeGeometry args={[0.058, 0.22]} />
          <meshStandardMaterial color="#8E2430" roughness={0.45} side={THREE.DoubleSide} />
        </mesh>

        {/* 3D Layered Ivory Paper Stack Blocks (always strictly behind active top sheets!) */}
        <mesh ref={leftStackRef} position={[-PAGE_W / 2, 0, 0.01]}>
          <boxGeometry args={[PAGE_W - 0.015, PAGE_H - 0.015, 1]} />
          <meshStandardMaterial color="#EFE3CE" roughness={0.75} />
        </mesh>
        <mesh ref={rightStackRef} position={[PAGE_W / 2, 0, 0.01]}>
          <boxGeometry args={[PAGE_W - 0.015, PAGE_H - 0.015, 1]} />
          <meshStandardMaterial color="#EFE3CE" roughness={0.75} />
        </mesh>

        {/* SOLID 3D FRONT HARDCOVER (Sheet 0): Rests at z = +0.115 when closed, swings smoothly to z = -0.015 when open! */}
        <SolidHardcoverBoard
          targetFlipped={currentPage > 0}
          restRightZ={0.115}
          restLeftZ={-0.015}
          frontMap={textureBundle.pairs[0].front}
          backMap={textureBundle.pairs[0].back}
          isFrontCover={true}
          onClickBoard={(dir) => onStepPage(dir === 'next' ? 1 : -1)}
        />

        {/* 5 SUPPLE VERTEX-CURLED COTTON PAPER INTERIOR LEAVES (Sheets 1..5) */}
        {BOOK_SHEETS.slice(1, lastIdx).map((sheet, innerIdx) => {
          const sheetIdx = innerIdx + 1;
          return (
            <CurvedPaperSheet
              key={sheet.id}
              innerIndex={innerIdx}
              targetFlipped={sheetIdx < currentPage}
              frontMap={textureBundle.pairs[sheetIdx].front}
              backMap={textureBundle.pairs[sheetIdx].back}
              geometry={sharedPageGeo}
              onClickSheet={(dir) => onStepPage(dir === 'next' ? 1 : -1)}
            />
          );
        })}

        {/* SOLID 3D BACK HARDCOVER (Sheet 6): Rests at z = -0.015 when open, swings smoothly to z = +0.115 when closed! */}
        <SolidHardcoverBoard
          targetFlipped={currentPage >= BOOK_SHEETS.length}
          restRightZ={-0.015}
          restLeftZ={0.115}
          frontMap={textureBundle.pairs[lastIdx].front}
          backMap={textureBundle.pairs[lastIdx].back}
          isFrontCover={false}
          onClickBoard={(dir) => onStepPage(dir === 'next' ? 1 : -1)}
        />
      </group>

      {tier !== 'minimal' && (
        <ContactShadows
          frames={1}
          position={[0, -1.42, 0]}
          opacity={0.3}
          scale={7.8}
          blur={2.4}
          far={2.8}
          color="#24160C"
        />
      )}
    </>
  );
}

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BRAND } from '../../config/brand';
import { HERO_DISHES } from '../../data/dishes';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import {
  useRimScriptTexture,
  useSafeTexture,
  useWalnutTexture,
} from '../utils/textures';
import { steamWispsFragment, steamWispsVertex } from '../shaders/steamWisps.glsl';
import type { Dish } from '../../types/restaurant';

export interface HeroScrollRefState {
  progress: number; // 0..1 continuous scroll progress
  manualSpotlight: boolean;
  useManualAngle: boolean;
  manualDishIndex: number;
  pointerX: number; // -1..1
  pointerY: number; // -1..1
}

export interface HeroDetentState {
  spotlightTarget: number; // 0 = centered overview, 1 = zoomed spotlight
  plateIndex: number; // 0..(dishCount-1) with flat locked dwell plateaus!
  activeIndex: number; // nearest integer dish 0..(dishCount-1)
  isSettled: boolean; // true ONLY when active bowl is locked dead-center!
}

const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(38 * 0.5)); // fov = 38 deg
const PLATTER_RADIUS = 2.8;
const DISH_RADIUS = 1.78;

/**
 * Shared detented S-curve scroll mapping for BOTH 3D turntable & 2D HUD/callouts:
 * - 0.00..0.07: Centered Overview (all 6 dishes gently orbiting)
 * - 0.07..0.15: Smooth glide & zoom into Dish 0 spotlight
 * - 0.15..1.00: 6 generous dwell plateaus (60% rock-solid dead-center lock + 40% silky cubic glide)
 */
export function computeDetentedHeroState(
  progress: number,
  dishCount: number
): HeroDetentState {
  const p = THREE.MathUtils.clamp(progress, 0, 1);

  if (p <= 0.07) {
    return { spotlightTarget: 0, plateIndex: 0, activeIndex: 0, isSettled: false };
  }

  if (p < 0.15) {
    const t = (p - 0.07) / 0.08;
    const smooth = t * t * (3 - 2 * t);
    return {
      spotlightTarget: smooth,
      plateIndex: 0,
      activeIndex: 0,
      isSettled: smooth > 0.88,
    };
  }

  const span = 0.85;
  const slotSize = span / dishCount;
  const rel = Math.min(span - 0.0001, p - 0.15);
  const slot = Math.min(dishCount - 1, Math.floor(rel / slotSize));
  const localU = (rel - slot * slotSize) / slotSize;

  let plateIndex = slot;
  if (slot < dishCount - 1) {
    const dwellEnd = 0.6;
    if (localU > dwellEnd) {
      const t = (localU - dwellEnd) / (1 - dwellEnd);
      const eased = t * t * (3 - 2 * t);
      plateIndex = slot + eased;
    }
  }

  const activeIndex = Math.min(dishCount - 1, Math.round(plateIndex));
  const isSettled = Math.abs(plateIndex - activeIndex) < 0.14;

  return {
    spotlightTarget: 1,
    plateIndex,
    activeIndex,
    isSettled,
  };
}

/**
 * Computes exact aspect-ratio-adaptive camera & platter targets so:
 * - Mobile (360–639px) & Tablet (<1024px):
 *     Beat 0 fits 100% unclipped inside width & upper-center height above title/CTA.
 *     Beat 1–6 places the active dish at 12 o'clock cleanly in the lower half below editorial copy!
 * - Compact Laptop (1024–1279px): pulls camera slightly back so left copy + center bowl + right callouts never crowd.
 * - Wide Desktop (>=1280px, aspect >=1.65): preserves the exact cinema framing (camY 6.3, targetX 2.26, scale 1.24).
 */
function computeResponsiveHeroRig(width: number, height: number) {
  const aspect = width / Math.max(1, height);
  // Match Tailwind's `lg:` media query (includes scrollbar!) so 3D rig & CSS HUD NEVER desync at 1024px!
  const isDesktopLayout =
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : width >= 1024;
  const isStacked = !isDesktopLayout;

  if (isStacked) {
    // Beat 0 Overview: guarantee entire 2.80 platter fits inside 88% width AND upper 64% height
    const overviewScale = width < 640 ? 0.72 : 0.78;
    const overviewRad = PLATTER_RADIUS * overviewScale;
    const camYForWidth = overviewRad / (0.44 * Math.max(0.38, aspect) * TAN_HALF_FOV);
    const camYForHeight = overviewRad / (0.31 * TAN_HALF_FOV);
    const overviewCamY = Math.max(8.2, Math.min(16.5, Math.max(camYForWidth, camYForHeight)));
    const overviewHalfH = overviewCamY * TAN_HALF_FOV;
    // Shift platter gently above center so bottom headline & CTA sit 100% below the brass rim!
    const overviewZ = -0.14 * overviewHalfH;

    // Beat 1–6 Spotlight (Mobile/Tablet stacked — matching Reference Video 00:03–00:10 mobile view!)
    // Active dish rotates to 12 o'clock (-PI/2) and sits centered in the lower half (~64% from top)
    const spotScale = width < 640 ? 0.92 : 0.98;
    const bowlSpotlightFootprint = 1.12 * spotScale; // bowl + glowing concentric halo + brass margin
    const spotCamYWidth = bowlSpotlightFootprint / (0.48 * Math.max(0.38, aspect) * TAN_HALF_FOV);
    const spotCamY = Math.max(7.2, Math.min(11.6, spotCamYWidth));
    const spotHalfH = spotCamY * TAN_HALF_FOV;
    // Active dish worldZ = +0.29 * spotHalfH -> visually 64.5% down screen (completely below top text & above bottom controls!)
    const activeWorldZ = 0.29 * spotHalfH;
    const spotZ = activeWorldZ + DISH_RADIUS * spotScale;

    return {
      isStacked: true,
      overviewX: 0,
      overviewZ,
      overviewScale,
      overviewCamY,
      overviewCamZ: 0.42,
      spotX: 0,
      spotZ,
      spotScale,
      spotCamY,
      spotCamZ: 0.78,
      lookAtZFactor: 0.04,
    };
  }

  // Desktop (>= 1024px): smooth adaptation for narrower laptops (1024x768, 1280x800) vs wide screens (1440+, 1920+)
  const compact = THREE.MathUtils.clamp((1.65 - aspect) / 0.45, 0, 1);

  const overviewScale = THREE.MathUtils.lerp(0.76, 0.72, compact);
  const overviewCamY = THREE.MathUtils.lerp(8.15, 8.65, compact);
  const overviewZ = -0.26;

  const spotScale = THREE.MathUtils.lerp(1.24, 1.06, compact);
  // Keep active bowl dead-center horizontally: worldX = spotX - DISH_RADIUS * spotScale ≈ +0.05
  const spotX = DISH_RADIUS * spotScale + 0.05;
  const spotCamY = THREE.MathUtils.lerp(6.3, 7.25, compact);

  return {
    isStacked: false,
    overviewX: 0,
    overviewZ,
    overviewScale,
    overviewCamY,
    overviewCamZ: 0.48,
    spotX,
    spotZ: 0,
    spotScale,
    spotCamY,
    spotCamZ: 0.62,
    lookAtZFactor: 0,
  };
}

const GLAZE_COLORS: Record<
  Dish['bowlGlaze'],
  { color: string; rim: string; roughness: number }
> = {
  obsidian: { color: '#221D1A', rim: '#E5AA4E', roughness: 0.3 },
  celadon: { color: '#1F4F44', rim: '#ECC06A', roughness: 0.25 },
  sandstone: { color: '#332820', rim: '#E5AA4E', roughness: 0.34 },
  terracotta: { color: '#992A20', rim: '#F2C068', roughness: 0.28 },
};

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function DishBowl3D({
  dish,
  index,
  position,
  isActive,
  isHovered,
  spotlightBlend,
  onSelect,
  onHover,
}: {
  dish: Dish;
  index: number;
  position: [number, number, number];
  isActive: boolean;
  isHovered: boolean;
  spotlightBlend: MutableRefObject<number>;
  onSelect: (idx: number) => void;
  onHover: (idx: number | null) => void;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const haloRef = useRef<THREE.Mesh | null>(null);
  const ringInnerRef = useRef<THREE.Mesh | null>(null);
  const ringOuterRef = useRef<THREE.Mesh | null>(null);
  const foodTexture = useSafeTexture(dish.imageTop, true, 0.72);
  const glaze = GLAZE_COLORS[dish.bowlGlaze];

  const bowlGeo = useMemo(() => {
    const points = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.52, 0.0),
      new THREE.Vector2(0.64, 0.06),
      new THREE.Vector2(0.7, 0.17),
      new THREE.Vector2(0.71, 0.21),
      new THREE.Vector2(0.675, 0.21),
      new THREE.Vector2(0.63, 0.14),
      new THREE.Vector2(0.0, 0.13),
    ];
    return new THREE.LatheGeometry(points, 48);
  }, []);

  useEffect(() => {
    return () => {
      bowlGeo.dispose();
    };
  }, [bowlGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeFocused = isActive && spotlightBlend.current > 0.45;
    const highlighted = activeFocused || isHovered;

    if (groupRef.current) {
      const targetY = activeFocused ? 0.14 : isHovered ? 0.15 : 0.115;
      const targetScale = activeFocused ? 1.15 : isHovered ? 1.07 : 0.94;
      groupRef.current.position.y = damp(groupRef.current.position.y, targetY, 10, dt);
      const nextS = damp(groupRef.current.scale.x, targetScale, 10, dt);
      groupRef.current.scale.setScalar(nextS);
    }

    const t = state.clock.elapsedTime;
    if (haloRef.current) {
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = damp(mat.opacity, activeFocused ? 0.26 : isHovered ? 0.16 : 0, 9, dt);
    }
    if (ringInnerRef.current) {
      const mat = ringInnerRef.current.material as THREE.MeshBasicMaterial;
      const pulse = 1.0 + Math.sin(t * 2.4) * 0.025;
      ringInnerRef.current.scale.setScalar(pulse);
      mat.opacity = damp(mat.opacity, highlighted ? 0.92 : 0.0, 10, dt);
    }
    if (ringOuterRef.current) {
      const mat = ringOuterRef.current.material as THREE.MeshBasicMaterial;
      const cycle = (t * 0.48) % 1;
      ringOuterRef.current.scale.setScalar(1.0 + cycle * 0.24);
      const targetOp = activeFocused ? (1 - cycle) * 0.62 : isHovered ? 0.36 : 0;
      mat.opacity = damp(mat.opacity, targetOp, 10, dt);
    }
  });

  const ringColor = '#D93B2B';
  const accentColor = dish.atmosphereHex?.accent ?? '#F5B041';

  useLayoutEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(0, 0.115, 0);
      groupRef.current.scale.setScalar(0.94);
    }
  }, []);

  return (
    <group position={[position[0], 0, position[2]]}>
      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(index);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
      >
        {/* Crisp Grounded Contact Shadow Pad */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.03, -0.005, 0.035]}>
          <circleGeometry args={[0.76, 48]} />
          <meshBasicMaterial color="#3A200E" transparent opacity={0.28} depthWrite={false} />
        </mesh>

        {/* Soft Glowing Vermilion Spotlight Halo Disc */}
        <mesh ref={haloRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
          <ringGeometry args={[0.69, 0.86, 64]} />
          <meshBasicMaterial color={ringColor} transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Crisp Inner Concentric Spotlight Ring */}
        <mesh ref={ringInnerRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
          <ringGeometry args={[0.735, 0.77, 64]} />
          <meshBasicMaterial color={ringColor} transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Expanding Outer Golden-Crimson Pulse Ring */}
        <mesh ref={ringOuterRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
          <ringGeometry args={[0.79, 0.818, 64]} />
          <meshBasicMaterial color={accentColor} transparent opacity={0} depthWrite={false} />
        </mesh>

        {/* Sculpted Thin-Walled Ceramic Bowl */}
        <mesh geometry={bowlGeo}>
          <meshStandardMaterial
            color={glaze.color}
            roughness={glaze.roughness}
            metalness={0.14}
          />
        </mesh>

        {/* Delicate Brushed-Gold Hairline Rim */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.212, 0]}>
          <ringGeometry args={[0.678, 0.708, 56]} />
          <meshStandardMaterial color={glaze.rim} metalness={0.86} roughness={0.22} />
        </mesh>

        {/* Seamless Edge-to-Edge Luminous High-Res Culinary Dish Surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.196, 0]}>
          <circleGeometry args={[0.68, 56]} />
          <meshStandardMaterial
            map={foodTexture}
            emissiveMap={foodTexture}
            emissive="#FFF6E8"
            emissiveIntensity={0.09}
            roughness={0.34}
            metalness={0.02}
          />
        </mesh>
      </group>
    </group>
  );
}

function ActiveDishSteam({
  position,
  spotlightBlend,
  paused,
}: {
  position: [number, number, number];
  spotlightBlend: MutableRefObject<number>;
  paused: boolean;
}) {
  const matRefs = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const uniformsA = useMemo(
    () => ({
      uTime: { value: 0 },
      uTint: { value: new THREE.Color('#FFFBF5') },
      uOpacity: { value: 0.0 },
    }),
    []
  );
  const uniformsB = useMemo(
    () => ({
      uTime: { value: 2.1 },
      uTint: { value: new THREE.Color('#F5EAD8') },
      uOpacity: { value: 0.0 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (paused) return;
    const dt = Math.min(delta, 0.05);
    const targetOp = spotlightBlend.current > 0.55 ? 0.18 : 0.04;
    matRefs.current.forEach((m) => {
      if (!m) return;
      m.uniforms.uTime.value += dt;
      m.uniforms.uOpacity.value = damp(m.uniforms.uOpacity.value, targetOp, 4, dt);
    });
  });

  return (
    <group position={[position[0], 0.88, position[2]]}>
      {[0, Math.PI / 3, -Math.PI / 3].map((rotY, i) => (
        <mesh key={i} rotation={[0, rotY, 0]}>
          <planeGeometry args={[1.0, 1.35]} />
          <shaderMaterial
            ref={(el) => {
              matRefs.current[i] = el;
            }}
            vertexShader={steamWispsVertex}
            fragmentShader={steamWispsFragment}
            uniforms={i % 2 === 0 ? uniformsA : uniformsB}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

interface HeroTurntableSceneProps {
  scrollRef: MutableRefObject<HeroScrollRefState>;
  hoveredIndex: number | null;
  onSelectDish: (index: number) => void;
  onHoverDish: (index: number | null) => void;
}

export function HeroTurntableScene({
  scrollRef,
  hoveredIndex,
  onSelectDish,
  onHoverDish,
}: HeroTurntableSceneProps) {
  const activeHeroIndex = useRestaurantStore((s) => s.activeHeroIndex);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);
  const tier = useRestaurantStore((s) => s.graphicsTier);

  const turntableGroupRef = useRef<THREE.Group | null>(null);
  const rootStageRef = useRef<THREE.Group | null>(null);
  const currentAngleRef = useRef(0);
  const smoothBlendRef = useRef(0);

  const { size, camera } = useThree();
  const rig = useMemo(
    () => computeResponsiveHeroRig(size.width, size.height),
    [size.width, size.height]
  );

  // Context-safe textures owned strictly by THIS <Canvas> — NEVER stale across contexts!
  const hinokiTex = useWalnutTexture();
  const rimScriptTex = useRimScriptTexture(BRAND.heroRimScript);

  const dishPositions = useMemo<[number, number, number][]>(() => {
    const total = HERO_DISHES.length;
    return HERO_DISHES.map((_, i) => {
      const angle = Math.PI + (i / total) * Math.PI * 2;
      return [Math.cos(angle) * DISH_RADIUS, 0, Math.sin(angle) * DISH_RADIUS];
    });
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const {
      progress,
      manualSpotlight,
      useManualAngle,
      manualDishIndex,
      pointerX,
      pointerY,
    } = scrollRef.current;

    const detent = computeDetentedHeroState(progress, HERO_DISHES.length);
    const rawTarget = manualSpotlight ? 1 : detent.spotlightTarget;
    smoothBlendRef.current = damp(smoothBlendRef.current, rawTarget, 9, dt);
    const b = 1 - Math.pow(1 - smoothBlendRef.current, 3);

    const stepAngle = (Math.PI * 2) / HERO_DISHES.length;
    const stackedOffset = rig.isStacked ? -Math.PI / 2 : 0;
    const targetPlateIndex = useManualAngle ? manualDishIndex : detent.plateIndex;
    const targetRotation = targetPlateIndex * stepAngle + stackedOffset;

    let diff = targetRotation - currentAngleRef.current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    currentAngleRef.current += diff * (1 - Math.exp(-11 * dt));

    if (turntableGroupRef.current) {
      const overviewDrift =
        !motionPaused && b < 0.12 && hoveredIndex === null
          ? Math.sin(state.clock.elapsedTime * 0.4) * 0.09
          : 0;
      turntableGroupRef.current.rotation.y = currentAngleRef.current + overviewDrift;
    }

    if (rootStageRef.current) {
      const targetX = THREE.MathUtils.lerp(rig.overviewX, rig.spotX, b);
      const targetZ = THREE.MathUtils.lerp(rig.overviewZ, rig.spotZ, b);
      const targetScale = THREE.MathUtils.lerp(rig.overviewScale, rig.spotScale, b);
      const parallaxX = motionPaused || rig.isStacked ? 0 : pointerX * 0.025;

      rootStageRef.current.position.x = damp(
        rootStageRef.current.position.x,
        targetX + parallaxX,
        9.5,
        dt
      );
      rootStageRef.current.position.z = damp(rootStageRef.current.position.z, targetZ, 9.5, dt);
      const nextScale = damp(rootStageRef.current.scale.x, targetScale, 9.5, dt);
      rootStageRef.current.scale.setScalar(nextScale);

      const targetTiltX =
        (motionPaused || rig.isStacked ? 0 : pointerY * 0.015) + b * (rig.isStacked ? 0.018 : 0.024);
      rootStageRef.current.rotation.x = damp(
        rootStageRef.current.rotation.x,
        targetTiltX,
        8,
        dt
      );
    }

    const camY = THREE.MathUtils.lerp(rig.overviewCamY, rig.spotCamY, b);
    const camZ = THREE.MathUtils.lerp(rig.overviewCamZ, rig.spotCamZ, b);
    state.camera.position.y = damp(state.camera.position.y, camY, 9, dt);
    state.camera.position.z = damp(state.camera.position.z, camZ, 9, dt);
    state.camera.lookAt(0, 0, rig.lookAtZFactor * b);
  });

  // Snap initial pose on first paint so portrait mobile & wide desktop BOTH start 100% unclipped on frame 0!
  useLayoutEffect(() => {
    if (rootStageRef.current) {
      rootStageRef.current.position.set(rig.overviewX, 0, rig.overviewZ);
      rootStageRef.current.scale.setScalar(rig.overviewScale);
    }
    camera.position.set(0, rig.overviewCamY, rig.overviewCamZ);
    camera.lookAt(0, 0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeDishPos = dishPositions[activeHeroIndex] ?? dishPositions[0];

  return (
    <>
      <ambientLight intensity={1.24} color="#FFFDF9" />
      <directionalLight position={[4, 10, 4]} intensity={1.7} color="#FFF4E2" />
      <spotLight
        position={[-1, 8, 3]}
        angle={0.58}
        penumbra={0.82}
        intensity={1.7}
        color="#FFF9EE"
      />
      <pointLight position={[-4.5, 3, -2]} intensity={0.8} color="#F5B041" />

      <group ref={rootStageRef}>
        {/* Soft Platter Drop Shadow Disc */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.08, -0.14, 0.14]}>
          <circleGeometry args={[2.92, 64]} />
          <meshBasicMaterial color="#180509" transparent opacity={0.42} depthWrite={false} />
        </mesh>

        <group ref={turntableGroupRef}>
          {/* Sculpted Luminous Champagne Hinoki Oak Lazy Susan Platter */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[PLATTER_RADIUS, 2.72, 0.22, 80]} />
            <meshStandardMaterial map={hinokiTex} roughness={0.42} metalness={0.04} />
          </mesh>

          {/* Warm Brushed-Brass Beveled Outer Rim */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.085, 0]}>
            <torusGeometry args={[PLATTER_RADIUS, 0.042, 16, 96]} />
            <meshStandardMaterial color="#DF9F46" metalness={0.86} roughness={0.22} />
          </mesh>

          {/* Subtle Dark-Bronze Engraved Rim Typography */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.114, 0]}>
            <circleGeometry args={[2.68, 72]} />
            <meshBasicMaterial map={rimScriptTex} transparent opacity={0.9} depthWrite={false} />
          </mesh>

          {/* 6 Interactive 3D Ceramic Dish Bowls */}
          {HERO_DISHES.map((dish, idx) => (
            <DishBowl3D
              key={dish.id}
              dish={dish}
              index={idx}
              position={dishPositions[idx]}
              isActive={idx === activeHeroIndex}
              isHovered={idx === hoveredIndex}
              spotlightBlend={smoothBlendRef}
              onSelect={onSelectDish}
              onHover={onHoverDish}
            />
          ))}

          {/* Volumetric GLSL Steam rising off the active bowl */}
          {tier !== 'minimal' && (
            <ActiveDishSteam
              position={activeDishPos}
              spotlightBlend={smoothBlendRef}
              paused={motionPaused}
            />
          )}
        </group>
      </group>
    </>
  );
}

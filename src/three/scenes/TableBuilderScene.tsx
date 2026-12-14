import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DISHES } from '../../data/dishes';
import { useRestaurantStore } from '../../store/useRestaurantStore';
import { useDiningTableTexture, useSafeTexture } from '../utils/textures';
import {
  BOWL_OUTER_RADIUS,
  computeTableSlot,
  expandTablePlates,
  TABLE_OUTER_RADIUS,
  type PlatedInstance,
  type TableSlot,
} from '../utils/tableSlots';
import type { Dish } from '../../types/restaurant';

// Luminous sunlit artisanal porcelain & ceramic glazes so dishes pop brightly on warm oak
const GLAZE_HEX: Record<Dish['bowlGlaze'], { color: string; rim: string }> = {
  obsidian: { color: '#F3ECE0', rim: '#C99546' },
  celadon: { color: '#7EA896', rim: '#E2B35E' },
  sandstone: { color: '#EFE4D2', rim: '#D49A42' },
  terracotta: { color: '#B84A39', rim: '#E5B05A' },
};

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function PlatedTableBowl({
  plate,
  dish,
  slot,
  slotOrder,
  bowlGeo,
  isSelected,
  isInFlight,
  landedAt,
  onSelect,
}: {
  plate: PlatedInstance;
  dish: Dish;
  slot: TableSlot;
  slotOrder: number;
  bowlGeo: THREE.LatheGeometry;
  isSelected: boolean;
  isInFlight: boolean;
  landedAt?: number;
  onSelect: () => void;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const haloRef = useRef<THREE.Mesh | null>(null);
  const rippleRef = useRef<THREE.Mesh | null>(null);
  const wasInFlightRef = useRef(isInFlight);
  const rippleProgressRef = useRef(1); // 0 -> 1 expanding golden touchdown ripple
  const settleProgressRef = useRef(1); // 0 -> 1 soft cushioned landing settle

  // If this bowl starts mounted without an active flight (e.g. initial hydrated spread),
  // glide in softly in a staggered drop; if it arrives via FlyingDishOverlay, snap cleanly onto slot!
  const introRef = useRef(isInFlight ? 1 : -Math.min(slotOrder, 9) * 0.06);
  const [hovered, setHovered] = useState(false);

  // Tight 0.66 food crop removes the dark photo bezel so bright, appetizing dish content fills the bowl!
  const foodTex = useSafeTexture(dish.imageTop, true, 0.66);
  const glaze = GLAZE_HEX[dish.bowlGlaze];

  // Slight organic flat-spin rotation per copy (applied around Z before X-tilt!)
  const naturalSpin = useMemo(
    () => (plate.copyIndex * 0.85) % (Math.PI * 2),
    [plate.copyIndex]
  );

  // Detect seamless touchdown handoff from FlyingDishOverlay -> trigger golden ripple + settle!
  useEffect(() => {
    if (wasInFlightRef.current && !isInFlight) {
      if (groupRef.current) {
        groupRef.current.position.set(slot.x, 0.145, slot.z);
        groupRef.current.scale.setScalar(slot.scale * 1.04);
      }
      introRef.current = 1;
      rippleProgressRef.current = 0;
      settleProgressRef.current = 0;
    }
    wasInFlightRef.current = isInFlight;
  }, [isInFlight, landedAt, slot.x, slot.z, slot.scale]);

  // Reset cursor if bowl unmounts while hovered
  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  // Initialize transform ONCE — never overwritten by React re-renders!
  useLayoutEffect(() => {
    if (!groupRef.current) return;
    if (isInFlight) {
      groupRef.current.position.set(slot.x, 0.118, slot.z);
      groupRef.current.scale.setScalar(slot.scale);
    } else {
      groupRef.current.position.set(slot.x * 1.25, 0.65, slot.z * 1.25);
      groupRef.current.scale.setScalar(slot.scale * 0.62);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current) return;

    // While FlyingDishOverlay owns this plate in mid-air, keep the 3D bowl pre-positioned silently
    if (isInFlight) {
      groupRef.current.position.set(slot.x, 0.118, slot.z);
      groupRef.current.scale.setScalar(slot.scale);
      return;
    }

    if (introRef.current < 1) {
      introRef.current = Math.min(1, introRef.current + dt * 2.4);
      const t = Math.max(0, introRef.current);
      const ease = 1 - Math.pow(1 - t, 3);
      groupRef.current.position.x = THREE.MathUtils.lerp(slot.x * 1.25, slot.x, ease);
      groupRef.current.position.z = THREE.MathUtils.lerp(slot.z * 1.25, slot.z, ease);
      groupRef.current.position.y = THREE.MathUtils.lerp(0.65, 0.118, ease);
      groupRef.current.scale.setScalar(THREE.MathUtils.lerp(slot.scale * 0.62, slot.scale, ease));
    } else {
      let settleY = 0;
      let settleScale = 1;
      if (settleProgressRef.current < 1) {
        settleProgressRef.current = Math.min(1, settleProgressRef.current + dt * 3.8);
        const s = settleProgressRef.current;
        // Soft damped cushion bounce on wood tabletop
        const wave = Math.sin(s * Math.PI) * (1 - s);
        settleY = wave * 0.06;
        settleScale = 1 + wave * 0.08;
      }

      // Smooth exponential gliding as other plates are added or removed
      groupRef.current.position.x = damp(groupRef.current.position.x, slot.x, 9, dt);
      groupRef.current.position.z = damp(groupRef.current.position.z, slot.z, 9, dt);
      const targetY = (isSelected ? 0.16 : hovered ? 0.14 : 0.118) + settleY;
      groupRef.current.position.y = damp(groupRef.current.position.y, targetY, 12, dt);

      const targetScale =
        slot.scale * (isSelected ? 1.07 : hovered ? 1.04 : 1.0) * settleScale;
      const nextS = damp(groupRef.current.scale.x, targetScale, 12, dt);
      groupRef.current.scale.setScalar(nextS);
    }

    if (haloRef.current) {
      const mat = haloRef.current.material as THREE.MeshBasicMaterial;
      const pulse = 0.68 + Math.sin(state.clock.elapsedTime * 2.8) * 0.22;
      const targetOpacity = isSelected ? pulse : hovered ? 0.52 : 0;
      mat.opacity = damp(mat.opacity, targetOpacity, 10, dt);
    }

    if (rippleRef.current) {
      const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
      if (rippleProgressRef.current < 1) {
        rippleProgressRef.current = Math.min(1, rippleProgressRef.current + dt * 1.9);
        const r = rippleProgressRef.current;
        const easeR = 1 - Math.pow(1 - r, 2);
        const sc = 1 + easeR * 0.58;
        rippleRef.current.scale.set(sc, sc, 1);
        mat.opacity = (1 - r) * 0.72;
      } else {
        mat.opacity = 0;
      }
    }
  });

  return (
    <group
      ref={groupRef}
      visible={!isInFlight}
      onClick={(e) => {
        if (isInFlight) return;
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        if (isInFlight) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Crisp Baked Contact Shadow Pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.028, -0.006, 0.028]}>
        <circleGeometry args={[BOWL_OUTER_RADIUS + 0.045, 44]} />
        <meshBasicMaterial color="#3A2410" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* Expanding Warm-Gold Touchdown Ripple Ring */}
      <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[BOWL_OUTER_RADIUS + 0.01, BOWL_OUTER_RADIUS + 0.055, 56]} />
        <meshBasicMaterial color="#D9821E" transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Thin Crisp Claret / Gold Hover & Selection Halo */}
      <mesh ref={haloRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[BOWL_OUTER_RADIUS + 0.014, BOWL_OUTER_RADIUS + 0.048, 56]} />
        <meshBasicMaterial
          color={isSelected ? '#8E2430' : '#D9821E'}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Sculpted Thin-Walled Artisanal Porcelain Vessel */}
      <mesh geometry={bowlGeo}>
        <meshStandardMaterial color={glaze.color} roughness={0.28} metalness={0.08} />
      </mesh>

      {/* Delicate Brushed-Gold Rim */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.172, 0]}>
        <ringGeometry args={[BOWL_OUTER_RADIUS - 0.026, BOWL_OUTER_RADIUS - 0.002, 48]} />
        <meshStandardMaterial color={glaze.rim} metalness={0.82} roughness={0.24} />
      </mesh>

      {/*
        Seamless Edge-to-Edge High-Res Culinary Dish Surface
        IMPORTANT: Rotate around Z ([-PI/2, 0, naturalSpin]), NOT Y, in default XYZ Euler order
        so every duplicate bowl stays 100% flat & upright facing the camera!
      */}
      <mesh rotation={[-Math.PI / 2, 0, naturalSpin]} position={[0, 0.16, 0]}>
        <circleGeometry args={[BOWL_OUTER_RADIUS - 0.024, 48]} />
        <meshStandardMaterial
          map={foodTex}
          emissive="#FFF7EB"
          emissiveMap={foodTex}
          emissiveIntensity={0.34}
          roughness={0.44}
          metalness={0.0}
        />
      </mesh>
    </group>
  );
}

interface TableBuilderSceneProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

export function TableBuilderScene({ pointerRef }: TableBuilderSceneProps) {
  const tableItems = useRestaurantStore((s) => s.tableItems);
  const selectedPlateDishId = useRestaurantStore((s) => s.selectedPlateDishId);
  const setSelectedPlateDishId = useRestaurantStore((s) => s.setSelectedPlateDishId);
  const pendingFlightKeys = useRestaurantStore((s) => s.pendingFlightKeys);
  const recentlyLandedKeys = useRestaurantStore((s) => s.recentlyLandedKeys);
  const motionPaused = useRestaurantStore((s) => s.motionPaused);

  const tableGroupRef = useRef<THREE.Group | null>(null);
  const tableTex = useDiningTableTexture();

  // Single shared thin-walled stoneware profile scaled to BOWL_OUTER_RADIUS (0.54)
  const sharedBowlGeo = useMemo(() => {
    const r = BOWL_OUTER_RADIUS;
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(r * 0.74, 0.0),
      new THREE.Vector2(r * 0.91, 0.052),
      new THREE.Vector2(r * 0.985, 0.138),
      new THREE.Vector2(r, 0.17),
      new THREE.Vector2(r * 0.945, 0.17),
      new THREE.Vector2(r * 0.89, 0.11),
      new THREE.Vector2(0.0, 0.1),
    ];
    return new THREE.LatheGeometry(pts, 44);
  }, []);

  useEffect(() => {
    return () => {
      sharedBowlGeo.dispose();
    };
  }, [sharedBowlGeo]);

  // Expand EVERY quantity unit into its own physical 3D bowl instance (up to 12 plates!)
  const platedInstances = useMemo(() => expandTablePlates(tableItems), [tableItems]);

  // Gentle interactive tilt following pointer — zero auto-spin, stays comfortably inside viewport
  useFrame((_, delta) => {
    if (!tableGroupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const targetRx = motionPaused ? 0 : pointerRef.current.y * 0.032;
    const targetRz = motionPaused ? 0 : -pointerRef.current.x * 0.032;
    tableGroupRef.current.rotation.x = damp(tableGroupRef.current.rotation.x, targetRx, 6, dt);
    tableGroupRef.current.rotation.z = damp(tableGroupRef.current.rotation.z, targetRz, 6, dt);
  });

  return (
    <>
      {/* Bright Sunlit Editorial Studio Overhead Lighting */}
      <ambientLight intensity={1.55} color="#FFFDF9" />
      <hemisphereLight args={['#FFFDF8', '#EBD9BC', 0.65]} />
      <directionalLight position={[2.5, 11, 2.5]} intensity={1.75} color="#FFF6E8" />
      <pointLight position={[-4, 6, -2]} intensity={0.55} color="#FFE0A6" />

      <group ref={tableGroupRef} onClick={() => setSelectedPlateDishId(null)}>
        {/* Crisp Soft Round Table Drop Shadow (fits cleanly inside frustum with zero clipping!) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.05, -0.13, 0.09]}>
          <circleGeometry args={[TABLE_OUTER_RADIUS + 0.11, 64]} />
          <meshBasicMaterial color="#3A2512" transparent opacity={0.17} depthWrite={false} />
        </mesh>

        {/* Rich Dark-Walnut Dining Table Base */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[TABLE_OUTER_RADIUS, TABLE_OUTER_RADIUS - 0.06, 0.19, 80]} />
          <meshStandardMaterial color="#3F2717" roughness={0.5} metalness={0.06} />
        </mesh>

        {/* Undistorted 1:1 Honed Champagne-Oak & Walnut-Rimmed Tabletop Surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.098, 0]}>
          <circleGeometry args={[TABLE_OUTER_RADIUS - 0.015, 80]} />
          <meshStandardMaterial map={tableTex} roughness={0.44} metalness={0.04} />
        </mesh>

        {/* Outer Brushed-Brass Accent Collar */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.082, 0]}>
          <torusGeometry args={[TABLE_OUTER_RADIUS, 0.026, 16, 96]} />
          <meshStandardMaterial color="#D99B43" metalness={0.86} roughness={0.25} />
        </mesh>

        {/* Collision-Free Dynamic Multi-Quantity 3D Plated Bowls */}
        {platedInstances.map((plate, idx) => {
          const dish = DISHES.find((d) => d.id === plate.dishId);
          if (!dish) return null;
          const slot = computeTableSlot(idx, platedInstances.length);
          const isInFlight = Boolean(pendingFlightKeys[plate.instanceKey]);
          return (
            <PlatedTableBowl
              key={plate.instanceKey}
              plate={plate}
              dish={dish}
              slot={slot}
              slotOrder={idx}
              bowlGeo={sharedBowlGeo}
              isSelected={selectedPlateDishId === plate.dishId}
              isInFlight={isInFlight}
              landedAt={recentlyLandedKeys[plate.instanceKey]}
              onSelect={() =>
                setSelectedPlateDishId(
                  selectedPlateDishId === plate.dishId ? null : plate.dishId
                )
              }
            />
          );
        })}
      </group>
    </>
  );
}

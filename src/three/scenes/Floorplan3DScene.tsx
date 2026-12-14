import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  CheckCircle2,
  Compass,
  Eye,
  Flame,
  RotateCcw,
  Sparkles,
  Users,
  Wine,
} from 'lucide-react';
import { FLOORPLAN_TABLES } from '../../data/spaces';
import type { FloorTableNode } from '../../types/restaurant';

type ZoneFilter = 'all' | FloorTableNode['zoneId'];
type CameraMode = 'orbit' | 'top';

const ZONE_META: Record<
  ZoneFilter,
  {
    label: string;
    short: string;
    cameraPos: [number, number, number];
    target: [number, number, number];
  }
> = {
  all: {
    label: 'All Sanctuaries',
    short: 'All',
    cameraPos: [0, 8.2, 8.6],
    target: [0, 0.2, 0.45],
  },
  'main-hearth': {
    label: 'Main Hearth',
    short: 'Main Hearth',
    cameraPos: [-3.2, 6.2, 5.2],
    target: [-1.4, 0.2, 0.8],
  },
  'chefs-counter': {
    label: "Chef's Counter",
    short: "Chef's Counter",
    cameraPos: [0, 4.8, 3.2],
    target: [0, 0.4, -2.5],
  },
  'jade-bar': {
    label: 'The Jade Bar',
    short: 'Jade Bar',
    cameraPos: [5.4, 5.2, 4.6],
    target: [2.5, 0.3, 0.5],
  },
  'private-vault': {
    label: 'Private Vault',
    short: 'Private Vault',
    cameraPos: [3.2, 5.4, 7.6],
    target: [1.4, 0.3, 3.2],
  },
};

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/** Build architectural floor canvas (context-independent bitmap for StrictMode safety) */
function buildArchitecturalFloorCanvas(): HTMLCanvasElement {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Warm honed travertine limestone base
  ctx.fillStyle = '#EFE6D8';
  ctx.fillRect(0, 0, size, size);

  // Subtle warm herringbone / plank grid lines
  ctx.strokeStyle = 'rgba(138, 108, 76, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= size; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Zone Flooring Inlays (matching exact 3D world coords: X ∈ [-4.8, 4.8], Z ∈ [-4.2, 4.8])
  const toX = (wx: number) => ((wx + 4.8) / 9.6) * size;
  const toY = (wz: number) => ((wz + 4.2) / 9.0) * size;

  // 1. Main Hearth Warm Oak Carpet/Parquet Inlay
  ctx.fillStyle = 'rgba(218, 194, 160, 0.45)';
  ctx.beginPath();
  ctx.roundRect(toX(-3.8), toY(-1.4), toX(0.9) - toX(-3.8), toY(3.1) - toY(-1.4), 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 128, 62, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 2. Jade Bar Smoked-Emerald Terrazzo Zone
  ctx.fillStyle = 'rgba(27, 94, 75, 0.12)';
  ctx.beginPath();
  ctx.roundRect(toX(1.35), toY(-1.4), toX(4.3) - toX(1.35), toY(2.35) - toY(-1.4), 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(27, 94, 75, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 3. Private Vault Claret-Trimmed Carpet Zone
  ctx.fillStyle = 'rgba(142, 36, 48, 0.08)';
  ctx.beginPath();
  ctx.roundRect(toX(-0.4), toY(2.55), toX(3.8) - toX(-0.4), toY(4.3) - toY(2.55), 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(142, 36, 48, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crisp Architectural Floor Plan Zone Labels
  ctx.textAlign = 'center';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(142, 36, 48, 0.58)';
  ctx.fillText("CHEF'S COUNTER  •  OPEN WOK HEARTH", toX(0), toY(-1.72));

  ctx.fillStyle = 'rgba(92, 62, 34, 0.56)';
  ctx.fillText('MAIN HEARTH', toX(-1.45), toY(2.85));

  ctx.fillStyle = 'rgba(27, 94, 75, 0.68)';
  ctx.fillText('THE JADE BAR', toX(2.4), toY(2.12));

  ctx.fillStyle = 'rgba(142, 36, 48, 0.68)';
  ctx.fillText('PRIVATE VAULT', toX(1.4), toY(4.12));

  return canvas;
}

/** StrictMode-safe procedural bright architectural floor texture */
function useArchitecturalFloorTexture(): THREE.CanvasTexture {
  const [texture, setTexture] = useState<THREE.CanvasTexture>(() => {
    const tex = new THREE.CanvasTexture(buildArchitecturalFloorCanvas());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  });

  useEffect(() => {
    const fresh = new THREE.CanvasTexture(buildArchitecturalFloorCanvas());
    fresh.colorSpace = THREE.SRGBColorSpace;
    fresh.anisotropy = 8;
    fresh.needsUpdate = true;
    setTexture((prev) => {
      prev.dispose();
      return fresh;
    });
    return () => fresh.dispose();
  }, []);

  return texture;
}

function buildTableBadgeCanvas(
  code: string,
  state: 'selected' | 'available' | 'reserved'
): HTMLCanvasElement {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const bg =
    state === 'selected'
      ? '#8E2430'
      : state === 'available'
        ? '#FFFDF9'
        : '#D5CEC4';
  const ring =
    state === 'selected'
      ? '#FFD180'
      : state === 'available'
        ? '#1B5E4B'
        : '#9A9086';
  const fg =
    state === 'selected'
      ? '#FFFFFF'
      : state === 'available'
        ? '#1C1714'
        : '#6E655D';

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 84, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ring;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 62px "JetBrains Mono", monospace';
  ctx.fillText(code, cx, cy + 4);
  return canvas;
}

/** StrictMode-safe crisp WebGL tabletop code medallion ("M2", "C1", "V1") */
function useTableBadgeTexture(
  code: string,
  state: 'selected' | 'available' | 'reserved'
): THREE.CanvasTexture {
  const [texture, setTexture] = useState<THREE.CanvasTexture>(() => {
    const tex = new THREE.CanvasTexture(buildTableBadgeCanvas(code, state));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });

  useEffect(() => {
    const fresh = new THREE.CanvasTexture(buildTableBadgeCanvas(code, state));
    fresh.colorSpace = THREE.SRGBColorSpace;
    fresh.anisotropy = 4;
    fresh.needsUpdate = true;
    setTexture((prev) => {
      prev.dispose();
      return fresh;
    });
    return () => fresh.dispose();
  }, [code, state]);

  return texture;
}

/** Mini sculpted architectural dining chair (cushion + curved wood backrest + tapered legs) */
function MiniChair({
  position,
  rotationY,
  accentColor,
}: {
  position: [number, number, number];
  rotationY: number;
  accentColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Upholstered Seat Cushion */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.15, 0.14, 0.06, 18]} />
        <meshStandardMaterial color={accentColor} roughness={0.62} />
      </mesh>
      {/* Curved Backrest */}
      <mesh position={[0, 0.4, -0.12]}>
        <boxGeometry args={[0.26, 0.22, 0.045]} />
        <meshStandardMaterial color="#4A2F1C" roughness={0.45} />
      </mesh>
      {/* Tapered Pedestal Base */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.04, 0.09, 0.24, 12]} />
        <meshStandardMaterial color="#2C1D13" roughness={0.5} />
      </mesh>
    </group>
  );
}

function TableMeshNode({
  node,
  selected,
  hovered,
  onHover,
  onSelect,
}: {
  node: FloorTableNode;
  selected: boolean;
  hovered: boolean;
  onHover: (code: string | null) => void;
  onSelect: (node: FloorTableNode) => void;
}) {
  const ringRef = useRef<THREE.Mesh | null>(null);
  const badgeRef = useRef<THREE.Mesh | null>(null);

  const badgeState = !node.available ? 'reserved' : selected ? 'selected' : 'available';
  const badgeTex = useTableBadgeTexture(node.code, badgeState);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (ringRef.current) {
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = !node.available
        ? 0.08
        : selected
          ? 0.78 + Math.sin(state.clock.elapsedTime * 3.8) * 0.2
          : hovered
            ? 0.62
            : 0.3;
      mat.opacity = damp(mat.opacity, targetOpacity, 10, dt);
      const pulseScale = selected ? 1 + Math.sin(state.clock.elapsedTime * 3.2) * 0.045 : 1;
      ringRef.current.scale.setScalar(damp(ringRef.current.scale.x, pulseScale, 10, dt));
    }
    if (badgeRef.current) {
      const targetY =
        (node.shape === 'stool' ? 0.56 : 0.55) +
        (selected ? 0.07 + Math.sin(state.clock.elapsedTime * 3) * 0.025 : hovered ? 0.04 : 0);
      badgeRef.current.position.y = damp(badgeRef.current.position.y, targetY, 10, dt);
    }
  });

  const topColor = !node.available
    ? '#B9B0A6'
    : selected
      ? '#8E2430'
      : hovered
        ? '#B84A39'
        : node.zoneId === 'jade-bar'
          ? '#1E5A49'
          : '#6B4428';

  const chairColor = !node.available
    ? '#A69D93'
    : selected
      ? '#A83240'
      : node.zoneId === 'jade-bar'
        ? '#2B6E5B'
        : '#D5BFA0';

  const ringColor = !node.available ? '#9A9086' : selected ? '#8E2430' : '#1B5E4B';
  const radius = node.shape === 'rect' ? 1.25 : node.shape === 'stool' ? 0.34 : 0.68;

  // Compute miniature chair ring positions around round tables
  const roundChairAngles = useMemo(() => {
    if (node.shape !== 'round') return [];
    const count = Math.min(node.seats, 6);
    return Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2 + Math.PI / 4);
  }, [node.shape, node.seats]);

  return (
    <group
      position={node.position}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(node.code);
        document.body.style.cursor = node.available ? 'pointer' : 'not-allowed';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (node.available) onSelect(node);
      }}
    >
      {/* Crisp Floor Selection / Availability Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[radius + 0.04, radius + 0.14, 48]} />
        <meshBasicMaterial color={ringColor} transparent opacity={0.35} depthWrite={false} />
      </mesh>

      {/* Subtle Soft Ground Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.04, 0.012, 0.05]}>
        <circleGeometry args={[radius + 0.04, 36]} />
        <meshBasicMaterial color="#3B291B" transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {node.shape === 'rect' ? (
        <group>
          {/* Private Vault Monolithic Long Walnut Table */}
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[2.15, 0.09, 0.96]} />
            <meshStandardMaterial color={topColor} roughness={0.34} metalness={0.12} />
          </mesh>
          {/* Brass Table Runner Inlay */}
          <mesh position={[0, 0.51, 0]}>
            <boxGeometry args={[1.65, 0.01, 0.24]} />
            <meshStandardMaterial color="#E5AA52" metalness={0.78} roughness={0.28} />
          </mesh>
          {/* Sculpted Double Pedestal */}
          <mesh position={[-0.62, 0.22, 0]}>
            <boxGeometry args={[0.24, 0.44, 0.52]} />
            <meshStandardMaterial color="#3B2416" roughness={0.5} />
          </mesh>
          <mesh position={[0.62, 0.22, 0]}>
            <boxGeometry args={[0.24, 0.44, 0.52]} />
            <meshStandardMaterial color="#3B2416" roughness={0.5} />
          </mesh>
          {/* 8 Sculpted Chairs along Both Sides & Ends */}
          {[-0.68, 0, 0.68].map((cx) => (
            <group key={cx}>
              <MiniChair position={[cx, 0, -0.68]} rotationY={0} accentColor={chairColor} />
              <MiniChair position={[cx, 0, 0.68]} rotationY={Math.PI} accentColor={chairColor} />
            </group>
          ))}
          <MiniChair position={[-1.28, 0, 0]} rotationY={Math.PI / 2} accentColor={chairColor} />
          <MiniChair position={[1.28, 0, 0]} rotationY={-Math.PI / 2} accentColor={chairColor} />
        </group>
      ) : node.shape === 'stool' ? (
        <group>
          {/* Chef's Counter Cushioned Brass Stool */}
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.25, 0.23, 0.08, 28]} />
            <meshStandardMaterial color={topColor} roughness={0.34} metalness={0.16} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.52, 0]}>
            <torusGeometry args={[0.24, 0.014, 10, 28]} />
            <meshStandardMaterial color="#E5AA52" metalness={0.85} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.045, 0.13, 0.46, 18]} />
            <meshStandardMaterial color="#C99546" metalness={0.82} roughness={0.25} />
          </mesh>
        </group>
      ) : (
        <group>
          {/* Round Walnut / Jade Dining Table with Brushed-Brass Rim */}
          <mesh position={[0, 0.46, 0]}>
            <cylinderGeometry args={[0.58, 0.55, 0.08, 40]} />
            <meshStandardMaterial color={topColor} roughness={0.35} metalness={0.12} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.502, 0]}>
            <torusGeometry args={[0.58, 0.016, 12, 40]} />
            <meshStandardMaterial color="#E5AA52" metalness={0.84} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.23, 0]}>
            <cylinderGeometry args={[0.13, 0.25, 0.44, 20]} />
            <meshStandardMaterial color="#3B2416" roughness={0.5} />
          </mesh>
          {/* Sculpted Dining Chairs Around Perimeter (backrests facing outward!) */}
          {roundChairAngles.map((ang) => (
            <MiniChair
              key={ang}
              position={[Math.cos(ang) * 0.78, 0, Math.sin(ang) * 0.78]}
              rotationY={-ang - Math.PI / 2}
              accentColor={chairColor}
            />
          ))}
        </group>
      )}

      {/* Razor-Sharp WebGL Table Code Medallion (M2, C1, J1, V1) */}
      <mesh
        ref={badgeRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, node.shape === 'stool' ? 0.56 : 0.55, 0]}
      >
        <circleGeometry args={[node.shape === 'stool' ? 0.21 : 0.27, 36]} />
        <meshBasicMaterial map={badgeTex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Smoothly glides camera & OrbitControls target whenever user switches sanctuary zone or view mode */
function FloorplanCameraRig({
  zoneFilter,
  cameraMode,
  resetNonce,
}: {
  zoneFilter: ZoneFilter;
  cameraMode: CameraMode;
  resetNonce: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const desiredPosRef = useRef(new THREE.Vector3(...ZONE_META.all.cameraPos));
  const desiredTargetRef = useRef(new THREE.Vector3(...ZONE_META.all.target));
  const glidingRef = useRef(false);

  useEffect(() => {
    const preset = ZONE_META[zoneFilter];
    if (cameraMode === 'top') {
      desiredPosRef.current.set(preset.target[0], 11.4, preset.target[2] + 0.35);
      desiredTargetRef.current.set(preset.target[0], 0, preset.target[2]);
    } else {
      desiredPosRef.current.set(...preset.cameraPos);
      desiredTargetRef.current.set(...preset.target);
    }
    glidingRef.current = true;
  }, [zoneFilter, cameraMode, resetNonce]);

  useFrame((_, delta) => {
    if (!glidingRef.current || !controlsRef.current) return;
    const dt = Math.min(delta, 0.05);
    camera.position.lerp(desiredPosRef.current, 1 - Math.exp(-6.5 * dt));
    controlsRef.current.target.lerp(desiredTargetRef.current, 1 - Math.exp(-6.5 * dt));
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.04 &&
      controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.04
    ) {
      glidingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={4.8}
      maxDistance={13.5}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 2.25}
      onStart={() => {
        glidingRef.current = false;
      }}
    />
  );
}

function ArchitecturalRoomGeometry() {
  const floorTex = useArchitecturalFloorTexture();

  return (
    <group>
      {/* Warm Sunlit Architectural Floor Slab */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.3]}>
        <planeGeometry args={[9.6, 9.0]} />
        <meshStandardMaterial map={floorTex} roughness={0.68} metalness={0.04} />
      </mesh>

      {/* Solid Architectural Plinth Base (dollhouse diorama look!) */}
      <mesh position={[0, -0.14, 0.3]}>
        <boxGeometry args={[9.75, 0.26, 9.15]} />
        <meshStandardMaterial color="#D6C7B2" roughness={0.72} />
      </mesh>

      {/* Subtle Low Perimeter Travertine Half-Walls (West & North Backdrops) */}
      <mesh position={[-4.78, 0.58, 0.3]}>
        <boxGeometry args={[0.18, 1.16, 9.0]} />
        <meshStandardMaterial color="#E5DAC8" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.78, -4.15]}>
        <boxGeometry args={[9.7, 1.56, 0.18]} />
        <meshStandardMaterial color="#3A2519" roughness={0.55} />
      </mesh>

      {/* NORTH SANCTUARY: Open-Flame Wok Kitchen & Chef's Counter Bar */}
      <group position={[0, 0, -3.28]}>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[6.4, 0.96, 0.74]} />
          <meshStandardMaterial color="#2C1D15" roughness={0.42} metalness={0.14} />
        </mesh>
        {/* Honed Cream Stone Countertop */}
        <mesh position={[0, 0.98, 0]}>
          <boxGeometry args={[6.52, 0.07, 0.84]} />
          <meshStandardMaterial color="#F4ECDE" roughness={0.28} metalness={0.05} />
        </mesh>
        {/* Glowing Golden Wok-Fire Hearth Ribbon */}
        <mesh position={[0, 1.16, -0.58]}>
          <boxGeometry args={[5.1, 0.3, 0.14]} />
          <meshStandardMaterial
            color="#F29938"
            emissive="#F29938"
            emissiveIntensity={1.5}
          />
        </mesh>
        {/* Brushed Brass Exhaust Hood */}
        <mesh position={[0, 1.56, -0.45]}>
          <boxGeometry args={[5.4, 0.16, 0.55]} />
          <meshStandardMaterial color="#C99546" metalness={0.82} roughness={0.26} />
        </mesh>
      </group>

      {/* EAST SANCTUARY: Illuminated Smoked-Jade Onyx Bar Monolith */}
      <group position={[3.72, 0, 0.45]}>
        <mesh position={[0, 0.52, 0]}>
          <boxGeometry args={[0.84, 1.04, 3.65]} />
          <meshStandardMaterial
            color="#1B5E4B"
            emissive="#1B5E4B"
            emissiveIntensity={0.42}
            roughness={0.24}
            metalness={0.14}
          />
        </mesh>
        {/* White Marble Bar Top */}
        <mesh position={[0, 1.06, 0]}>
          <boxGeometry args={[0.94, 0.06, 3.75]} />
          <meshStandardMaterial color="#F7F1E5" roughness={0.25} />
        </mesh>
        {/* Gold Back-Bar Bottle Display Wall */}
        <mesh position={[0.78, 0.88, 0]}>
          <boxGeometry args={[0.16, 1.76, 3.4]} />
          <meshStandardMaterial color="#2D2018" roughness={0.45} />
        </mesh>
        {[0.72, 1.15, 1.55].map((shelfY) => (
          <mesh key={shelfY} position={[0.66, shelfY, 0]}>
            <boxGeometry args={[0.16, 0.035, 3.1]} />
            <meshStandardMaterial
              color="#E5AA52"
              emissive="#E5AA52"
              emissiveIntensity={0.45}
              metalness={0.82}
              roughness={0.24}
            />
          </mesh>
        ))}
      </group>

      {/* SOUTH-EAST SANCTUARY: Private Cellar Vault Warm Walnut Timber Louver Screen */}
      <group position={[-0.32, 0, 3.3]}>
        {[-0.65, -0.32, 0, 0.32, 0.65].map((zOff) => (
          <mesh key={zOff} position={[0, 0.72, zOff]}>
            <boxGeometry args={[0.08, 1.44, 0.14]} />
            <meshStandardMaterial color="#5A3923" roughness={0.48} />
          </mesh>
        ))}
        {/* Brass Top Rail */}
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[0.1, 0.05, 1.55]} />
          <meshStandardMaterial color="#D99B43" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

interface Floorplan3DSceneProps {
  selectedTableCode: string | null;
  onSelectTable: (node: FloorTableNode) => void;
  onConfirm?: () => void;
}

export default function Floorplan3DScene({
  selectedTableCode,
  onSelectTable,
  onConfirm,
}: Floorplan3DSceneProps) {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');
  const [cameraMode, setCameraMode] = useState<CameraMode>('orbit');
  const [resetNonce, setResetNonce] = useState(0);

  const cameraConfig = useMemo(
    () => ({ position: ZONE_META.all.cameraPos, fov: 38, near: 0.1, far: 60 }),
    []
  );
  const glConfig = useMemo(
    () => ({
      antialias: true,
      powerPreference: 'high-performance' as const,
      toneMapping: THREE.ACESFilmicToneMapping,
      toneMappingExposure: 1.08,
    }),
    []
  );

  const activeNode =
    FLOORPLAN_TABLES.find((t) => t.code === (hoveredCode ?? selectedTableCode)) ??
    FLOORPLAN_TABLES.find((t) => t.available) ??
    FLOORPLAN_TABLES[0];

  const selectedNode = FLOORPLAN_TABLES.find((t) => t.code === selectedTableCode) ?? null;

  const filteredTables = useMemo(() => {
    if (zoneFilter === 'all') return FLOORPLAN_TABLES;
    return FLOORPLAN_TABLES.filter((t) => t.zoneId === zoneFilter);
  }, [zoneFilter]);

  const availableCount = FLOORPLAN_TABLES.filter((t) => t.available).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] bg-[#FDFBF7]">
      {/* LEFT: Bright Sunlit 3D Architectural Dining Diorama (ZERO HUD obstructing tables!) */}
      <div className="relative h-[300px] sm:h-[420px] lg:h-[540px] w-full bg-[#F3ECE0] border-b lg:border-b-0 lg:border-r border-[#E3D8C7]">
        {/* Clean Floating Top Legend + Camera Mode Controls */}
        <div className="pointer-events-none absolute top-2.5 sm:top-3.5 left-2.5 sm:left-3.5 right-2.5 sm:right-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3.5 rounded-full border border-[#E3D8C7] bg-white/95 px-3 sm:px-4 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-semibold text-[#1C1714] shadow-xs backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-[#1B5E4B]" /> Open ({availableCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-[#8E2430]" /> Selected
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[#786C61]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#B9B0A6]" /> Reserved
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[#E3D8C7] bg-white/95 p-1 shadow-xs backdrop-blur-md">
            <button
              type="button"
              onClick={() => setCameraMode('orbit')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                cameraMode === 'orbit'
                  ? 'bg-[#8E2430] text-white'
                  : 'text-[#574C43] hover:text-[#1C1714]'
              }`}
            >
              <Compass className="h-3 w-3" aria-hidden="true" />
              3D View
            </button>
            <button
              type="button"
              onClick={() => setCameraMode('top')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                cameraMode === 'top'
                  ? 'bg-[#8E2430] text-white'
                  : 'text-[#574C43] hover:text-[#1C1714]'
              }`}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              Top Plan
            </button>
            <button
              type="button"
              onClick={() => {
                setZoneFilter('all');
                setCameraMode('orbit');
                setResetNonce((n) => n + 1);
              }}
              aria-label="Reset camera view"
              title="Reset view"
              className="flex h-6 w-6 items-center justify-center rounded-full text-[#574C43] hover:bg-[#F5EFE4] hover:text-[#8E2430] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Bright Architectural Three.js Canvas */}
        <Canvas
          camera={cameraConfig}
          dpr={[1, 1.75]}
          gl={glConfig}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
          }}
        >
          <color attach="background" args={['#F3ECE0']} />
          <ambientLight intensity={1.3} color="#FFFDF9" />
          <hemisphereLight args={['#FFFDF8', '#E2D0B6', 0.65]} />
          <directionalLight position={[6, 12, 7]} intensity={1.5} color="#FFF4E2" />
          <pointLight position={[0, 2.2, -3.4]} intensity={2.2} distance={8} color="#FFAD54" />
          <pointLight position={[3.6, 2.0, 0.5]} intensity={1.4} distance={7} color="#5BBF9F" />

          <FloorplanCameraRig
            zoneFilter={zoneFilter}
            cameraMode={cameraMode}
            resetNonce={resetNonce}
          />

          <ArchitecturalRoomGeometry />

          {FLOORPLAN_TABLES.map((node) => (
            <TableMeshNode
              key={node.code}
              node={node}
              selected={selectedTableCode === node.code}
              hovered={hoveredCode === node.code}
              onHover={setHoveredCode}
              onSelect={onSelectTable}
            />
          ))}
        </Canvas>

        {/* Minimal Unobtrusive Bottom Orbit Cue (never wraps!) */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[92%]">
          <span className="inline-block whitespace-nowrap rounded-full border border-[#E3D8C7] bg-white/92 px-3.5 py-1 text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#574C43] shadow-xs backdrop-blur-sm">
            Drag to orbit · Tap any seat
          </span>
        </div>
      </div>

      {/* RIGHT: Crisp White Architectural Seat Concierge Panel */}
      <div className="flex flex-col justify-between bg-white p-5 sm:p-6 lg:h-[540px]">
        <div className="space-y-4 overflow-y-auto pr-1 flex-1 min-h-0">
          {/* Interactive Sanctuary Zone Camera Switcher */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8E2430] mb-2">
              Jump To Sanctuary
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(ZONE_META) as ZoneFilter[]).map((zKey) => {
                const active = zoneFilter === zKey;
                return (
                  <button
                    key={zKey}
                    type="button"
                    onClick={() => setZoneFilter(zKey)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#8E2430] text-white shadow-xs'
                        : 'bg-[#F5EFE4] text-[#574C43] hover:text-[#1C1714]'
                    }`}
                  >
                    {ZONE_META[zKey].short}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Hovered / Selected Seat Spotlight Card */}
          <div className="rounded-2xl border border-[#E5DAC8] bg-[#FDFBF7] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E2430]">
                {activeNode.zoneId === 'chefs-counter' ? (
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                ) : activeNode.zoneId === 'jade-bar' ? (
                  <Wine className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {activeNode.zoneId.replace('-', ' ')}
              </span>

              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  activeNode.available
                    ? 'bg-[#EAF5F1] text-[#1B5E4B]'
                    : 'bg-[#EFEBE5] text-[#786C61]'
                }`}
              >
                {activeNode.available ? 'Available' : 'Reserved'}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-serif text-2xl font-bold text-[#1C1714]">
                {activeNode.label}{' '}
                <span className="tabular-nums-mono text-sm font-bold text-[#8E2430]">
                  ({activeNode.code})
                </span>
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#574C43] shrink-0">
                <Users className="h-3.5 w-3.5 text-[#1B5E4B]" aria-hidden="true" />
                Up to {activeNode.seats}
              </span>
            </div>

            <p className="text-xs text-[#574C43] leading-relaxed">{activeNode.viewNote}.</p>
          </div>

          {/* Clickable Seat Directory Grid (synced 2-way with 3D room!) */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#786C61] mb-2">
              Tables in {ZONE_META[zoneFilter].label} ({filteredTables.length})
            </p>
            <div className="grid grid-cols-2 gap-2">
              {filteredTables.map((node) => {
                const isSel = selectedTableCode === node.code;
                return (
                  <button
                    key={node.code}
                    type="button"
                    disabled={!node.available}
                    onMouseEnter={() => setHoveredCode(node.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    onClick={() => {
                      if (node.available) {
                        onSelectTable(node);
                        setZoneFilter(node.zoneId);
                      }
                    }}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isSel
                        ? 'border-[#8E2430] bg-[#8E2430] text-white shadow-sm'
                        : 'border-[#E5DAC8] bg-white text-[#1C1714] hover:border-[#8E2430]/60 hover:bg-[#FDFBF7]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-bold">{node.label}</span>
                      <span
                        className={`block text-[10px] ${
                          isSel ? 'text-[#FFD180]' : 'text-[#786C61]'
                        }`}
                      >
                        {node.available ? `${node.seats} Guests` : 'Booked'}
                      </span>
                    </div>
                    <span
                      className={`tabular-nums-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${
                        isSel
                          ? 'bg-white text-[#8E2430]'
                          : node.available
                            ? 'bg-[#EAF5F1] text-[#1B5E4B]'
                            : 'bg-[#EFEBE5] text-[#786C61]'
                      }`}
                    >
                      {node.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Confirm Seat Footer */}
        <div className="mt-4 pt-4 border-t border-[#EFE6D7] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#786C61]">
              Selected Seat
            </span>
            <span className="block truncate text-sm font-bold text-[#1C1714]">
              {selectedNode
                ? `${selectedNode.label} (${selectedNode.code})`
                : 'Best Available'}
            </span>
          </div>

          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#8E2430] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-white shadow-[0_10px_24px_rgba(142,36,48,0.24)] transition-all hover:bg-[#1B5E4B] cursor-pointer shrink-0"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confirm Seat</span>
          </button>
        </div>
      </div>
    </div>
  );
}

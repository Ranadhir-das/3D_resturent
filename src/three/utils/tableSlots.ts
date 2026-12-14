import * as THREE from 'three';
import type { TableItem } from '../../types/restaurant';

export const MAX_VISUAL_PLATES = 12;

export const TABLE_CAMERA_POSITION: [number, number, number] = [0, 7.75, 0.42];
export const TABLE_CAMERA_FOV = 38;
export const TABLE_OUTER_RADIUS = 2.18;
export const BOWL_OUTER_RADIUS = 0.54;

export interface PlatedInstance {
  /** Unique per-plate key, e.g. "kung-pao-prawns::0", "kung-pao-prawns::1" */
  instanceKey: string;
  dishId: string;
  copyIndex: number;
  quantityOfDish: number;
}

export interface TableSlot {
  x: number;
  z: number;
  scale: number;
}

/**
 * Expands every unit of quantity into its own individual physical 3D bowl instance
 * so adding 2x Kung Pao Prawns physically places 2 separate bowls onto the table.
 */
export function expandTablePlates(
  items: TableItem[],
  maxPlates = MAX_VISUAL_PLATES
): PlatedInstance[] {
  const plates: PlatedInstance[] = [];
  for (const item of items) {
    for (let copy = 0; copy < item.quantity; copy++) {
      if (plates.length >= maxPlates) return plates;
      plates.push({
        instanceKey: `${item.dishId}::${copy}`,
        dishId: item.dishId,
        copyIndex: copy,
        quantityOfDish: item.quantity,
      });
    }
  }
  return plates;
}

/**
 * Mathematically collision-free dynamic radial packing for 1 through 12 plates
 * inside the walnut-rimmed wooden table (outer radius 2.18, inner inlay 1.94).
 * Refined progressive scaling: starts tasteful & legible for 1–2 dishes and steps
 * down gently with each additional plate while filling the centerpiece cleanly
 * (matching reference video frames 00:11–00:16).
 */
export function computeTableSlot(index: number, total: number): TableSlot {
  if (total <= 1) {
    return { x: 0, z: 0, scale: 1.02 };
  }
  if (total === 2) {
    // Classic side-by-side layout matching reference video 00:11
    return { x: index === 0 ? -0.76 : 0.76, z: 0, scale: 0.96 };
  }
  if (total === 3) {
    // Symmetric triangle matching reference video 00:13
    const angle = (index / 3) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 0.78, z: Math.sin(angle) * 0.78, scale: 0.92 };
  }
  if (total === 4) {
    // Symmetric 2x2 square matching reference video 00:14
    const angle = (index / 4) * Math.PI * 2 - Math.PI / 4;
    return { x: Math.cos(angle) * 0.9, z: Math.sin(angle) * 0.9, scale: 0.87 };
  }
  if (total === 5) {
    // Centerpiece bowl + 4 balanced outer bowls matching reference video 00:15
    if (index === 0) return { x: 0, z: 0, scale: 0.82 };
    const angle = ((index - 1) / 4) * Math.PI * 2 - Math.PI / 4;
    return { x: Math.cos(angle) * 1.14, z: Math.sin(angle) * 1.14, scale: 0.82 };
  }
  if (total === 6) {
    // Centerpiece bowl + 5 outer bowls matching reference video 00:16
    if (index === 0) return { x: 0, z: 0, scale: 0.79 };
    const angle = ((index - 1) / 5) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 1.16, z: Math.sin(angle) * 1.16, scale: 0.79 };
  }
  if (total === 7) {
    if (index === 0) return { x: 0, z: 0, scale: 0.75 };
    const angle = ((index - 1) / 6) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 1.18, z: Math.sin(angle) * 1.18, scale: 0.75 };
  }
  if (total === 8) {
    if (index === 0) return { x: 0, z: 0, scale: 0.71 };
    const angle = ((index - 1) / 7) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 1.24, z: Math.sin(angle) * 1.24, scale: 0.71 };
  }
  if (total === 9) {
    if (index === 0) return { x: 0, z: 0, scale: 0.67 };
    const angle = ((index - 1) / 8) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 1.29, z: Math.sin(angle) * 1.29, scale: 0.67 };
  }
  if (total === 10) {
    if (index < 2) {
      return { x: index === 0 ? -0.45 : 0.45, z: 0, scale: 0.63 };
    }
    const angle = ((index - 2) / 8) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 1.35, z: Math.sin(angle) * 1.35, scale: 0.63 };
  }
  if (total === 11) {
    if (index < 3) {
      const angle = (index / 3) * Math.PI * 2 - Math.PI / 2;
      return { x: Math.cos(angle) * 0.48, z: Math.sin(angle) * 0.48, scale: 0.59 };
    }
    const angle = ((index - 3) / 8) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 1.38, z: Math.sin(angle) * 1.38, scale: 0.59 };
  }
  // 12 plates: 3 inner centerpiece bowls + 9 balanced outer ring
  if (index < 3) {
    const angle = (index / 3) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * 0.5, z: Math.sin(angle) * 0.5, scale: 0.56 };
  }
  const outerCount = total - 3;
  const angle = ((index - 3) / outerCount) * Math.PI * 2 - Math.PI / 2;
  return { x: Math.cos(angle) * 1.41, z: Math.sin(angle) * 1.41, scale: 0.56 };
}

// Lightweight reusable camera for sub-pixel-exact 3D-to-viewport landing projection
const projectionCamera = new THREE.PerspectiveCamera(TABLE_CAMERA_FOV, 1, 0.1, 50);
projectionCamera.position.set(...TABLE_CAMERA_POSITION);
projectionCamera.lookAt(0, 0, 0);
projectionCamera.updateMatrixWorld();

const tmpCenter = new THREE.Vector3();
const tmpEdge = new THREE.Vector3();

/**
 * Projects a 3D table slot into exact live viewport pixel coordinates + pixel bowl diameter
 * inside the `#set-table-stage` bounding rect, ensuring seamless handoff from flight overlay to WebGL bowl.
 */
export function projectTableSlotToViewport(
  slot: TableSlot,
  stageRect: DOMRect
): { x: number; y: number; diameter: number } {
  const aspect = stageRect.width > 0 && stageRect.height > 0 ? stageRect.width / stageRect.height : 1;
  if (Math.abs(projectionCamera.aspect - aspect) > 0.001) {
    projectionCamera.aspect = aspect;
    projectionCamera.updateProjectionMatrix();
  }

  const plateY = 0.19;
  tmpCenter.set(slot.x, plateY, slot.z).project(projectionCamera);
  tmpEdge
    .set(slot.x + BOWL_OUTER_RADIUS * slot.scale, plateY, slot.z)
    .project(projectionCamera);

  const x = stageRect.left + (tmpCenter.x * 0.5 + 0.5) * stageRect.width;
  const y = stageRect.top + (-tmpCenter.y * 0.5 + 0.5) * stageRect.height;
  const edgeX = stageRect.left + (tmpEdge.x * 0.5 + 0.5) * stageRect.width;
  const diameter = Math.max(44, Math.abs(edgeX - x) * 2);

  return { x, y, diameter };
}

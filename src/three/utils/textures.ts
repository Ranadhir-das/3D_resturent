import { useCallback, useEffect, useState } from 'react';
import * as THREE from 'three';

/**
 * IMPORTANT: NEVER cache THREE.Texture instances globally across different <Canvas>
 * WebGL contexts (or React StrictMode double-mounts)! Doing so causes
 * GL_INVALID_OPERATION and completely blank 3D scenes.
 *
 * Instead, we cache ONLY context-independent HTMLImageElement & HTMLCanvasElement
 * bitmaps in JS memory, and create/dispose fresh THREE.Texture objects per mounted
 * WebGL context. Uploads take < 0.5ms and NEVER fail across contexts!
 */
const imageCache = new Map<string, HTMLImageElement>();
const canvasCache = new Map<string, HTMLCanvasElement>();

function getFallbackCanvas(): HTMLCanvasElement {
  const key = '__fallback_plate_canvas';
  const existing = canvasCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, '#4a3525');
    grad.addColorStop(0.65, '#251b14');
    grad.addColorStop(1, '#120d0a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  canvasCache.set(key, canvas);
  return canvas;
}

function buildTextureFromSource(
  source: HTMLImageElement | HTMLCanvasElement,
  cropToDishRim: boolean,
  cropScale = 0.76
): THREE.Texture {
  const tex = new THREE.Texture(source);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (cropToDishRim) {
    const offset = (1 - cropScale) * 0.5;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(cropScale, cropScale);
    tex.offset.set(offset, offset);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Context-safe Three.js texture hook: shares decoded HTMLImageElement across
 * scenes, creates a dedicated WebGLTexture for THIS <Canvas>, and disposes cleanly.
 */
export function useSafeTexture(
  url: string,
  cropToDishRim = true,
  cropScale = 0.76
): THREE.Texture {
  const [texture, setTexture] = useState<THREE.Texture>(() => {
    const cachedImg = imageCache.get(url);
    if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
      return buildTextureFromSource(cachedImg, cropToDishRim, cropScale);
    }
    return buildTextureFromSource(getFallbackCanvas(), false);
  });

  useEffect(() => {
    let cancelled = false;
    let ownedTex: THREE.Texture | null = null;

    const applyImage = (img: HTMLImageElement) => {
      if (cancelled) return;
      const fresh = buildTextureFromSource(img, cropToDishRim, cropScale);
      ownedTex = fresh;
      setTexture((prev) => {
        prev.dispose();
        return fresh;
      });
    };

    const cached = imageCache.get(url);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      applyImage(cached);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => {
        imageCache.set(url, img);
        applyImage(img);
      };
      img.src = url;
    }

    return () => {
      cancelled = true;
      if (ownedTex) {
        ownedTex.dispose();
      }
    };
  }, [url, cropToDishRim, cropScale]);

  return texture;
}

function getWalnutCanvas(): HTMLCanvasElement {
  const key = '__procedural_hinoki_turntable_canvas_v5';
  const existing = canvasCache.get(key);
  if (existing) return existing;

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const rad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size / 2);
  rad.addColorStop(0, '#F6ECDC');
  rad.addColorStop(0.52, '#EBD9BC');
  rad.addColorStop(0.85, '#DBC299');
  rad.addColorStop(0.96, '#C4A172');
  rad.addColorStop(1, '#9E7B4F');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Deterministic wood grain (no flicker or random variance across redraws)
  for (let i = 0; i < 320; i++) {
    const y = (i / 320) * size;
    const pseudo = Math.sin(i * 12.9898) * 43758.5453;
    const rand = pseudo - Math.floor(pseudo);
    const alpha = 0.024 + rand * 0.04;
    ctx.strokeStyle =
      i % 4 === 0
        ? `rgba(255, 250, 240, ${alpha * 1.1})`
        : `rgba(128, 90, 48, ${alpha})`;
    ctx.lineWidth = 1 + rand * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (rand - 0.5) * 14;
    ctx.bezierCurveTo(size * 0.33, y + wave, size * 0.66, y - wave, size, y + wave * 0.35);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(110, 74, 38, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.478, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(110, 74, 38, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.145, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(140, 86, 32, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.115, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(104, 68, 34, 0.25)';
  ctx.font = '600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('KAZAN', cx, cy - 10);
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('FIRE  •  STEAM', cx, cy + 18);

  canvasCache.set(key, canvas);
  return canvas;
}

function getRimScriptCanvas(script: string): HTMLCanvasElement {
  const key = `__rim_script_canvas_v5_${script}`;
  const existing = canvasCache.get(key);
  if (existing) return existing;

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.22;

  const repeated = `${script}${script}`;
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(96, 64, 34, 0.34)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const step = (Math.PI * 2) / repeated.length;
  for (let i = 0; i < repeated.length; i++) {
    const angle = i * step - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(repeated[i], 0, 0);
    ctx.restore();
  }

  canvasCache.set(key, canvas);
  return canvas;
}

function getDiningTableCanvas(): HTMLCanvasElement {
  const key = '__procedural_dining_table_canvas_v5';
  const existing = canvasCache.get(key);
  if (existing) return existing;

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size / 2);
  grad.addColorStop(0, '#EFE0C4');
  grad.addColorStop(0.62, '#DFC49B');
  grad.addColorStop(0.88, '#C8A372');
  grad.addColorStop(0.95, '#593A22');
  grad.addColorStop(1, '#3D2616');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 280; i++) {
    const y = (i / 280) * size;
    const pseudo = Math.sin(i * 7.13) * 14321.5;
    const rand = pseudo - Math.floor(pseudo);
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(255, 248, 236, 0.06)' : 'rgba(98, 64, 32, 0.06)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(size * 0.5, y + (rand - 0.5) * 14, size, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#3D2616';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.486, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(224, 145, 50, 0.65)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.456, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(92, 62, 34, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.13, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(80, 52, 28, 0.34)';
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KAZAN', cx, cy - 8);
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CURATED TABLE', cx, cy + 18);

  canvasCache.set(key, canvas);
  return canvas;
}

function useContextSafeCanvasTexture(
  getCanvas: () => HTMLCanvasElement
): THREE.CanvasTexture {
  const [tex, setTex] = useState<THREE.CanvasTexture>(() => {
    const t = new THREE.CanvasTexture(getCanvas());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  });

  useEffect(() => {
    const fresh = new THREE.CanvasTexture(getCanvas());
    fresh.colorSpace = THREE.SRGBColorSpace;
    fresh.anisotropy = 8;
    fresh.needsUpdate = true;
    setTex((prev) => {
      prev.dispose();
      return fresh;
    });
    return () => {
      fresh.dispose();
    };
  }, [getCanvas]);

  return tex;
}

/** StrictMode-safe & context-safe procedural texture hooks — fresh WebGLTexture per <Canvas>! */
export function useWalnutTexture(): THREE.CanvasTexture {
  return useContextSafeCanvasTexture(getWalnutCanvas);
}

export function useRimScriptTexture(script: string): THREE.CanvasTexture {
  const getter = useCallback(() => getRimScriptCanvas(script), [script]);
  return useContextSafeCanvasTexture(getter);
}

export function useDiningTableTexture(): THREE.CanvasTexture {
  return useContextSafeCanvasTexture(getDiningTableCanvas);
}

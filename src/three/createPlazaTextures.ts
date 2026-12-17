import * as THREE from 'three';

interface PlazaTextureSet {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

let cachedPlaza: PlazaTextureSet | null = null;

export function refreshPlazaTextures(): void {
  if (!cachedPlaza) return;
  cachedPlaza.colorMap.needsUpdate = true;
  cachedPlaza.roughnessMap.needsUpdate = true;
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function createPlazaTextures(): PlazaTextureSet {
  if (cachedPlaza) return cachedPlaza;

  const size = 1024;

  // 1. Bright Overcast Wet Concrete Slabs (matching krupowies.com silver-grey plaza)
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  cCtx.fillStyle = '#8b96a3';
  cCtx.fillRect(0, 0, size, size);

  const tiles = 8;
  const step = size / tiles;

  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const base = 136 + Math.floor(hash2d(gx, gy) * 14);
      cCtx.fillStyle = `rgb(${base}, ${base + 7}, ${base + 15})`;
      cCtx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
    }
  }

  // Subtle mineral stone grain
  for (let i = 0; i < 8000; i++) {
    const px = hash2d(i, 1.3) * size;
    const py = hash2d(i, 7.9) * size;
    const alpha = 0.015 + hash2d(i, 3.7) * 0.02;
    cCtx.fillStyle =
      hash2d(i, 9.1) > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(20,30,45,${alpha})`;
    cCtx.fillRect(px, py, 2, 2);
  }

  // Crisp subtle expansion joints
  cCtx.strokeStyle = 'rgba(55, 66, 80, 0.35)';
  cCtx.lineWidth = 2;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * step;
    cCtx.beginPath();
    cCtx.moveTo(pos, 0);
    cCtx.lineTo(pos, size);
    cCtx.stroke();

    cCtx.beginPath();
    cCtx.moveTo(0, pos);
    cCtx.lineTo(size, pos);
    cCtx.stroke();
  }

  // 2. Smooth damp reflection roughness map (soft wet reflection of letters & portal)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  rCtx.fillStyle = '#707070'; // balanced damp sheen
  rCtx.fillRect(0, 0, size, size);

  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const val = 96 + Math.floor(hash2d(gx + 11, gy + 5) * 32);
      rCtx.fillStyle = `rgb(${val},${val},${val})`;
      rCtx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
    }
  }

  for (let p = 0; p < 12; p++) {
    const cx = hash2d(p, 2.1) * size;
    const cy = hash2d(p, 5.4) * size;
    const rx = 150 + hash2d(p, 8.2) * 190;
    const ry = 110 + hash2d(p, 4.7) * 150;

    const grad = rCtx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(rx, ry));
    grad.addColorStop(0, 'rgba(42, 42, 42, 0.55)');
    grad.addColorStop(1, 'rgba(112, 112, 112, 0)');

    rCtx.save();
    rCtx.translate(cx, cy);
    rCtx.scale(1, ry / rx);
    rCtx.translate(-cx, -cy);
    rCtx.fillStyle = grad;
    rCtx.beginPath();
    rCtx.arc(cx, cy, rx, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.restore();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(14, 28);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(14, 28);
  roughnessMap.anisotropy = 4;

  cachedPlaza = { colorMap, roughnessMap };
  return cachedPlaza;
}

import * as THREE from 'three';

function createCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  repeatX = 1,
  repeatY = 1,
  maxAniso = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function createGrassTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#84CC6C';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 320; i++) {
        const x = (i * 53) % s;
        const y = (i * 97) % s;
        ctx.fillStyle = i % 2 === 0 ? '#74BF5B' : '#96DA7F';
        ctx.fillRect(x, y, 6, 3);
      }
    },
    10,
    10,
    maxAniso,
  );
}

export function createTileFloorTexture(
  baseA: string,
  baseB: string,
  maxAniso: number,
  repeat = 6,
): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    (ctx, s) => {
      const half = s / 2;
      ctx.fillStyle = baseA;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = baseB;
      ctx.fillRect(0, 0, half, half);
      ctx.fillRect(half, half, half, half);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, s - 3, s - 3);
      ctx.beginPath();
      ctx.moveTo(half, 0);
      ctx.lineTo(half, s);
      ctx.moveTo(0, half);
      ctx.lineTo(s, half);
      ctx.stroke();
    },
    repeat,
    repeat,
    maxAniso,
  );
}

export function createWoodPlankTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#D6A87C';
      ctx.fillRect(0, 0, s, s);
      const rows = 4;
      const h = s / rows;
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = r % 2 === 0 ? '#CE9D70' : '#DCB188';
        ctx.fillRect(0, r * h, s, h - 2);
        ctx.fillStyle = '#A7784C';
        ctx.fillRect(0, (r + 1) * h - 2, s, 2);
      }
    },
    4,
    4,
    maxAniso,
  );
}

export function createRoadAsphaltTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 250; i++) {
        const x = (i * 71) % s;
        const y = (i * 37) % s;
        ctx.fillStyle = i % 2 === 0 ? '#3E4B5E' : '#536278';
        ctx.fillRect(x, y, 3, 3);
      }
      // Dashed centerline
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(s / 2 - 4, 16, 8, 84);
      ctx.fillRect(s / 2 - 4, 148, 8, 84);
    },
    1,
    4,
    maxAniso,
  );
}

export function createLabGridTexture(maxAniso: number): THREE.CanvasTexture {
  return createCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#EFF6FF';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#BFDBFE';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, s, s);
      ctx.strokeStyle = '#DBEAFE';
      ctx.lineWidth = 1;
      for (let i = 64; i < s; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
    },
    8,
    8,
    maxAniso,
  );
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

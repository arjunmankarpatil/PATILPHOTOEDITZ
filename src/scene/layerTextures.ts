import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

export function createBaseEditorialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 768);

  // Rich blue-hour architectural backdrop as instant procedural base
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 768);
  skyGrad.addColorStop(0, '#0b1938');
  skyGrad.addColorStop(0.55, '#173766');
  skyGrad.addColorStop(1, '#0b1220');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 768);

  // Warm architectural interior glow
  const glow = ctx.createRadialGradient(540, 420, 30, 540, 420, 320);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.92)');
  glow.addColorStop(0.35, 'rgba(245, 158, 11, 0.45)');
  glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 768);

  // Crisp architectural concrete frame lines
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(220, 130);
  ctx.lineTo(840, 230);
  ctx.lineTo(840, 540);
  ctx.lineTo(220, 590);
  ctx.closePath();
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.stroke();

  // Glass reflection water pool
  const poolGrad = ctx.createLinearGradient(0, 520, 0, 768);
  poolGrad.addColorStop(0, 'rgba(15, 23, 42, 0.78)');
  poolGrad.addColorStop(1, 'rgba(7, 11, 20, 0.96)');
  ctx.fillStyle = poolGrad;
  ctx.fillRect(0, 520, 1024, 248);

  // Fine rule-of-thirds photography grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo((1024 / 3) * i, 24);
    ctx.lineTo((1024 / 3) * i, 744);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(24, (768 / 3) * i);
    ctx.lineTo(1000, (768 / 3) * i);
    ctx.stroke();
  }

  // Corner crop marks
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.lineWidth = 3;
  const m = 28;
  const len = 36;
  const corners: [number, number, number, number][] = [
    [m, m, 1, 1],
    [1024 - m, m, -1, 1],
    [m, 768 - m, 1, -1],
    [1024 - m, 768 - m, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * len);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * len, cy);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createMaskLayerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 768);
  ctx.clearRect(0, 0, 1024, 768);

  // Subtle corner checkerboard transparency accent (leaving center clear)
  ctx.fillStyle = 'rgba(148, 163, 184, 0.06)';
  const size = 32;
  for (let y = 0; y < 768; y += size) {
    for (let x = 0; x < 1024; x += size) {
      if ((x < 220 || x > 800) && (x / size + y / size) % 2 === 0) {
        ctx.fillRect(x, y, size, size);
      }
    }
  }

  // Feathered radial mask ring (hollow center so base photo stays vivid)
  const maskGrad = ctx.createRadialGradient(512, 360, 140, 512, 360, 360);
  maskGrad.addColorStop(0, 'rgba(56, 189, 248, 0.02)');
  maskGrad.addColorStop(0.6, 'rgba(129, 140, 248, 0.22)');
  maskGrad.addColorStop(1, 'rgba(15, 23, 42, 0.0)');
  ctx.fillStyle = maskGrad;
  ctx.fillRect(0, 0, 1024, 768);

  // Dashed vector lasso selection loop
  ctx.save();
  ctx.strokeStyle = 'rgba(165, 180, 252, 0.92)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.ellipse(512, 370, 270, 195, -0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Anchor control nodes
  const nodes: [number, number][] = [
    [244, 392],
    [512, 174],
    [780, 348],
    [512, 565],
  ];
  for (const [nx, ny] of nodes) {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(nx, ny, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createColorCurveTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 768);
  ctx.clearRect(0, 0, 1024, 768);

  // Histogram bars at bottom
  const barCount = 48;
  const barW = 860 / barCount;
  for (let i = 0; i < barCount; i++) {
    const t = i / (barCount - 1);
    const h =
      45 +
      Math.sin(t * Math.PI * 2.2) * 38 +
      Math.cos(t * Math.PI * 4.5) * 26 +
      60 * Math.exp(-Math.pow((t - 0.58) * 3.5, 2));
    ctx.fillStyle =
      t < 0.35
        ? 'rgba(56, 189, 248, 0.34)'
        : t < 0.7
          ? 'rgba(245, 158, 11, 0.34)'
          : 'rgba(248, 250, 252, 0.28)';
    ctx.fillRect(82 + i * barW, 690 - h, barW - 4, h);
  }

  // Smooth RGB tone spline curve
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.95)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(82, 690);
  ctx.bezierCurveTo(320, 640, 560, 230, 942, 110);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(82, 690);
  ctx.bezierCurveTo(280, 560, 620, 290, 942, 140);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createOpticsReticleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 768);
  ctx.clearRect(0, 0, 1024, 768);

  // Subtle concentric optical calibration rings
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
  ctx.lineWidth = 2;
  [140, 240, 330].forEach((r) => {
    ctx.beginPath();
    ctx.arc(512, 384, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Radial degree ticks
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 2;
  for (let a = 0; a < 36; a++) {
    const rad = (a / 36) * Math.PI * 2;
    const inner = a % 3 === 0 ? 222 : 232;
    const outer = 248;
    ctx.beginPath();
    ctx.moveTo(512 + Math.cos(rad) * inner, 384 + Math.sin(rad) * inner);
    ctx.lineTo(512 + Math.cos(rad) * outer, 384 + Math.sin(rad) * outer);
    ctx.stroke();
  }

  // Center crosshair
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(482, 384);
  ctx.lineTo(542, 384);
  ctx.moveTo(512, 354);
  ctx.lineTo(512, 414);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y++) {
    const shade = 115 + Math.floor(Math.sin(y * 1.7) * 14 + ((y * 37) % 21));
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 512, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 512);
  const grad = ctx.createRadialGradient(256, 256, 18, 256, 256, 250);
  grad.addColorStop(0, 'rgba(2, 6, 16, 0.72)');
  grad.addColorStop(0.5, 'rgba(2, 6, 16, 0.34)');
  grad.addColorStop(1, 'rgba(2, 6, 16, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

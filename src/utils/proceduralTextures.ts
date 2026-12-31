import * as THREE from 'three';

export interface FloorTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function createNoiseValue(x: number, y: number, seed: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Generates seamless-feel dark travertine / obsidian marble rotunda floor maps
 * with delicate radial brass rings for museum-grade architectural grounding.
 */
export function createGalleryFloorTextures(maxAnisotropy: number): FloorTextureSet {
  const size = 1024;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base bright gallery white Carrara marble
  aCtx.fillStyle = '#f5f5f3';
  aCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#a8a8a8';
  rCtx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  // Radial white stone gradient
  const radGrad = aCtx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.5);
  radGrad.addColorStop(0, '#fcfcfb');
  radGrad.addColorStop(0.5, '#f2f2ef');
  radGrad.addColorStop(1, '#e8e8e4');
  aCtx.fillStyle = radGrad;
  aCtx.fillRect(0, 0, size, size);

  // Delicate monochrome mineral veins
  aCtx.save();
  for (let v = 0; v < 42; v++) {
    let x = createNoiseValue(v, 1, 3) * size;
    let y = createNoiseValue(v, 2, 7) * size;
    const angle = createNoiseValue(v, 3, 11) * Math.PI * 2;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    bCtx.beginPath();
    bCtx.moveTo(x, y);

    for (let s = 0; s < 18; s++) {
      const n = (createNoiseValue(v * 10 + s, s, 19) - 0.5) * 48;
      x += Math.cos(angle + n * 0.025) * 32;
      y += Math.sin(angle + n * 0.025) * 32;
      aCtx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }

    const alpha = 0.04 + createNoiseValue(v, 5, 23) * 0.05;
    aCtx.strokeStyle = `rgba(30, 30, 28, ${alpha})`;
    aCtx.lineWidth = 1 + createNoiseValue(v, 6, 29) * 2.0;
    aCtx.stroke();

    bCtx.strokeStyle = `rgba(140, 140, 140, ${alpha * 1.6})`;
    bCtx.lineWidth = 1.5;
    bCtx.stroke();
  }
  aCtx.restore();

  // Concentric architectural stone slab seams
  const ringRadii = [size * 0.14, size * 0.25, size * 0.36, size * 0.45];
  ringRadii.forEach((r, idx) => {
    aCtx.beginPath();
    aCtx.arc(cx, cy, r, 0, Math.PI * 2);
    aCtx.strokeStyle = idx === 1 || idx === 3 ? 'rgba(15, 15, 15, 0.22)' : 'rgba(15, 15, 15, 0.07)';
    aCtx.lineWidth = idx === 1 || idx === 3 ? 2.2 : 1.2;
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.strokeStyle = '#606060';
    bCtx.lineWidth = 3;
    bCtx.stroke();

    rCtx.beginPath();
    rCtx.arc(cx, cy, r, 0, Math.PI * 2);
    rCtx.strokeStyle = idx === 1 || idx === 3 ? '#555555' : '#c4c4c4';
    rCtx.lineWidth = 3;
    rCtx.stroke();
  });

  // Radial slab lines
  for (let i = 0; i < 12; i++) {
    const theta = (i / 12) * Math.PI * 2;
    const x1 = cx + Math.cos(theta) * (size * 0.14);
    const y1 = cy + Math.sin(theta) * (size * 0.14);
    const x2 = cx + Math.cos(theta) * (size * 0.48);
    const y2 = cy + Math.sin(theta) * (size * 0.48);

    aCtx.beginPath();
    aCtx.moveTo(x1, y1);
    aCtx.lineTo(x2, y2);
    aCtx.strokeStyle = 'rgba(10, 10, 10, 0.06)';
    aCtx.lineWidth = 1.2;
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(x1, y1);
    bCtx.lineTo(x2, y2);
    bCtx.strokeStyle = '#686868';
    bCtx.lineWidth = 2;
    bCtx.stroke();
  }

  // Fine mineral grain
  for (let i = 0; i < 5500; i++) {
    const gx = Math.floor(createNoiseValue(i, 1, 41) * size);
    const gy = Math.floor(createNoiseValue(i, 2, 43) * size);
    const shade = 215 + Math.floor(createNoiseValue(i, 3, 47) * 30);
    aCtx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.18)`;
    aCtx.fillRect(gx, gy, 2, 2);

    const rShade = 120 + Math.floor(createNoiseValue(i, 4, 53) * 80);
    rCtx.fillStyle = `rgb(${rShade}, ${rShade}, ${rShade})`;
    rCtx.fillRect(gx, gy, 2, 2);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates a soft radial contact shadow disc texture for floor grounding.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a delicate cotton rag linen matboard texture for framed museum prints.
 */
export function createMatboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ede8de';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3600; i++) {
    const x = Math.floor(createNoiseValue(i, 1, 71) * size);
    const y = Math.floor(createNoiseValue(i, 2, 73) * size);
    const isLight = i % 2 === 0;
    ctx.fillStyle = isLight ? 'rgba(255,255,255,0.22)' : 'rgba(180,170,154,0.16)';
    ctx.fillRect(x, y, 2, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a subtle brass plaque texture featuring editorial index & title.
 */
export function createPlaqueTexture(
  indexLabel: string,
  title: string,
  couple: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const width = 512;
  const height = 112;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Crisp gallery white museum plaque with jet black typography
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Subtle hairline border
  ctx.strokeStyle = '#0a0a0a';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, width - 8, height - 8);

  // Index + title
  ctx.fillStyle = '#0a0a0a';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(indexLabel, 24, 44);

  ctx.fillStyle = '#0a0a0a';
  ctx.font = '500 28px Georgia, serif';
  ctx.fillText(title, 66, 46);

  // Couple subtitle
  ctx.fillStyle = '#444440';
  ctx.font = '400 19px system-ui, sans-serif';
  ctx.fillText(couple, 66, 80);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a transparent high-resolution architectural title plate for floating
 * 3D parallax chapter titles positioned behind/above each assembling exhibit frame.
 */
export function createChapterTitleTexture(
  indexLabel: string,
  eventType: string,
  title: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const width = 1024;
  const height = 220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  // Crisp monochrome header kicker
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const kicker = `${indexLabel}  ·  ${eventType.toUpperCase()}`;
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillStyle = '#666662';
  ctx.fillText(kicker, width / 2, 54);

  // Subtle black hairline rule
  const ruleW = 120;
  const ruleGrad = ctx.createLinearGradient(width / 2 - ruleW, 0, width / 2 + ruleW, 0);
  ruleGrad.addColorStop(0, 'rgba(10, 10, 10, 0)');
  ruleGrad.addColorStop(0.5, 'rgba(10, 10, 10, 0.45)');
  ruleGrad.addColorStop(1, 'rgba(10, 10, 10, 0)');
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(width / 2 - ruleW, 82, ruleW * 2, 1.5);

  // Editorial italic serif title in crisp jet black
  let fontSize = 74;
  ctx.font = `italic 400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  while (ctx.measureText(title).width > width - 64 && fontSize > 44) {
    fontSize -= 4;
    ctx.font = `italic 400 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  }

  ctx.fillStyle = '#0a0a0a';
  ctx.fillText(title, width / 2, 144);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}


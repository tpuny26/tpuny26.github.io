import * as THREE from 'three';

export function createSpiderAbdomenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0F253B');
  grad.addColorStop(0.45, '#163D61');
  grad.addColorStop(0.85, '#0D2942');
  grad.addColorStop(1, '#081827');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle iridescent dorsal stripes
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) {
    const y = 135 + i * 68;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(128, y - 34, 256, y);
    ctx.quadraticCurveTo(384, y + 34, 512, y);
    ctx.stroke();
  }

  // Stylized gold compass diamond crest along center back (u = 0.5)
  const drawDiamond = (cx: number, cy: number, rx: number, ry: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.fill();
  };

  drawDiamond(256, 185, 52, 34, '#EAB308');
  drawDiamond(256, 185, 28, 18, '#38BDF8');
  drawDiamond(256, 268, 38, 25, '#FACC15');
  drawDiamond(256, 268, 17, 11, '#E0F2FE');
  drawDiamond(256, 336, 22, 16, '#EAB308');

  // Fine side accent beads
  ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
  for (let i = 0; i < 6; i += 1) {
    const y = 120 + i * 48;
    const spread = 92 + Math.sin((i / 5) * Math.PI) * 52;
    ctx.beginPath();
    ctx.arc(256 - spread, y, 6, 0, Math.PI * 2);
    ctx.arc(256 + spread, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function createBarkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#242B30';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 160; i += 1) {
    const x = (i * 37) % 256;
    const y = (i * 53) % 256;
    const w = 18 + (i % 44);
    const h = 3 + (i % 5);
    const shade = 28 + (i % 24);
    ctx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 10})`;
    ctx.fillRect(x, y, w, h);
  }

  ctx.strokeStyle = 'rgba(134, 182, 165, 0.12)';
  ctx.lineWidth = 2;
  for (let y = 14; y < 256; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y - 6, 170, y + 7, 256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  return tex;
}

export function createMedallionTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const cx = 128;
  const cy = 128;
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 126);
  grad.addColorStop(0, '#1C3954');
  grad.addColorStop(0.68, '#13273A');
  grad.addColorStop(1, '#0D1C2B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(148, 210, 245, 0.35)';
  ctx.lineWidth = 1.5;
  for (const r of [28, 54, 80, 106]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
    ctx.lineTo(cx + Math.cos(a) * 114, cy + Math.sin(a) * 114);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(3, 8, 14, 0.62)');
  grad.addColorStop(0.55, 'rgba(3, 8, 14, 0.24)');
  grad.addColorStop(1, 'rgba(3, 8, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#091521');
  grad.addColorStop(0.32, '#102436');
  grad.addColorStop(0.49, '#1F4158');
  grad.addColorStop(0.55, '#2A4E61');
  grad.addColorStop(0.65, '#132736');
  grad.addColorStop(1, '#060F17');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

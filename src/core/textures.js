import * as THREE from 'three';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

export function createConcreteFloorTexture() {
  const { canvas, ctx } = createCanvas(1024, 1024);

  // Base industrial concrete
  ctx.fillStyle = '#474c52';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle speckle / aggregate grain
  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const v = 60 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.25)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Concrete expansion joint grid
  ctx.strokeStyle = 'rgba(22, 25, 29, 0.7)';
  ctx.lineWidth = 4;
  const step = 256;
  for (let i = 0; i <= 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function createCorrugatedWallTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(0, 0, 512, 512);

  // Vertical ribs
  const ribWidth = 32;
  for (let x = 0; x < 512; x += ribWidth) {
    const grad = ctx.createLinearGradient(x, 0, x + ribWidth, 0);
    grad.addColorStop(0, '#222b38');
    grad.addColorStop(0.25, '#3b475a');
    grad.addColorStop(0.5, '#465469');
    grad.addColorStop(0.75, '#2b3545');
    grad.addColorStop(1, '#1e2633');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, ribWidth, 512);
  }

  // Horizontal panel seams
  ctx.strokeStyle = 'rgba(15, 20, 28, 0.6)';
  ctx.lineWidth = 3;
  for (let y = 128; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function createConveyorBeltTexture(repeatX = 6) {
  const { canvas, ctx } = createCanvas(512, 256);

  // Dark vulcanized rubber
  ctx.fillStyle = '#1b1f24';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle rubber grain
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Sidewear tracks
  ctx.fillStyle = '#252a31';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 238, 512, 18);

  // Chevron cleats pointing along +X direction
  ctx.strokeStyle = '#323842';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  for (let x = -64; x < 576; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 28);
    ctx.lineTo(x + 36, 128);
    ctx.lineTo(x, 228);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(repeatX, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function createHazardStripeTexture(repeatX = 4) {
  const { canvas, ctx } = createCanvas(256, 64);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#111827';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 24, 64);
    ctx.lineTo(x + 56, 0);
    ctx.lineTo(x + 32, 0);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSignTexture({
  title,
  subtitle = '',
  bgColor = '#f59e0b',
  textColor = '#111827',
  borderColor = '#111827',
  badge = '!'
}) {
  const { canvas, ctx } = createCanvas(512, 256);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 256);

  // Outer industrial border
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 236);

  // Warning icon / badge
  ctx.fillStyle = borderColor;
  ctx.beginPath();
  ctx.arc(84, 128, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bgColor;
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, 84, 130);

  // Text
  ctx.fillStyle = textColor;
  ctx.textAlign = 'left';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(title, 148, subtitle ? 105 : 128);

  if (subtitle) {
    ctx.font = '600 22px sans-serif';
    ctx.fillText(subtitle, 148, 152);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createBinLabelTexture(title, code, accentColor) {
  const { canvas, ctx } = createCanvas(512, 256);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, 512, 54);
  ctx.fillRect(0, 232, 512, 24);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, 256, 28);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(title, 256, 138);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px monospace';
  ctx.fillText('SORTED RECYCLABLE STREAM', 256, 198);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createHMIScreenTexture() {
  const { canvas, ctx } = createCanvas(512, 320);

  ctx.fillStyle = '#09131f';
  ctx.fillRect(0, 0, 512, 320);

  // Header bar
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = '#06101a';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('RECYPLANT HMI-04  //  SCADA LIVE', 16, 27);

  // Flow diagram blocks
  const boxes = [
    { x: 24, y: 74, w: 120, h: 68, label: 'INFEED', col: '#22c55e' },
    { x: 192, y: 74, w: 128, h: 68, label: 'CRUSHER', col: '#f59e0b' },
    { x: 368, y: 74, w: 120, h: 68, label: 'SORTER', col: '#38bdf8' }
  ];

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(144, 108);
  ctx.lineTo(192, 108);
  ctx.moveTo(320, 108);
  ctx.lineTo(368, 108);
  ctx.stroke();

  for (const b of boxes) {
    ctx.fillStyle = '#112236';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(b.label, b.x + 14, b.y + 30);
    ctx.fillStyle = b.col;
    ctx.font = '14px monospace';
    ctx.fillText('ONLINE', b.x + 14, b.y + 52);
  }

  // Bar meters
  const bars = [
    { label: 'PLASTIC', val: 0.72, col: '#3b82f6', y: 185 },
    { label: 'METAL', val: 0.56, col: '#f59e0b', y: 225 },
    { label: 'PAPER', val: 0.84, col: '#22c55e', y: 265 }
  ];
  for (const bar of bars) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText(bar.label, 24, bar.y + 15);
    ctx.fillStyle = '#172536';
    ctx.fillRect(118, bar.y, 360, 20);
    ctx.fillStyle = bar.col;
    ctx.fillRect(118, bar.y, 360 * bar.val, 20);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

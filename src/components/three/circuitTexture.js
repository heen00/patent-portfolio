import * as THREE from 'three';

/** 매번 같은 패턴이 나오도록 시드 고정 난수 */
function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 칩 윗면에 올릴 발광 회로 패턴을 캔버스에 그려 텍스처로 만든다.
 * 각 변의 핀 위치에서 출발한 배선이 45° 꺾여 가운데 다이(die)로 모인다.
 * 배경은 투명이라 AdditiveBlending으로 겹치면 선만 빛난다.
 */
export function createCircuitTexture({ size = 1024, pinsPerSide = 12, pinSpan = 0.8, seed = 7 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed);

  const c = size / 2;
  const die = size * 0.34;
  const d0 = (size - die) / 2;
  const margin = size * 0.03;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#22e5ff');
  grad.addColorStop(1, '#8b5cf6');

  // ── 배선 경로 계산: 핀 → 직진 → 45° 사선 → 다이 가장자리
  const traces = [];
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < pinsPerSide; i++) {
      const t = (i + 0.5) / pinsPerSide;
      const x = size * ((1 - pinSpan) / 2 + pinSpan * t);
      const tx = d0 + die * t;
      const y1 = margin + size * 0.03 + rand() * size * 0.04;
      const y2 = y1 + Math.abs(x - tx);
      traces.push({
        side,
        pts: [
          [x, margin],
          [x, y1],
          [tx, y2],
          [tx, d0],
        ],
      });
    }
  }

  const drawTraces = (lineWidth, padRadius) => {
    ctx.lineWidth = lineWidth;
    for (const { side, pts } of traces) {
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate((side * Math.PI) / 2);
      ctx.translate(-c, -c);

      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.stroke();

      // 핀 쪽 패드, 다이 쪽 비아
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], padRadius, 0, Math.PI * 2);
      ctx.fill();
      const [vx, vy] = pts[pts.length - 1];
      ctx.fillRect(vx - padRadius * 0.7, vy - padRadius * 0.7, padRadius * 1.4, padRadius * 1.4);
      ctx.restore();
    }
  };

  const drawDie = (lineWidth) => {
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.roundRect(d0, d0, die, die, size * 0.012);
    ctx.stroke();
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = grad;
  ctx.fillStyle = grad;

  // 1) 번짐(글로우) 패스
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.shadowColor = 'rgba(34, 229, 255, 0.9)';
  ctx.shadowBlur = size * 0.014;
  drawTraces(size * 0.0045, size * 0.007);
  drawDie(size * 0.005);
  ctx.restore();

  // 2) 선명한 선 패스
  drawTraces(size * 0.0022, size * 0.0045);
  drawDie(size * 0.0025);

  // 다이 내부: 은은한 보라빛과 셀 격자
  const glow = ctx.createRadialGradient(c, c, 0, c, c, die * 0.6);
  glow.addColorStop(0, 'rgba(139, 92, 246, 0.35)');
  glow.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(d0, d0, die, die);

  const cells = 8;
  const gap = die * 0.14;
  const cell = (die - gap * 2) / cells;
  ctx.fillStyle = 'rgba(34, 229, 255, 0.16)';
  for (let r = 0; r < cells; r++) {
    for (let q = 0; q < cells; q++) {
      if (rand() < 0.25) continue;
      ctx.fillRect(d0 + gap + q * cell + cell * 0.15, d0 + gap + r * cell + cell * 0.15, cell * 0.7, cell * 0.7);
    }
  }

  // 1번 핀 표시 + 각인 문구
  ctx.fillStyle = 'rgba(230, 236, 255, 0.55)';
  ctx.beginPath();
  ctx.arc(margin * 2.4, margin * 2.4, size * 0.012, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(230, 236, 255, 0.5)';
  ctx.font = `600 ${size * 0.026}px ui-monospace, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('HY-01  PATENT', c, d0 + die + size * 0.045);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

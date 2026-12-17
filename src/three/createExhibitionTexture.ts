import * as THREE from 'three';
import { ExperienceItem, ProjectItem } from '../data/portfolio';

const screenCache = new Map<string, THREE.CanvasTexture>();
const expBoardCache = new Map<string, THREE.CanvasTexture>();

export function refreshExhibitionTextures(): void {
  screenCache.forEach((tex) => {
    tex.needsUpdate = true;
  });
  expBoardCache.forEach((tex) => {
    tex.needsUpdate = true;
  });
}

export function createAppScreenTexture(project: ProjectItem, index: number): THREE.CanvasTexture {
  const cached = screenCache.get(project.id);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Matte graphite phone screen matching the krupowies.com night palette
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#131720');
  grad.addColorStop(1, '#0b0e14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(234,233,228,0.035)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1024);
    ctx.stroke();
  }
  for (let y = 0; y < 1024; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Narrower Dynamic Island (iPhone 18 Pro Max smaller cutout) & Status Bar
  ctx.fillStyle = '#050608';
  ctx.beginPath();
  ctx.roundRect(210, 22, 92, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#111622';
  ctx.beginPath();
  ctx.arc(282, 34, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 17px Inter, sans-serif';
  ctx.fillText('9:41', 34, 42);

  // App Index + Category (Primary warm accent #F5C26B)
  ctx.fillStyle = '#F5C26B';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText(`0${index + 1} // ${project.category.toUpperCase()}`, 36, 124);

  // App Title (High-contrast primary text #F2F4F8)
  ctx.fillStyle = '#F2F4F8';
  ctx.font = '700 44px Inter, sans-serif';
  ctx.fillText(project.title, 36, 184);

  // Data diagram accent divider (#7AA2FF reserved for charts/diagrams)
  ctx.fillStyle = '#7AA2FF';
  ctx.fillRect(36, 210, 72, 4);

  // Preview Module with telemetry chart (#7AA2FF data line)
  ctx.fillStyle = 'rgba(242,244,248,0.04)';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(36, 248, 440, 330, 22);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#7AA2FF';
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(68, 485);
  ctx.bezierCurveTo(160, 355, 290, 515, 440, 325);
  ctx.stroke();
  ctx.globalAlpha = 1;

  [
    [95, 460],
    [235, 424],
    [395, 360],
  ].forEach(([nx, ny]) => {
    ctx.fillStyle = '#F5C26B';
    ctx.beginPath();
    ctx.arc(nx, ny, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = 'rgba(234,233,228,0.08)';
  ctx.beginPath();
  ctx.roundRect(64, 284, 174, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#f6f5f1';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText('LIVE PRODUCTION', 78, 304);

  // Summary block
  ctx.fillStyle = '#cfd1d6';
  ctx.font = '400 22px Inter, sans-serif';
  const words = project.summary.split(' ');
  let line = '';
  let y = 640;
  for (const word of words) {
    const test = line + word + ' ';
    if (ctx.measureText(test).width > 436) {
      ctx.fillText(line.trim(), 36, y);
      line = word + ' ';
      y += 34;
      if (y > 815) break;
    } else {
      line = test;
    }
  }
  if (y <= 815 && line.trim()) {
    ctx.fillText(line.trim(), 36, y);
  }

  // Stack pills
  let px = 36;
  const py = 882;
  ctx.font = '500 18px "JetBrains Mono", monospace';
  project.stack.slice(0, 3).forEach((tech) => {
    const w = ctx.measureText(tech).width + 28;
    if (px + w < 476) {
      ctx.fillStyle = 'rgba(234,233,228,0.05)';
      ctx.strokeStyle = 'rgba(234,233,228,0.16)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px, py, w, 40, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#eae9e4';
      ctx.fillText(tech, px + 14, py + 26);
      px += w + 12;
    }
  });

  // Footer CTA hint & iOS Home Indicator
  ctx.fillStyle = '#F5C26B';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO INSPECT & OPEN STORE →', 36, 962);

  ctx.fillStyle = 'rgba(242, 244, 248, 0.55)';
  ctx.beginPath();
  ctx.roundRect(186, 996, 140, 6, 3);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  screenCache.set(project.id, texture);
  return texture;
}

export function createExperienceBoardTexture(exp: ExperienceItem, index: number): THREE.CanvasTexture {
  const key = exp.role + exp.period;
  const cached = expBoardCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 896;
  const ctx = canvas.getContext('2d')!;

  // Rich layered dark glass slab
  const grad = ctx.createLinearGradient(0, 0, 0, 896);
  grad.addColorStop(0, '#141c2c');
  grad.addColorStop(1, '#0d121d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 896);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(242, 244, 248, 0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < 512; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 896);
    ctx.stroke();
  }
  for (let gy = 0; gy < 896; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(512, gy);
    ctx.stroke();
  }

  // Crisp inner border & top warm accent bar
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 508, 892);

  ctx.fillStyle = '#F5C26B';
  ctx.fillRect(42, 42, 56, 4);

  // Period badge
  ctx.fillStyle = '#F5C26B';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`0${index + 1} // ${exp.period.toUpperCase()}`, 42, 82);

  // Balanced Role Title (prevents orphan "2" / "1")
  ctx.fillStyle = '#F2F4F8';
  ctx.font = '700 32px Inter, sans-serif';
  let roleLines: string[] = [];
  if (exp.role.includes('Level')) {
    const parts = exp.role.split(' Level ');
    roleLines = [parts[0], `Level ${parts[1]}`];
  } else {
    const words = exp.role.split(' ');
    const mid = Math.ceil(words.length / 2);
    roleLines = words.length > 2 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [exp.role];
  }
  let y = 138;
  roleLines.forEach((ln) => {
    ctx.fillText(ln, 42, y);
    y += 40;
  });

  // Company & Location
  ctx.fillStyle = '#A9B1C1';
  ctx.font = '500 20px Inter, sans-serif';
  ctx.fillText(`${exp.company} · ${exp.location}`, 42, y + 14);

  // Key Focus / Highlights Module
  const boxTop = y + 50;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(42, boxTop, 428, 232, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7AA2FF';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText('KEY IMPACT', 64, boxTop + 36);

  // Wrap first bullet cleanly inside card
  ctx.fillStyle = '#F2F4F8';
  ctx.font = '400 20px Inter, sans-serif';
  const bulletWords = exp.bullets[0].split(' ');
  let bLine = '';
  let by = boxTop + 74;
  for (const bw of bulletWords) {
    const test = bLine + bw + ' ';
    if (ctx.measureText(test).width > 382) {
      ctx.fillText(bLine.trim(), 64, by);
      bLine = bw + ' ';
      by += 30;
      if (by > boxTop + 206) break;
    } else {
      bLine = test;
    }
  }
  if (by <= boxTop + 206 && bLine.trim()) {
    ctx.fillText(bLine.trim(), 64, by);
  }

  // Career Ladder Progression Visual (#7AA2FF data accent highlighting current stage)
  const activeStage = 3 - index; // 0 = Intern, 3 = Level 2
  const ladderY = 665;
  const stageLabels = ['INTERN', 'ASSOC', 'L1', 'L2'];
  const colW = 86;
  const colGap = 24;
  const startX = 48;

  stageLabels.forEach((lbl, sIdx) => {
    const h = 34 + sIdx * 24;
    const x = startX + sIdx * (colW + colGap);
    const isCurrent = sIdx === activeStage;
    const isPassed = sIdx <= activeStage;

    ctx.fillStyle = isCurrent
      ? '#7AA2FF'
      : isPassed
        ? 'rgba(122, 162, 255, 0.25)'
        : 'rgba(169, 177, 193, 0.12)';
    ctx.strokeStyle = isCurrent ? '#F2F4F8' : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = isCurrent ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(x, ladderY - h, colW, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCurrent ? '#F5C26B' : '#A9B1C1';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, x + colW / 2, ladderY + 26);
  });
  ctx.textAlign = 'left';

  // Footer CTA & subtle watermark
  ctx.fillStyle = '#F5C26B';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO INSPECT ROLE →', 42, 770);

  ctx.fillStyle = 'rgba(242, 244, 248, 0.06)';
  ctx.font = '700 54px Inter, sans-serif';
  ctx.fillText(exp.company.split(' ')[0], 40, 852);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  expBoardCache.set(key, texture);
  return texture;
}

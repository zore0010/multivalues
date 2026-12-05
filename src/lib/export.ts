import type { AxisResult } from './scoring';
import { wheelGeometry } from './wheel';
import { overallSummary } from './summary';
import { AXIS_ICON, GROUP_HEX, POLE_ICON, groupHex, poleHex, type Theme } from './palette';
import { iconInner } from '../components/Icon';

// Export uses the light palette, always. Same values as the page.
const W = 1080;
const H = 1350;
const PAPER = '#eef1eb';
const INK = '#14212b';
const MUTED = '#5d6b73';
const RULE = '#c5cec7';
const LIGHT: Theme = 'light';

function font(size: number, weight = 400, family: 'display' | 'text' = 'text'): string {
  const face =
    family === 'display'
      ? "'Newsreader Variable', Georgia, serif"
      : "'Instrument Sans Variable', system-ui, sans-serif";
  return `${weight} ${size}px ${face}`;
}

async function ensureFonts(): Promise<void> {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load(font(64, 500, 'display')),
    document.fonts.load(font(26, 400, 'display')),
    document.fonts.load(font(24, 400, 'text')),
    document.fonts.load(font(15, 400, 'text')),
  ]);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/**
 * Draws a Phosphor duotone icon onto the canvas. Each <path> becomes a Path2D, filled in
 * the given colour. The duotone base layer keeps its own opacity from the SVG.
 */
function drawIcon(ctx: CanvasRenderingContext2D, name: string, x: number, y: number, size: number, color: string) {
  const inner = iconInner(name);
  if (!inner) return;
  const doc = new DOMParser().parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg">${inner}</svg>`,
    'image/svg+xml',
  );
  const paths = Array.from(doc.querySelectorAll('path'));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 256, size / 256);
  for (const path of paths) {
    const d = path.getAttribute('d');
    if (!d) continue;
    const opacity = Number(path.getAttribute('opacity') ?? '1');
    ctx.globalAlpha = Number.isFinite(opacity) ? opacity : 1;
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  }
  ctx.restore();
}

/** Draws the results card on a fixed 1080 x 1350 canvas (4:5, sized for phones). */
export async function drawResultsCard(canvas: HTMLCanvasElement, axes: AxisResult[]): Promise<void> {
  await ensureFonts();
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot make the image. Try the PDF instead.');

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  // Header
  ctx.fillStyle = INK;
  ctx.font = font(64, 500, 'display');
  ctx.textAlign = 'left';
  ctx.fillText('multivalues', 80, 116);
  ctx.fillStyle = MUTED;
  ctx.font = font(24);
  ctx.fillText('Your results from the base test', 80, 158);
  ctx.fillStyle = RULE;
  ctx.fillRect(80, 190, W - 160, 2);

  // Wheel: twelve spokes, four group arcs, an icon at each leaning tip.
  const cx = W / 2;
  const cy = 425;
  const radius = 145;
  const hub = radius * 0.22;
  const g = wheelGeometry(axes, { x: cx, y: cy }, radius);

  ctx.strokeStyle = RULE;
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 4]);
  for (const r of [hub, radius]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const arc of g.arcs) {
    ctx.strokeStyle = GROUP_HEX[arc.group]?.[LIGHT] ?? INK;
    ctx.beginPath();
    ctx.arc(cx, cy, g.arcRadius, (arc.start * Math.PI) / 180, (arc.end * Math.PI) / 180);
    ctx.stroke();
  }

  for (const s of g.spokes) {
    if (s.side && s.pole) {
      const tone = poleHex(s.id, s.side, LIGHT);
      ctx.strokeStyle = tone;
      ctx.lineWidth = 2.5;
      drawLine(ctx, cx, cy, s.tip.x, s.tip.y);

      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(s.tip.x, s.tip.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = tone;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = tone;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      drawIcon(ctx, POLE_ICON[s.pole] ?? '', s.tip.x - 9, s.tip.y - 9, 18, tone);
    } else {
      // No committed answer: a plain spoke, with the axis icon at the rim.
      ctx.strokeStyle = RULE;
      ctx.lineWidth = 1.5;
      drawLine(ctx, cx, cy, cx + Math.cos((s.angle * Math.PI) / 180) * radius, cy + Math.sin((s.angle * Math.PI) / 180) * radius);
      const x = cx + Math.cos((s.angle * Math.PI) / 180) * radius;
      const y = cy + Math.sin((s.angle * Math.PI) / 180) * radius;
      drawIcon(ctx, AXIS_ICON[s.id] ?? '', x - 11, y - 11, 22, groupHex(s.id, LIGHT));
    }
  }

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Summary
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = font(26, 400, 'display');
  let y = 666;
  for (const sentence of overallSummary(axes)) {
    for (const line of wrap(ctx, sentence, W - 160)) {
      ctx.fillText(line, 80, y);
      y += 34;
    }
    y += 4;
  }

  // Rows, two columns of six. Reading order is the axis order: left column, then right.
  const rowsTop = Math.max(y + 22, 826);
  const rowHeight = 64;
  const columnWidth = 440;
  const columns = [80, 560];
  const half = Math.ceil(axes.length / 2);

  axes.forEach((r, i) => {
    const col = i < half ? 0 : 1;
    const x = columns[col];
    const rowY = rowsTop + (i % half) * rowHeight;
    const leadSide = r.shareA >= 50 ? 'a' : 'b';

    drawIcon(ctx, AXIS_ICON[r.id] ?? '', x, rowY - 21, 26, groupHex(r.id, LIGHT));
    ctx.fillStyle = INK;
    ctx.font = font(24, 400, 'display');
    ctx.textAlign = 'left';
    ctx.fillText(r.name, x + 38, rowY);

    ctx.fillStyle =
      r.leader === 'none' || r.leader === 'center' ? MUTED : poleHex(r.id, leadSide, LIGHT);
    ctx.font = font(17);
    ctx.textAlign = 'right';
    ctx.fillText(r.strength, x + columnWidth, rowY);

    const barY = rowY + 13;
    const barWidth = columnWidth - 38;
    ctx.fillStyle = RULE;
    ctx.fillRect(x + 38, barY, barWidth, 6);
    ctx.fillStyle = poleHex(r.id, 'a', LIGHT);
    ctx.fillRect(x + 38, barY - 2, (barWidth * r.shareA) / 100, 10);
    ctx.fillStyle = poleHex(r.id, 'b', LIGHT);
    ctx.fillRect(x + 38 + (barWidth * r.shareA) / 100, barY - 2, (barWidth * r.shareB) / 100, 10);

    ctx.font = font(15);
    ctx.textAlign = 'left';
    ctx.fillStyle = poleHex(r.id, 'a', LIGHT);
    ctx.fillText(`${r.labelA} ${r.shareA}%`, x + 38, barY + 31);
    ctx.textAlign = 'right';
    ctx.fillStyle = poleHex(r.id, 'b', LIGHT);
    ctx.fillText(`${r.shareB}% ${r.labelB}`, x + columnWidth, barY + 31);
  });

  // Footer
  ctx.fillStyle = RULE;
  ctx.fillRect(80, H - 100, W - 160, 2);
  ctx.fillStyle = MUTED;
  ctx.font = font(20);
  ctx.textAlign = 'left';
  ctx.fillText('multivalues.vercel.app. A quiz for reflection, not a scientific measurement.', 80, H - 56);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function saveAsImage(axes: AxisResult[]): Promise<void> {
  const canvas = document.createElement('canvas');
  await drawResultsCard(canvas, axes);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The image could not be made. Try again.');
  downloadBlob(blob, 'multivalues-results.png');
}

export async function saveAsPdf(axes: AxisResult[]): Promise<void> {
  const canvas = document.createElement('canvas');
  await drawResultsCard(canvas, axes);
  // JPEG keeps the file small. The card has no transparency, so nothing is lost.
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

  // Loaded on demand so the PDF library is only downloaded when someone asks for it.
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const width = 190;
  const height = (width * H) / W;
  pdf.addImage(dataUrl, 'JPEG', 10, 10, width, height);
  pdf.save('multivalues-results.pdf');
}

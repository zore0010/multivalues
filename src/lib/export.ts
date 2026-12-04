import type { AxisResult } from './scoring';
import { crossGeometry } from './cross';
import { overallSummary } from './summary';
import { AXIS_ICON, groupHex, poleHex } from './palette';
import { iconInner } from '../components/Icon';

// Export uses the light palette, always. Same values as the page.
const W = 1080;
const H = 1350;
const PAPER = '#eef1eb';
const INK = '#14212b';
const MUTED = '#5d6b73';
const RULE = '#c5cec7';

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
    document.fonts.load(font(72, 400, 'display')),
    document.fonts.load(font(28, 400, 'text')),
    document.fonts.load(font(28, 500, 'text')),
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
  ctx.font = font(72, 500, 'display');
  ctx.textAlign = 'left';
  ctx.fillText('multivalues', 80, 138);
  ctx.fillStyle = MUTED;
  ctx.font = font(26);
  ctx.fillText('Your results from the base test', 80, 186);
  ctx.fillStyle = RULE;
  ctx.fillRect(80, 220, W - 160, 2);

  // Cross
  const cx = W / 2;
  const cy = 480;
  const radius = 180;
  const g = crossGeometry(axes, cx, radius);

  ctx.strokeStyle = RULE;
  ctx.lineWidth = 2;
  for (const a of g.axes) drawLine(ctx, a.poleB.at.x, a.poleB.at.y, a.poleA.at.x, a.poleA.at.y);

  if (g.shape) {
    ctx.beginPath();
    g.shape.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fillStyle = 'rgba(20, 33, 43, 0.08)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.font = font(24);
  g.axes.forEach((a, i) => {
    const ends: Array<['a' | 'b', typeof a.poleA]> = [['a', a.poleA], ['b', a.poleB]];
    for (const [side, end] of ends) {
      const x = cx + end.dir.x * (radius + 22);
      const y = cy + end.dir.y * (radius + 22);
      ctx.fillStyle = poleHex(a.id, side);
      ctx.textAlign = end.dir.x > 0.3 ? 'left' : end.dir.x < -0.3 ? 'right' : 'center';
      ctx.fillText(end.label, x, y + (end.dir.y > 0.3 ? 26 : end.dir.y < -0.3 ? 0 : 8));
    }
    if (a.committed) {
      const lead = axes[i].shareA >= 50 ? 'a' : 'b';
      ctx.fillStyle = poleHex(a.id, lead);
      ctx.beginPath();
      ctx.arc(a.point.x, a.point.y, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Summary
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = font(32, 400, 'display');
  let y = 772;
  for (const sentence of overallSummary(axes)) {
    for (const line of wrap(ctx, sentence, W - 160)) {
      ctx.fillText(line, 80, y);
      y += 44;
    }
    y += 6;
  }

  // Rows
  y = Math.max(y + 44, 904);
  const barWidth = W - 160;
  for (const r of axes) {
    const leadSide = r.shareA >= 50 ? 'a' : 'b';

    drawIcon(ctx, AXIS_ICON[r.id], 80, y - 30, 34, groupHex(r.id));
    ctx.fillStyle = INK;
    ctx.font = font(30, 400, 'display');
    ctx.textAlign = 'left';
    ctx.fillText(r.name, 128, y);

    ctx.fillStyle = poleHex(r.id, leadSide);
    ctx.font = font(22);
    ctx.textAlign = 'right';
    ctx.fillText(r.strength, W - 80, y);

    const barY = y + 14;
    ctx.fillStyle = RULE;
    ctx.fillRect(80, barY, barWidth, 6);
    ctx.fillStyle = poleHex(r.id, 'a');
    ctx.fillRect(80, barY - 3, (barWidth * r.shareA) / 100, 12);
    ctx.fillStyle = poleHex(r.id, 'b');
    ctx.fillRect(80 + (barWidth * r.shareA) / 100, barY - 3, (barWidth * r.shareB) / 100, 12);

    ctx.font = font(22);
    ctx.textAlign = 'left';
    ctx.fillStyle = poleHex(r.id, 'a');
    ctx.fillText(`${r.labelA} ${r.shareA}%`, 80, barY + 36);
    ctx.textAlign = 'right';
    ctx.fillStyle = poleHex(r.id, 'b');
    ctx.fillText(`${r.shareB}% ${r.labelB}`, W - 80, barY + 36);
    y += 92;
  }

  // Footer
  ctx.fillStyle = RULE;
  ctx.fillRect(80, H - 100, W - 160, 2);
  ctx.fillStyle = MUTED;
  ctx.font = font(22);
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

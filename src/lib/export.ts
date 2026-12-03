import type { AxisResult } from './scoring';
import { AXIS_VISUAL } from './axes';
import { compassPoint, overallSummary } from './summary';

const W = 1080;
const H = 1350;
const INK = '#1a2433';
const MUTED = '#56606f';
const RULE = '#d6dce5';
const PAPER = '#ffffff';
const TRACK = '#f4f6f9';

function fontStack(size: number, weight = 400, family: 'display' | 'text' = 'text'): string {
  const face = family === 'display' ? "'Newsreader Variable', Georgia, serif" : "'Instrument Sans Variable', system-ui, sans-serif";
  return `${weight} ${size}px ${face}`;
}

async function ensureFonts(): Promise<void> {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load(fontStack(64, 400, 'display')),
    document.fonts.load(fontStack(28, 400, 'text')),
    document.fonts.load(fontStack(28, 600, 'text')),
  ]);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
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

/** Draws the results card on a fixed 1080 x 1350 canvas (4:5, phone-friendly). */
export async function drawResultsCard(canvas: HTMLCanvasElement, axes: AxisResult[]): Promise<void> {
  await ensureFonts();
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available in this browser.');

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  // Header
  ctx.fillStyle = INK;
  ctx.font = fontStack(72, 500, 'display');
  ctx.fillText('multivalues', 80, 140);
  ctx.fillStyle = MUTED;
  ctx.font = fontStack(28, 400);
  ctx.fillText('Results from the base test, 60 statements', 80, 190);
  ctx.fillStyle = RULE;
  ctx.fillRect(80, 226, W - 160, 2);

  // Compass
  const size = 340;
  const cx = W / 2;
  const cy = 470;
  const left = cx - size / 2;
  const top = cy - size / 2;
  ctx.strokeStyle = RULE;
  ctx.lineWidth = 2;
  ctx.strokeRect(left, top, size, size);
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.lineTo(cx, top + size);
  ctx.moveTo(left, cy);
  ctx.lineTo(left + size, cy);
  ctx.stroke();

  ctx.fillStyle = MUTED;
  ctx.font = fontStack(24, 400);
  ctx.textAlign = 'center';
  ctx.fillText('Authority', cx, top - 16);
  ctx.fillText('Liberty', cx, top + size + 34);
  ctx.textAlign = 'right';
  ctx.fillText('Equality', left - 16, cy + 8);
  ctx.textAlign = 'left';
  ctx.fillText('Markets', left + size + 16, cy + 8);
  ctx.textAlign = 'center';

  const point = compassPoint(axes);
  if (point) {
    const px = cx + point.x * (size / 2 - 20);
    const py = cy - point.y * (size / 2 - 20);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Summary
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = fontStack(30, 400, 'display');
  let y = 730;
  for (const sentence of overallSummary(axes)) {
    for (const line of wrap(ctx, sentence, W - 160)) {
      ctx.fillText(line, 80, y);
      y += 40;
    }
    y += 12;
  }

  // Axis rows
  y = Math.max(y + 40, 900);
  const barWidth = W - 160;
  for (const r of axes) {
    const color = AXIS_VISUAL[r.id]?.hex ?? INK;
    ctx.fillStyle = INK;
    ctx.font = fontStack(30, 400, 'display');
    ctx.fillText(r.name, 80, y);

    ctx.fillStyle = MUTED;
    ctx.font = fontStack(24, 400);
    ctx.textAlign = 'right';
    ctx.fillText(`${r.labelA} ${r.shareA}%, ${r.labelB} ${r.shareB}%`, W - 80, y);
    ctx.textAlign = 'left';

    const barY = y + 16;
    ctx.fillStyle = TRACK;
    ctx.fillRect(80, barY, barWidth, 22);
    ctx.fillStyle = color;
    ctx.fillRect(80, barY, (barWidth * r.shareA) / 100, 22);
    ctx.fillStyle = INK;
    ctx.fillRect(80 + (barWidth * r.shareA) / 100 - 1, barY - 6, 3, 34);
    y += 84;
  }

  // Footer
  ctx.fillStyle = RULE;
  ctx.fillRect(80, H - 130, W - 160, 2);
  ctx.fillStyle = MUTED;
  ctx.font = fontStack(24, 400);
  ctx.fillText('multivalues.vercel.app', 80, H - 80);
  ctx.fillText('A quiz for reflection, not a scientific measurement or voting advice.', 80, H - 40);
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
  if (!blob) throw new Error('The image could not be created.');
  downloadBlob(blob, 'multivalues-results.png');
}

export async function saveAsPdf(axes: AxisResult[]): Promise<void> {
  const canvas = document.createElement('canvas');
  await drawResultsCard(canvas, axes);
  // JPEG keeps the PDF small. The card has no transparency, so nothing is lost.
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

  // Loaded on demand so the PDF library is only downloaded when someone asks for it.
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const width = 190;
  const height = (width * H) / W;
  pdf.addImage(dataUrl, 'JPEG', 10, 10, width, height);
  pdf.save('multivalues-results.pdf');
}

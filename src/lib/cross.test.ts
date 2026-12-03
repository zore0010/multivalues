import { describe, it, expect } from 'vitest';
import raw from '../../data/base-60.json';
import type { QuestionSet } from './types';
import { computeAxes } from './scoring';
import { crossGeometry } from './cross';

const set = raw as unknown as QuestionSet;
const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9);

describe('crossGeometry', () => {
  it('puts every point at the centre before any answer', () => {
    const g = crossGeometry(computeAxes(set, {}), 170, 120);
    expect(g.shape).toBeNull();
    for (const a of g.axes) {
      close(a.point.x, 170);
      close(a.point.y, 170);
      expect(a.committed).toBe(false);
    }
  });

  it('places a full markets answer at the right end of the economy line', () => {
    const g = crossGeometry(computeAxes(set, { E01: 3 }), 170, 120);
    const economy = g.axes.find((a) => a.id === 'economy')!;
    close(economy.point.x, 290);
    close(economy.point.y, 170);
    expect(economy.poleA.label).toBe('Markets');
  });

  it('keeps every point inside the cross radius', () => {
    for (const v of [-3, -1, 1, 3]) {
      const answers = Object.fromEntries(set.questions.map((q) => [q.id, v]));
      const g = crossGeometry(computeAxes(set, answers), 170, 120);
      for (const a of g.axes) {
        const d = Math.hypot(a.point.x - 170, a.point.y - 170);
        expect(d).toBeLessThanOrEqual(120 + 1e-9);
      }
    }
  });

  it('joins the points into a shape with one vertex per axis', () => {
    const g = crossGeometry(computeAxes(set, { E01: 2, G02: 1 }), 170, 120);
    expect(g.shape).toHaveLength(4);
  });
});

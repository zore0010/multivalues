import { describe, it, expect } from 'vitest';
import raw from '../../data/base-60.json';
import type { QuestionSet } from './types';
import { computeAxes } from './scoring';
import { wheelGeometry } from './wheel';

const set = raw as unknown as QuestionSet;
const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9);

const CENTER = { x: 200, y: 200 };
const RADIUS = 138;
const HUB = RADIUS * 0.22;

describe('wheelGeometry', () => {
  it('has twelve spokes, thirty degrees apart, starting straight up', () => {
    const g = wheelGeometry(computeAxes(set, {}), CENTER, RADIUS);
    expect(g.spokes).toHaveLength(12);
    expect(g.spokes[0].angle).toBe(-90);
    for (let i = 1; i < g.spokes.length; i++) {
      close(g.spokes[i].angle - g.spokes[i - 1].angle, 30);
    }
  });

  it('keeps every tip at the hub before any answer', () => {
    const g = wheelGeometry(computeAxes(set, {}), CENTER, RADIUS);
    expect(g.arcs).toHaveLength(4);
    for (const s of g.spokes) {
      expect(s.side).toBeNull();
      expect(s.pole).toBeNull();
      close(Math.hypot(s.tip.x - CENTER.x, s.tip.y - CENTER.y), HUB);
      close(s.tipRadius, HUB);
    }
  });

  it('places a full private answer at the top of the ownership spoke', () => {
    const g = wheelGeometry(computeAxes(set, { OW01: 3 }), CENTER, RADIUS);
    const ownership = g.spokes.find((s) => s.id === 'ownership')!;
    expect(ownership.side).toBe('a');
    expect(ownership.pole).toBe('private');
    expect(ownership.icon).toBe('storefront');
    close(ownership.tip.x, CENTER.x);
    close(ownership.tip.y, CENTER.y - RADIUS);
    close(ownership.tipRadius, RADIUS);
    expect(ownership.share).toBe(100);
  });

  it('points a full public answer the other way down the same spoke', () => {
    const g = wheelGeometry(computeAxes(set, { OW02: 3 }), CENTER, RADIUS);
    const ownership = g.spokes.find((s) => s.id === 'ownership')!;
    expect(ownership.side).toBe('b');
    expect(ownership.pole).toBe('public');
    close(ownership.tip.x, CENTER.x);
    close(ownership.tip.y, CENTER.y + RADIUS);
    expect(ownership.tipAngle).toBe(90);
  });

  it('keeps every tip inside the outer guide ring', () => {
    for (const value of [-3, -1, 1, 3]) {
      const answers = Object.fromEntries(set.questions.map((q) => [q.id, value]));
      const g = wheelGeometry(computeAxes(set, answers), CENTER, RADIUS);
      for (const s of g.spokes) {
        const d = Math.hypot(s.tip.x - CENTER.x, s.tip.y - CENTER.y);
        expect(d).toBeGreaterThanOrEqual(HUB - 1e-9);
        expect(d).toBeLessThanOrEqual(RADIUS + 1e-9);
      }
    }
  });

  it('draws one arc per group, padded either side of its axes', () => {
    const g = wheelGeometry(computeAxes(set, {}), CENTER, RADIUS);
    expect(g.arcs.map((a) => a.group)).toEqual(['economy', 'state', 'society', 'world']);
    const economy = g.arcs[0];
    close(economy.start, -101);
    close(economy.end, -19);
    close(g.arcRadius, RADIUS * 1.26);
    for (const arc of g.arcs) expect(arc.path.startsWith('M ')).toBe(true);
  });
});

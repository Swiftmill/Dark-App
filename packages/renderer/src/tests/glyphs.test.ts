import { describe, expect, it } from 'vitest';
import { pickNextGlyph, revealStep } from '../utils/glyphs';

describe('pickNextGlyph', () => {
  it('cycles through glyphs with wrap around', () => {
    const total = 5;
    const first = pickNextGlyph(0, total, 0);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(total);
  });

  it('returns zero when total is zero', () => {
    expect(pickNextGlyph(2, 0, 0)).toBe(0);
  });
});

describe('revealStep', () => {
  it('reveals characters sequentially', () => {
    let state = '';
    const target = 'DARK';
    const steps: string[] = [];

    for (let i = 0; i < target.length; i += 1) {
      const result = revealStep(state, target);
      steps.push(result.next.trim());
      state = result.next;
    }

    expect(steps).toEqual(['D', 'DA', 'DAR', 'DARK']);
  });

  it('marks completion once all characters revealed', () => {
    const result = revealStep('DARK', 'DARK');
    expect(result.complete).toBe(true);
    expect(result.next.trim()).toBe('DARK');
  });
});

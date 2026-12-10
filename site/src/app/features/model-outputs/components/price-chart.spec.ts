import { niceTicks } from './price-chart';

describe('niceTicks', () => {
  it('returns round, increasing ticks inside the range', () => {
    const ticks = niceTicks(2630, 5210, 5);
    expect(ticks).toEqual([3000, 3500, 4000, 4500, 5000]);
  });

  it('handles sub-unit prices', () => {
    const ticks = niceTicks(0.0000201, 0.0000249, 5);
    expect(ticks.length).toBeGreaterThanOrEqual(3);
    expect(ticks.every((t) => t >= 0.0000201 && t <= 0.0000249)).toBe(true);
  });
});

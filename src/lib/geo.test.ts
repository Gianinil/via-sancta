import { distanceInMeters, formatDistance } from './geo';

describe('distanceInMeters', () => {
  it('returns 0 for identical coordinates', () => {
    expect(distanceInMeters(-23.5505, -46.6333, -23.5505, -46.6333)).toBe(0);
  });

  it('matches the real-world distance between two known cities', () => {
    // Sé Cathedral (São Paulo) to Christ the Redeemer (Rio de Janeiro), ~361 km.
    const distance = distanceInMeters(-23.5505, -46.6333, -22.9068, -43.1729);
    expect(distance).toBeGreaterThan(355000);
    expect(distance).toBeLessThan(365000);
  });
});

describe('formatDistance', () => {
  it('rounds sub-kilometer distances to the nearest 10m, with a 10m floor', () => {
    expect(formatDistance(4)).toBe('10 m');
    expect(formatDistance(432)).toBe('430 m');
  });

  it('formats kilometers with a comma decimal', () => {
    expect(formatDistance(1000)).toBe('1,0 km');
    expect(formatDistance(2500)).toBe('2,5 km');
    expect(formatDistance(15340)).toBe('15,3 km');
  });
});

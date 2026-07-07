import {
  computeEasterSunday,
  addDays,
  mostRecentSundayBefore,
  getLiturgicalSeason,
  getFeastOfDay,
  getGospelOfDay,
  gospelExcerpts,
} from './liturgical-calendar';

describe('computeEasterSunday', () => {
  it('matches known historical Easter Sundays', () => {
    expect(computeEasterSunday(2024)).toEqual(new Date(2024, 2, 31));
    expect(computeEasterSunday(2025)).toEqual(new Date(2025, 3, 20));
    expect(computeEasterSunday(2026)).toEqual(new Date(2026, 3, 5));
    expect(computeEasterSunday(2027)).toEqual(new Date(2027, 2, 28));
  });
});

describe('getLiturgicalSeason', () => {
  it('returns Tempo do Natal on Christmas day and into early January', () => {
    expect(getLiturgicalSeason(new Date(2026, 11, 25)).name).toBe('Tempo do Natal');
    expect(getLiturgicalSeason(new Date(2026, 0, 1)).name).toBe('Tempo do Natal');
  });

  it('returns Quaresma from Ash Wednesday up to Holy Thursday', () => {
    const easter = computeEasterSunday(2026);
    const ashWednesday = addDays(easter, -46);
    expect(getLiturgicalSeason(ashWednesday).name).toBe('Quaresma');
    expect(getLiturgicalSeason(addDays(ashWednesday, 1)).name).toBe('Quaresma');
  });

  it('returns Tempo Pascal from Holy Thursday through Pentecost', () => {
    const easter = computeEasterSunday(2026);
    const holyThursday = addDays(easter, -3);
    const pentecost = addDays(easter, 49);
    expect(getLiturgicalSeason(holyThursday).name).toBe('Tempo Pascal');
    expect(getLiturgicalSeason(easter).name).toBe('Tempo Pascal');
    expect(getLiturgicalSeason(pentecost).name).toBe('Tempo Pascal');
  });

  it('returns Advento starting the fourth Sunday before Christmas', () => {
    const christmas = new Date(2026, 11, 25);
    const adventStart = addDays(mostRecentSundayBefore(christmas), -21);
    expect(getLiturgicalSeason(adventStart).name).toBe('Advento');
    expect(getLiturgicalSeason(addDays(christmas, -1)).name).toBe('Advento');
  });

  it('returns Tempo Comum outside every marked season', () => {
    expect(getLiturgicalSeason(new Date(2026, 6, 15)).name).toBe('Tempo Comum');
  });
});

describe('getFeastOfDay', () => {
  it('finds a known fixed feast with its saint image key', () => {
    const feast = getFeastOfDay(new Date(2026, 9, 4));
    expect(feast?.name).toBe('São Francisco de Assis');
    expect(feast?.image).toBe('francis');
  });

  it('returns null for a day with no listed feast', () => {
    expect(getFeastOfDay(new Date(2026, 0, 2))).toBeNull();
  });
});

describe('getGospelOfDay', () => {
  it('is deterministic for the same calendar date', () => {
    const first = getGospelOfDay(new Date(2026, 5, 15));
    const second = getGospelOfDay(new Date(2026, 5, 15));
    expect(second).toEqual(first);
  });

  it('wraps around after the full excerpt list', () => {
    const start = new Date(2026, 0, 1);
    const wrapped = new Date(2026, 0, 1 + gospelExcerpts.length);
    expect(getGospelOfDay(wrapped)).toEqual(getGospelOfDay(start));
  });
});

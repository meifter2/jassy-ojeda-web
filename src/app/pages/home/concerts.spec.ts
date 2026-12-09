import { Concert, CONCERTS } from './concerts.data';
import { buildConcertList, todayInSpain } from './concerts';

const concert = (id: string, date: string, extra: Partial<Concert> = {}): Concert => ({
  id,
  date,
  city: 'Málaga, España',
  venue: id,
  ...extra,
});

describe('concerts', () => {
  it('keeps a concert upcoming on its own day and marks it past the next day', () => {
    const list = [concert('navidad', '2026-12-25')];

    expect(buildConcertList(list, '2026-12-24')[0].status).toBe('upcoming');
    expect(buildConcertList(list, '2026-12-25')[0].status).toBe('upcoming');
    expect(buildConcertList(list, '2026-12-26')[0].status).toBe('past');
  });

  it('derives the displayed day, month and year from the date', () => {
    const [view] = buildConcertList([concert('slam', '2025-11-08')], '2026-01-01');

    expect(view.day).toBe('8');
    expect(view.month).toBe('NOV');
    expect(view.year).toBe('2025');
  });

  it('lists upcoming concerts first (soonest first), then past ones (latest first)', () => {
    const list = [
      concert('pasado-viejo', '2026-01-10'),
      concert('futuro-lejano', '2027-03-01'),
      concert('pasado-reciente', '2026-11-30'),
      concert('futuro-cercano', '2026-12-20'),
    ];

    expect(buildConcertList(list, '2026-12-09').map((item) => item.id)).toEqual([
      'futuro-cercano',
      'futuro-lejano',
      'pasado-reciente',
      'pasado-viejo',
    ]);
  });

  it('uses the date in Spain, not the visitor time zone', () => {
    // 23:30 UTC del 25 de diciembre = 00:30 del 26 en España.
    expect(todayInSpain(new Date('2026-12-25T23:30:00Z'))).toBe('2026-12-26');
    // 22:30 UTC del 25 de diciembre = 23:30 del 25 en España.
    expect(todayInSpain(new Date('2026-12-25T22:30:00Z'))).toBe('2026-12-25');
    // Horario de verano: 22:30 UTC del 21 de junio = 00:30 del 22 en España.
    expect(todayInSpain(new Date('2026-06-21T22:30:00Z'))).toBe('2026-06-22');
  });

  it('has valid, unique entries in the concert data', () => {
    const ids = CONCERTS.map((item) => item.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const item of CONCERTS) {
      expect(item.date).withContext(item.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const parsed = new Date(`${item.date}T00:00:00Z`);
      expect(parsed.toISOString().slice(0, 10)).withContext(item.id).toBe(item.date);
    }
  });
});

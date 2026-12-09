import { Concert, CONCERTS } from './concerts.data';
import {
  buildConcertList,
  concertIcs,
  concertsStructuredData,
  mapsUrl,
  spainTimeToUtc,
  todayInSpain,
} from './concerts';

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

describe('concert extras', () => {
  const navidad: Concert = {
    id: 'sala-navidad-2026-12-25',
    date: '2026-12-25',
    time: '21:30',
    city: 'Torremolinos (Málaga), España',
    venue: 'Sala Navidad; Club',
    ticketUrl: 'https://entradas.example/navidad',
  };

  it('converts a Spanish local time to UTC in winter and summer', () => {
    expect(new Date(spainTimeToUtc('2026-12-25', '21:30')).toISOString()).toBe(
      '2026-12-25T20:30:00.000Z',
    );
    expect(new Date(spainTimeToUtc('2026-07-23', '21:30')).toISOString()).toBe(
      '2026-07-23T19:30:00.000Z',
    );
  });

  it('builds a calendar event with time, place and escaped text', () => {
    const ics = concertIcs(navidad, new Date('2026-12-01T10:00:00Z'));

    expect(ics).toContain('BEGIN:VEVENT\r\n');
    expect(ics).toContain('DTSTART:20261225T203000Z');
    expect(ics).toContain('DTEND:20261225T223000Z');
    expect(ics).toContain('SUMMARY:Jassy Ojeda en Sala Navidad\\; Club');
    expect(ics).toContain('LOCATION:Sala Navidad\\; Club\\, Torremolinos (Málaga)\\, España');
    expect(ics).toContain('URL:https://entradas.example/navidad');
  });

  it('builds an all-day calendar event when there is no time', () => {
    const ics = concertIcs({ ...navidad, time: undefined, date: '2026-12-31' });

    expect(ics).toContain('DTSTART;VALUE=DATE:20261231');
    expect(ics).toContain('DTEND;VALUE=DATE:20270101');
  });

  it('links to the venue on Google Maps', () => {
    expect(mapsUrl(navidad)).toBe(
      'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent('Sala Navidad; Club, Torremolinos (Málaga), España'),
    );
  });

  it('describes only upcoming concerts for Google', () => {
    const views = buildConcertList(
      [navidad, { id: 'viejo', date: '2026-01-01', city: 'Málaga, España', venue: 'Viejo' }],
      '2026-12-09',
    );
    const data = concertsStructuredData(views, 'https://web.example/', 'https://web.example/og.jpg') as {
      '@graph': Record<string, any>[];
    };

    expect(data['@graph'].length).toBe(1);
    const [event] = data['@graph'];
    expect(event['@type']).toBe('MusicEvent');
    expect(event['startDate']).toBe('2026-12-25T21:30:00+01:00');
    expect(event['location'].address).toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'Torremolinos',
      addressRegion: 'Málaga',
      addressCountry: 'ES',
    });
    expect(event['offers'].url).toBe('https://entradas.example/navidad');
  });
});

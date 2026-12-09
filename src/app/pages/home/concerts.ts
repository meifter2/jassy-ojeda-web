import { Concert } from './concerts.data';

export type ConcertStatus = 'upcoming' | 'past';

export type ConcertView = Concert & {
  day: string;
  month: string;
  year: string;
  status: ConcertStatus;
};

const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

/** Fecha de hoy en España (AAAA-MM-DD), sea cual sea la zona horaria del visitante. */
export function todayInSpain(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * Un concierto pasa a "realizado" el día siguiente a su fecha.
 * Los próximos van primero (el más cercano arriba) y después los realizados
 * (el más reciente arriba).
 */
export function buildConcertList(concerts: readonly Concert[], today: string): ConcertView[] {
  const views = concerts.map((concert): ConcertView => {
    const [year, month, day] = concert.date.split('-');

    return {
      ...concert,
      day: String(Number(day)),
      month: MONTHS[Number(month) - 1],
      year,
      status: concert.date < today ? 'past' : 'upcoming',
    };
  });

  const upcoming = views
    .filter((concert) => concert.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = views
    .filter((concert) => concert.status === 'past')
    .sort((a, b) => b.date.localeCompare(a.date));

  return [...upcoming, ...past];
}

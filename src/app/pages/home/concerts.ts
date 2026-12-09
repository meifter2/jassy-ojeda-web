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

/** Desfase de España respecto a UTC en un instante dado, en minutos (60 en invierno, 120 en verano). */
function spainOffsetMinutes(instant: number): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(instant));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const local = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'));

  return Math.round((local - instant) / 60000);
}

/** Convierte fecha + hora de España a un instante UTC (ms). */
export function spainTimeToUtc(date: string, time: string): number {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  const firstGuess = asUtc - spainOffsetMinutes(asUtc) * 60000;

  return asUtc - spainOffsetMinutes(firstGuess) * 60000;
}

/** "+01:00" / "+02:00" para una fecha y hora de España. */
function spainOffsetLabel(date: string, time: string): string {
  const offset = spainOffsetMinutes(spainTimeToUtc(date, time));
  const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
  const minutes = String(Math.abs(offset) % 60).padStart(2, '0');

  return `${offset < 0 ? '-' : '+'}${hours}:${minutes}`;
}

export function mapsUrl(concert: Concert): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${concert.venue}, ${concert.city}`,
  )}`;
}

/** Duración supuesta de un concierto con hora, para el calendario. */
const CONCERT_DURATION_MS = 2 * 60 * 60 * 1000;

function icsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function icsUtc(instant: number): string {
  return new Date(instant).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** Evento de calendario (.ics) que entienden Google Calendar, Apple y Outlook. */
export function concertIcs(concert: Concert, now: Date = new Date()): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jassy Ojeda//Conciertos//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${concert.id}@jassyojeda.com`,
    `DTSTAMP:${icsUtc(now.getTime())}`,
  ];

  if (concert.time) {
    const start = spainTimeToUtc(concert.date, concert.time);
    lines.push(`DTSTART:${icsUtc(start)}`, `DTEND:${icsUtc(start + CONCERT_DURATION_MS)}`);
  } else {
    const [year, month, day] = concert.date.split('-').map(Number);
    const nextDay = new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
    lines.push(
      `DTSTART;VALUE=DATE:${concert.date.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${nextDay.replace(/-/g, '')}`,
    );
  }

  lines.push(
    `SUMMARY:${icsText(`Jassy Ojeda en ${concert.venue}`)}`,
    `LOCATION:${icsText(`${concert.venue}, ${concert.city}`)}`,
  );
  if (concert.ticketUrl) {
    lines.push(`URL:${concert.ticketUrl}`, `DESCRIPTION:${icsText(`Entradas: ${concert.ticketUrl}`)}`);
  }
  lines.push('END:VEVENT', 'END:VCALENDAR');

  return lines.join('\r\n') + '\r\n';
}

const COUNTRY_CODES: Record<string, string> = {
  España: 'ES',
  'Reino Unido': 'GB',
  Portugal: 'PT',
  Francia: 'FR',
};

/** "Torremolinos (Málaga), España" → localidad, provincia y país. */
function postalAddress(city: string) {
  const comma = city.lastIndexOf(',');
  const place = (comma === -1 ? city : city.slice(0, comma)).trim();
  const country = comma === -1 ? '' : city.slice(comma + 1).trim();
  const match = place.match(/^(.*?)\s*\((.*)\)$/);

  return {
    '@type': 'PostalAddress',
    addressLocality: match ? match[1] : place,
    ...(match ? { addressRegion: match[2] } : {}),
    ...(country ? { addressCountry: COUNTRY_CODES[country] ?? country } : {}),
  };
}

/**
 * Datos estructurados (schema.org) para que Google muestre los próximos
 * conciertos en sus resultados de búsqueda.
 */
export function concertsStructuredData(
  concerts: readonly ConcertView[],
  siteUrl: string,
  imageUrl: string,
): object {
  // Mismo @id que la ficha de artista de index.html: Google lo une al artista.
  const performer = {
    '@type': 'MusicGroup',
    '@id': `${siteUrl}#artista`,
    name: 'Jassy Ojeda',
    url: siteUrl,
  };

  return {
    '@context': 'https://schema.org',
    '@graph': concerts
      .filter((concert) => concert.status === 'upcoming')
      .map((concert) => ({
        '@type': 'MusicEvent',
        name: `Jassy Ojeda en ${concert.venue}`,
        startDate: concert.time
          ? `${concert.date}T${concert.time}:00${spainOffsetLabel(concert.date, concert.time)}`
          : concert.date,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: concert.venue, address: postalAddress(concert.city) },
        image: [imageUrl],
        description: `Concierto de Jassy Ojeda en ${concert.venue}, ${concert.city}.`,
        performer,
        organizer: performer,
        url: concert.ticketUrl ?? `${siteUrl}#conciertos`,
        ...(concert.ticketUrl
          ? {
              offers: {
                '@type': 'Offer',
                url: concert.ticketUrl,
                availability: 'https://schema.org/InStock',
              },
            }
          : {}),
      })),
  };
}

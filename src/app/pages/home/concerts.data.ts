/**
 * LISTA DE CONCIERTOS
 *
 * Para añadir un concierto, copia un bloque y cambia los datos.
 * Solo hace falta la fecha (AAAA-MM-DD): la web decide sola si es
 * "próximo" o "realizado". El día siguiente al concierto (hora de España)
 * pasa automáticamente a "Concierto realizado".
 *
 * El orden da igual: los próximos salen arriba (el más cercano primero)
 * y los realizados debajo (el más reciente primero).
 *
 * Ejemplo:
 *   {
 *     id: 'sala-ejemplo-2026-12-25',      // único, sin espacios
 *     date: '2026-12-25',                 // AAAA-MM-DD
 *     time: '21:00',                      // opcional
 *     city: 'Málaga, España',
 *     venue: 'Sala de ejemplo',
 *     ticketUrl: 'https://...',           // opcional: botón "Entradas"
 *   },
 */
export type Concert = {
  id: string;
  /** Fecha del concierto en formato AAAA-MM-DD. */
  date: string;
  /** Hora opcional, por ejemplo '20:30'. */
  time?: string;
  city: string;
  venue: string;
  /** Enlace de venta de entradas; solo se muestra mientras el concierto no ha pasado. */
  ticketUrl?: string;
};

export const CONCERTS: readonly Concert[] = [
  {
    id: 'feria-torremolinos-2026-09-26',
    date: '2026-09-26',
    city: 'Torremolinos (Málaga), España',
    venue: 'Feria de Torremolinos',
  },
  {
    id: 'movida-flamenca-2-2026-08-01',
    date: '2026-08-01',
    city: 'Estepona (Málaga), España',
    venue: 'Movida Flamenca 2',
  },
  {
    id: 'plaza-nogalera-2026-07-23',
    date: '2026-07-23',
    city: 'Torremolinos (Málaga), España',
    venue: 'Inauguración de la Plaza de la Nogalera',
  },
  {
    id: 'peor-para-el-sol-2026-12-06',
    date: '2026-12-06',
    city: 'Madrid, España',
    venue: 'Peor para el Sol',
    time: '20:30',
  },
  {
    id: 'cochera-cabaret-2026-06-21',
    date: '2026-06-21',
    city: 'Málaga, España',
    venue: 'Cochera Cabaret',
  },
  {
    id: 'isla-sonica-2026-06-06',
    date: '2026-06-06',
    city: 'Isla Cristina (Huelva), España',
    venue: 'Isla Sónica',
  },
  {
    id: 'teatre-del-raval-2026-05-09',
    date: '2026-05-09',
    city: 'Gandía, España',
    venue: 'Teatre del Raval',
  },
  {
    id: 'sala-silikona-2026-05-02',
    date: '2026-05-02',
    city: 'Madrid, España',
    venue: 'Sala Silikona',
  },
  {
    id: 'garage-bar-elviris-2026-04-19',
    date: '2026-04-19',
    city: 'Jaén, España',
    venue: 'Garage Bar Elviris',
  },
  {
    id: 'sala-sideral-2026-04-18',
    date: '2026-04-18',
    city: 'Albacete, España',
    venue: 'Sala Sideral',
  },
  {
    id: 'sala-rem-2026-04-04',
    date: '2026-04-04',
    city: 'Murcia, España',
    venue: 'Sala Rem',
  },
  {
    id: 'sala-vesta-2026-04-03',
    date: '2026-04-03',
    city: 'Madrid, España',
    venue: 'Sala Vesta',
  },
  {
    id: 'gong-galaxy-club-2026-03-28',
    date: '2026-03-28',
    city: 'Oviedo, España',
    venue: 'Gong Galaxy Club',
  },
  {
    id: 'magclub-final-band-slam-2025-11-15',
    date: '2025-11-15',
    city: 'Gibraltar, Reino Unido',
    venue: 'Sala MagClub – Final Band Slam 2025 (2º Puesto)',
  },
  {
    id: 'magclub-band-slam-2025-11-08',
    date: '2025-11-08',
    city: 'Gibraltar, Reino Unido',
    venue: 'Sala MagClub – Band Slam 2025',
  },
  {
    id: 'malagacrea-2025-09-18',
    date: '2025-09-18',
    city: 'Málaga, España',
    venue: 'Eduardo Ocón – MálagaCrea (3º Puesto)',
  },
  {
    id: 'brisa-festival-2025-07-26',
    date: '2025-07-26',
    city: 'Málaga, España',
    venue: 'Brisa Festival',
  },
  {
    id: 'red-friday-2025-04-25',
    date: '2025-04-25',
    city: 'Málaga, España',
    venue: 'La Térmica – Red Friday',
  },
  {
    id: 'brisa-en-tu-barrio-2024-07-26',
    date: '2024-07-26',
    city: 'Málaga, España',
    venue: 'Eduardo Ocón – Brisa En Tu Barrio',
  },
];

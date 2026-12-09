import { Component, DOCUMENT, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { SHARE_IMAGE_URL, SITE_URL } from '../../site.config';
import { CONCERTS } from './concerts.data';
import {
  ConcertView,
  buildConcertList,
  concertIcs,
  concertsStructuredData,
  mapsUrl,
  todayInSpain,
} from './concerts';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private structuredData: HTMLScriptElement | null = null;

  /** Conciertos realizados que se ven sin pulsar "Leer más". */
  static readonly PAST_PREVIEW = 5;

  readonly concerts = buildConcertList(CONCERTS, todayInSpain());
  readonly upcomingConcerts = this.concerts.filter((concert) => concert.status === 'upcoming');
  readonly pastConcerts = this.concerts.filter((concert) => concert.status === 'past');
  readonly hiddenPastCount = Math.max(0, this.pastConcerts.length - HomeComponent.PAST_PREVIEW);
  showAllPast = false;

  get visibleConcerts() {
    const past = this.showAllPast
      ? this.pastConcerts
      : this.pastConcerts.slice(0, HomeComponent.PAST_PREVIEW);

    return [...this.upcomingConcerts, ...past];
  }

  togglePastConcerts(button: HTMLElement): void {
    this.showAllPast = !this.showAllPast;

    // Al plegar la lista, la página se acorta: mantenemos el botón a la vista.
    if (!this.showAllPast) {
      setTimeout(() => button.scrollIntoView({ block: 'center' }));
    }
  }

  isMobile = false;

  readonly mapsUrl = mapsUrl;

  ngOnInit(): void {
    this.checkScreenSize();
    this.addStructuredData();
  }

  ngOnDestroy(): void {
    this.structuredData?.remove();
  }

  /** Descarga el concierto como evento de calendario (.ics). */
  addToCalendar(concert: ConcertView): void {
    const blob = new Blob([concertIcs(concert)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = this.document.createElement('a');

    link.href = url;
    link.download = `jassy-ojeda-${concert.id}.ics`;
    this.document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Conciertos próximos en formato que entiende Google (schema.org). */
  private addStructuredData(): void {
    if (this.upcomingConcerts.length === 0) {
      return;
    }

    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'concerts-structured-data';
    script.textContent = JSON.stringify(
      concertsStructuredData(this.upcomingConcerts, SITE_URL, SHARE_IMAGE_URL),
    );
    this.document.getElementById(script.id)?.remove();
    this.document.head.appendChild(script);
    this.structuredData = script;
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    this.isMobile = window.innerWidth <= 768;
  }
}

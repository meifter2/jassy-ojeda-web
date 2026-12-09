import { Component, HostListener, OnInit } from '@angular/core';
import { CONCERTS } from './concerts.data';
import { buildConcertList, todayInSpain } from './concerts';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class HomeComponent implements OnInit {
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

  ngOnInit(): void {
    this.checkScreenSize();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    this.isMobile = window.innerWidth <= 768;
  }
}

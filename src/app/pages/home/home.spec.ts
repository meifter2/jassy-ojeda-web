import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HomeComponent } from './home';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the main home sections', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('#hero')).not.toBeNull();
    expect(element.querySelector('#conciertos')).not.toBeNull();
    expect(element.querySelector('#bio')).not.toBeNull();
  });

  it('should prioritize the hero image and lazy-load the biography image', () => {
    const element = fixture.nativeElement as HTMLElement;
    const heroImage = element.querySelector('.hero-image') as HTMLImageElement;
    const biographyImage = element.querySelector('.bio-right img') as HTMLImageElement;

    expect(heroImage.getAttribute('fetchpriority')).toBe('high');
    expect(heroImage.loading).toBe('eager');
    expect(heroImage.getAttribute('width')).toBe('1920');
    expect(heroImage.getAttribute('height')).toBe('640');
    expect(biographyImage.loading).toBe('lazy');
    expect(biographyImage.decoding).toBe('async');
  });

  it('shows every upcoming concert and only the latest past ones', () => {
    const element = fixture.nativeElement as HTMLElement;
    const pastShown = Math.min(HomeComponent.PAST_PREVIEW, component.pastConcerts.length);
    const rendered = element.querySelectorAll<HTMLElement>('.gig');

    expect(component.upcomingConcerts.length + component.pastConcerts.length).toBe(
      component.concerts.length,
    );
    expect(rendered.length).toBe(component.upcomingConcerts.length + pastShown);
    expect(element.querySelectorAll('.gig--upcoming').length).toBe(
      component.upcomingConcerts.length,
    );
    element.querySelectorAll('.gig--past').forEach((concert) => {
      expect(concert.querySelector('.gig__badge')?.textContent).toContain('Concierto realizado');
    });
  });

  it('expands and collapses the past concerts with "Leer más" / "Leer menos"', () => {
    const element = fixture.nativeElement as HTMLElement;
    const toggle = () => element.querySelector<HTMLButtonElement>('.gigs-more__btn');

    if (component.hiddenPastCount === 0) {
      expect(toggle()).toBeNull();
      return;
    }

    const collapsedCount = element.querySelectorAll('.gig').length;
    expect(toggle()?.textContent).toContain('Leer más');
    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');

    toggle()!.click();
    fixture.detectChanges();

    expect(element.querySelectorAll('.gig').length).toBe(component.concerts.length);
    expect(toggle()?.textContent).toContain('Leer menos');
    expect(toggle()?.getAttribute('aria-expanded')).toBe('true');

    toggle()!.click();
    fixture.detectChanges();

    expect(element.querySelectorAll('.gig').length).toBe(collapsedCount);
    expect(toggle()?.textContent).toContain('Leer más');
  });
});

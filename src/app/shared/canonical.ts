import { DOCUMENT, Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { SITE_URL } from '../site.config';

/**
 * Indica a Google la dirección oficial de cada página (jassyojeda.com), aunque
 * la web también se publique en otra dirección (GitHub Pages, vistas previas).
 */
@Injectable({ providedIn: 'root' })
export class CanonicalService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  start(siteUrl: string = SITE_URL): void {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const path = event.urlAfterRedirects.split(/[?#]/)[0].replace(/^\//, '');
        this.link().href = new URL(path, siteUrl).href;
      });
  }

  private link(): HTMLLinkElement {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }

    return link;
  }
}

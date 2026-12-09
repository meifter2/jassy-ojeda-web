import { DOCUMENT, Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

import { GOATCOUNTER_CODE } from '../site.config';

type GoatCounter = { count: (vars: { path: string }) => void };

/**
 * Contador de visitas con GoatCounter (sin cookies, no necesita banner).
 * Cuenta cada página que se ve, también al navegar dentro de la web.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private pendingPath: string | null = null;
  private lastPath: string | null = null;

  start(code: string = GOATCOUNTER_CODE): void {
    if (!code) {
      return;
    }

    const script = this.document.createElement('script');
    script.async = true;
    script.src = 'https://gc.zgo.at/count.js';
    script.dataset['goatcounter'] = `https://${code}.goatcounter.com/count`;
    // La app cuenta las páginas ella misma (también al cambiar de ruta).
    script.dataset['goatcounterSettings'] = JSON.stringify({ no_onload: true });
    script.addEventListener('load', () => this.flush());
    this.document.head.appendChild(script);

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.track(event.urlAfterRedirects.split(/[?#]/)[0] || '/'));
  }

  private track(path: string): void {
    // Saltar a #conciertos o #bio no es una página nueva.
    if (path === this.lastPath) {
      return;
    }
    this.lastPath = path;
    this.pendingPath = path;
    this.flush();
  }

  private flush(): void {
    const goatcounter = (this.document.defaultView as { goatcounter?: Partial<GoatCounter> } | null)
      ?.goatcounter;

    if (this.pendingPath && typeof goatcounter?.count === 'function') {
      goatcounter.count({ path: this.pendingPath });
      this.pendingPath = null;
    }
  }
}

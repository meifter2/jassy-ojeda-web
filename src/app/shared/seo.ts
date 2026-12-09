import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** Descripción por defecto: la misma que lleva src/index.html. */
export const DEFAULT_DESCRIPTION =
  'Jassy Ojeda, artista malagueño entre el pop, el flamenco, el R&B, la salsa y lo urbano. Música, vídeos, conciertos y contacto.';

/**
 * Pone el título de la pestaña y la descripción de cada página a partir de
 * `title` y `data.description` de cada ruta (app.routes.ts).
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? 'Jassy Ojeda';
    const description = this.deepestDescription(snapshot.root) ?? DEFAULT_DESCRIPTION;

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
  }

  private deepestDescription(route: ActivatedRouteSnapshot): string | undefined {
    let description: string | undefined;

    for (let current: ActivatedRouteSnapshot | null = route; current; current = current.firstChild) {
      description = (current.data['description'] as string | undefined) ?? description;
    }

    return description;
  }
}

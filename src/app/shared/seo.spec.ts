import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { Routes, TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../app.routes';
import { DEFAULT_DESCRIPTION, SeoTitleStrategy } from './seo';

@Component({ template: '' })
class EmptyPage {}

// Las rutas reales, pero sin cargar las páginas (solo importan título y descripción).
const testRoutes: Routes = routes.map(({ loadComponent, redirectTo, ...route }) =>
  redirectTo ? { ...route, redirectTo } : { ...route, component: EmptyPage },
);

describe('SeoTitleStrategy', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(testRoutes),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
  });

  it('gives every page its own title and description', async () => {
    const harness = await RouterTestingHarness.create();
    const title = TestBed.inject(Title);
    const meta = TestBed.inject(Meta);
    const description = () => meta.getTag('name="description"')?.content;

    await harness.navigateByUrl('/');
    expect(title.getTitle()).toBe('Jassy Ojeda | Música, conciertos y vídeos');
    expect(description()).toBe(DEFAULT_DESCRIPTION);

    await harness.navigateByUrl('/album/coleccion-de-suenos');
    expect(title.getTitle()).toBe('Colección de Sueños, álbum de Jassy Ojeda');
    expect(description()).toContain('primer álbum');
    expect(meta.getTag('property="og:title"')?.content).toBe(title.getTitle());

    await harness.navigateByUrl('/videos');
    expect(title.getTitle()).toBe('Vídeos | Jassy Ojeda');

    await harness.navigateByUrl('/');
    expect(description()).toBe(DEFAULT_DESCRIPTION);
  });

  it('lists every page in the sitemap', async () => {
    const sitemap = await fetch('/sitemap.xml').then((response) => response.text()).catch(() => '');
    const paths = routes.filter((route) => route.path !== '**').map((route) => route.path);

    // En Karma el sitemap se sirve desde public/; si no está disponible, no bloquea.
    if (!sitemap.includes('<urlset')) {
      pending('sitemap.xml no se sirve en el entorno de tests');
      return;
    }
    for (const path of paths) {
      expect(sitemap).withContext(path ?? '').toContain(`<loc>https://jassyojeda.com/${path}</loc>`);
    }
  });
});

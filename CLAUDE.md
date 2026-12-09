# Web de Jassy Ojeda

Web de artista en Angular 20 (standalone, rutas lazy) — textos de la web en español.

Publicación (las dos se disparan con cada push a `main`):
- **Vercel → https://jassyojeda.com/ (la oficial).** Build `ng build` en la raíz; `vercel.json` reescribe
  las rutas a `index.html`. Cada push a otra rama crea una vista previa en Vercel.
- GitHub Pages → https://meifter2.github.io/jassy-ojeda-web/ (copia; su workflow además pasa los tests).
  Cada página declara como canónica su dirección en jassyojeda.com (`shared/canonical.ts`).

## Mapa (no hace falta explorar el repo)

- `src/app/pages/home/` — portada: cartel (hero), Spotify + videoclip destacado, conciertos, "Sobre mí".
  - `concerts.data.ts` — **lista de conciertos** (solo datos; instrucciones arriba del fichero).
  - `concerts.ts` — calcula próximo/realizado con la fecha de España, ordena la lista, y genera el enlace
    "Cómo llegar" (Maps), el .ics de "Añadir al calendario" y los datos para Google (schema.org MusicEvent).
  - `home.ts` — muestra todos los próximos + 5 últimos realizados (`PAST_PREVIEW`) con "Leer más / Leer menos".
  - `home.html` — el videoclip destacado de la portada es un `<iframe>` de YouTube escrito a mano aquí.
- `src/app/pages/videos/videos.data.ts` — **lista de videoclips** (el más nuevo primero).
- `src/app/pages/album/{coleccion-de-suenos,se-fue-el-verano}/` — páginas de álbum (+ `shared/album-gallery`).
- `src/app/pages/contact/` — formulario con EmailJS (`contact.config.ts`, claves públicas).
- `src/app/shared/{header,footer}/` — menú y pie (enlaces a Instagram, Spotify, YouTube).
- `src/app/shared/analytics.ts` — contador de visitas GoatCounter (sin cookies); se enciende con `GOATCOUNTER_CODE`.
- `src/app/site.config.ts` — `SITE_URL` (https://jassyojeda.com/), imagen al compartir y `GOATCOUNTER_CODE`.
- `src/app/shared/canonical.ts` — `<link rel="canonical">` por ruta hacia `SITE_URL`.
- `src/app/shared/seo.ts` — título y meta descripción por página, sacados de `title` y `data.description` en `app.routes.ts`.
- `public/robots.txt`, `public/sitemap.xml` — para Google. Ficha de artista (schema.org MusicGroup, `@id` `#artista`) en `src/index.html`.
- `src/index.html` — título, descripción y etiquetas Open Graph; imagen al compartir: `public/og-image.jpg` (1200×630).
- `src/assets/images/` — fotos y portadas (pesadas: no abrirlas salvo que haga falta verlas).
- `.github/workflows/deploy.yml` — en cada push a `main`: type-check, tests, build con
  `--base-href /jassy-ojeda-web/`, copia `index.html` → `404.html` (rutas directas) y publica.

## Tareas habituales

- **Añadir concierto**: un bloque en `concerts.data.ts` con `id`, `date: 'AAAA-MM-DD'`, `city`, `venue`
  y opcionales `time`, `ticketUrl`. No hay campo de estado: pasa a "realizado" solo el día siguiente.
- **Añadir videoclip**: bloque al principio de `VIDEOS` en `videos.data.ts`. Si lleva `referrerPolicy`,
  actualiza el número esperado en `videos.spec.ts` (`iframe[referrerpolicy]`).
- **Añadir una página**: ruta en `app.routes.ts` con `title` y `data.description`, y su `<url>` en `public/sitemap.xml`
  (un test comprueba que todas las rutas están en el sitemap).
- **Cambiar vídeo destacado de la portada**: `src` y `title` del iframe + el `<h3>` en `home.html`.

## Comandos

```bash
npx ngc -p tsconfig.app.json --noEmit && npx ngc -p tsconfig.spec.json --noEmit   # type-check
npx ng build --configuration production --base-href /jassy-ojeda-web/
npx ng test --watch=false --browsers=ChromeHeadless
```

En la nube (root) Chrome necesita `--no-sandbox`: usa un script envoltorio como `CHROME_BIN`
que haga `exec /opt/pw-browsers/chromium --no-sandbox "$@"`.

## Reglas

- Los tests no pueden depender de la fecha de hoy (CI bloquearía la publicación al añadir conciertos).
- Angular moderno: control flow `@if/@for`, componentes standalone; ver `.github/copilot-instructions.md` si hace falta más detalle.
- Publicar = push a `main` (despliega solo). Hazlo solo cuando el usuario lo pida.

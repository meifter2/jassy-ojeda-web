import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Jassy Ojeda | Música, conciertos y vídeos',
    loadComponent: () => import('./pages/home/home').then((module) => module.HomeComponent),
  },
  {
    path: 'videos',
    title: 'Vídeos | Jassy Ojeda',
    data: {
      description:
        'Todos los videoclips oficiales de Jassy Ojeda, artista malagueño entre el pop, el flamenco y lo urbano.',
    },
    loadComponent: () =>
      import('./pages/videos/videos').then((module) => module.VideosComponent),
  },
  {
    path: 'album/coleccion-de-suenos',
    title: 'Colección de Sueños, álbum de Jassy Ojeda',
    data: {
      description:
        'Colección de Sueños, primer álbum de Jassy Ojeda: el bloqueo emocional masculino contado desde una mirada sincera y crítica.',
    },
    loadComponent: () =>
      import('./pages/album/coleccion-de-suenos/coleccion-de-suenos').then(
        (module) => module.ColeccionDeSuenosComponent,
      ),
  },
  {
    path: 'album/se-fue-el-verano',
    title: 'Se Fue El Verano, EP de Jassy Ojeda',
    data: {
      description:
        'Se Fue El Verano, EP de Jassy Ojeda: himnos veraniegos con una reflexión mordaz sobre la industria musical.',
    },
    loadComponent: () =>
      import('./pages/album/se-fue-el-verano/se-fue-el-verano').then(
        (module) => module.SeFueElVeranoComponent,
      ),
  },
  {
    path: 'contacto',
    title: 'Contacto | Jassy Ojeda',
    data: {
      description: 'Escribe a Jassy Ojeda para contrataciones, prensa, colaboraciones o simplemente para saludar.',
    },
    loadComponent: () =>
      import('./pages/contact/contact').then((module) => module.ContactoComponent),
  },
  { path: '**', redirectTo: '' },
];

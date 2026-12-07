import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        redirectTo: 'html',
        pathMatch: 'full',
      },
      {
        path: 'html',
        data: { track: 'html' },
        loadComponent: () =>
          import('./pages/track-overview/track-overview').then((m) => m.TrackOverviewComponent),
      },
      {
        path: 'css',
        data: { track: 'css' },
        loadComponent: () =>
          import('./pages/track-overview/track-overview').then((m) => m.TrackOverviewComponent),
      },
      {
        path: 'js',
        data: { track: 'js' },
        loadComponent: () =>
          import('./pages/track-overview/track-overview').then((m) => m.TrackOverviewComponent),
      },
      {
        path: 'ts',
        data: { track: 'ts' },
        loadComponent: () =>
          import('./pages/track-overview/track-overview').then((m) => m.TrackOverviewComponent),
      },
      {
        path: 'angular',
        data: { track: 'angular' },
        loadComponent: () =>
          import('./pages/track-overview/track-overview').then((m) => m.TrackOverviewComponent),
      },
      {
        path: ':track/section/:sectionSlug',
        loadComponent: () =>
          import('./pages/section-overview/section-overview').then(
            (m) => m.SectionOverviewComponent,
          ),
      },
      // CSS: Блок 1 — Основы и каскад
      {
        path: 'css/introduction',
        loadComponent: () =>
          import('./pages/block-1/introduction/introduction').then((m) => m.Introduction),
      },
      {
        path: 'css/selectors',
        loadComponent: () =>
          import('./pages/block-1/selectors/selectors').then((m) => m.Selectors),
      },
      {
        path: 'css/css-resets',
        loadComponent: () =>
          import('./pages/block-1/css-resets/css-resets').then((m) => m.CssResets),
      },
      {
        path: 'css/units',
        loadComponent: () => import('./pages/block-2/units/units').then((m) => m.Units),
      },

      // CSS: Блок 2 — Блочная модель и поток
      {
        path: 'css/display',
        loadComponent: () => import('./pages/block-1/display/display').then((m) => m.Display),
      },
      {
        path: 'css/box-model',
        loadComponent: () => import('./pages/block-1/box-model/box-model').then((m) => m.BoxModel),
      },
      {
        path: 'css/overflow',
        loadComponent: () => import('./pages/block-2/overflow/overflow').then((m) => m.Overflow),
      },

      // CSS: Блок 3 — Типографика, цвет и декор
      {
        path: 'css/fonts',
        loadComponent: () => import('./pages/block-1/fonts/fonts').then((m) => m.Fonts),
      },
      {
        path: 'css/colors',
        loadComponent: () => import('./pages/block-1/colors/colors').then((m) => m.Colors),
      },
      {
        path: 'css/background',
        loadComponent: () =>
          import('./pages/block-1/background/background').then((m) => m.Background),
      },
      {
        path: 'css/borders-shadows',
        loadComponent: () =>
          import('./pages/block-1/borders-shadows/borders-shadows').then((m) => m.BordersShadows),
      },

      // CSS: Блок 4 — Раскладки и позиционирование
      {
        path: 'css/position',
        loadComponent: () => import('./pages/block-2/position/position').then((m) => m.Position),
      },
      {
        path: 'css/flexbox',
        loadComponent: () => import('./pages/block-2/flexbox/flexbox').then((m) => m.Flexbox),
      },
      {
        path: 'css/grid',
        loadComponent: () => import('./pages/block-2/grid/grid').then((m) => m.Grid),
      },
      {
        path: 'css/logical-legacy',
        loadComponent: () =>
          import('./pages/block-4/logical-legacy/logical-legacy').then((m) => m.LogicalLegacy),
      },

      // CSS: Блок 5 — Состояния и интерактив
      {
        path: 'css/pseudo-classes',
        loadComponent: () =>
          import('./pages/block-2/pseudo-classes/pseudo-classes').then((m) => m.PseudoClasses),
      },
      {
        path: 'css/pseudo-elements',
        loadComponent: () =>
          import('./pages/block-2/pseudo-elements/pseudo-elements').then((m) => m.PseudoElements),
      },
      {
        path: 'css/interactivity',
        loadComponent: () =>
          import('./pages/block-5/interactivity/interactivity').then((m) => m.Interactivity),
      },

      // CSS: Блок 6 — Динамика, адаптив и архитектура
      {
        path: 'css/transitions-transforms',
        loadComponent: () =>
          import('./pages/block-6/transitions-transforms/transitions-transforms').then(
            (m) => m.TransitionsTransforms,
          ),
      },
      {
        path: 'css/animations',
        loadComponent: () =>
          import('./pages/block-6/animations/animations').then((m) => m.Animations),
      },
      {
        path: 'css/responsive',
        loadComponent: () =>
          import('./pages/block-6/responsive/responsive').then((m) => m.Responsive),
      },
      {
        path: 'css/css-variables',
        loadComponent: () =>
          import('./pages/block-6/css-variables/css-variables').then((m) => m.CssVariables),
      },
      {
        path: 'css/math-functions',
        loadComponent: () =>
          import('./pages/block-6/math-functions/math-functions').then((m) => m.MathFunctions),
      },

      // JS / Angular интерактивные визуализаторы
      {
        path: 'js/event-loop',
        loadComponent: () =>
          import('./pages/js/event-loop/event-loop').then((m) => m.EventLoopPage),
      },
      {
        path: 'angular/signals-playground',
        loadComponent: () =>
          import('./pages/angular/signals-playground/signals-playground').then(
            (m) => m.SignalsPlaygroundPage,
          ),
      },

      // Markdown-статьи (HTML, JS, TS, Angular)
      {
        path: 'article/:category/:subcategory/:article',
        loadComponent: () =>
          import('./features/article-viewer/article-viewer.component').then(
            (m) => m.ArticleViewerComponent,
          ),
      },
      {
        path: '**',
        redirectTo: 'html',
      },
    ],
  },
];

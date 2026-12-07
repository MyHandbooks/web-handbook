export type HandbookTrack = 'html' | 'css' | 'js' | 'ts' | 'angular';

export interface TrackMeta {
  id: HandbookTrack;
  label: string;
  title: string;
}

export const HANDBOOK_TRACKS: TrackMeta[] = [
  { id: 'html', label: 'HTML', title: 'HTML и доступность' },
  { id: 'css', label: 'CSS', title: 'CSS Справочник' },
  { id: 'js', label: 'JS', title: 'JavaScript' },
  { id: 'ts', label: 'TS', title: 'TypeScript' },
  { id: 'angular', label: 'Angular', title: 'Angular и архитектура' },
];

export interface NavigationItem {
  id: string;
  title: string;
  route: string;
  keywords: string[];
  planned?: boolean;
}

export interface NavigationSection {
  title: string;
  items: NavigationItem[];
}

export interface NavigationContext {
  sectionTitle: string;
  current: NavigationItem;
  prev: NavigationItem | null;
  next: NavigationItem | null;
}

export const NAVIGATION_CONFIG: NavigationSection[] = [
  {
    title: 'Раздел 1: Основы и каскад',
    items: [
      {
        id: '1',
        title: 'Введение, каскад и @layer',
        route: 'css/introduction',
        keywords: [
          'анатомия',
          'подключение',
          'inline',
          'internal',
          'external',
          'каскад',
          'наследование',
          '@layer',
        ],
      },
      {
        id: '2',
        title: 'Селекторы, приоритет, Nesting и :has()',
        route: 'css/selectors',
        keywords: [
          'селектор',
          'тег',
          'класс',
          'id',
          'атрибут',
          'специфичность',
          'приоритет',
          'вложенность',
          'nesting',
          ':has',
        ],
      },
      {
        id: '3',
        title: 'Обнуляющие стили (Reset и Normalize)',
        route: 'css/css-resets',
        keywords: ['reset', 'normalize', 'сброс стилей', 'универсальный селектор'],
      },
      {
        id: '4',
        title: 'Единицы измерения (px, %, rem, em, dvh, ch)',
        route: 'css/units',
        keywords: ['px', 'em', 'rem', 'percent', 'vw', 'vh', 'dvh', 'svh', 'ch', 'относительные'],
      },
    ],
  },
  {
    title: 'Раздел 2: Блочная модель и поток',
    items: [
      {
        id: '5',
        title: 'Поток и display (block, inline, flow-root)',
        route: 'css/display',
        keywords: ['block', 'inline', 'inline-block', 'flow-root', 'none', 'поток', 'размеры'],
      },
      {
        id: '6',
        title: 'Блочная модель (box-sizing, margin, padding)',
        route: 'css/box-model',
        keywords: ['padding', 'margin', 'box-sizing', 'content-box', 'border-box', 'схлопывание'],
      },
      {
        id: '7',
        title: 'Переполнение и видимость (overflow, opacity)',
        route: 'css/overflow',
        keywords: ['overflow', 'clip', 'text-overflow', 'opacity', 'visibility', 'переполнение'],
      },
    ],
  },
  {
    title: 'Раздел 3: Типографика, цвет и декор',
    items: [
      {
        id: '8',
        title: 'Шрифты и типографика (@font-face, line-height)',
        route: 'css/fonts',
        keywords: ['шрифты', 'font-family', 'font-face', 'font-weight', 'line-height'],
      },
      {
        id: '9',
        title: 'Цвета в CSS (HEX, RGB, HSL, OKLCH)',
        route: 'css/colors',
        keywords: ['hex', 'rgb', 'hsl', 'oklch', 'color-mix', 'light-dark', 'currentcolor'],
      },
      {
        id: '10',
        title: 'Фоновые изображения и градиенты',
        route: 'css/background',
        keywords: ['background', 'background-image', 'linear-gradient', 'radial-gradient', 'conic-gradient'],
      },
      {
        id: '11',
        title: 'Рамки, контуры и тени',
        route: 'css/borders-shadows',
        keywords: ['border', 'outline', 'box-shadow', 'text-shadow', 'border-radius', 'тени', 'рамка'],
      },
    ],
  },
  {
    title: 'Раздел 4: Раскладки и позиционирование',
    items: [
      {
        id: '12',
        title: 'Позиционирование (position, z-index)',
        route: 'css/position',
        keywords: ['static', 'relative', 'absolute', 'fixed', 'sticky', 'z-index', 'контекст наложения'],
      },
      {
        id: '13',
        title: 'Flexbox Layout',
        route: 'css/flexbox',
        keywords: ['flex', 'align-items', 'justify-content', 'flex-direction', 'flex-wrap', 'gap', 'order'],
      },
      {
        id: '14',
        title: 'Grid Layout (и subgrid)',
        route: 'css/grid',
        keywords: ['grid', 'template', 'repeat', 'minmax', 'auto-fit', 'subgrid', 'gap', 'сетка'],
      },
      {
        id: '15',
        title: 'Логические свойства и медиа-контейнеры',
        route: 'css/logical-legacy',
        keywords: ['logical-properties', 'margin-inline', 'padding-block', 'aspect-ratio', 'object-fit', 'float'],
      },
    ],
  },
  {
    title: 'Раздел 5: Состояния и интерактив',
    items: [
      {
        id: '16',
        title: 'Псевдоклассы (:hover, :focus-visible, :nth-child)',
        route: 'css/pseudo-classes',
        keywords: ['hover', 'active', 'focus', 'focus-visible', 'nth-child', 'is', 'where', 'not'],
      },
      {
        id: '17',
        title: 'Псевдоэлементы (::before, ::after, ::marker)',
        route: 'css/pseudo-elements',
        keywords: ['before', 'after', 'placeholder', 'selection', 'marker', 'псевдоэлементы'],
      },
      {
        id: '18',
        title: 'Взаимодействие (cursor, pointer-events, accent-color)',
        route: 'css/interactivity',
        keywords: ['cursor', 'pointer-events', 'user-select', 'scroll-behavior', 'accent-color'],
      },
    ],
  },
  {
    title: 'Раздел 6: Динамика, адаптив и архитектура',
    items: [
      {
        id: '19',
        title: 'Переходы и трансформации (transition, transform)',
        route: 'css/transitions-transforms',
        keywords: ['transition', 'transform', 'scale', 'rotate', 'translate', 'cubic-bezier'],
      },
      {
        id: '20',
        title: 'Анимации (@keyframes, animation)',
        route: 'css/animations',
        keywords: ['keyframes', 'animation', 'infinite', 'prefers-reduced-motion', 'анимация'],
      },
      {
        id: '21',
        title: 'Адаптивная вёрстка (@media и @container)',
        route: 'css/responsive',
        keywords: ['media', 'container', 'viewport', 'breakpoint', 'адаптивность', 'медиа-запросы'],
      },
      {
        id: '22',
        title: 'CSS-переменные (var, темизация, @property)',
        route: 'css/css-variables',
        keywords: ['var', 'custom-properties', 'root', '@property', 'темы', 'переменные'],
      },
      {
        id: '23',
        title: 'Математические функции (calc, min, max, clamp)',
        route: 'css/math-functions',
        keywords: ['calc', 'min', 'max', 'clamp', 'математика', 'флюидная типографика'],
      },
    ],
  },
];

export function findNavigationContext(routePath: string): NavigationContext | null {
  const flatItems: { item: NavigationItem; sectionTitle: string }[] = [];

  for (const section of NAVIGATION_CONFIG) {
    for (const item of section.items) {
      flatItems.push({ item, sectionTitle: section.title });
    }
  }

  const index = flatItems.findIndex((entry) => entry.item.route === routePath);
  if (index === -1) {
    return null;
  }

  return {
    sectionTitle: flatItems[index].sectionTitle,
    current: flatItems[index].item,
    prev: index > 0 ? flatItems[index - 1].item : null,
    next: index < flatItems.length - 1 ? flatItems[index + 1].item : null,
  };
}

# Адаптивная графика picture, srcset и SVG

Правильное подключение изображений экономит трафик на мобильных устройствах, улучшает Core Web Vitals (LCP и CLS) и предотвращает сдвиги макета.

## Базовые атрибуты `<img>`

- Всегда указывайте `width` и `height` (или `aspect-ratio` в CSS), чтобы браузер зарезервировал место до загрузки картинки и не возникал CLS.
- `loading="lazy"` — откладывает загрузку картинок ниже первого экрана. Для главного hero-изображения (LCP) `loading="lazy"` ставить **нельзя**.
- `decoding="async"` — позволяет декодировать изображение вне основного потока.
- `fetchpriority="high"` — повышает приоритет загрузки главного баннера/LCP-картинки.

```html
<img
  src="/images/hero-800.webp"
  srcset="/images/hero-400.webp 400w, /images/hero-800.webp 800w, /images/hero-1600.webp 1600w"
  sizes="(max-width: 768px) 100vw, 800px"
  width="800"
  height="450"
  fetchpriority="high"
  alt="Главный экран приложения"
/>
```

## Тег `<picture>` для форматов и art direction

- Используйте `<picture>`, когда нужно отдать современный формат (`avif`, `webp`) с фолбэком на `jpg`/`png`, или показать разную кадрировку на мобильном и десктопе (`media="..."`).

```html
<picture>
  <source media="(max-width: 600px)" srcset="/img/banner-mobile.avif" type="image/avif" />
  <source srcset="/img/banner-desktop.avif" type="image/avif" />
  <source srcset="/img/banner-desktop.webp" type="image/webp" />
  <img src="/img/banner-desktop.jpg" alt="Баннер" width="1200" height="600" />
</picture>
```

## Подводные камни

1. **Забытый `<img>` внутри `<picture>`:** `<picture>` — это только обёртка; без финального `<img>` внутри ничего не отрисуется, а `alt` и размеры задаются именно на `<img>`.
2. **Встроенный SVG vs `<img>`:** используйте inline `<svg>`, если иконку нужно красить через `currentColor` или анимировать; для тяжёлых иллюстраций лучше `<img src="icon.svg">`, чтобы браузер кэшировал файл.

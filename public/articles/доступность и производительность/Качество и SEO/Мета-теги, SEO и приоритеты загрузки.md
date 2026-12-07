# Мета-теги, SEO и приоритеты загрузки

Грамотный `<head>` помогает поисковикам, мессенджерам (OpenGraph-превью) и браузеру быстрее загружать критические ресурсы.

## Обязательный минимум в `<head>`

```html
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Заголовок страницы — Web Handbook</title>
  <meta name="description" content="Краткое описание страницы для поисковой выдачи (120–160 символов)." />
  <link rel="canonical" href="https://example.com/page" />
</head>
```

## OpenGraph и соцсети

Чтобы ссылки красиво отображались в Telegram, VK и мессенджерах:

```html
<meta property="og:type" content="website" />
<meta property="og:title" content="Заголовок карточки" />
<meta property="og:description" content="Короткое описание для превью." />
<meta property="og:image" content="https://example.com/preview.jpg" />
<meta property="og:url" content="https://example.com/page" />
```

## Resource Hints: `preload`, `preconnect`, `prefetch`

| Директива | Когда применять | Эффект |
| :--- | :--- | :--- |
| `<link rel="preconnect" href="...">` | Сторонние CDN / шрифты (Google Fonts) | Заранее устанавливает DNS + TCP + TLS |
| `<link rel="preload" as="font" crossorigin>` | Критический шрифт или LCP-картинка | Грузится с высоким приоритетом в текущем окне |
| `<link rel="prefetch" href="...">` | Ресурс следующей вероятной страницы | Грузится в фоне с низким приоритетом |

## Подводные камни

1. **Блокирующие `<script>` в `<head>`:** обычные `<script src="...">` без `defer` или `type="module"` останавливают парсинг HTML до загрузки и выполнения скрипта.
2. **Злоупотребление `preload`:** если пометить `preload` слишком много файлов, они начнут конкурировать с критическим CSS и главным изображением.

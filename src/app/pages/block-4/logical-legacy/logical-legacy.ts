import { Component, computed, signal } from '@angular/core';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CodeBlock } from '../../../components/code-block/code-block';

@Component({
  selector: 'app-logical-legacy',
  standalone: true,
  imports: [
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    CheatSheet,
    InfoBlock,
    CodeBlock,
  ],
  templateUrl: './logical-legacy.html',
  styleUrl: './logical-legacy.scss',
})
export class LogicalLegacy {
  protected readonly dir = signal<string>('ltr');
  protected readonly paddingInline = signal<number>(16);
  protected readonly aspectRatio = signal<string>('16 / 9');
  protected readonly objectFit = signal<string>('cover');

  protected readonly dirOptions = ['ltr', 'rtl'];
  protected readonly aspectRatioOptions = ['auto', '16 / 9', '4 / 3', '1 / 1'];
  protected readonly objectFitOptions = ['cover', 'contain', 'fill'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'card-rtl', label: 'RTL-карточка' },
    { id: 'ratio-16-9', label: 'Формат 16:9' },
    { id: 'ratio-square', label: 'Квадрат 1:1' },
    { id: 'cover-crop', label: 'Вписать (contain)' },
  ];

  protected readonly activePresetId = computed<string | null>(() => {
    const d = this.dir();
    const pad = this.paddingInline();
    const ar = this.aspectRatio();
    const fit = this.objectFit();

    if (d === 'rtl' && pad === 24 && ar === '16 / 9' && fit === 'cover') return 'card-rtl';
    if (d === 'ltr' && pad === 16 && ar === '16 / 9' && fit === 'cover') return 'ratio-16-9';
    if (d === 'ltr' && pad === 20 && ar === '1 / 1' && fit === 'cover') return 'ratio-square';
    if (d === 'ltr' && pad === 16 && ar === '4 / 3' && fit === 'contain') return 'cover-crop';
    return null;
  });

  // Встроенное SVG-изображение 800x400 (2:1) для наглядной демонстрации aspect-ratio и object-fit без внешних ресурсов
  protected readonly mediaPlaceholderSrc =
    "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 400'%3E%3Cdefs%3E%3ClinearGradient id='sky' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231c7ed6'/%3E%3Cstop offset='100%25' stop-color='%237048e8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='400' fill='url(%23sky)'/%3E%3Ccircle cx='620' cy='110' r='54' fill='%23ffd43b'/%3E%3Cpath d='M0 320 L180 180 L340 290 L520 150 L800 340 L800 400 L0 400 Z' fill='%231864ab' opacity='0.65'/%3E%3Cpath d='M0 360 L260 230 L470 340 L680 210 L800 310 L800 400 L0 400 Z' fill='%230b7285' opacity='0.85'/%3E%3Ctext x='40' y='64' fill='%23ffffff' font-family='monospace' font-size='28' font-weight='bold'%3ESVG 800x400 (2:1)%3C/text%3E%3C/svg%3E";

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'margin-inline',
      values: '<length> | auto',
      description: 'Горизонтальные внешние отступы по оси текста (start и end)',
      example: 'margin-inline: auto;',
    },
    {
      property: 'padding-block',
      values: '<length>',
      description: 'Вертикальные внутренние отступы сверху и снизу (в горизонтальном письме)',
      example: 'padding-block: 1rem;',
    },
    {
      property: 'inset-inline',
      values: '<length> | auto',
      description: 'Логическое смещение слева и справа (замена left / right для position)',
      example: 'inset-inline-end: 12px;',
    },
    {
      property: 'aspect-ratio',
      values: 'auto | <width> / <height>',
      description: 'Предпочтительное соотношение сторон блока',
      example: 'aspect-ratio: 16 / 9;',
    },
    {
      property: 'object-fit',
      values: 'cover | contain | fill | none',
      description: 'Способ масштабирования изображения или видео внутри контейнера',
      example: 'object-fit: cover;',
    },
    {
      property: 'float',
      values: 'left | right | none | inline-start',
      description: 'Устаревший способ раскладки сеток; сегодня используется для обтекания текстом',
      example: 'float: inline-start;',
    },
  ];

  protected readonly code = computed(() => {
    return `.logical-card {
  direction: ${this.dir()};
  padding-inline: ${this.paddingInline()}px;
  padding-block: 16px;
  border-inline-start: 4px solid var(--primary);
}

.media-frame {
  aspect-ratio: ${this.aspectRatio()};
}

.media-frame img {
  width: 100%;
  height: 100%;
  object-fit: ${this.objectFit()};
}`;
  });

  protected readonly legacyComparisonCode = `/* Устаревший трюк с padding-top (Aspect Ratio Hack) */
.legacy-video-box {
  position: relative;
  width: 100%;
  padding-top: 56.25%; /* 9 / 16 = 0.5625 */
}
.legacy-video-box > iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* Современный CSS */
.modern-video-box {
  width: 100%;
  aspect-ratio: 16 / 9;
}`;

  protected applyPreset(presetId: string): void {
    switch (presetId) {
      case 'card-rtl':
        this.dir.set('rtl');
        this.paddingInline.set(24);
        this.aspectRatio.set('16 / 9');
        this.objectFit.set('cover');
        break;
      case 'ratio-16-9':
        this.dir.set('ltr');
        this.paddingInline.set(16);
        this.aspectRatio.set('16 / 9');
        this.objectFit.set('cover');
        break;
      case 'ratio-square':
        this.dir.set('ltr');
        this.paddingInline.set(20);
        this.aspectRatio.set('1 / 1');
        this.objectFit.set('cover');
        break;
      case 'cover-crop':
        this.dir.set('ltr');
        this.paddingInline.set(16);
        this.aspectRatio.set('4 / 3');
        this.objectFit.set('contain');
        break;
    }
  }

  protected reset(): void {
    this.dir.set('ltr');
    this.paddingInline.set(16);
    this.aspectRatio.set('16 / 9');
    this.objectFit.set('cover');
  }
}

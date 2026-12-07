import { Component, signal, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CodeBlock } from '../../../components/code-block/code-block';

@Component({
  selector: 'app-fonts',
  standalone: true,
  imports: [
    NgStyle,
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    CheatSheet,
    InfoBlock,
    CodeBlock,
  ],
  templateUrl: './fonts.html',
  styleUrl: './fonts.scss',
})
export class Fonts {
  protected readonly presets: PlaygroundPreset[] = [
    {
      id: 'editorial',
      label: 'Editorial',
      description: 'Журнальный набор с засечками и комфортным интерлиньяжем',
    },
    {
      id: 'ui-compact',
      label: 'UI Compact',
      description: 'Компактный интерфейсный шрифт для карточек и таблиц',
    },
    {
      id: 'code-mono',
      label: 'Code Mono',
      description: 'Моноширинный шрифт для фрагментов кода и терминала',
    },
    {
      id: 'display-bold',
      label: 'Display Bold',
      description: 'Крупный акцентный заголовок с плотным трекингом',
    },
  ];

  protected readonly activePresetId = signal<string | null>('editorial');

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'font-family',
      values: '"Roboto", system-ui, sans-serif',
      description: 'Приоритетный стек шрифтов с обязательным общим семейством (fallback) в конце.',
      example: 'font-family: "Inter", system-ui, sans-serif;',
    },
    {
      property: 'font-size',
      values: '<length> | clamp() (например, 1rem)',
      description: 'Задаёт размер кегля; рекомендуется использовать rem или адаптивный clamp().',
      example: 'font-size: 1.125rem;',
    },
    {
      property: 'font-weight',
      values: '100..900 | normal | bold',
      description: 'Насыщенность (жирность) начертания. Стандартный текст — 400, заголовки — 600–700.',
      example: 'font-weight: 700;',
    },
    {
      property: 'line-height',
      values: '<number> (без единиц, например 1.5)',
      description: 'Межстрочный интервал. Безразмерное число умножается на текущий font-size элемента.',
      example: 'line-height: 1.5;',
    },
    {
      property: 'letter-spacing',
      values: 'normal | <length> (px, em)',
      description: 'Дополнительный межбуквенный интервал. Для верхнего регистра часто добавляют 0.05em.',
      example: 'letter-spacing: 0.04em;',
    },
    {
      property: '@font-face',
      values: 'src + font-display: swap',
      description: 'Подключение локального шрифта WOFF2 с мгновенным показом системного фоллбека.',
      example: 'font-display: swap;',
    },
  ];

  protected readonly fontFamily = signal<'sans-serif' | 'serif' | 'monospace' | 'cursive'>(
    'serif',
  );
  protected readonly fontSizeValue = signal<number>(1.15);
  protected readonly fontSizeUnit = signal<string>('rem');

  protected readonly fontWeight = signal<string>('400');
  protected readonly lineHeight = signal<number>(1.6);
  protected readonly letterSpacing = signal<number>(0);
  protected readonly fontStyle = signal<'normal' | 'italic'>('normal');
  protected readonly textTransform = signal<'none' | 'uppercase' | 'lowercase' | 'capitalize'>(
    'none',
  );

  protected applyPreset(presetId: string): void {
    this.activePresetId.set(presetId);

    if (presetId === 'editorial') {
      this.fontFamily.set('serif');
      this.fontSizeValue.set(1.15);
      this.fontSizeUnit.set('rem');
      this.fontWeight.set('400');
      this.lineHeight.set(1.6);
      this.letterSpacing.set(0);
      this.fontStyle.set('normal');
      this.textTransform.set('none');
      return;
    }

    if (presetId === 'ui-compact') {
      this.fontFamily.set('sans-serif');
      this.fontSizeValue.set(0.95);
      this.fontSizeUnit.set('rem');
      this.fontWeight.set('400');
      this.lineHeight.set(1.4);
      this.letterSpacing.set(0);
      this.fontStyle.set('normal');
      this.textTransform.set('none');
      return;
    }

    if (presetId === 'code-mono') {
      this.fontFamily.set('monospace');
      this.fontSizeValue.set(0.95);
      this.fontSizeUnit.set('rem');
      this.fontWeight.set('400');
      this.lineHeight.set(1.5);
      this.letterSpacing.set(0);
      this.fontStyle.set('normal');
      this.textTransform.set('none');
      return;
    }

    if (presetId === 'display-bold') {
      this.fontFamily.set('sans-serif');
      this.fontSizeValue.set(1.5);
      this.fontSizeUnit.set('rem');
      this.fontWeight.set('900');
      this.lineHeight.set(1.15);
      this.letterSpacing.set(-1);
      this.fontStyle.set('normal');
      this.textTransform.set('uppercase');
    }
  }

  protected resetPlayground(): void {
    this.applyPreset('editorial');
  }

  protected readonly fontFaceCode = signal<string>(
    `/* Подключение локального шрифта */
@font-face {
  font-family: 'MyCustomFont';
  src: url('/fonts/mycustomfont.woff2') format('woff2'),
       url('/fonts/mycustomfont.woff') format('woff');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}`,
  );

  // Обновленный маппинг на шрифты с полной поддержкой веса 900
  protected readonly targetStyles = computed(() => {
    const family = this.fontFamily();
    let fontStack = 'sans-serif';

    if (family === 'sans-serif') {
      fontStack = '"Roboto", sans-serif';
    } else if (family === 'serif') {
      fontStack = '"Merriweather", Georgia, serif';
    } else if (family === 'monospace') {
      fontStack = '"Source Code Pro", monospace';
    } else if (family === 'cursive') {
      fontStack = '"Montserrat Alternates", cursive';
    }

    return {
      'font-family': fontStack,
      'font-size': `${this.fontSizeValue()}${this.fontSizeUnit()}`,
      'font-weight': this.fontWeight(),
      'line-height': this.lineHeight(),
      'letter-spacing': `${this.letterSpacing()}px`,
      'font-style': this.fontStyle(),
      'text-transform': this.textTransform(),
    };
  });

  protected readonly generatedCss = computed(() => {
    return `.text-preview {
  font-family: ${this.fontFamily()}, system-ui, sans-serif;
  font-size: ${this.fontSizeValue()}${this.fontSizeUnit()};
  font-weight: ${this.fontWeight()};
  line-height: ${this.lineHeight()};
  letter-spacing: ${this.letterSpacing()}px;
  font-style: ${this.fontStyle()};
  text-transform: ${this.textTransform()};
}`;
  });
}

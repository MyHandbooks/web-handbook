import { Component, signal, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { ColorSelector } from '../../../components/color-selector/color-selector';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

@Component({
  selector: 'app-background',
  standalone: true,
  imports: [
    NgStyle,
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    ColorSelector,
    CheatSheet,
    InfoBlock,
  ],
  templateUrl: './background.html',
  styleUrl: './background.scss',
})
export class Background {
  protected readonly presets: PlaygroundPreset[] = [
    {
      id: 'cover-center',
      label: 'Cover Center',
      description: 'Изображение полностью заполняет блок по центру',
    },
    {
      id: 'contain-repeat',
      label: 'Contain / Tile',
      description: 'Вписанное или повторяющееся фоновое изображение',
    },
    {
      id: 'gradient-card',
      label: 'Gradient Card',
      description: 'Диагональный линейный градиент 135deg',
    },
  ];

  protected readonly activePresetId = signal<string | null>('gradient-card');

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'background-color',
      values: '<color> | transparent',
      description: 'Заливает фон элемента сплошным цветом (HEX, RGB, HSL, OKLCH).',
      example: 'background-color: #1c7ed6;',
    },
    {
      property: 'background-image',
      values: 'url(...) | <gradient> | none',
      description: 'Задаёт одно или несколько фоновых изображений либо градиентов.',
      example: 'background-image: url("/img/hero.webp");',
    },
    {
      property: 'background-size',
      values: 'cover | contain | auto | <length>',
      description: 'cover заполняет блок целиком (с обрезкой), contain вписывает без обрезки.',
      example: 'background-size: cover;',
    },
    {
      property: 'background-position',
      values: 'center | top left | 50% 50%',
      description: 'Определяет точку выравнивания фонового изображения внутри контейнера.',
      example: 'background-position: center;',
    },
    {
      property: 'linear-gradient()',
      values: 'linear-gradient(135deg, c1, c2)',
      description: 'Плавный линейный переход между цветами вдоль заданного угла или направления.',
      example: 'background-image: linear-gradient(135deg, #22b8cf, #7048e8);',
    },
    {
      property: 'radial-gradient()',
      values: 'radial-gradient(circle, c1, c2)',
      description: 'Круговой или эллиптический градиент, расходящийся от центра к краям.',
      example: 'background-image: radial-gradient(circle, #22b8cf, #7048e8);',
    },
    {
      property: 'conic-gradient()',
      values: 'conic-gradient(from 0deg, c1, c2)',
      description: 'Конический градиент по окружности — удобен для круговых диаграмм и индикаторов.',
      example: 'background-image: conic-gradient(#22b8cf 0% 65%, #e9ecef 65% 100%);',
    },
  ];

  // Выбор режима фона: сплошной цвет, градиент или фоновое изображение
  protected readonly bgMode = signal<'color' | 'gradient' | 'image'>('gradient');

  // Параметры для сплошного цвета
  protected readonly solidColor = signal<string>('#1c7ed6');

  // Параметры для градиентов
  protected readonly gradientType = signal<'linear' | 'radial'>('linear');
  protected readonly gradientAngle = signal<number>(135);
  protected readonly gradientColor1 = signal<string>('#22b8cf');
  protected readonly gradientColor2 = signal<string>('#7048e8');

  // Параметры для фонового изображения
  protected readonly bgRepeat = signal<'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y'>(
    'no-repeat',
  );
  protected readonly bgSize = signal<'cover' | 'contain' | 'auto'>('cover');
  protected readonly bgPosition = signal<'center' | 'top left' | 'bottom right'>('center');
  protected readonly bgAttachment = signal<'scroll' | 'fixed' | 'local'>('scroll');

  protected applyPreset(presetId: string): void {
    this.activePresetId.set(presetId);

    if (presetId === 'cover-center') {
      this.bgMode.set('image');
      this.bgSize.set('cover');
      this.bgRepeat.set('no-repeat');
      this.bgPosition.set('center');
      this.bgAttachment.set('scroll');
      return;
    }

    if (presetId === 'contain-repeat') {
      this.bgMode.set('image');
      this.bgSize.set('auto');
      this.bgRepeat.set('repeat');
      this.bgPosition.set('top left');
      this.bgAttachment.set('scroll');
      return;
    }

    if (presetId === 'gradient-card') {
      this.bgMode.set('gradient');
      this.gradientType.set('linear');
      this.gradientAngle.set(135);
      this.gradientColor1.set('#22b8cf');
      this.gradientColor2.set('#7048e8');
    }
  }

  protected resetPlayground(): void {
    this.applyPreset('gradient-card');
  }

  // Умный выбор URL в зависимости от выбранного размера для сохранения четкости
  protected readonly bgImageUrl = computed(() => {
    const size = this.bgSize();
    // Для растягивания используем высокое разрешение (1000px)
    if (size === 'cover' || size === 'contain') {
      return 'url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80")';
    }
    // Для отображения сетки повторения используем маленькую плитку (150px)
    return 'url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=150&q=80")';
  });

  // Обработчик изменения размера: при растяжении отключаем повторение
  protected onSizeChange(size: string): void {
    const typedSize = size as 'cover' | 'contain' | 'auto';
    this.bgSize.set(typedSize);
    if (typedSize === 'cover' || typedSize === 'contain') {
      this.bgRepeat.set('no-repeat');
    }
  }

  // Обработчик изменения повторения: при включении плитки сбрасываем размер в auto
  protected onRepeatChange(repeat: string): void {
    const typedRepeat = repeat as 'no-repeat' | 'repeat' | 'repeat-x' | 'repeat-y';
    this.bgRepeat.set(typedRepeat);
    if (typedRepeat !== 'no-repeat') {
      this.bgSize.set('auto');
    }
  }

  // Вычисляемые стили для демонстрационного элемента в превью
  protected readonly targetStyles = computed(() => {
    const mode = this.bgMode();

    if (mode === 'color') {
      return {
        'background-color': this.solidColor(),
        'background-image': 'none',
      };
    }

    if (mode === 'gradient') {
      const type = this.gradientType();
      const col1 = this.gradientColor1();
      const col2 = this.gradientColor2();
      const angle = this.gradientAngle();

      const image =
        type === 'linear'
          ? `linear-gradient(${angle}deg, ${col1}, ${col2})`
          : `radial-gradient(circle, ${col1}, ${col2})`;

      return {
        'background-image': image,
        'background-color': 'transparent',
      };
    }

    // Режим изображения (bgMode === 'image')
    return {
      'background-image': this.bgImageUrl(),
      'background-repeat': this.bgRepeat(),
      'background-size': this.bgSize(),
      'background-position': this.bgPosition(),
      'background-attachment': this.bgAttachment(),
      'background-color': 'var(--surface-page)',
    };
  });

  // Генерация динамического CSS-кода для шпаргалки
  protected readonly generatedCss = computed(() => {
    const mode = this.bgMode();

    if (mode === 'color') {
      return `.preview-box {
  background-color: ${this.solidColor()};
}`;
    }

    if (mode === 'gradient') {
      const type = this.gradientType();
      const col1 = this.gradientColor1();
      const col2 = this.gradientColor2();
      const angle = this.gradientAngle();

      if (type === 'linear') {
        return `.preview-box {
  background-image: linear-gradient(${angle}deg, ${col1}, ${col2});
}`;
      } else {
        return `.preview-box {
  background-image: radial-gradient(circle, ${col1}, ${col2});
}`;
      }
    }

    // Режим изображения
    return `.preview-box {
  background-image: url('beach.jpg');
  background-repeat: ${this.bgRepeat()};
  background-size: ${this.bgSize()};
  background-position: ${this.bgPosition()};
  background-attachment: ${this.bgAttachment()};
}`;
  });
}

import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CodeBlock } from '../../../components/code-block/code-block';

@Component({
  selector: 'app-transitions-transforms',
  standalone: true,
  imports: [
    CommonModule,
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    CheatSheet,
    InfoBlock,
    CodeBlock,
  ],
  templateUrl: './transitions-transforms.html',
  styleUrl: './transitions-transforms.scss',
})
export class TransitionsTransforms {
  protected readonly stateOptions = ['Нормальное состояние', 'Активное (:hover)'];
  protected readonly timingOptions = [
    'ease',
    'linear',
    'ease-in-out',
    'cubic-bezier(0.34, 1.56, 0.64, 1)',
  ];

  protected readonly presets: PlaygroundPreset[] = [
    {
      id: 'hover-lift',
      label: 'Hover Lift',
      description: 'Плавный сдвиг и лёгкое увеличение при наведении',
    },
    {
      id: 'spin-scale',
      label: 'Spin & Scale',
      description: 'Поворот на 180 градусов с масштабированием',
    },
    {
      id: 'skew-card',
      label: 'Skew Card',
      description: 'Динамичный наклон и сдвиг карточки',
    },
    {
      id: 'snappy-spring',
      label: 'Snappy Spring',
      description: 'Пружинистый отклик через cubic-bezier',
    },
  ];

  protected readonly activePresetId = signal<string | null>('hover-lift');
  protected readonly activeState = signal<string>('Нормальное состояние');
  protected readonly translateX = signal<number>(16);
  protected readonly rotate = signal<number>(0);
  protected readonly scale = signal<number>(1.1);
  protected readonly skewX = signal<number>(0);
  protected readonly duration = signal<number>(300);
  protected readonly durationUnit = signal<string>('ms');
  protected readonly timing = signal<string>('ease');

  protected readonly isTransformed = computed(
    () => this.activeState() === 'Активное (:hover)',
  );

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'transition-property',
      values: 'all | transform | opacity | none',
      description: 'Указывает, какие именно CSS-свойства должны изменяться плавно.',
      example: 'transition-property: transform, opacity;',
    },
    {
      property: 'transition-duration',
      values: '<time> (например, 250ms, 0.4s)',
      description: 'Задаёт длительность перехода от исходного состояния к целевому.',
      example: 'transition-duration: 300ms;',
    },
    {
      property: 'transition-timing-function',
      values: 'ease | linear | ease-in-out | cubic-bezier(...)',
      description: 'Определяет кривую ускорения анимации во времени.',
      example: 'transition-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1);',
    },
    {
      property: 'transform: translate()',
      values: 'translate(x, y) | translateX() | translateY()',
      description: 'Сдвигает элемент по осям X и Y без влияния на поток документа.',
      example: 'transform: translateX(24px);',
    },
    {
      property: 'transform: scale()',
      values: 'scale(n) | scale(x, y)',
      description: 'Масштабирует элемент относительно его опорной точки.',
      example: 'transform: scale(1.1);',
    },
    {
      property: 'transform: rotate()',
      values: '<angle> (deg | rad | turn)',
      description: 'Поворачивает элемент по часовой стрелке или против неё.',
      example: 'transform: rotate(15deg);',
    },
    {
      property: 'transform-origin',
      values: 'center | top left | 50% 50% | <length>',
      description: 'Задаёт точку отсчёта, вокруг которой применяются rotate и scale.',
      example: 'transform-origin: center center;',
    },
  ];

  protected readonly previewVars = computed(() => ({
    '--tx': `${this.translateX()}px`,
    '--rot': `${this.rotate()}deg`,
    '--scale': `${this.scale()}`,
    '--skew': `${this.skewX()}deg`,
    '--dur': `${this.duration()}ms`,
    '--timing': this.timing(),
  }));

  protected readonly code = computed(() => {
    const transforms = [
      `translateX(${this.translateX()}px)`,
      `rotate(${this.rotate()}deg)`,
      `scale(${this.scale()})`,
    ];
    if (this.skewX() !== 0) {
      transforms.push(`skewX(${this.skewX()}deg)`);
    }

    return `.card {
  transform: translateX(0) rotate(0deg) scale(1);
  transition-property: transform;
  transition-duration: ${this.duration()}ms;
  transition-timing-function: ${this.timing()};
}

.card:hover,
.card.is-active {
  transform: ${transforms.join(' ')};
}`;
  });

  protected readonly performanceBadCode = `/* Медленно: вызывает Layout (пересчёт геометрии) и Paint на каждом кадре */
.box:hover {
  margin-left: 40px;
  width: 220px;
}`;

  protected readonly performanceGoodCode = `/* Быстро (60fps): выполняется на уровне GPU Compositor без Layout и Paint */
.box:hover {
  transform: translateX(40px) scale(1.1);
  opacity: 0.9;
}`;

  protected applyPreset(presetId: string): void {
    this.activePresetId.set(presetId);

    switch (presetId) {
      case 'hover-lift':
        this.activeState.set('Активное (:hover)');
        this.translateX.set(16);
        this.rotate.set(0);
        this.scale.set(1.1);
        this.skewX.set(0);
        this.duration.set(300);
        this.timing.set('ease');
        break;
      case 'spin-scale':
        this.activeState.set('Активное (:hover)');
        this.translateX.set(0);
        this.rotate.set(180);
        this.scale.set(1.2);
        this.skewX.set(0);
        this.duration.set(600);
        this.timing.set('ease-in-out');
        break;
      case 'skew-card':
        this.activeState.set('Активное (:hover)');
        this.translateX.set(24);
        this.rotate.set(-6);
        this.scale.set(1.05);
        this.skewX.set(10);
        this.duration.set(350);
        this.timing.set('ease');
        break;
      case 'snappy-spring':
        this.activeState.set('Активное (:hover)');
        this.translateX.set(30);
        this.rotate.set(12);
        this.scale.set(1.25);
        this.skewX.set(0);
        this.duration.set(450);
        this.timing.set('cubic-bezier(0.34, 1.56, 0.64, 1)');
        break;
    }
  }

  protected resetPlayground(): void {
    this.activePresetId.set('hover-lift');
    this.activeState.set('Нормальное состояние');
    this.translateX.set(16);
    this.rotate.set(0);
    this.scale.set(1.1);
    this.skewX.set(0);
    this.duration.set(300);
    this.timing.set('ease');
  }
}

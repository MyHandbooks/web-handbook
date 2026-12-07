import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';
import { CodeBlock } from '../../../components/code-block/code-block';

@Component({
  selector: 'app-animations',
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
  templateUrl: './animations.html',
  styleUrl: './animations.scss',
})
export class Animations {
  protected readonly animOptions = ['pulse', 'bounce', 'spin', 'slide'];
  protected readonly directionOptions = ['normal', 'alternate'];
  protected readonly playStateOptions = ['running', 'paused'];

  protected readonly presets: PlaygroundPreset[] = [
    {
      id: 'pulse',
      label: 'Pulse',
      description: 'Плавное биение и изменение прозрачности',
    },
    {
      id: 'bounce',
      label: 'Bounce',
      description: 'Прыгающее движение по вертикали',
    },
    {
      id: 'orbit',
      label: 'Orbit',
      description: 'Непрерывное вращение элемента',
    },
    {
      id: 'paused',
      label: 'Paused',
      description: 'Поставленная на паузу анимация',
    },
  ];

  protected readonly activePresetId = signal<string | null>('pulse');
  protected readonly presetAnim = signal<string>('pulse');
  protected readonly duration = signal<number>(1.5);
  protected readonly durationUnit = signal<string>('s');
  protected readonly direction = signal<string>('alternate');
  protected readonly playState = signal<string>('running');

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: '@keyframes',
      values: 'from / to | 0% ... 100%',
      description: 'Определяет ключевые кадры и промежуточные состояния анимации.',
      example: '@keyframes pulse {\n  0%, 100% { transform: scale(1); }\n  50% { transform: scale(1.12); }\n}',
    },
    {
      property: 'animation-name',
      values: '<ident> | none',
      description: 'Связывает элемент с именем правила @keyframes.',
      example: 'animation-name: pulse;',
    },
    {
      property: 'animation-duration',
      values: '<time> (например, 1.5s, 800ms)',
      description: 'Задаёт время выполнения одного полного цикла анимации.',
      example: 'animation-duration: 1.5s;',
    },
    {
      property: 'animation-iteration-count',
      values: '<number> | infinite',
      description: 'Определяет количество повторений; infinite запускает бесконечный цикл.',
      example: 'animation-iteration-count: infinite;',
    },
    {
      property: 'animation-direction',
      values: 'normal | reverse | alternate | alternate-reverse',
      description: 'Управляет направлением воспроизведения, включая маятник (alternate).',
      example: 'animation-direction: alternate;',
    },
    {
      property: 'animation-fill-mode',
      values: 'none | forwards | backwards | both',
      description: 'Указывает, сохраняются ли стили последнего кадра после завершения (forwards).',
      example: 'animation-fill-mode: forwards;',
    },
    {
      property: 'animation-play-state',
      values: 'running | paused',
      description: 'Позволяет ставить анимацию на паузу и возобновлять её без сброса.',
      example: 'animation-play-state: paused;',
    },
  ];

  protected readonly previewVars = computed(() => ({
    '--anim-dur': `${this.duration()}s`,
    '--anim-dir': this.direction(),
    '--anim-state': this.playState(),
  }));

  protected readonly code = computed(() => {
    return `.animated-box {
  animation-name: ${this.presetAnim()};
  animation-duration: ${this.duration()}s;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: ${this.direction()};
  animation-play-state: ${this.playState()};
}`;
  });

  protected readonly reducedMotionCode = `@media (prefers-reduced-motion: reduce) {
  .animated-box {
    animation-duration: 0.01ms;
    animation-iteration-count: 1;
    transition-duration: 0.01ms;
  }
}`;

  protected applyPreset(presetId: string): void {
    this.activePresetId.set(presetId);

    switch (presetId) {
      case 'pulse':
        this.presetAnim.set('pulse');
        this.duration.set(1.5);
        this.direction.set('alternate');
        this.playState.set('running');
        break;
      case 'bounce':
        this.presetAnim.set('bounce');
        this.duration.set(0.9);
        this.direction.set('alternate');
        this.playState.set('running');
        break;
      case 'orbit':
        this.presetAnim.set('spin');
        this.duration.set(2);
        this.direction.set('normal');
        this.playState.set('running');
        break;
      case 'paused':
        this.presetAnim.set('slide');
        this.duration.set(1.8);
        this.direction.set('alternate');
        this.playState.set('paused');
        break;
    }
  }

  protected resetPlayground(): void {
    this.activePresetId.set('pulse');
    this.presetAnim.set('pulse');
    this.duration.set(1.5);
    this.direction.set('alternate');
    this.playState.set('running');
  }
}

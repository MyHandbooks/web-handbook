import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

@Component({
  selector: 'app-flexbox',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Playground,
    PlaygroundSlider,
    PlaygroundToggle,
    CheatSheet,
    InfoBlock,
  ],
  templateUrl: './flexbox.html',
  styleUrl: './flexbox.scss',
})
export class Flexbox {
  // Направления главной оси
  protected readonly flexDirection = signal<'row' | 'row-reverse' | 'column' | 'column-reverse'>(
    'row',
  );

  // Выравнивание вдоль главной оси
  protected readonly justifyContent = signal<
    'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
  >('flex-start');

  // Выравнивание вдоль поперечной оси
  protected readonly alignItems = signal<
    'flex-start' | 'flex-end' | 'center' | 'baseline' | 'stretch'
  >('stretch');

  // Перенос элементов на новую строку
  protected readonly flexWrap = signal<'nowrap' | 'wrap' | 'wrap-reverse'>('nowrap');

  // Расстояние между элементами (в пикселях)
  protected readonly gapVal = signal<number>(10);

  // Количество дочерних элементов в симуляторе
  protected readonly itemCount = signal<number>(3);

  // Опции для переключателей пульта управления
  protected readonly directionOptions = ['row', 'row-reverse', 'column', 'column-reverse'];
  protected readonly justifyOptions = [
    'flex-start',
    'flex-end',
    'center',
    'space-between',
    'space-around',
    'space-evenly',
  ];
  protected readonly alignOptions = ['flex-start', 'flex-end', 'center', 'baseline', 'stretch'];
  protected readonly wrapOptions = ['nowrap', 'wrap', 'wrap-reverse'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'center-both', label: 'По центру' },
    { id: 'navbar-between', label: 'Навбар (between)' },
    { id: 'wrap-cards', label: 'Сетка с переносом' },
    { id: 'vertical-stack', label: 'Стек (column)' },
  ];

  protected readonly activePresetId = computed<string | null>(() => {
    const dir = this.flexDirection();
    const jc = this.justifyContent();
    const ai = this.alignItems();
    const wrap = this.flexWrap();
    const gap = this.gapVal();
    const count = this.itemCount();

    if (dir === 'row' && jc === 'center' && ai === 'center' && wrap === 'nowrap' && gap === 12 && count === 3) {
      return 'center-both';
    }
    if (
      dir === 'row' &&
      jc === 'space-between' &&
      ai === 'center' &&
      wrap === 'nowrap' &&
      gap === 16 &&
      count === 3
    ) {
      return 'navbar-between';
    }
    if (dir === 'row' && jc === 'flex-start' && ai === 'stretch' && wrap === 'wrap' && gap === 12 && count === 8) {
      return 'wrap-cards';
    }
    if (
      dir === 'column' &&
      jc === 'flex-start' &&
      ai === 'stretch' &&
      wrap === 'nowrap' &&
      gap === 10 &&
      count === 4
    ) {
      return 'vertical-stack';
    }
    return null;
  });

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'display: flex',
      values: 'flex | inline-flex',
      description: 'Включает flex-контекст для прямых потомков элемента',
      example: 'display: flex;',
    },
    {
      property: 'flex-direction',
      values: 'row | row-reverse | column | column-reverse',
      description: 'Задает направление главной оси контейнера',
      example: 'flex-direction: row;',
    },
    {
      property: 'justify-content',
      values: 'flex-start | center | space-between | space-evenly',
      description: 'Выравнивает элементы и распределяет свободное место вдоль главной оси',
      example: 'justify-content: space-between;',
    },
    {
      property: 'align-items',
      values: 'stretch | flex-start | center | flex-end | baseline',
      description: 'Выравнивает элементы вдоль поперечной оси',
      example: 'align-items: center;',
    },
    {
      property: 'flex-wrap',
      values: 'nowrap | wrap | wrap-reverse',
      description: 'Разрешает перенос элементов на новую строку при нехватке места',
      example: 'flex-wrap: wrap;',
    },
    {
      property: 'gap',
      values: '<length> | <row-gap> <column-gap>',
      description: 'Задает интервалы между flex-элементами без лишних внешних отступов',
      example: 'gap: 16px;',
    },
    {
      property: 'flex: 1',
      values: 'flex-grow flex-shrink flex-basis',
      description: 'Позволяет элементу равномерно занимать доступное свободное пространство',
      example: 'flex: 1;',
    },
  ];

  protected applyPreset(presetId: string): void {
    switch (presetId) {
      case 'center-both':
        this.flexDirection.set('row');
        this.justifyContent.set('center');
        this.alignItems.set('center');
        this.flexWrap.set('nowrap');
        this.gapVal.set(12);
        this.itemCount.set(3);
        break;
      case 'navbar-between':
        this.flexDirection.set('row');
        this.justifyContent.set('space-between');
        this.alignItems.set('center');
        this.flexWrap.set('nowrap');
        this.gapVal.set(16);
        this.itemCount.set(3);
        break;
      case 'wrap-cards':
        this.flexDirection.set('row');
        this.justifyContent.set('flex-start');
        this.alignItems.set('stretch');
        this.flexWrap.set('wrap');
        this.gapVal.set(12);
        this.itemCount.set(8);
        break;
      case 'vertical-stack':
        this.flexDirection.set('column');
        this.justifyContent.set('flex-start');
        this.alignItems.set('stretch');
        this.flexWrap.set('nowrap');
        this.gapVal.set(10);
        this.itemCount.set(4);
        break;
    }
  }

  protected reset(): void {
    this.flexDirection.set('row');
    this.justifyContent.set('flex-start');
    this.alignItems.set('stretch');
    this.flexWrap.set('nowrap');
    this.gapVal.set(10);
    this.itemCount.set(3);
  }

  // Вычисляемый реактивный массив элементов для отрисовки в шаблоне
  protected readonly flexItems = computed(() => {
    return Array.from({ length: this.itemCount() }, (_, i) => i + 1);
  });

  // Вычисляемый CSS-код для демонстрации в песочнице
  protected readonly code = computed(() => {
    return `.flex-container {
  display: flex;
  flex-direction: ${this.flexDirection()};
  justify-content: ${this.justifyContent()};
  align-items: ${this.alignItems()};
  flex-wrap: ${this.flexWrap()};
  gap: ${this.gapVal()}px;
}`;
  });

  // Вычисляемые стили для родительского flex-контейнера в превью
  protected readonly containerStyles = computed(() => {
    return {
      display: 'flex',
      'flex-direction': this.flexDirection(),
      'justify-content': this.justifyContent(),
      'align-items': this.alignItems(),
      'flex-wrap': this.flexWrap(),
      gap: `${this.gapVal()}px`,
      'background-color': 'var(--surface-page)',
      border: '2px dashed var(--gray-400)',
      'border-radius': '8px',
      padding: '15px',
      width: '100%',
      'min-height': '280px',
      'box-sizing': 'border-box',
      transition: 'all 0.15s ease-out',
    };
  });
}

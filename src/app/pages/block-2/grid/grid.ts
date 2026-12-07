import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Playground, PlaygroundPreset } from '../../../components/playground/playground';
import { PlaygroundSlider } from '../../../components/playground/components/playground-slider/playground-slider';
import { PlaygroundToggle } from '../../../components/playground/components/playground-toggle/playground-toggle';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

@Component({
  selector: 'app-grid',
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
  templateUrl: './grid.html',
  styleUrl: './grid.scss',
})
export class Grid {
  // Выбор шаблона колонок
  protected readonly columnsPreset = signal<string>('repeat(3, 1fr)');

  // Выбор шаблона строк
  protected readonly rowsPreset = signal<string>('auto');

  // Вертикальное выравнивание элементов в ячейках
  protected readonly alignItems = signal<'stretch' | 'start' | 'end' | 'center'>('stretch');

  // Горизонтальное выравнивание элементов в ячейках
  protected readonly justifyItems = signal<'stretch' | 'start' | 'end' | 'center'>('stretch');

  // Расстояние между ячейками сеток (в пикселях)
  protected readonly gapVal = signal<number>(15);

  // Количество ячеек в превью
  protected readonly itemCount = signal<number>(6);

  // Опции настроек для пульта управления
  protected readonly columnsPresetsList = [
    'repeat(3, 1fr)',
    'repeat(auto-fit, minmax(100px, 1fr))',
    '1fr 2fr 1fr',
    '120px 1fr',
  ];

  protected readonly rowsPresetsList = ['auto', 'repeat(2, 90px)', '80px auto'];
  protected readonly alignOptions = ['stretch', 'start', 'end', 'center'];
  protected readonly justifyOptions = ['stretch', 'start', 'end', 'center'];

  protected readonly presets: PlaygroundPreset[] = [
    { id: 'three-cols', label: '3 колонки' },
    { id: 'responsive-cards', label: 'Адаптивные карточки' },
    { id: 'sidebar-main', label: 'Сайдбар + контент' },
    { id: 'centered-grid', label: 'Центрирование' },
  ];

  protected readonly activePresetId = computed<string | null>(() => {
    const cols = this.columnsPreset();
    const rows = this.rowsPreset();
    const ai = this.alignItems();
    const ji = this.justifyItems();
    const gap = this.gapVal();
    const count = this.itemCount();

    if (
      cols === 'repeat(3, 1fr)' &&
      rows === 'auto' &&
      ai === 'stretch' &&
      ji === 'stretch' &&
      gap === 15 &&
      count === 6
    ) {
      return 'three-cols';
    }
    if (
      cols === 'repeat(auto-fit, minmax(100px, 1fr))' &&
      rows === 'auto' &&
      ai === 'stretch' &&
      ji === 'stretch' &&
      gap === 16 &&
      count === 8
    ) {
      return 'responsive-cards';
    }
    if (
      cols === '120px 1fr' &&
      rows === '80px auto' &&
      ai === 'stretch' &&
      ji === 'stretch' &&
      gap === 12 &&
      count === 4
    ) {
      return 'sidebar-main';
    }
    if (
      cols === 'repeat(3, 1fr)' &&
      rows === 'repeat(2, 90px)' &&
      ai === 'center' &&
      ji === 'center' &&
      gap === 16 &&
      count === 6
    ) {
      return 'centered-grid';
    }
    return null;
  });

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'display: grid',
      values: 'grid | inline-grid',
      description: 'Превращает элемент в двухмерный grid-контейнер',
      example: 'display: grid;',
    },
    {
      property: 'grid-template-columns',
      values: '<track-list> | none',
      description: 'Задает количество и размеры колонок сетки',
      example: 'grid-template-columns: 200px 1fr 1fr;',
    },
    {
      property: 'repeat(auto-fit, minmax(...))',
      values: 'auto-fit | auto-fill',
      description: 'Адаптивная сетка без медиа-запросов с переносом карточек',
      example: 'grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));',
    },
    {
      property: 'fr',
      values: '<number>fr',
      description: 'Гибкая доля свободного пространства контейнера',
      example: 'grid-template-columns: 1fr 2fr 1fr;',
    },
    {
      property: 'gap',
      values: '<row-gap> <column-gap>',
      description: 'Интервалы между строками и колонками сетки',
      example: 'gap: 16px;',
    },
    {
      property: 'place-items',
      values: '<align-items> <justify-items>',
      description: 'Сокращение для одновременного выравнивания по обеим осям',
      example: 'place-items: center;',
    },
    {
      property: 'grid-template-columns: subgrid',
      values: 'subgrid',
      description: 'Наследует треки колонок родительской сетки во вложенном гриде',
      example: 'display: grid;\ngrid-template-columns: subgrid;',
    },
  ];

  protected applyPreset(presetId: string): void {
    switch (presetId) {
      case 'three-cols':
        this.reset();
        break;
      case 'responsive-cards':
        this.columnsPreset.set('repeat(auto-fit, minmax(100px, 1fr))');
        this.rowsPreset.set('auto');
        this.alignItems.set('stretch');
        this.justifyItems.set('stretch');
        this.gapVal.set(16);
        this.itemCount.set(8);
        break;
      case 'sidebar-main':
        this.columnsPreset.set('120px 1fr');
        this.rowsPreset.set('80px auto');
        this.alignItems.set('stretch');
        this.justifyItems.set('stretch');
        this.gapVal.set(12);
        this.itemCount.set(4);
        break;
      case 'centered-grid':
        this.columnsPreset.set('repeat(3, 1fr)');
        this.rowsPreset.set('repeat(2, 90px)');
        this.alignItems.set('center');
        this.justifyItems.set('center');
        this.gapVal.set(16);
        this.itemCount.set(6);
        break;
    }
  }

  protected reset(): void {
    this.columnsPreset.set('repeat(3, 1fr)');
    this.rowsPreset.set('auto');
    this.alignItems.set('stretch');
    this.justifyItems.set('stretch');
    this.gapVal.set(15);
    this.itemCount.set(6);
  }

  // Вычисляемый список ячеек для шаблона
  protected readonly gridCells = computed(() => {
    return Array.from({ length: this.itemCount() }, (_, i) => i + 1);
  });

  // Генерируемый CSS-код для песочницы
  protected readonly code = computed(() => {
    return `.grid-container {
  display: grid;
  grid-template-columns: ${this.columnsPreset()};
  grid-template-rows: ${this.rowsPreset()};
  gap: ${this.gapVal()}px;
  align-items: ${this.alignItems()};
  justify-items: ${this.justifyItems()};
}`;
  });

  // Вычисляемые инлайн-стили родительского grid-контейнера в превью
  protected readonly containerStyles = computed(() => {
    return {
      display: 'grid',
      'grid-template-columns': this.columnsPreset(),
      'grid-template-rows': this.rowsPreset(),
      gap: `${this.gapVal()}px`,
      'align-items': this.alignItems(),
      'justify-items': this.justifyItems(),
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

import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { InfoBlock } from '../../../components/info-block/info-block';

export type EventLoopPhase = 'idle' | 'sync' | 'microtask' | 'macrotask' | 'done';

export interface EventLoopStep {
  activeLine: number;
  callStack: string[];
  microtasks: string[];
  macrotasks: string[];
  console: string[];
  phase: EventLoopPhase;
  explanation: string;
}

export interface EventLoopPreset {
  id: string;
  label: string;
  description: string;
  codeLines: string[];
  steps: EventLoopStep[];
}

const PRESETS: EventLoopPreset[] = [
  {
    id: 'sync-timeout-promise',
    label: 'Sync + setTimeout + Promise',
    description: 'Базовый приоритет очередей: синхронный код, затем Microtask Queue и только потом Macrotask Queue.',
    codeLines: [
      "console.log('1: start');",
      'setTimeout(() => {',
      "  console.log('2: timeout');",
      '}, 0);',
      'Promise.resolve().then(() => {',
      "  console.log('3: promise');",
      '});',
      "console.log('4: end');",
    ],
    steps: [
      {
        activeLine: 0,
        callStack: [],
        microtasks: [],
        macrotasks: [],
        console: [],
        phase: 'idle',
        explanation:
          'Начальное состояние: Call Stack и обе очереди пусты. Нажмите «Шаг вперед» или «Автозапуск», чтобы проследить выполнение скрипта.',
      },
      {
        activeLine: 1,
        callStack: ['<script>', "console.log('1: start')"],
        microtasks: [],
        macrotasks: [],
        console: ['1: start'],
        phase: 'sync',
        explanation:
          'Синхронный вызов console.log помещается в Call Stack, сразу выводит "1: start" и покидает стек.',
      },
      {
        activeLine: 2,
        callStack: ['<script>', 'setTimeout(cb, 0)'],
        microtasks: [],
        macrotasks: ['cb: timeout'],
        console: ['1: start'],
        phase: 'sync',
        explanation:
          'setTimeout регистрирует таймер в Web APIs. Даже при задержке 0 мс колбэк попадает в Macrotask Queue, а не выполняется сразу.',
      },
      {
        activeLine: 5,
        callStack: ['<script>', 'Promise.resolve().then(cb)'],
        microtasks: ['cb: promise'],
        macrotasks: ['cb: timeout'],
        console: ['1: start'],
        phase: 'sync',
        explanation:
          'Promise.resolve() уже выполнен, поэтому обработчик .then() сразу добавляется в Microtask Queue.',
      },
      {
        activeLine: 8,
        callStack: ['<script>', "console.log('4: end')"],
        microtasks: ['cb: promise'],
        macrotasks: ['cb: timeout'],
        console: ['1: start', '4: end'],
        phase: 'sync',
        explanation:
          'Синхронный console.log("4: end") выполняется немедленно. Основной скрипт завершается, Call Stack пустеет.',
      },
      {
        activeLine: 6,
        callStack: ['cb: promise', "console.log('3: promise')"],
        microtasks: [],
        macrotasks: ['cb: timeout'],
        console: ['1: start', '4: end', '3: promise'],
        phase: 'microtask',
        explanation:
          'Call Stack пуст — Event Loop сначала проверяет Microtask Queue и выполняет колбэк из Promise.then().',
      },
      {
        activeLine: 3,
        callStack: ['cb: timeout', "console.log('2: timeout')"],
        microtasks: [],
        macrotasks: [],
        console: ['1: start', '4: end', '3: promise', '2: timeout'],
        phase: 'macrotask',
        explanation:
          'Microtask Queue пуста. Event Loop берет первую задачу из Macrotask Queue и выполняет колбэк setTimeout.',
      },
      {
        activeLine: 0,
        callStack: [],
        microtasks: [],
        macrotasks: [],
        console: ['1: start', '4: end', '3: promise', '2: timeout'],
        phase: 'done',
        explanation:
          'Выполнение завершено! Итоговый порядок вывода: 1 -> 4 -> 3 -> 2, так как микрозадачи всегда приоритетнее макрозадач.',
      },
    ],
  },
  {
    id: 'nested-microtasks',
    label: 'Вложенные микрозадачи',
    description: 'Демонстрация полного опустошения Microtask Queue до перехода к следующей макрозадаче.',
    codeLines: [
      "setTimeout(() => console.log('1: macro'), 0);",
      'Promise.resolve().then(() => {',
      "  console.log('2: micro 1');",
      '  queueMicrotask(() => {',
      "    console.log('3: nested micro');",
      '  });',
      '});',
      'Promise.resolve().then(() => {',
      "  console.log('4: micro 2');",
      '});',
      "console.log('5: sync');",
    ],
    steps: [
      {
        activeLine: 0,
        callStack: [],
        microtasks: [],
        macrotasks: [],
        console: [],
        phase: 'idle',
        explanation:
          'Скрипт планирует одну макрозадачу и две микрозадачи, первая из которых добавляет еще одну вложенную микрозадачу.',
      },
      {
        activeLine: 1,
        callStack: ['<script>', 'setTimeout(cb, 0)'],
        microtasks: [],
        macrotasks: ['cb: macro'],
        console: [],
        phase: 'sync',
        explanation: 'setTimeout отправляет свой колбэк в Macrotask Queue.',
      },
      {
        activeLine: 2,
        callStack: ['<script>', 'Promise.then(micro 1)'],
        microtasks: ['cb: micro 1'],
        macrotasks: ['cb: macro'],
        console: [],
        phase: 'sync',
        explanation: 'Первый обработчик .then() помещается в Microtask Queue.',
      },
      {
        activeLine: 8,
        callStack: ['<script>', 'Promise.then(micro 2)'],
        microtasks: ['cb: micro 1', 'cb: micro 2'],
        macrotasks: ['cb: macro'],
        console: [],
        phase: 'sync',
        explanation: 'Второй обработчик .then() встает в конец Microtask Queue (принцип FIFO).',
      },
      {
        activeLine: 11,
        callStack: ['<script>', "console.log('5: sync')"],
        microtasks: ['cb: micro 1', 'cb: micro 2'],
        macrotasks: ['cb: macro'],
        console: ['5: sync'],
        phase: 'sync',
        explanation: 'Синхронный код завершается выводом "5: sync", после чего Call Stack освобождается.',
      },
      {
        activeLine: 3,
        callStack: ['cb: micro 1', "console.log('2: micro 1')"],
        microtasks: ['cb: micro 2'],
        macrotasks: ['cb: macro'],
        console: ['5: sync', '2: micro 1'],
        phase: 'microtask',
        explanation: 'Event Loop извлекает первую микрозадачу (cb: micro 1) и выводит "2: micro 1".',
      },
      {
        activeLine: 4,
        callStack: ['cb: micro 1', 'queueMicrotask(nested)'],
        microtasks: ['cb: micro 2', 'cb: nested micro'],
        macrotasks: ['cb: macro'],
        console: ['5: sync', '2: micro 1'],
        phase: 'microtask',
        explanation:
          'queueMicrotask добавляет новую задачу в конец Microtask Queue — сразу после уже ожидающей cb: micro 2.',
      },
      {
        activeLine: 9,
        callStack: ['cb: micro 2', "console.log('4: micro 2')"],
        microtasks: ['cb: nested micro'],
        macrotasks: ['cb: macro'],
        console: ['5: sync', '2: micro 1', '4: micro 2'],
        phase: 'microtask',
        explanation:
          'Выполняется вторая микрозадача cb: micro 2. Макрозадача продолжает ждать, пока очередь микрозадач не опустеет.',
      },
      {
        activeLine: 5,
        callStack: ['cb: nested micro', "console.log('3: nested micro')"],
        microtasks: [],
        macrotasks: ['cb: macro'],
        console: ['5: sync', '2: micro 1', '4: micro 2', '3: nested micro'],
        phase: 'microtask',
        explanation:
          'Вложенная микрозадача выполняется в том же цикле до перехода к макрозадачам и до рендеринга страницы.',
      },
      {
        activeLine: 1,
        callStack: ['cb: macro', "console.log('1: macro')"],
        microtasks: [],
        macrotasks: [],
        console: ['5: sync', '2: micro 1', '4: micro 2', '3: nested micro', '1: macro'],
        phase: 'macrotask',
        explanation:
          'Microtask Queue полностью пуста — Event Loop переходит к Macrotask Queue и выполняет setTimeout.',
      },
      {
        activeLine: 0,
        callStack: [],
        microtasks: [],
        macrotasks: [],
        console: ['5: sync', '2: micro 1', '4: micro 2', '3: nested micro', '1: macro'],
        phase: 'done',
        explanation:
          'Готово! Бесконечное планирование микрозадач внутри микрозадач полностью блокирует макрозадачи и отрисовку UI.',
      },
    ],
  },
  {
    id: 'async-await',
    label: 'async/await и очередь',
    description: 'Как await приостанавливает async-функцию и переносит ее продолжение в Microtask Queue.',
    codeLines: [
      'async function load() {',
      "  console.log('1: inside async');",
      '  await Promise.resolve();',
      "  console.log('2: after await');",
      '}',
      "console.log('3: before load');",
      'load();',
      "Promise.resolve().then(() => console.log('4: promise'));",
      "console.log('5: after load');",
    ],
    steps: [
      {
        activeLine: 0,
        callStack: [],
        microtasks: [],
        macrotasks: [],
        console: [],
        phase: 'idle',
        explanation:
          'async/await — синтаксический сахар над Promise. Код до первого await выполняется синхронно, а все после await попадает в Microtask Queue.',
      },
      {
        activeLine: 6,
        callStack: ['<script>', "console.log('3: before load')"],
        microtasks: [],
        macrotasks: [],
        console: ['3: before load'],
        phase: 'sync',
        explanation:
          'Объявление функции load() пропускается, выполняется синхронный console.log("3: before load").',
      },
      {
        activeLine: 2,
        callStack: ['<script>', 'load()', "console.log('1: inside async')"],
        microtasks: [],
        macrotasks: [],
        console: ['3: before load', '1: inside async'],
        phase: 'sync',
        explanation:
          'Вызов load() попадает в Call Stack. Тело async-функции до await выполняется синхронно и печатает "1: inside async".',
      },
      {
        activeLine: 3,
        callStack: ['<script>', 'load() [suspended]'],
        microtasks: ['resume load()'],
        macrotasks: [],
        console: ['3: before load', '1: inside async'],
        phase: 'sync',
        explanation:
          'На операторе await выполнение load() приостанавливается, фрейм уходит из стека, а продолжение (строка 4) ставится в Microtask Queue.',
      },
      {
        activeLine: 8,
        callStack: ['<script>', 'Promise.then(cb)'],
        microtasks: ['resume load()', 'cb: promise'],
        macrotasks: [],
        console: ['3: before load', '1: inside async'],
        phase: 'sync',
        explanation:
          'Обработчик .then() добавляет свой колбэк в Microtask Queue следом за продолжением функции load().',
      },
      {
        activeLine: 9,
        callStack: ['<script>', "console.log('5: after load')"],
        microtasks: ['resume load()', 'cb: promise'],
        macrotasks: [],
        console: ['3: before load', '1: inside async', '5: after load'],
        phase: 'sync',
        explanation:
          'Синхронный поток доходит до конца файла и печатает "5: after load". Call Stack полностью очищается.',
      },
      {
        activeLine: 4,
        callStack: ['resume load()', "console.log('2: after await')"],
        microtasks: ['cb: promise'],
        macrotasks: [],
        console: ['3: before load', '1: inside async', '5: after load', '2: after await'],
        phase: 'microtask',
        explanation:
          'Первая задача из Microtask Queue возобновляет выполнение load() после await и выводит "2: after await".',
      },
      {
        activeLine: 8,
        callStack: ['cb: promise', "console.log('4: promise')"],
        microtasks: [],
        macrotasks: [],
        console: ['3: before load', '1: inside async', '5: after load', '2: after await', '4: promise'],
        phase: 'microtask',
        explanation:
          'Следующая микрозадача из очереди выполняет колбэк Promise.then() и выводит "4: promise".',
      },
      {
        activeLine: 0,
        callStack: [],
        microtasks: [],
        macrotasks: [],
        console: ['3: before load', '1: inside async', '5: after load', '2: after await', '4: promise'],
        phase: 'done',
        explanation:
          'Выполнение завершено! Итоговый порядок: 3 -> 1 -> 5 -> 2 -> 4.',
      },
    ],
  },
];

@Component({
  selector: 'app-event-loop-page',
  standalone: true,
  imports: [CheatSheet, InfoBlock],
  templateUrl: './event-loop.html',
  styleUrl: './event-loop.scss',
})
export class EventLoopPage {
  private readonly destroyRef = inject(DestroyRef);
  private autoPlayTimer: ReturnType<typeof setInterval> | null = null;

  protected readonly presets = PRESETS;
  protected readonly activePresetId = signal<string>(PRESETS[0].id);
  protected readonly stepIndex = signal<number>(0);
  protected readonly isPlaying = signal<boolean>(false);

  protected readonly activePreset = computed<EventLoopPreset>(() => {
    const id = this.activePresetId();
    return this.presets.find((preset) => preset.id === id) ?? this.presets[0];
  });

  protected readonly currentStep = computed<EventLoopStep>(() => {
    const steps = this.activePreset().steps;
    const index = Math.min(Math.max(this.stepIndex(), 0), steps.length - 1);
    return steps[index];
  });

  protected readonly totalSteps = computed<number>(() => this.activePreset().steps.length);
  protected readonly canStepBack = computed<boolean>(() => this.stepIndex() > 0);
  protected readonly canStepForward = computed<boolean>(
    () => this.stepIndex() < this.totalSteps() - 1,
  );

  protected readonly phaseLabel = computed<string>(() => {
    switch (this.currentStep().phase) {
      case 'idle':
        return 'Ожидание запуска';
      case 'sync':
        return 'Синхронный код (Call Stack)';
      case 'microtask':
        return 'Microtask Queue';
      case 'macrotask':
        return 'Macrotask Queue';
      case 'done':
        return 'Завершено';
    }
  });

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'Call Stack',
      values: 'LIFO (Last In, First Out)',
      description: 'Стек вызовов, где синхронно выполняется текущий JavaScript-код',
      example: 'console.log("sync");',
    },
    {
      property: 'Microtask Queue',
      values: 'Promise.then | queueMicrotask | await',
      description: 'Очередь высокого приоритета: очищается полностью после каждого тика стека',
      example: 'queueMicrotask(() => work());',
    },
    {
      property: 'Macrotask Queue',
      values: 'setTimeout | setInterval | UI events',
      description: 'Очередь задач: за один цикл Event Loop берется только одна макрозадача',
      example: 'setTimeout(() => work(), 0);',
    },
    {
      property: 'requestAnimationFrame',
      values: 'Перед перерисовкой кадра (60/120 Hz)',
      description: 'Выполняется браузером перед repaint, после очистки Microtask Queue',
      example: 'requestAnimationFrame(draw);',
    },
  ];

  constructor() {
    this.destroyRef.onDestroy(() => this.stopAutoPlay());
  }

  protected selectPreset(presetId: string): void {
    if (presetId === this.activePresetId()) {
      return;
    }
    this.stopAutoPlay();
    this.activePresetId.set(presetId);
    this.stepIndex.set(0);
  }

  protected stepForward(): void {
    if (!this.canStepForward()) {
      this.stopAutoPlay();
      return;
    }
    this.stepIndex.update((index) => index + 1);
    if (!this.canStepForward()) {
      this.stopAutoPlay();
    }
  }

  protected stepBack(): void {
    if (!this.canStepBack()) {
      return;
    }
    this.stopAutoPlay();
    this.stepIndex.update((index) => index - 1);
  }

  protected reset(): void {
    this.stopAutoPlay();
    this.stepIndex.set(0);
  }

  protected toggleAutoPlay(): void {
    if (this.isPlaying()) {
      this.stopAutoPlay();
      return;
    }

    if (!this.canStepForward()) {
      this.stepIndex.set(0);
    }

    this.isPlaying.set(true);
    this.autoPlayTimer = setInterval(() => {
      if (this.canStepForward()) {
        this.stepIndex.update((index) => index + 1);
      }
      if (!this.canStepForward()) {
        this.stopAutoPlay();
      }
    }, 1150);
  }

  private stopAutoPlay(): void {
    if (this.autoPlayTimer !== null) {
      clearInterval(this.autoPlayTimer);
      this.autoPlayTimer = null;
    }
    this.isPlaying.set(false);
  }
}

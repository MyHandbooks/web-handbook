import { Component, computed, effect, signal, untracked } from '@angular/core';
import { CheatSheet, CheatSheetItem } from '../../../components/cheat-sheet/cheat-sheet';
import { CodeBlock } from '../../../components/code-block/code-block';
import { InfoBlock } from '../../../components/info-block/info-block';

export type NodeState = 'cached' | 'recomputed';

export interface EffectLogEntry {
  id: number;
  action: string;
  price: number;
  quantity: number;
  discountEnabled: boolean;
  subtotal: number;
  total: number;
  subtotalRecomputed: boolean;
  totalRecomputed: boolean;
}

export interface SignalPreset {
  id: string;
  label: string;
  description: string;
}

@Component({
  selector: 'app-signals-playground-page',
  standalone: true,
  imports: [CheatSheet, CodeBlock, InfoBlock],
  templateUrl: './signals-playground.html',
  styleUrl: './signals-playground.scss',
})
export class SignalsPlaygroundPage {
  // Источники данных (Writable Signals)
  protected readonly price = signal<number>(100);
  protected readonly quantity = signal<number>(2);
  protected readonly discountEnabled = signal<boolean>(false);

  // Внутренние счетчики пересчетов (нереактивные, чтобы не вызывать циклы)
  private subtotalComputations = 0;
  private totalComputations = 0;
  private prevSubtotalComputations = 0;
  private prevTotalComputations = 0;
  private effectRunsCount = 0;
  private pendingActionLabel = 'Инициализация графа';

  // Производные сигналы (Computed)
  protected readonly subtotal = computed<number>(() => {
    this.subtotalComputations += 1;
    return this.price() * this.quantity();
  });

  protected readonly total = computed<number>(() => {
    this.totalComputations += 1;
    const base = this.subtotal();
    if (this.discountEnabled()) {
      return Math.round(base * 0.85);
    }
    return base;
  });

  // Состояния узлов для визуальной индикации (cached vs recomputed)
  protected readonly priceState = signal<NodeState>('recomputed');
  protected readonly quantityState = signal<NodeState>('recomputed');
  protected readonly discountState = signal<NodeState>('recomputed');
  protected readonly subtotalState = signal<NodeState>('recomputed');
  protected readonly totalState = signal<NodeState>('recomputed');
  protected readonly effectState = signal<NodeState>('recomputed');

  // Счетчики для отображения в UI
  protected readonly subtotalRuns = signal<number>(0);
  protected readonly totalRuns = signal<number>(0);
  protected readonly effectRuns = signal<number>(0);

  // Лог выполнения effect и пояснение последнего шага
  protected readonly effectLogs = signal<EffectLogEntry[]>([]);
  protected readonly lastActionNote = signal<string>(
    'Начальное вычисление графа: все узлы вычислились впервые.',
  );

  protected readonly presets: SignalPreset[] = [
    {
      id: 'base',
      label: 'Базовый заказ',
      description: 'price = 100, quantity = 2, скидка выключена',
    },
    {
      id: 'discount-on',
      label: 'Включить скидку 15%',
      description: 'Меняет только discountEnabled: subtotal остается cached',
    },
    {
      id: 'bulk-order',
      label: 'Оптовый заказ',
      description: 'price = 250, quantity = 5, скидка включена',
    },
  ];

  protected readonly activePresetId = computed<string | null>(() => {
    const p = this.price();
    const q = this.quantity();
    const d = this.discountEnabled();

    if (p === 100 && q === 2 && !d) return 'base';
    if (p === 100 && q === 2 && d) return 'discount-on';
    if (p === 250 && q === 5 && d) return 'bulk-order';
    return null;
  });

  protected readonly codeSnippet = computed<string>(() => {
    return [
      `const price = signal(${this.price()});`,
      `const quantity = signal(${this.quantity()});`,
      `const discountEnabled = signal(${this.discountEnabled()});`,
      ``,
      `// Зависит только от price и quantity`,
      `const subtotal = computed(() => price() * quantity()); // ${this.subtotal()}`,
      ``,
      `// Динамически отслеживает discountEnabled и subtotal`,
      `const total = computed(() => {`,
      `  const base = subtotal();`,
      `  return discountEnabled() ? Math.round(base * 0.85) : base;`,
      `}); // ${this.total()}`,
      ``,
      `effect(() => {`,
      `  console.log('Итого:', total(), 'Скидка:', discountEnabled());`,
      `});`,
    ].join('\n');
  });

  protected readonly cheatSheetItems: CheatSheetItem[] = [
    {
      property: 'signal(initial)',
      values: 'WritableSignal<T>',
      description: 'Создает реактивный источник данных с методами .set() и .update()',
      example: 'const price = signal(100);',
    },
    {
      property: 'computed(() => ...)',
      values: 'Signal<T> (readonly)',
      description: 'Ленивое кэшируемое вычисление; пересчитывается только при изменении прочитанных сигналов',
      example: 'const subtotal = computed(() => price() * quantity());',
    },
    {
      property: 'effect(() => ...)',
      values: 'EffectRef',
      description: 'Побочный эффект, автоматически перезапускаемый при изменении зависимостей',
      example: 'effect(() => console.log(total()));',
    },
    {
      property: 'untracked(() => ...)',
      values: 'T',
      description: 'Читает значение сигнала внутри computed или effect без создания подписки',
      example: 'const current = untracked(() => price());',
    },
    {
      property: 'signal.update(fn)',
      values: 'void',
      description: 'Обновляет значение на основе предыдущего; для объектов нужно возвращать новую ссылку',
      example: 'price.update((v) => v + 1);',
    },
  ];

  // Реактивный эффект-логгер, отслеживающий total и discountEnabled
  private readonly graphLoggerEffect = effect(() => {
    const currentTotal = this.total();
    const discount = this.discountEnabled();
    const currentSubtotal = untracked(() => this.subtotal());
    const currentPrice = untracked(() => this.price());
    const currentQuantity = untracked(() => this.quantity());

    untracked(() => {
      this.effectRunsCount += 1;

      const subtotalRecomputed = this.subtotalComputations > this.prevSubtotalComputations;
      const totalRecomputed = this.totalComputations > this.prevTotalComputations;

      this.prevSubtotalComputations = this.subtotalComputations;
      this.prevTotalComputations = this.totalComputations;

      this.subtotalRuns.set(this.subtotalComputations);
      this.totalRuns.set(this.totalComputations);
      this.effectRuns.set(this.effectRunsCount);

      this.subtotalState.set(subtotalRecomputed ? 'recomputed' : 'cached');
      this.totalState.set(totalRecomputed ? 'recomputed' : 'cached');
      this.effectState.set('recomputed');

      const entry: EffectLogEntry = {
        id: this.effectRunsCount,
        action: this.pendingActionLabel,
        price: currentPrice,
        quantity: currentQuantity,
        discountEnabled: discount,
        subtotal: currentSubtotal,
        total: currentTotal,
        subtotalRecomputed,
        totalRecomputed,
      };

      this.effectLogs.update((logs) => [entry, ...logs].slice(0, 10));
      this.pendingActionLabel = 'Обновление графа';
    });
  });

  protected changePrice(delta: number): void {
    const next = Math.max(0, this.price() + delta);
    if (next === this.price()) {
      this.markNoOp('price', `price уже равен ${next}`);
      return;
    }

    this.pendingActionLabel = `price: ${this.price()} -> ${next}`;
    this.priceState.set('recomputed');
    this.quantityState.set('cached');
    this.discountState.set('cached');
    this.lastActionNote.set(
      `Сигнал price изменен (${delta > 0 ? '+' : ''}${delta}): пересчитаны subtotal, total и запущен effect.`,
    );
    this.price.set(next);
  }

  protected changeQuantity(delta: number): void {
    const next = Math.max(0, this.quantity() + delta);
    if (next === this.quantity()) {
      this.markNoOp('quantity', `quantity уже равен ${next}`);
      return;
    }

    this.pendingActionLabel = `quantity: ${this.quantity()} -> ${next}`;
    this.priceState.set('cached');
    this.quantityState.set('recomputed');
    this.discountState.set('cached');
    this.lastActionNote.set(
      `Сигнал quantity изменен (${delta > 0 ? '+' : ''}${delta}): пересчитаны subtotal, total и запущен effect.`,
    );
    this.quantity.set(next);
  }

  protected toggleDiscount(): void {
    const next = !this.discountEnabled();
    this.pendingActionLabel = `discountEnabled: ${next}`;
    this.priceState.set('cached');
    this.quantityState.set('cached');
    this.discountState.set('recomputed');
    this.lastActionNote.set(
      `Ветвление discountEnabled = ${next}: subtotal остался cached (не зависит от скидки), пересчитан только total и запущен effect.`,
    );
    this.discountEnabled.set(next);
  }

  protected writeSamePrice(): void {
    const current = this.price();
    this.price.set(current);
    this.markNoOp('price', `price.set(${current}) записал то же значение`);
  }

  protected applyPreset(presetId: string): void {
    switch (presetId) {
      case 'base':
        this.reset();
        break;
      case 'discount-on':
        this.pendingActionLabel = 'Сценарий: Включить скидку 15%';
        this.priceState.set(this.price() === 100 ? 'cached' : 'recomputed');
        this.quantityState.set(this.quantity() === 2 ? 'cached' : 'recomputed');
        this.discountState.set(!this.discountEnabled() ? 'recomputed' : 'cached');
        this.price.set(100);
        this.quantity.set(2);
        this.discountEnabled.set(true);
        this.lastActionNote.set('Активирован сценарий со скидкой 15%.');
        break;
      case 'bulk-order':
        this.pendingActionLabel = 'Сценарий: Оптовый заказ';
        this.priceState.set(this.price() === 250 ? 'cached' : 'recomputed');
        this.quantityState.set(this.quantity() === 5 ? 'cached' : 'recomputed');
        this.discountState.set(!this.discountEnabled() ? 'recomputed' : 'cached');
        this.price.set(250);
        this.quantity.set(5);
        this.discountEnabled.set(true);
        this.lastActionNote.set('Активирован сценарий оптового заказа.');
        break;
    }
  }

  protected reset(): void {
    const changed =
      this.price() !== 100 || this.quantity() !== 2 || this.discountEnabled() !== false;

    if (!changed) {
      this.markNoOp('price', 'Граф уже находится в исходном состоянии');
      return;
    }

    this.pendingActionLabel = 'Сброс к базовым значениям';
    this.priceState.set(this.price() !== 100 ? 'recomputed' : 'cached');
    this.quantityState.set(this.quantity() !== 2 ? 'recomputed' : 'cached');
    this.discountState.set(this.discountEnabled() !== false ? 'recomputed' : 'cached');
    this.price.set(100);
    this.quantity.set(2);
    this.discountEnabled.set(false);
    this.lastActionNote.set('Состояние сброшено к исходным значениям (100 x 2, без скидки).');
  }

  protected clearLogs(): void {
    this.effectLogs.set([]);
  }

  private markNoOp(source: 'price' | 'quantity', reason: string): void {
    this.priceState.set('cached');
    this.quantityState.set('cached');
    this.discountState.set('cached');
    this.subtotalState.set('cached');
    this.totalState.set('cached');
    this.effectState.set('cached');
    this.lastActionNote.set(
      `${reason} (${source}): проверка Object.is вернула true, пересчеты и effect пропущены.`,
    );
  }
}

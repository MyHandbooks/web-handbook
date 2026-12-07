import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';

export type RxjsOperatorName = 'switchMap' | 'mergeMap' | 'concatMap' | 'exhaustMap';
export type MarbleColor = 'primary' | 'teal' | 'accent' | 'warning';
export type RequestStatus = 'running' | 'completed' | 'cancelled' | 'queued' | 'ignored';

export interface InputMarble {
  id: number;
  color: MarbleColor;
  status: 'emitted' | 'ignored';
}

export interface InnerRequest {
  id: number;
  color: MarbleColor;
  status: RequestStatus;
  progress: number;
}

export interface OutputMarble {
  id: number;
  color: MarbleColor;
}

export interface OperatorMeta {
  name: RxjsOperatorName;
  title: string;
  summary: string;
  useCase: string;
}

const OPERATOR_META: Record<RxjsOperatorName, OperatorMeta> = {
  switchMap: {
    name: 'switchMap',
    title: 'Отменяет предыдущий запрос при новом клике',
    summary:
      'При каждом новом событии отписывается от предыдущего внутреннего Observable и запускает новый. Актуален только последний запрос.',
    useCase: 'Поиск с автодополнением, переключение фильтров или вкладок.',
  },
  mergeMap: {
    name: 'mergeMap',
    title: 'Выполняет все запросы параллельно',
    summary:
      'Запускает внутренний Observable для каждого события немедленно и не отменяет предыдущие. Порядок ответов зависит от времени выполнения.',
    useCase: 'Независимые фоновые сохранения, удаление элементов списка.',
  },
  concatMap: {
    name: 'concatMap',
    title: 'Ставит запросы в строгую очередь',
    summary:
      'Дожидается завершения текущего внутреннего Observable и только затем запускает следующий. Порядок ответов строго совпадает с порядком кликов.',
    useCase: 'Последовательные мутации, пошаговая запись данных.',
  },
  exhaustMap: {
    name: 'exhaustMap',
    title: 'Игнорирует новые клики, пока запрос активен',
    summary:
      'Пока текущий внутренний Observable не завершился, все новые входные события отбрасываются без запуска запроса.',
    useCase: 'Защита кнопки отправки формы или входа от двойного клика.',
  },
};

const MARBLE_COLORS: readonly MarbleColor[] = ['primary', 'teal', 'accent', 'warning'];
const REQUEST_DURATION_MS = 1200;
const TICK_MS = 50;

@Component({
  selector: 'app-rxjs-marble-widget',
  standalone: true,
  templateUrl: './rxjs-marble-widget.html',
  styleUrl: './rxjs-marble-widget.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RxjsMarbleWidget {
  private readonly destroyRef = inject(DestroyRef);
  private tickTimerId: ReturnType<typeof setInterval> | null = null;
  private clickCounter = 0;

  readonly operators: readonly RxjsOperatorName[] = [
    'switchMap',
    'mergeMap',
    'concatMap',
    'exhaustMap',
  ];

  readonly selectedOperator = signal<RxjsOperatorName>('switchMap');
  readonly inputMarbles = signal<InputMarble[]>([]);
  readonly requests = signal<InnerRequest[]>([]);
  readonly outputMarbles = signal<OutputMarble[]>([]);

  readonly currentMeta = computed(() => OPERATOR_META[this.selectedOperator()]);

  readonly stats = computed(() => {
    const reqs = this.requests();
    return {
      total: this.inputMarbles().length,
      running: reqs.filter((r) => r.status === 'running').length,
      completed: reqs.filter((r) => r.status === 'completed').length,
      cancelled: reqs.filter((r) => r.status === 'cancelled').length,
      queued: reqs.filter((r) => r.status === 'queued').length,
      ignored: reqs.filter((r) => r.status === 'ignored').length,
    };
  });

  readonly hasActiveWork = computed(() =>
    this.requests().some((r) => r.status === 'running' || r.status === 'queued'),
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.stopTicker();
    });
  }

  selectOperator(operator: RxjsOperatorName): void {
    if (this.selectedOperator() === operator) {
      return;
    }
    this.selectedOperator.set(operator);
    this.reset();
  }

  triggerClick(): void {
    this.clickCounter += 1;
    const id = this.clickCounter;
    const color = MARBLE_COLORS[(id - 1) % MARBLE_COLORS.length];
    const operator = this.selectedOperator();
    const currentRequests = this.requests();
    const hasRunning = currentRequests.some((r) => r.status === 'running');

    if (operator === 'exhaustMap' && hasRunning) {
      this.inputMarbles.update((list) => [...list, { id, color, status: 'ignored' }]);
      this.requests.update((list) => [
        ...list,
        { id, color, status: 'ignored', progress: 0 },
      ]);
      return;
    }

    this.inputMarbles.update((list) => [...list, { id, color, status: 'emitted' }]);

    if (operator === 'switchMap') {
      this.requests.update((list) => [
        ...list.map((req) =>
          req.status === 'running' ? { ...req, status: 'cancelled' as const } : req,
        ),
        { id, color, status: 'running', progress: 0 },
      ]);
    } else if (operator === 'concatMap') {
      const nextStatus: RequestStatus = hasRunning ? 'queued' : 'running';
      this.requests.update((list) => [...list, { id, color, status: nextStatus, progress: 0 }]);
    } else {
      // mergeMap or exhaustMap when idle
      this.requests.update((list) => [...list, { id, color, status: 'running', progress: 0 }]);
    }

    this.ensureTickerRunning();
  }

  reset(): void {
    this.stopTicker();
    this.clickCounter = 0;
    this.inputMarbles.set([]);
    this.requests.set([]);
    this.outputMarbles.set([]);
  }

  statusLabel(status: RequestStatus): string {
    switch (status) {
      case 'running':
        return 'Выполняется';
      case 'completed':
        return 'Завершён';
      case 'cancelled':
        return 'Отменён';
      case 'queued':
        return 'В очереди';
      case 'ignored':
        return 'Пропущен';
    }
  }

  private ensureTickerRunning(): void {
    if (this.tickTimerId !== null) {
      return;
    }
    this.tickTimerId = setInterval(() => {
      this.advanceTick();
    }, TICK_MS);
  }

  private stopTicker(): void {
    if (this.tickTimerId !== null) {
      clearInterval(this.tickTimerId);
      this.tickTimerId = null;
    }
  }

  private advanceTick(): void {
    const stepPercent = (TICK_MS / REQUEST_DURATION_MS) * 100;
    const newlyCompleted: OutputMarble[] = [];
    let shouldActivateNextQueued = false;

    const updated = this.requests().map((req) => {
      if (req.status !== 'running') {
        return req;
      }
      const nextProgress = Math.min(100, req.progress + stepPercent);
      if (nextProgress >= 100) {
        newlyCompleted.push({ id: req.id, color: req.color });
        shouldActivateNextQueued = true;
        return { ...req, status: 'completed' as const, progress: 100 };
      }
      return { ...req, progress: nextProgress };
    });

    if (shouldActivateNextQueued && this.selectedOperator() === 'concatMap') {
      const hasStillRunning = updated.some((r) => r.status === 'running');
      if (!hasStillRunning) {
        const queuedIndex = updated.findIndex((r) => r.status === 'queued');
        if (queuedIndex !== -1) {
          updated[queuedIndex] = { ...updated[queuedIndex], status: 'running' };
        }
      }
    }

    this.requests.set(updated);

    if (newlyCompleted.length > 0) {
      this.outputMarbles.update((out) => [...out, ...newlyCompleted]);
    }

    const stillActive = updated.some((r) => r.status === 'running' || r.status === 'queued');
    if (!stillActive) {
      this.stopTicker();
    }
  }
}

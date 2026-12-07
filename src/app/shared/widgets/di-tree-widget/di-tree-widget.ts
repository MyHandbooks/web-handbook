import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';

export type InjectorNodeId = 'child' | 'parent' | 'route' | 'root' | 'null';
export type ProviderLocation = 'child' | 'parent' | 'root' | 'none';
export type DiModifier = 'default' | 'optional' | 'self' | 'skipSelf' | 'host';
export type NodeVisualState = 'idle' | 'skipped' | 'checking' | 'missed' | 'found' | 'error';
export type DiResultKind = 'found' | 'null' | 'error';

export interface DiNodeMeta {
  id: InjectorNodeId;
  name: string;
  kindLabel: string;
}

export interface LookupStep {
  nodeId: InjectorNodeId;
  finalState: Exclude<NodeVisualState, 'idle' | 'checking'>;
  message: string;
}

export interface DiLookupResult {
  kind: DiResultKind;
  title: string;
  detail: string;
}

export interface ProviderOption {
  value: ProviderLocation;
  label: string;
}

export interface ModifierOption {
  value: DiModifier;
  label: string;
  code: string;
  description: string;
}

const TREE_NODES_TOP_DOWN: readonly DiNodeMeta[] = [
  { id: 'null', name: 'NullInjector', kindLabel: 'Терминальный инжектор' },
  { id: 'root', name: 'EnvironmentInjector (root)', kindLabel: 'Корневой инжектор' },
  { id: 'route', name: 'RouteInjector', kindLabel: 'Инжектор маршрута' },
  { id: 'parent', name: 'ParentComponent', kindLabel: 'ElementInjector (хост)' },
  { id: 'child', name: 'ChildComponent', kindLabel: 'ElementInjector (потребитель)' },
];

const NODE_NAMES: Record<InjectorNodeId, string> = {
  child: 'ChildComponent',
  parent: 'ParentComponent',
  route: 'RouteInjector',
  root: 'EnvironmentInjector (root)',
  null: 'NullInjector',
};

const STEP_DELAY_MS = 420;

@Component({
  selector: 'app-di-tree-widget',
  standalone: true,
  templateUrl: './di-tree-widget.html',
  styleUrl: './di-tree-widget.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiTreeWidget {
  private readonly destroyRef = inject(DestroyRef);
  private stepTimerId: ReturnType<typeof setInterval> | null = null;

  readonly treeNodes = TREE_NODES_TOP_DOWN;

  readonly providerOptions: readonly ProviderOption[] = [
    { value: 'child', label: 'Child' },
    { value: 'parent', label: 'Parent' },
    { value: 'root', label: 'root' },
    { value: 'none', label: 'нигде' },
  ];

  readonly modifierOptions: readonly ModifierOption[] = [
    {
      value: 'default',
      label: 'Обычный inject',
      code: 'inject(MyService)',
      description: 'Ищет снизу вверх от текущего компонента до NullInjector.',
    },
    {
      value: 'optional',
      label: '@Optional()',
      code: 'inject(MyService, { optional: true })',
      description: 'Возвращает null вместо ошибки NG0201, если провайдер не найден.',
    },
    {
      value: 'self',
      label: '@Self()',
      code: 'inject(MyService, { self: true })',
      description: 'Проверяет только собственный инжектор ChildComponent.',
    },
    {
      value: 'skipSelf',
      label: '@SkipSelf()',
      code: 'inject(MyService, { skipSelf: true })',
      description: 'Пропускает ChildComponent и начинает поиск с ParentComponent.',
    },
    {
      value: 'host',
      label: '@Host()',
      code: 'inject(MyService, { host: true })',
      description: 'Ограничивает поиск текущим компонентом и хост-компонентом ParentComponent.',
    },
  ];

  readonly providedAt = signal<ProviderLocation>('root');
  readonly modifier = signal<DiModifier>('default');
  readonly isSearching = signal<boolean>(false);
  readonly nodeStates = signal<Record<InjectorNodeId, NodeVisualState>>(this.createIdleStates());
  readonly traceLog = signal<string[]>([]);
  readonly result = signal<DiLookupResult | null>(null);

  readonly activeModifierMeta = computed(
    () => this.modifierOptions.find((m) => m.value === this.modifier()) ?? this.modifierOptions[0],
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.stopTimer();
    });
  }

  selectProvider(location: ProviderLocation): void {
    if (this.providedAt() === location) {
      return;
    }
    this.providedAt.set(location);
    this.resetLookup();
  }

  selectModifier(mod: DiModifier): void {
    if (this.modifier() === mod) {
      return;
    }
    this.modifier.set(mod);
    this.resetLookup();
  }

  resetLookup(): void {
    this.stopTimer();
    this.isSearching.set(false);
    this.nodeStates.set(this.createIdleStates());
    this.traceLog.set([]);
    this.result.set(null);
  }

  findDependency(): void {
    this.resetLookup();

    const plan = this.buildLookupPlan(this.providedAt(), this.modifier());
    if (plan.steps.length === 0) {
      return;
    }

    this.isSearching.set(true);
    let stepIndex = 0;

    this.setNodeState(plan.steps[0].nodeId, 'checking');

    this.stepTimerId = setInterval(() => {
      const currentStep = plan.steps[stepIndex];
      this.setNodeState(currentStep.nodeId, currentStep.finalState);
      this.traceLog.update((log) => [...log, currentStep.message]);

      stepIndex += 1;
      if (stepIndex < plan.steps.length) {
        this.setNodeState(plan.steps[stepIndex].nodeId, 'checking');
        return;
      }

      this.stopTimer();
      this.isSearching.set(false);
      this.result.set(plan.result);
    }, STEP_DELAY_MS);
  }

  hasProvider(nodeId: InjectorNodeId): boolean {
    return this.providedAt() === nodeId;
  }

  stateBadgeLabel(state: NodeVisualState): string {
    switch (state) {
      case 'idle':
        return '';
      case 'checking':
        return 'Проверка...';
      case 'skipped':
        return 'Пропущен';
      case 'missed':
        return 'Не найден';
      case 'found':
        return 'Найден';
      case 'error':
        return 'NG0201';
    }
  }

  private setNodeState(nodeId: InjectorNodeId, state: NodeVisualState): void {
    this.nodeStates.update((prev) => ({
      ...prev,
      [nodeId]: state,
    }));
  }

  private stopTimer(): void {
    if (this.stepTimerId !== null) {
      clearInterval(this.stepTimerId);
      this.stepTimerId = null;
    }
  }

  private createIdleStates(): Record<InjectorNodeId, NodeVisualState> {
    return {
      child: 'idle',
      parent: 'idle',
      route: 'idle',
      root: 'idle',
      null: 'idle',
    };
  }

  private buildLookupPlan(
    providedAt: ProviderLocation,
    modifier: DiModifier,
  ): { steps: LookupStep[]; result: DiLookupResult } {
    const steps: LookupStep[] = [];

    if (modifier === 'self') {
      if (providedAt === 'child') {
        steps.push({
          nodeId: 'child',
          finalState: 'found',
          message: 'ChildComponent: провайдер MyService найден локально.',
        });
        return {
          steps,
          result: {
            kind: 'found',
            title: 'Экземпляр MyService найден',
            detail: 'Зависимость предоставлена из ChildComponent.',
          },
        };
      }

      steps.push({
        nodeId: 'child',
        finalState: 'error',
        message: 'ChildComponent: провайдер отсутствует. Модификатор @Self() запрещает поиск выше.',
      });
      return {
        steps,
        result: {
          kind: 'error',
          title: 'NG0201 NullInjectorError',
          detail: 'No provider for MyService! Поиск ограничен уровнем @Self().',
        },
      };
    }

    if (modifier === 'host') {
      if (providedAt === 'child') {
        steps.push({
          nodeId: 'child',
          finalState: 'found',
          message: 'ChildComponent: провайдер MyService найден.',
        });
        return {
          steps,
          result: {
            kind: 'found',
            title: 'Экземпляр MyService найден',
            detail: 'Зависимость предоставлена из ChildComponent.',
          },
        };
      }

      steps.push({
        nodeId: 'child',
        finalState: 'missed',
        message: 'ChildComponent: провайдер отсутствует, проверяем хост-компонент.',
      });

      if (providedAt === 'parent') {
        steps.push({
          nodeId: 'parent',
          finalState: 'found',
          message: 'ParentComponent (хост): провайдер MyService найден.',
        });
        return {
          steps,
          result: {
            kind: 'found',
            title: 'Экземпляр MyService найден',
            detail: 'Зависимость предоставлена из ParentComponent.',
          },
        };
      }

      steps.push({
        nodeId: 'parent',
        finalState: 'error',
        message:
          'ParentComponent (граница @Host()): провайдер не найден. Поиск не выходит к RouteInjector и root.',
      });
      return {
        steps,
        result: {
          kind: 'error',
          title: 'NG0201 NullInjectorError',
          detail: 'No provider for MyService! Модификатор @Host() остановил поиск на хосте.',
        },
      };
    }

    const chain: readonly InjectorNodeId[] = ['child', 'parent', 'route', 'root'];

    for (const nodeId of chain) {
      if (modifier === 'skipSelf' && nodeId === 'child') {
        steps.push({
          nodeId: 'child',
          finalState: 'skipped',
          message: 'ChildComponent пропущен из-за модификатора @SkipSelf().',
        });
        continue;
      }

      if (providedAt === nodeId) {
        steps.push({
          nodeId,
          finalState: 'found',
          message: `${NODE_NAMES[nodeId]}: провайдер MyService найден.`,
        });
        return {
          steps,
          result: {
            kind: 'found',
            title: 'Экземпляр MyService найден',
            detail: `Зависимость предоставлена из ${NODE_NAMES[nodeId]}.`,
          },
        };
      }

      steps.push({
        nodeId,
        finalState: 'missed',
        message: `${NODE_NAMES[nodeId]}: провайдер отсутствует, поднимаемся выше.`,
      });
    }

    if (modifier === 'optional') {
      steps.push({
        nodeId: 'null',
        finalState: 'missed',
        message: 'NullInjector: провайдер не найден, но @Optional() возвращает null.',
      });
      return {
        steps,
        result: {
          kind: 'null',
          title: 'Результат: null',
          detail: 'Провайдер MyService не найден; @Optional() предотвратил исключение NG0201.',
        },
      };
    }

    steps.push({
      nodeId: 'null',
      finalState: 'error',
      message: 'NullInjector: достигнут верх иерархии — выброшено исключение NG0201.',
    });
    return {
      steps,
      result: {
        kind: 'error',
        title: 'NG0201 NullInjectorError',
        detail: 'No provider for MyService!',
      },
    };
  }
}

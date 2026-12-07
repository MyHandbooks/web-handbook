import { ChangeDetectionStrategy, Component, OnDestroy, computed, signal } from '@angular/core';

export type PipelineScenarioId = 'success' | 'refresh' | 'retry';
export type PacketTone = 'primary' | 'success' | 'warning' | 'danger' | 'accent';
export type HeaderHighlight = 'default' | 'added' | 'updated' | 'error';

export interface PipelineNode {
  id: string;
  label: string;
  subtitle: string;
  role: string;
}

export interface PipelineHeader {
  name: string;
  value: string;
  highlight?: HeaderHighlight;
}

export interface PipelineStep {
  id: string;
  activeNodeIndex: number;
  direction: 'forward' | 'backward' | 'loop';
  packetLabel: string;
  packetTone: PacketTone;
  statusBadge: string;
  title: string;
  description: string;
  method: string;
  url: string;
  headers: PipelineHeader[];
  codeHint?: string;
}

export interface PipelineScenario {
  id: PipelineScenarioId;
  label: string;
  summary: string;
  steps: PipelineStep[];
}

export const PIPELINE_NODES: PipelineNode[] = [
  { id: 'component', label: 'Component', subtitle: 'UserService', role: 'Инициатор' },
  { id: 'http-client', label: 'HttpClient', subtitle: 'Observable', role: 'Транспорт' },
  { id: 'auth-interceptor', label: 'AuthInterceptor', subtitle: 'withInterceptors', role: 'Авторизация' },
  { id: 'retry-interceptor', label: 'RetryInterceptor', subtitle: 'retry()', role: 'Повторы' },
  { id: 'backend', label: 'Backend', subtitle: 'REST API', role: 'Сервер' },
  { id: 'response', label: 'Response', subtitle: 'subscribe()', role: 'Результат' },
];

export const PIPELINE_SCENARIOS: PipelineScenario[] = [
  {
    id: 'success',
    label: 'Успешный GET с Bearer-токеном',
    summary: 'Штатный поток запроса: добавление токена в AuthInterceptor и получение 200 OK.',
    steps: [
      {
        id: 'success-0',
        activeNodeIndex: 0,
        direction: 'forward',
        packetLabel: 'GET /api/profile',
        packetTone: 'primary',
        statusBadge: 'Подготовка',
        title: 'Вызов HttpClient из компонента',
        description:
          'Компонент подписывается на this.http.get<User>("/api/profile"). Пока нет подписки, HTTP-запрос не отправляется (холодный Observable).',
        method: 'GET',
        url: '/api/profile',
        headers: [{ name: 'Accept', value: 'application/json', highlight: 'default' }],
        codeHint: 'this.http.get<User>("/api/profile").subscribe(...)',
      },
      {
        id: 'success-1',
        activeNodeIndex: 1,
        direction: 'forward',
        packetLabel: 'HttpRequest',
        packetTone: 'primary',
        statusBadge: 'Сборка запроса',
        title: 'Формирование иммутабельного HttpRequest',
        description:
          'HttpClient создает объект HttpRequest и передает его по цепочке функциональных интерцепторов слева направо.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Accept', value: 'application/json', highlight: 'default' },
          { name: 'X-Requested-With', value: 'Angular-HttpClient', highlight: 'default' },
        ],
        codeHint: 'provideHttpClient(withInterceptors([authInterceptor, retryInterceptor]))',
      },
      {
        id: 'success-2',
        activeNodeIndex: 2,
        direction: 'forward',
        packetLabel: '+ Bearer Token',
        packetTone: 'accent',
        statusBadge: 'Токен добавлен',
        title: 'AuthInterceptor клонирует запрос',
        description:
          'Поскольку HttpRequest иммутабелен, интерцептор вызывает req.clone({ setHeaders }) и добавляет актуальный JWT-токен.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Accept', value: 'application/json', highlight: 'default' },
          { name: 'Authorization', value: 'Bearer eyJhbGciOi...v1', highlight: 'added' },
        ],
        codeHint: 'const authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });',
      },
      {
        id: 'success-3',
        activeNodeIndex: 3,
        direction: 'forward',
        packetLabel: 'retry(2) pipe',
        packetTone: 'primary',
        statusBadge: 'Наблюдение',
        title: 'RetryInterceptor оборачивает поток ответа',
        description:
          'Интерцептор передает запрос дальше через next(req) и навешивает оператор retry() на возвращаемый Observable.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Accept', value: 'application/json', highlight: 'default' },
          { name: 'Authorization', value: 'Bearer eyJhbGciOi...v1', highlight: 'default' },
        ],
        codeHint: 'return next(req).pipe(retry({ count: 2, delay: 1000 }));',
      },
      {
        id: 'success-4',
        activeNodeIndex: 4,
        direction: 'forward',
        packetLabel: '200 OK (JSON)',
        packetTone: 'success',
        statusBadge: '200 OK',
        title: 'Backend проверяет токен и отдает данные',
        description:
          'Сервер валидирует подпись Bearer-токена, извлекает профиль пользователя и возвращает HTTP 200 OK с телом ответа.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Authorization', value: 'Bearer eyJhbGciOi...v1', highlight: 'default' },
          { name: 'Content-Type', value: 'application/json; charset=utf-8', highlight: 'added' },
        ],
        codeHint: 'HTTP/1.1 200 OK -> { id: 42, name: "Алиса" }',
      },
      {
        id: 'success-5',
        activeNodeIndex: 5,
        direction: 'backward',
        packetLabel: 'User (200 OK)',
        packetTone: 'success',
        statusBadge: 'Завершено',
        title: 'Response доставлен в подписку компонента',
        description:
          'Ответ проходит через интерцепторы в обратном порядке. Подписчик получает типизированный объект User, а поток завершается.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Status', value: '200 OK', highlight: 'added' },
          { name: 'Content-Type', value: 'application/json', highlight: 'default' },
        ],
      },
    ],
  },
  {
    id: 'refresh',
    label: '401 -> Refresh Token -> Повтор',
    summary: 'Перехват истекшего токена, фоновое обновление через refresh-эндпоинт и прозрачный повтор.',
    steps: [
      {
        id: 'refresh-0',
        activeNodeIndex: 0,
        direction: 'forward',
        packetLabel: 'GET /api/profile',
        packetTone: 'primary',
        statusBadge: 'Запрос',
        title: 'Компонент запрашивает защищенный ресурс',
        description:
          'Компонент не знает о сроке жизни токена и вызывает обычный метод сервиса getProfile().',
        method: 'GET',
        url: '/api/profile',
        headers: [{ name: 'Accept', value: 'application/json', highlight: 'default' }],
      },
      {
        id: 'refresh-1',
        activeNodeIndex: 2,
        direction: 'forward',
        packetLabel: 'Bearer (expired)',
        packetTone: 'warning',
        statusBadge: 'Старый токен',
        title: 'AuthInterceptor подставляет истекший токен',
        description:
          'В хранилище остался устаревший access-токен. Интерцептор добавляет его в заголовок Authorization и отправляет запрос.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Authorization', value: 'Bearer expired_token_091', highlight: 'added' },
        ],
      },
      {
        id: 'refresh-2',
        activeNodeIndex: 4,
        direction: 'backward',
        packetLabel: '401 Unauthorized',
        packetTone: 'danger',
        statusBadge: '401 Unauthorized',
        title: 'Backend отклоняет просроченный токен',
        description:
          'Сервер проверяет exp claim в JWT и возвращает ошибку 401 Unauthorized. Ошибка начинает подниматься обратно по цепочке.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Authorization', value: 'Bearer expired_token_091', highlight: 'error' },
          { name: 'WWW-Authenticate', value: 'Bearer error="invalid_token"', highlight: 'error' },
        ],
        codeHint: 'HttpErrorResponse { status: 401, statusText: "Unauthorized" }',
      },
      {
        id: 'refresh-3',
        activeNodeIndex: 2,
        direction: 'loop',
        packetLabel: 'POST /auth/refresh',
        packetTone: 'accent',
        statusBadge: 'Обновление токена',
        title: 'AuthInterceptor перехватывает 401 и обновляет токен',
        description:
          'Оператор catchError перехватывает 401, отправляет запрос на /auth/refresh (с защитой от гонки через BehaviorSubject) и получает новый токен.',
        method: 'POST',
        url: '/api/auth/refresh',
        headers: [
          { name: 'X-Refresh-Flow', value: 'active (single-flight)', highlight: 'updated' },
          { name: 'Authorization', value: 'Bearer fresh_token_842', highlight: 'updated' },
        ],
        codeHint: 'catchError(err => err.status === 401 ? refreshAndRetry(req, next) : throwError(() => err))',
      },
      {
        id: 'refresh-4',
        activeNodeIndex: 4,
        direction: 'forward',
        packetLabel: 'Повтор -> 200 OK',
        packetTone: 'success',
        statusBadge: '200 OK',
        title: 'Повторный запрос с новым токеном успешен',
        description:
          'Интерцептор клонирует исходный HttpRequest с fresh_token_842. Backend принимает обновленный токен и отдает данные.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Authorization', value: 'Bearer fresh_token_842', highlight: 'updated' },
          { name: 'Status', value: '200 OK', highlight: 'added' },
        ],
      },
      {
        id: 'refresh-5',
        activeNodeIndex: 5,
        direction: 'backward',
        packetLabel: 'User (прозрачно)',
        packetTone: 'success',
        statusBadge: 'Завершено',
        title: 'Компонент получает данные без обработки 401',
        description:
          'Вся логика обновления токена изолирована в AuthInterceptor. Подписчик получает только финальный успешный результат.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Status', value: '200 OK', highlight: 'added' },
          { name: 'Token-Refreshed', value: 'true', highlight: 'updated' },
        ],
      },
    ],
  },
  {
    id: 'retry',
    label: 'Сбой сети -> Retry (x2)',
    summary: 'Повторная отправка при временном сбое сети или ошибке 5xx с задержкой backoff.',
    steps: [
      {
        id: 'retry-0',
        activeNodeIndex: 1,
        direction: 'forward',
        packetLabel: 'GET /api/profile',
        packetTone: 'primary',
        statusBadge: 'Попытка #0',
        title: 'Первичная отправка запроса',
        description:
          'Запрос проходит AuthInterceptor (токен валиден) и RetryInterceptor, после чего уходит на сервер.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Authorization', value: 'Bearer valid_token_512', highlight: 'default' },
          { name: 'X-Retry-Attempt', value: '0 / 2', highlight: 'default' },
        ],
      },
      {
        id: 'retry-1',
        activeNodeIndex: 4,
        direction: 'backward',
        packetLabel: '503 Unavailable',
        packetTone: 'danger',
        statusBadge: '503 Ошибка сети',
        title: 'Сервер временно недоступен (503)',
        description:
          'Backend возвращает 503 Service Unavailable из-за перегрузки. Ошибка передается вверх в RetryInterceptor.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Status', value: '503 Service Unavailable', highlight: 'error' },
          { name: 'X-Retry-Attempt', value: '0 / 2', highlight: 'error' },
        ],
      },
      {
        id: 'retry-2',
        activeNodeIndex: 3,
        direction: 'loop',
        packetLabel: 'Retry #1 (500 мс)',
        packetTone: 'warning',
        statusBadge: 'Повтор 1/2',
        title: 'RetryInterceptor запускает попытку #1',
        description:
          'Условие повтора срабатывает (status >= 500 || status === 0). Оператор retry ждет 500 мс и заново подписывается на next(req).',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'X-Retry-Attempt', value: '1 / 2', highlight: 'updated' },
          { name: 'X-Backoff-Delay', value: '500 ms', highlight: 'added' },
        ],
        codeHint: 'delay: (_, retryCount) => timer(retryCount * 500)',
      },
      {
        id: 'retry-3',
        activeNodeIndex: 4,
        direction: 'backward',
        packetLabel: '504 Timeout',
        packetTone: 'danger',
        statusBadge: '504 Таймаут',
        title: 'Попытка #1 также завершилась сбоем',
        description:
          'Шлюз отвечает 504 Gateway Timeout. Лимит повторов (2) еще не исчерпан, поэтому поток не падает в компонент.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Status', value: '504 Gateway Timeout', highlight: 'error' },
          { name: 'X-Retry-Attempt', value: '1 / 2', highlight: 'error' },
        ],
      },
      {
        id: 'retry-4',
        activeNodeIndex: 3,
        direction: 'loop',
        packetLabel: 'Retry #2 (1000 мс)',
        packetTone: 'warning',
        statusBadge: 'Повтор 2/2',
        title: 'RetryInterceptor запускает попытку #2',
        description:
          'Задержка увеличена до 1000 мс (exponential backoff), чтобы не перегружать сервер. Выполняется последняя повторная попытка.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'X-Retry-Attempt', value: '2 / 2', highlight: 'updated' },
          { name: 'X-Backoff-Delay', value: '1000 ms', highlight: 'added' },
        ],
      },
      {
        id: 'retry-5',
        activeNodeIndex: 4,
        direction: 'forward',
        packetLabel: '200 OK',
        packetTone: 'success',
        statusBadge: '200 OK',
        title: 'Backend восстановился и вернул 200 OK',
        description:
          'На второй повторной попытке сервер успешно обрабатывает запрос и отдает данные профиля.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Status', value: '200 OK', highlight: 'added' },
          { name: 'X-Retry-Attempt', value: '2 / 2 (success)', highlight: 'added' },
        ],
      },
      {
        id: 'retry-6',
        activeNodeIndex: 5,
        direction: 'backward',
        packetLabel: 'User (после retry)',
        packetTone: 'success',
        statusBadge: 'Завершено',
        title: 'Данные доставлены в компонент',
        description:
          'Компонент получает успешный результат. Если бы и 2-й повтор упал, ошибка передалась бы в блок error подписки.',
        method: 'GET',
        url: '/api/profile',
        headers: [
          { name: 'Status', value: '200 OK', highlight: 'added' },
          { name: 'Total-Attempts', value: '3 (1 + 2 retry)', highlight: 'default' },
        ],
      },
    ],
  },
];

@Component({
  selector: 'app-http-pipeline-widget',
  standalone: true,
  templateUrl: './http-pipeline-widget.html',
  styleUrl: './http-pipeline-widget.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HttpPipelineWidget implements OnDestroy {
  readonly nodes = PIPELINE_NODES;
  readonly scenarios = PIPELINE_SCENARIOS;

  readonly selectedScenarioId = signal<PipelineScenarioId>('success');
  readonly stepIndex = signal<number>(0);
  readonly isPlaying = signal<boolean>(false);

  private playTimer: ReturnType<typeof setInterval> | null = null;

  readonly currentScenario = computed(() => {
    const id = this.selectedScenarioId();
    return this.scenarios.find((s) => s.id === id) ?? this.scenarios[0];
  });

  readonly currentStep = computed(() => {
    const steps = this.currentScenario().steps;
    const idx = Math.min(this.stepIndex(), steps.length - 1);
    return steps[idx];
  });

  readonly totalSteps = computed(() => this.currentScenario().steps.length);

  readonly packetPositionPercent = computed(() => {
    const maxIdx = Math.max(this.nodes.length - 1, 1);
    return (this.currentStep().activeNodeIndex / maxIdx) * 100;
  });

  readonly isLastStep = computed(() => this.stepIndex() >= this.totalSteps() - 1);

  selectScenario(id: PipelineScenarioId): void {
    this.stopTimer();
    this.selectedScenarioId.set(id);
    this.stepIndex.set(0);
  }

  togglePlay(): void {
    if (this.isPlaying()) {
      this.stopTimer();
      return;
    }

    if (this.isLastStep()) {
      this.stepIndex.set(0);
    }

    this.isPlaying.set(true);
    this.playTimer = setInterval(() => {
      if (this.stepIndex() < this.totalSteps() - 1) {
        this.stepIndex.update((v) => v + 1);
      } else {
        this.stopTimer();
      }
    }, 1400);
  }

  nextStep(): void {
    this.stopTimer();
    if (this.stepIndex() < this.totalSteps() - 1) {
      this.stepIndex.update((v) => v + 1);
    } else {
      this.stepIndex.set(0);
    }
  }

  reset(): void {
    this.stopTimer();
    this.stepIndex.set(0);
  }

  jumpToStep(index: number): void {
    this.stopTimer();
    if (index >= 0 && index < this.totalSteps()) {
      this.stepIndex.set(index);
    }
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  private stopTimer(): void {
    if (this.playTimer !== null) {
      clearInterval(this.playTimer);
      this.playTimer = null;
    }
    this.isPlaying.set(false);
  }
}

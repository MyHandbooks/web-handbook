import { ChangeDetectionStrategy, Component, OnDestroy, computed, signal } from '@angular/core';

export type TransportModeId = 'short-polling' | 'long-polling' | 'sse' | 'websocket';
export type TransportViewFilter = 'all' | TransportModeId;
export type PacketDirection = 'to-server' | 'to-client';
export type PacketKind = 'http-req' | 'http-empty' | 'http-data' | 'sse-data' | 'ws-frame';

export interface TransportPacket {
  id: number;
  direction: PacketDirection;
  kind: PacketKind;
  label: string;
}

export interface TransportDescriptor {
  id: TransportModeId;
  title: string;
  protocol: string;
  overheadLabel: string;
  overheadTone: 'danger' | 'warning' | 'accent' | 'success';
  directionLabel: string;
  explanation: string;
}

export interface TransportLaneState {
  requestsCount: number;
  eventsCount: number;
  emptyResponsesCount: number;
  channelStatus: string;
  connectionOpen: boolean;
  holdingRequest: boolean;
  pendingEvent: boolean;
  packets: TransportPacket[];
}

export const TRANSPORT_DESCRIPTORS: TransportDescriptor[] = [
  {
    id: 'short-polling',
    title: 'Short Polling',
    protocol: 'HTTP GET по таймеру',
    overheadLabel: 'Высокий оверхед (~800 Б заголовков/тик)',
    overheadTone: 'danger',
    directionLabel: 'Клиент -> Сервер (интервал)',
    explanation:
      'Клиент отправляет новый HTTP-запрос каждые N секунд. Большинство ответов приходят пустыми, создавая лишнюю нагрузку на сеть и сервер.',
  },
  {
    id: 'long-polling',
    title: 'Long Polling',
    protocol: 'HTTP GET с удержанием',
    overheadLabel: 'Средний оверхед (HTTP при повторе)',
    overheadTone: 'warning',
    directionLabel: 'Клиент -> Ожидание -> Ответ',
    explanation:
      'Сервер не отвечает сразу, а удерживает соединение открытым до появления данных. После ответа клиент немедленно открывает новый запрос.',
  },
  {
    id: 'sse',
    title: 'Server-Sent Events (SSE)',
    protocol: 'EventSource (text/event-stream)',
    overheadLabel: 'Низкий оверхед (1 HTTP + поток)',
    overheadTone: 'accent',
    directionLabel: 'Сервер -> Клиент (однонаправленный)',
    explanation:
      'Устанавливается одно постоянное HTTP-соединение. Сервер сам отправляет текстовые события по мере готовности, а браузер автоматически переподключается.',
  },
  {
    id: 'websocket',
    title: 'WebSocket',
    protocol: 'ws:// / wss:// (TCP Upgrade)',
    overheadLabel: 'Минимальный оверхед (2–14 Б фрейм)',
    overheadTone: 'success',
    directionLabel: 'Дуплекс (Клиент <-> Сервер)',
    explanation:
      'После одного HTTP Upgrade открывается полнодуплексный бинарный канал. Минимальные заголовки фреймов и мгновенная доставка в обе стороны.',
  },
];

function createInitialLanes(): Record<TransportModeId, TransportLaneState> {
  return {
    'short-polling': {
      requestsCount: 0,
      eventsCount: 0,
      emptyResponsesCount: 0,
      channelStatus: 'Ожидание тика (каждые 2.4 с)',
      connectionOpen: false,
      holdingRequest: false,
      pendingEvent: false,
      packets: [],
    },
    'long-polling': {
      requestsCount: 1,
      eventsCount: 0,
      emptyResponsesCount: 0,
      channelStatus: 'Запрос удерживается на сервере',
      connectionOpen: true,
      holdingRequest: true,
      pendingEvent: false,
      packets: [],
    },
    sse: {
      requestsCount: 1,
      eventsCount: 0,
      emptyResponsesCount: 0,
      channelStatus: 'Поток EventStream открыт',
      connectionOpen: true,
      holdingRequest: false,
      pendingEvent: false,
      packets: [],
    },
    websocket: {
      requestsCount: 1,
      eventsCount: 0,
      emptyResponsesCount: 0,
      channelStatus: 'Дуплексный канал открыт',
      connectionOpen: true,
      holdingRequest: false,
      pendingEvent: false,
      packets: [],
    },
  };
}

@Component({
  selector: 'app-realtime-transport-widget',
  standalone: true,
  templateUrl: './realtime-transport-widget.html',
  styleUrl: './realtime-transport-widget.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RealtimeTransportWidget implements OnDestroy {
  readonly descriptors = TRANSPORT_DESCRIPTORS;

  readonly selectedFilter = signal<TransportViewFilter>('all');
  readonly isPlaying = signal<boolean>(false);
  readonly tickCount = signal<number>(0);
  readonly lanes = signal<Record<TransportModeId, TransportLaneState>>(createInitialLanes());

  private nextPacketId = 1;
  private simTimer: ReturnType<typeof setInterval> | null = null;

  readonly visibleDescriptors = computed(() => {
    const filter = this.selectedFilter();
    return filter === 'all'
      ? this.descriptors
      : this.descriptors.filter((d) => d.id === filter);
  });

  selectFilter(filter: TransportViewFilter): void {
    this.selectedFilter.set(filter);
  }

  togglePlay(): void {
    if (this.isPlaying()) {
      this.stopTimer();
      return;
    }

    this.isPlaying.set(true);
    this.simTimer = setInterval(() => {
      this.stepSimulation();
    }, 800);
  }

  triggerServerEvent(): void {
    this.lanes.update((prev) => {
      const next = { ...prev };

      // Short Polling: событие ждет следующего тика опроса
      next['short-polling'] = {
        ...prev['short-polling'],
        pendingEvent: true,
        channelStatus: 'Событие в очереди (ждет следующий опрос)',
      };

      // Long Polling: мгновенный ответ 200 + переподключение
      next['long-polling'] = {
        ...prev['long-polling'],
        requestsCount: prev['long-polling'].requestsCount + 1,
        eventsCount: prev['long-polling'].eventsCount + 1,
        holdingRequest: true,
        channelStatus: '200 OK с данными -> новый Long Poll',
        packets: [
          this.makePacket('to-client', 'http-data', '200 + Данные'),
          this.makePacket('to-server', 'http-req', 'Новый GET'),
        ],
      };

      // SSE: мгновенный data-фрейм от сервера
      next['sse'] = {
        ...prev['sse'],
        eventsCount: prev['sse'].eventsCount + 1,
        channelStatus: 'Отправлено событие event: message',
        packets: [this.makePacket('to-client', 'sse-data', 'data: payload')],
      };

      // WebSocket: мгновенный легкий WS-фрейм
      next['websocket'] = {
        ...prev['websocket'],
        eventsCount: prev['websocket'].eventsCount + 1,
        channelStatus: 'Доставлен WS-фрейм (2 Б заголовок)',
        packets: [this.makePacket('to-client', 'ws-frame', 'WS Frame')],
      };

      return next;
    });
  }

  reset(): void {
    this.stopTimer();
    this.tickCount.set(0);
    this.lanes.set(createInitialLanes());
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  private stepSimulation(): void {
    const nextTick = this.tickCount() + 1;
    this.tickCount.set(nextTick);

    this.lanes.update((prev) => {
      const next = { ...prev };

      // Short Polling опрашивает сервер каждые 3 тика (2.4 с)
      if (nextTick % 3 === 1) {
        const hadEvent = prev['short-polling'].pendingEvent;
        next['short-polling'] = {
          ...prev['short-polling'],
          requestsCount: prev['short-polling'].requestsCount + 1,
          eventsCount: prev['short-polling'].eventsCount + (hadEvent ? 1 : 0),
          emptyResponsesCount: prev['short-polling'].emptyResponsesCount + (hadEvent ? 0 : 1),
          pendingEvent: false,
          channelStatus: hadEvent ? '200 OK: событие получено' : '204 No Content (холостой опрос)',
          packets: [
            this.makePacket('to-server', 'http-req', 'GET /updates'),
            this.makePacket(
              'to-client',
              hadEvent ? 'http-data' : 'http-empty',
              hadEvent ? '200 + Данные' : '204 Пусто',
            ),
          ],
        };
      } else {
        next['short-polling'] = {
          ...prev['short-polling'],
          packets: [],
        };
      }

      // На четных тиках очищаем старые одноразовые пакеты у Long Polling / SSE
      // и имитируем периодический heartbeat в WebSocket
      if (nextTick % 4 === 0) {
        next['websocket'] = {
          ...prev['websocket'],
          channelStatus: 'Двусторонний ping/ack в открытом канале',
          packets: [this.makePacket('to-server', 'ws-frame', 'WS Ping')],
        };
      } else {
        next['websocket'] = { ...prev['websocket'], packets: [] };
      }

      if (nextTick % 2 === 0) {
        next['long-polling'] = {
          ...prev['long-polling'],
          channelStatus: 'Запрос удерживается на сервере',
          packets: [],
        };
        next['sse'] = {
          ...prev['sse'],
          channelStatus: 'Поток EventStream открыт',
          packets: [],
        };
      }

      return next;
    });
  }

  private makePacket(direction: PacketDirection, kind: PacketKind, label: string): TransportPacket {
    return {
      id: this.nextPacketId++,
      direction,
      kind,
      label,
    };
  }

  private stopTimer(): void {
    if (this.simTimer !== null) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
    this.isPlaying.set(false);
  }
}

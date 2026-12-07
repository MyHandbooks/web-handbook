import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RealtimeTransportWidget } from './realtime-transport-widget';

describe('RealtimeTransportWidget', () => {
  let fixture: ComponentFixture<RealtimeTransportWidget>;
  let component: RealtimeTransportWidget;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RealtimeTransportWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(RealtimeTransportWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render all 4 transport modes with overhead badges', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    const cards = el.querySelectorAll('.transport-card');
    expect(cards.length).toBe(4);
    expect(el.textContent).toContain('Short Polling');
    expect(el.textContent).toContain('Long Polling');
    expect(el.textContent).toContain('Server-Sent Events (SSE)');
    expect(el.textContent).toContain('WebSocket');

    const badges = el.querySelectorAll('.overhead-badge');
    expect(badges.length).toBe(4);
  });

  it('should filter visible transport modes via tabs', () => {
    const el = fixture.nativeElement as HTMLElement;
    const tabs = el.querySelectorAll<HTMLButtonElement>('.filter-tab');
    expect(tabs.length).toBe(5);

    tabs[3].click(); // SSE
    fixture.detectChanges();
    expect(component.selectedFilter()).toBe('sse');
    expect(el.querySelectorAll('.transport-card').length).toBe(1);
    expect(el.textContent).toContain('Server-Sent Events (SSE)');

    tabs[0].click(); // Все 4 режима
    fixture.detectChanges();
    expect(el.querySelectorAll('.transport-card').length).toBe(4);
  });

  it('should deliver server events immediately for Long Polling, SSE, and WebSocket', () => {
    const el = fixture.nativeElement as HTMLElement;
    const eventBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Новое событие',
    ) as HTMLButtonElement;

    eventBtn.click();
    fixture.detectChanges();

    const lanes = component.lanes();
    expect(lanes['short-polling'].pendingEvent).toBe(true);
    expect(lanes['short-polling'].eventsCount).toBe(0);
    expect(lanes['long-polling'].eventsCount).toBe(1);
    expect(lanes['sse'].eventsCount).toBe(1);
    expect(lanes['websocket'].eventsCount).toBe(1);
    expect(el.querySelectorAll('.wire-packet').length).toBe(4);
  });

  it('should run polling simulation when playing and reset counters', () => {
    vi.useFakeTimers();
    component.togglePlay();
    expect(component.isPlaying()).toBe(true);

    vi.advanceTimersByTime(800);
    fixture.detectChanges();
    expect(component.lanes()['short-polling'].requestsCount).toBe(1);
    expect(component.lanes()['short-polling'].emptyResponsesCount).toBe(1);

    component.reset();
    fixture.detectChanges();
    expect(component.isPlaying()).toBe(false);
    expect(component.lanes()['short-polling'].requestsCount).toBe(0);
    expect(component.lanes()['short-polling'].emptyResponsesCount).toBe(0);
  });
});

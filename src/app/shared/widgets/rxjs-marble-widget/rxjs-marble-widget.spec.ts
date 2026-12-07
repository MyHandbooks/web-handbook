import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RxjsMarbleWidget } from './rxjs-marble-widget';

describe('RxjsMarbleWidget', () => {
  let component: RxjsMarbleWidget;
  let fixture: ComponentFixture<RxjsMarbleWidget>;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [RxjsMarbleWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(RxjsMarbleWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('should create and render operator tabs in Russian UI', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Операторы высшего порядка RxJS');
    expect(el.textContent).toContain('Отправить запрос (клик)');
    expect(el.querySelectorAll('[role="tab"]').length).toBe(4);
  });

  it('should cancel previous request on rapid clicks in switchMap mode', () => {
    const sendBtn = fixture.nativeElement.querySelector(
      '[data-testid="send-request-btn"]',
    ) as HTMLButtonElement;

    sendBtn.click();
    vi.advanceTimersByTime(400);
    sendBtn.click();
    fixture.detectChanges();

    const reqsAfterSecondClick = component.requests();
    expect(reqsAfterSecondClick.length).toBe(2);
    expect(reqsAfterSecondClick[0].status).toBe('cancelled');
    expect(reqsAfterSecondClick[1].status).toBe('running');

    vi.advanceTimersByTime(1300);
    fixture.detectChanges();

    expect(component.requests()[1].status).toBe('completed');
    expect(component.outputMarbles().map((m) => m.id)).toEqual([2]);
  });

  it('should run requests in parallel in mergeMap mode', () => {
    component.selectOperator('mergeMap');
    fixture.detectChanges();

    component.triggerClick();
    vi.advanceTimersByTime(300);
    component.triggerClick();
    fixture.detectChanges();

    const reqs = component.requests();
    expect(reqs.length).toBe(2);
    expect(reqs[0].status).toBe('running');
    expect(reqs[1].status).toBe('running');

    vi.advanceTimersByTime(1300);
    fixture.detectChanges();

    expect(component.outputMarbles().map((m) => m.id)).toEqual([1, 2]);
  });

  it('should queue second request in concatMap mode until first completes', () => {
    component.selectOperator('concatMap');
    fixture.detectChanges();

    component.triggerClick();
    vi.advanceTimersByTime(300);
    component.triggerClick();
    fixture.detectChanges();

    expect(component.requests()[0].status).toBe('running');
    expect(component.requests()[1].status).toBe('queued');

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(component.requests()[0].status).toBe('completed');
    expect(component.requests()[1].status).toBe('running');

    vi.advanceTimersByTime(1300);
    fixture.detectChanges();

    expect(component.outputMarbles().map((m) => m.id)).toEqual([1, 2]);
  });

  it('should ignore clicks while busy in exhaustMap mode', () => {
    component.selectOperator('exhaustMap');
    fixture.detectChanges();

    component.triggerClick();
    vi.advanceTimersByTime(300);
    component.triggerClick();
    fixture.detectChanges();

    expect(component.requests()[0].status).toBe('running');
    expect(component.requests()[1].status).toBe('ignored');
    expect(component.inputMarbles()[1].status).toBe('ignored');

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();

    expect(component.outputMarbles().map((m) => m.id)).toEqual([1]);
  });

  it('should reset streams when switching operators', () => {
    component.triggerClick();
    fixture.detectChanges();
    expect(component.requests().length).toBe(1);

    component.selectOperator('mergeMap');
    fixture.detectChanges();

    expect(component.selectedOperator()).toBe('mergeMap');
    expect(component.requests().length).toBe(0);
    expect(component.inputMarbles().length).toBe(0);
    expect(component.outputMarbles().length).toBe(0);
  });
});

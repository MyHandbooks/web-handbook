import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventLoopPage } from './event-loop';

describe('EventLoopPage', () => {
  let component: EventLoopPage;
  let fixture: ComponentFixture<EventLoopPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventLoopPage],
    }).compileComponents();

    fixture = TestBed.createComponent(EventLoopPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all 4 visualizer panels and 3 preset tabs', () => {
    const el: HTMLElement = fixture.nativeElement;
    const tabs = el.querySelectorAll('.tab-btn');
    const panels = el.querySelectorAll('.sim-panel');

    expect(tabs.length).toBe(3);
    expect(panels.length).toBe(4);
    expect(el.textContent).toContain('Code Trace');
    expect(el.textContent).toContain('Call Stack');
    expect(el.textContent).toContain('Queues');
    expect(el.textContent).toContain('Console Output');
  });

  it('should step forward, step back, and reset state', () => {
    const el: HTMLElement = fixture.nativeElement;
    const stepForwardBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.ctrl-btn')).find(
      (btn) => btn.textContent?.includes('Шаг вперед'),
    )!;
    const stepBackBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.ctrl-btn')).find(
      (btn) => btn.textContent?.includes('Шаг назад'),
    )!;
    const resetBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.ctrl-btn')).find((btn) =>
      btn.textContent?.includes('Сброс'),
    )!;

    expect(stepBackBtn.disabled).toBe(true);
    expect(el.querySelector('.step-counter')?.textContent).toContain('Шаг 1 из 8');

    stepForwardBtn.click();
    fixture.detectChanges();

    expect(stepBackBtn.disabled).toBe(false);
    expect(el.querySelector('.step-counter')?.textContent).toContain('Шаг 2 из 8');
    expect(el.querySelector('.console-body')?.textContent).toContain('1: start');

    stepBackBtn.click();
    fixture.detectChanges();
    expect(el.querySelector('.step-counter')?.textContent).toContain('Шаг 1 из 8');

    stepForwardBtn.click();
    stepForwardBtn.click();
    fixture.detectChanges();
    expect(el.querySelector('.sim-panel--queues')?.textContent).toContain('cb: timeout');

    resetBtn.click();
    fixture.detectChanges();
    expect(el.querySelector('.step-counter')?.textContent).toContain('Шаг 1 из 8');
  });

  it('should switch presets and reset step counter to 1', () => {
    const el: HTMLElement = fixture.nativeElement;
    const stepForwardBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('.ctrl-btn')).find(
      (btn) => btn.textContent?.includes('Шаг вперед'),
    )!;
    stepForwardBtn.click();
    fixture.detectChanges();

    const tabs = el.querySelectorAll<HTMLButtonElement>('.tab-btn');
    tabs[1].click();
    fixture.detectChanges();

    expect(tabs[1].classList.contains('active')).toBe(true);
    expect(el.querySelector('.step-counter')?.textContent).toContain('Шаг 1 из 11');
    expect(el.querySelector('.code-lines')?.textContent).toContain('queueMicrotask');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { StepTimelineComponent, TimelineStep } from './step-timeline';

describe('StepTimelineComponent', () => {
  let fixture: ComponentFixture<StepTimelineComponent>;
  let component: StepTimelineComponent;

  const sampleSteps: TimelineStep[] = [
    {
      id: 'sync',
      title: 'Синхронный стек',
      description: 'Выполнение кода из Call Stack до его опустошения.',
      badge: 'Фаза 1',
      code: 'console.log("start");',
    },
    {
      id: 'micro',
      title: 'Микрозадачи',
      description: 'Очистка очереди Microtask Queue (Promise.then, queueMicrotask).',
      note: 'Все микрозадачи выполняются до следующей макрозадачи.',
    },
    {
      id: 'macro',
      title: 'Макрозадача',
      description: 'Выбор одной задачи из Macrotask Queue (setTimeout, I/O).',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StepTimelineComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StepTimelineComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('steps', sampleSteps);
    fixture.componentRef.setInput('title', 'Цикл событий');
    fixture.detectChanges();
  });

  it('should render first step, counter, and navigation pills', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Цикл событий');
    expect(el.textContent).toContain('Шаг 1 из 3');
    expect(el.textContent).toContain('Синхронный стек');
    expect(el.textContent).toContain('console.log("start");');
    expect(el.querySelectorAll('.step-pill').length).toBe(3);
  });

  it('should navigate with Next, Prev, Reset buttons and emit stepChange', () => {
    const emitSpy = vi.fn();
    component.stepChange.subscribe(emitSpy);

    const el = fixture.nativeElement as HTMLElement;
    const prevBtn = el.querySelector('.step-btn--secondary') as HTMLButtonElement;
    const nextBtn = el.querySelector('.step-btn--primary') as HTMLButtonElement;
    const resetBtn = el.querySelector('.step-btn--ghost') as HTMLButtonElement;

    expect(prevBtn.disabled).toBe(true);
    expect(resetBtn.disabled).toBe(true);
    expect(nextBtn.disabled).toBe(false);

    nextBtn.click();
    fixture.detectChanges();
    expect(component.activeIndex()).toBe(1);
    expect(el.textContent).toContain('Шаг 2 из 3');
    expect(el.textContent).toContain('Микрозадачи');
    expect(el.textContent).toContain('Все микрозадачи выполняются до следующей макрозадачи.');
    expect(prevBtn.disabled).toBe(false);
    expect(resetBtn.disabled).toBe(false);
    expect(emitSpy).toHaveBeenCalledWith(1);

    nextBtn.click();
    fixture.detectChanges();
    expect(component.activeIndex()).toBe(2);
    expect(nextBtn.disabled).toBe(true);

    prevBtn.click();
    fixture.detectChanges();
    expect(component.activeIndex()).toBe(1);

    resetBtn.click();
    fixture.detectChanges();
    expect(component.activeIndex()).toBe(0);
    expect(resetBtn.disabled).toBe(true);
  });

  it('should jump to a step when clicking a progress pill', () => {
    const el = fixture.nativeElement as HTMLElement;
    const pills = el.querySelectorAll<HTMLButtonElement>('.step-pill');

    pills[2].click();
    fixture.detectChanges();

    expect(component.activeIndex()).toBe(2);
    expect(pills[2].getAttribute('aria-current')).toBe('step');
    expect(pills[0].classList.contains('step-pill--completed')).toBe(true);
    expect(pills[1].classList.contains('step-pill--completed')).toBe(true);
  });

  it('should render empty state when steps array is empty', () => {
    fixture.componentRef.setInput('steps', []);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.step-timeline-empty')?.textContent).toContain(
      'Нет шагов для отображения',
    );
  });
});

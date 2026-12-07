import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpPipelineWidget } from './http-pipeline-widget';

describe('HttpPipelineWidget', () => {
  let fixture: ComponentFixture<HttpPipelineWidget>;
  let component: HttpPipelineWidget;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpPipelineWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(HttpPipelineWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render all 6 pipeline nodes and 3 scenario tabs', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    const nodes = el.querySelectorAll('.pipeline-node');
    expect(nodes.length).toBe(6);
    expect(el.textContent).toContain('Component');
    expect(el.textContent).toContain('HttpClient');
    expect(el.textContent).toContain('AuthInterceptor');
    expect(el.textContent).toContain('RetryInterceptor');
    expect(el.textContent).toContain('Backend');
    expect(el.textContent).toContain('Response');

    const tabs = el.querySelectorAll('.scenario-tab');
    expect(tabs.length).toBe(3);
    expect(el.textContent).toContain('Успешный GET с Bearer-токеном');
    expect(el.textContent).toContain('401 -> Refresh Token -> Повтор');
    expect(el.textContent).toContain('Сбой сети -> Retry (x2)');
  });

  it('should advance steps and reset cleanly', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.inspector-step-count')?.textContent).toContain('Шаг 1 из 6');

    const stepBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Шаг',
    ) as HTMLButtonElement;
    stepBtn.click();
    fixture.detectChanges();

    expect(el.querySelector('.inspector-step-count')?.textContent).toContain('Шаг 2 из 6');

    stepBtn.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Authorization:');
    expect(el.textContent).toContain('Bearer eyJhbGciOi...v1');

    const resetBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Сброс',
    ) as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    expect(el.querySelector('.inspector-step-count')?.textContent).toContain('Шаг 1 из 6');
  });

  it('should switch scenarios and update inspector content', () => {
    const el = fixture.nativeElement as HTMLElement;
    const tabs = el.querySelectorAll<HTMLButtonElement>('.scenario-tab');

    tabs[1].click();
    fixture.detectChanges();
    expect(component.selectedScenarioId()).toBe('refresh');

    component.jumpToStep(2);
    fixture.detectChanges();
    expect(el.textContent).toContain('401 Unauthorized');

    tabs[2].click();
    fixture.detectChanges();
    expect(component.selectedScenarioId()).toBe('retry');
    expect(el.querySelector('.inspector-step-count')?.textContent).toContain('Шаг 1 из 7');
  });

  it('should auto-advance when playing and stop at the final step', () => {
    vi.useFakeTimers();
    component.togglePlay();
    expect(component.isPlaying()).toBe(true);

    vi.advanceTimersByTime(1400);
    fixture.detectChanges();
    expect(component.stepIndex()).toBe(1);

    vi.advanceTimersByTime(1400 * 6);
    fixture.detectChanges();
    expect(component.stepIndex()).toBe(5);
    expect(component.isPlaying()).toBe(false);
  });
});

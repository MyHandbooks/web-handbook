import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComparisonItem, ComparisonMatrixComponent } from './comparison-matrix';

describe('ComparisonMatrixComponent', () => {
  let fixture: ComponentFixture<ComparisonMatrixComponent>;
  let component: ComparisonMatrixComponent;

  const sampleItems: ComparisonItem[] = [
    {
      id: 'signals',
      title: 'Signals',
      badge: 'Рекомендуется',
      badgeVariant: 'success',
      subtitle: 'Локальное и производное состояние',
      pros: ['Синхронная реактивность', 'Точечные обновления DOM'],
      cons: ['Не заменяет потоки событий с backpressure'],
      whenToUse: 'Для UI-состояния, форм и вычисляемых значений в компонентах.',
      highlighted: true,
    },
    {
      id: 'rxjs',
      title: 'RxJS',
      badge: 'Асинхронность',
      badgeVariant: 'primary',
      pros: ['Мощные операторы времени', 'Отмена HTTP-запросов'],
      cons: ['Выше порог входа'],
      whenToUse: 'Для сложных асинхронных потоков, WebSocket и debounce.',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComparisonMatrixComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ComparisonMatrixComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', sampleItems);
    fixture.componentRef.setInput('title', 'Signals vs RxJS');
    fixture.detectChanges();
  });

  it('should render comparison cards with pros, cons, and whenToUse', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('Signals vs RxJS');
    expect(el.querySelectorAll('.comparison-card').length).toBe(2);
    expect(el.querySelector('.comparison-card--highlighted')).toBeTruthy();
    expect(el.querySelector('.comparison-card-badge--success')?.textContent?.trim()).toBe(
      'Рекомендуется',
    );
    expect(el.textContent).toContain('Плюсы');
    expect(el.textContent).toContain('Минусы');
    expect(el.textContent).toContain('Когда использовать');
    expect(el.textContent).toContain('Синхронная реактивность');
    expect(el.textContent).toContain('Выше порог входа');
    expect(el.textContent).toContain('Для сложных асинхронных потоков, WebSocket и debounce.');
  });

  it('should apply column grid classes when columns input is set', () => {
    const el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('columns', 2);
    fixture.detectChanges();
    expect(el.querySelector('.comparison-grid--cols-2')).toBeTruthy();

    fixture.componentRef.setInput('columns', 3);
    fixture.detectChanges();
    expect(el.querySelector('.comparison-grid--cols-3')).toBeTruthy();
  });

  it('should render empty state when items array is empty', () => {
    fixture.componentRef.setInput('items', []);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.comparison-matrix-empty')?.textContent).toContain(
      'Нет элементов для сравнения',
    );
  });
});

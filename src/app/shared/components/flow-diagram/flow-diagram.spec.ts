import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { FlowDiagramComponent, FlowNode } from './flow-diagram';

describe('FlowDiagramComponent', () => {
  let fixture: ComponentFixture<FlowDiagramComponent>;
  let component: FlowDiagramComponent;

  const sampleNodes: FlowNode[] = [
    {
      id: 'source',
      label: 'Источник',
      subtitle: 'signal()',
      badge: 'Вход',
      status: 'primary',
      connectorLabel: 'обновление',
    },
    {
      id: 'derived',
      label: 'Вычисление',
      subtitle: 'computed()',
      status: 'accent',
    },
    {
      id: 'effect',
      label: 'Побочный эффект',
      badge: 'Выход',
      status: 'success',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlowDiagramComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FlowDiagramComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('nodes', sampleNodes);
    fixture.detectChanges();
  });

  it('should render all nodes, badges, subtitles, and connectors', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    const nodes = el.querySelectorAll('.flow-node');
    expect(nodes.length).toBe(3);

    expect(el.textContent).toContain('Источник');
    expect(el.textContent).toContain('signal()');
    expect(el.textContent).toContain('Вход');
    expect(el.textContent).toContain('обновление');
    expect(el.textContent).toContain('Побочный эффект');

    const connectors = el.querySelectorAll('.flow-connector');
    expect(connectors.length).toBe(2);
  });

  it('should apply status classes and direction modifier', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.flow-node--primary')).toBeTruthy();
    expect(el.querySelector('.flow-node--accent')).toBeTruthy();
    expect(el.querySelector('.flow-node--success')).toBeTruthy();
    expect(el.querySelector('.flow-diagram-track--horizontal')).toBeTruthy();

    fixture.componentRef.setInput('direction', 'vertical');
    fixture.detectChanges();
    expect(el.querySelector('.flow-diagram-track--vertical')).toBeTruthy();
  });

  it('should emit nodeSelect when interactive and a node is clicked', () => {
    const emitSpy = vi.fn();
    component.nodeSelect.subscribe(emitSpy);

    fixture.componentRef.setInput('interactive', true);
    fixture.componentRef.setInput('activeNodeId', 'derived');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const buttons = el.querySelectorAll('button.flow-node');
    expect(buttons.length).toBe(3);
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');

    (buttons[0] as HTMLButtonElement).click();
    expect(emitSpy).toHaveBeenCalledTimes(1);
    expect(emitSpy).toHaveBeenCalledWith(sampleNodes[0]);
  });

  it('should render empty state when nodes array is empty', () => {
    fixture.componentRef.setInput('nodes', []);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.flow-diagram-empty')?.textContent).toContain(
      'Нет узлов для отображения',
    );
  });
});

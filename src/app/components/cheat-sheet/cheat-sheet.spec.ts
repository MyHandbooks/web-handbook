import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheatSheet } from './cheat-sheet';

describe('CheatSheet', () => {
  let component: CheatSheet;
  let fixture: ComponentFixture<CheatSheet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheatSheet],
    }).compileComponents();

    fixture = TestBed.createComponent(CheatSheet);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      {
        property: 'display',
        values: 'block | inline | flex | grid',
        description: 'Определяет тип отображения элемента',
        example: 'display: flex;',
      },
    ]);
    fixture.detectChanges();
  });

  it('should render cheat sheet items', () => {
    expect(component).toBeTruthy();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('display');
    expect(compiled.textContent).toContain('Копировать');
  });
});

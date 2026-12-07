import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlaygroundToggle } from './playground-toggle';

describe('PlaygroundToggle', () => {
  let component: PlaygroundToggle;
  let fixture: ComponentFixture<PlaygroundToggle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlaygroundToggle],
    }).compileComponents();

    fixture = TestBed.createComponent(PlaygroundToggle);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Выравнивание');
    fixture.componentRef.setInput('options', ['start', 'center']);
    fixture.componentRef.setInput('value', 'start');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

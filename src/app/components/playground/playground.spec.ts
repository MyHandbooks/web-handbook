import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Playground } from './playground';

describe('Playground', () => {
  let component: Playground;
  let fixture: ComponentFixture<Playground>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Playground],
    }).compileComponents();

    fixture = TestBed.createComponent(Playground);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('code', '.box { display: flex; }');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

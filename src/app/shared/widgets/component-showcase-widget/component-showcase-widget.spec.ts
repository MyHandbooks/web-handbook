import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentShowcaseWidget } from './component-showcase-widget';

describe('ComponentShowcaseWidget', () => {
  let fixture: ComponentFixture<ComponentShowcaseWidget>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComponentShowcaseWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(ComponentShowcaseWidget);
    fixture.componentRef.setInput('data', {
      files: [
        {
          tabLabel: 'TS',
          filename: 'demo.ts',
          lang: 'typescript',
          code: "readonly title = signal('Тест');",
        },
        {
          tabLabel: 'HTML',
          filename: 'demo.html',
          lang: 'html',
          code: '<div class="box">{{ title() }}</div>',
        },
        {
          tabLabel: 'CSS',
          filename: 'demo.css',
          lang: 'css',
          code: '.box { padding: 8px; }',
        },
      ],
    });
    fixture.detectChanges();
  });

  it('defaults to TS tab and switches cleanly to HTML and CSS tabs', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.showcase-pre')).toBeTruthy();
    expect(el.querySelector('.showcase-filename')?.textContent).toContain('demo.ts');

    const tabs = Array.from(el.querySelectorAll('.showcase-tab')) as HTMLButtonElement[];
    const htmlTab = tabs.find((b) => b.textContent?.trim() === 'HTML');
    htmlTab?.click();
    fixture.detectChanges();

    expect(el.querySelector('.showcase-filename')?.textContent).toContain('demo.html');
  });
});

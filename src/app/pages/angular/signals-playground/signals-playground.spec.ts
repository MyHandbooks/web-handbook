import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignalsPlaygroundPage } from './signals-playground';

describe('SignalsPlaygroundPage', () => {
  let component: SignalsPlaygroundPage;
  let fixture: ComponentFixture<SignalsPlaygroundPage>;

  const getText = (testId: string): string => {
    const el = fixture.nativeElement.querySelector(`[data-testid="${testId}"]`);
    return el ? el.textContent.trim() : '';
  };

  const click = (testId: string): void => {
    const el: HTMLButtonElement | null = fixture.nativeElement.querySelector(
      `[data-testid="${testId}"]`,
    );
    el?.click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignalsPlaygroundPage],
    }).compileComponents();

    fixture = TestBed.createComponent(SignalsPlaygroundPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create and compute initial graph values', () => {
    expect(component).toBeTruthy();
    expect(getText('node-subtotal')).toContain('200');
    expect(getText('node-total')).toContain('200');
    expect(getText('subtotal-runs')).toBe('1');
    expect(getText('total-runs')).toBe('1');
    expect(getText('effect-runs')).toBe('1');
  });

  it('should recompute subtotal, total, and effect when price changes', async () => {
    click('price-inc');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(getText('node-price')).toContain('101');
    expect(getText('node-subtotal')).toContain('202');
    expect(getText('node-total')).toContain('202');
    expect(getText('subtotal-runs')).toBe('2');
    expect(getText('total-runs')).toBe('2');
    expect(getText('effect-runs')).toBe('2');
  });

  it('should keep subtotal cached when toggling discountEnabled', async () => {
    const initialSubtotalRuns = Number(getText('subtotal-runs'));

    click('toggle-discount');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(getText('node-discount')).toContain('true');
    expect(getText('node-total')).toContain('170');
    expect(Number(getText('subtotal-runs'))).toBe(initialSubtotalRuns);
    expect(getText('node-subtotal')).toContain('cached');
    expect(getText('node-total')).toContain('recomputed');
    expect(getText('effect-runs')).toBe('2');
  });

  it('should skip recomputation when writing the same price value', async () => {
    const prevSubtotalRuns = getText('subtotal-runs');
    const prevTotalRuns = getText('total-runs');
    const prevEffectRuns = getText('effect-runs');

    click('price-same');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(getText('subtotal-runs')).toBe(prevSubtotalRuns);
    expect(getText('total-runs')).toBe(prevTotalRuns);
    expect(getText('effect-runs')).toBe(prevEffectRuns);
    expect(getText('node-subtotal')).toContain('cached');
    expect(getText('node-total')).toContain('cached');
    expect(getText('node-effect')).toContain('cached');
  });
});

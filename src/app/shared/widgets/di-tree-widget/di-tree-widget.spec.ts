import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DiTreeWidget } from './di-tree-widget';

describe('DiTreeWidget', () => {
  let component: DiTreeWidget;
  let fixture: ComponentFixture<DiTreeWidget>;

  beforeEach(async () => {
    vi.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [DiTreeWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(DiTreeWidget);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('should create and render all five DI tree levels in Russian UI', () => {
    expect(component).toBeTruthy();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('ChildComponent');
    expect(text).toContain('ParentComponent');
    expect(text).toContain('RouteInjector');
    expect(text).toContain('EnvironmentInjector (root)');
    expect(text).toContain('NullInjector');
    expect(text).toContain('Найти зависимость');
  });

  it('should animate step-by-step lookup up to root with default inject', () => {
    component.selectProvider('root');
    component.selectModifier('default');
    component.findDependency();
    fixture.detectChanges();

    expect(component.isSearching()).toBe(true);
    expect(component.nodeStates().child).toBe('checking');

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(component.isSearching()).toBe(false);
    expect(component.result()?.kind).toBe('found');
    expect(component.nodeStates().child).toBe('missed');
    expect(component.nodeStates().parent).toBe('missed');
    expect(component.nodeStates().route).toBe('missed');
    expect(component.nodeStates().root).toBe('found');
  });

  it('should return null without error when @Optional() is used and provider is none', () => {
    component.selectProvider('none');
    component.selectModifier('optional');
    component.findDependency();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(component.result()?.kind).toBe('null');
    expect(component.result()?.title).toContain('null');
  });

  it('should fail with NG0201 for @Self() when provider is in Parent', () => {
    component.selectProvider('parent');
    component.selectModifier('self');
    component.findDependency();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(component.result()?.kind).toBe('error');
    expect(component.result()?.title).toContain('NG0201');
    expect(component.nodeStates().child).toBe('error');
    expect(component.nodeStates().parent).toBe('idle');
  });

  it('should skip ChildComponent for @SkipSelf() and fail if only Child provides it', () => {
    component.selectProvider('child');
    component.selectModifier('skipSelf');
    component.findDependency();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(component.nodeStates().child).toBe('skipped');
    expect(component.result()?.kind).toBe('error');
    expect(component.result()?.title).toContain('NG0201');
  });

  it('should stop at ParentComponent boundary for @Host() when provider is in root', () => {
    component.selectProvider('root');
    component.selectModifier('host');
    component.findDependency();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(component.result()?.kind).toBe('error');
    expect(component.nodeStates().parent).toBe('error');
    expect(component.nodeStates().route).toBe('idle');
    expect(component.nodeStates().root).toBe('idle');
  });

  it('should find provider in ParentComponent when @Host() is used', () => {
    component.selectProvider('parent');
    component.selectModifier('host');
    component.findDependency();

    vi.advanceTimersByTime(3000);
    fixture.detectChanges();

    expect(component.result()?.kind).toBe('found');
    expect(component.nodeStates().parent).toBe('found');
  });
});

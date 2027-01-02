import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('renders the title, the seeded week board and fairness panel', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Flat Chore Rota');
    // Seven day columns on the week board.
    expect(el.querySelectorAll('app-week-board .day')).toHaveLength(7);
    // Seeded rota: 10 jobs across the week.
    expect(el.querySelectorAll('app-week-board .job')).toHaveLength(10);
    expect(el.querySelector('app-fairness-stats')?.textContent).toContain('Excellent');
  });
});

import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { A11yModule } from '@angular/cdk/a11y';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { AppComponent } from './app.component';
import { ChartComponent } from './chart.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoopAnimationsModule, A11yModule, MatButtonModule, MatSnackBarModule],
      declarations: [AppComponent, ChartComponent]
    }).compileComponents();
  });
  it('renders metrics and the dashboard heading', () => {
    const fixture=TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Panel general');
    expect(fixture.nativeElement.querySelectorAll('.metric').length).toBe(4);
    expect(fixture.componentInstance.current.length).toBeGreaterThan(0);
  });
  it('filters and paginates orders', () => {
    const fixture=TestBed.createComponent(AppComponent);
    const app=fixture.componentInstance; fixture.detectChanges();
    app.navigate('orders'); app.setDays('7'); app.setStatus('Pendiente');
    expect(app.filtered.every(o=>o.status==='Pendiente')).toBeTrue();
    expect(app.visibleOrders.length).toBeLessThanOrEqual(app.pageSize);
    app.setQuery('xyz-no-results'); expect(app.filtered.length).toBe(0);
  });
  it('aggregates customer revenue', () => {
    const fixture=TestBed.createComponent(AppComponent);
    const app=fixture.componentInstance; fixture.detectChanges();
    expect(app.customers.reduce((sum,c)=>sum+c.orders,0)).toBe(app.current.length);
    expect(app.breakdown.reduce((sum,c)=>sum+c.value,0)).toBe(app.customers.reduce((sum,c)=>sum+c.revenue,0));
  });
});

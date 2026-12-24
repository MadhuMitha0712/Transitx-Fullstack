import { Component, Input } from '@angular/core';

@Component({
  selector: 'tx-stat-card',
  standalone: true,
  template: `
    <div class="stat-card">
      <div class="stat-top">
        <div class="stat-label">{{ label }}</div>
        <div class="stat-icon" [class]="'stat-icon tone-' + tone">
          <ng-content></ng-content>
        </div>
      </div>
      <div class="stat-value">{{ value }}</div>
      @if (hint) {
        <div class="stat-hint">{{ hint }}</div>
      }
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--tx-surface);
      border: 1px solid var(--tx-border);
      border-radius: var(--tx-radius);
      padding: 18px 20px;
      box-shadow: var(--tx-shadow-sm);
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .stat-card:hover { transform: translateY(-2px); box-shadow: var(--tx-shadow-md); }
    .stat-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .stat-label { font-size: 12.5px; font-weight: 600; color: var(--tx-text-muted); }
    .stat-icon {
      width: 40px; height: 40px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .tone-blue { background: #EFF6FF; color: #1D4ED8; }
    .tone-cyan { background: #ECFEFF; color: #0891B2; }
    .tone-green { background: #ECFDF5; color: #047857; }
    .tone-amber { background: #FFFBEB; color: #B45309; }
    .tone-red { background: #FEF2F2; color: #B91C1C; }
    .tone-navy { background: #EBF0F7; color: #0B1F3A; }
    .stat-value {
      font-family: var(--tx-font-display);
      font-size: 26px; font-weight: 800; color: var(--tx-navy);
      margin-top: 10px; line-height: 1.15; letter-spacing: -0.02em;
    }
    .stat-hint { font-size: 12px; color: var(--tx-text-muted); margin-top: 6px; }
  `]
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: string | number = '0';
  @Input() hint = '';
  @Input() tone: 'blue' | 'cyan' | 'green' | 'amber' | 'red' | 'navy' = 'blue';
}

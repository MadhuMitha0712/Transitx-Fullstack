import { Component, Input } from '@angular/core';

@Component({
  selector: 'tx-loading-spinner',
  standalone: true,
  template: `
    <div class="loader-wrap" [class.compact]="compact">
      <div class="spinner"></div>
      <span>{{ message }}</span>
    </div>
  `,
  styles: [`
    .loader-wrap {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 12px; padding: 56px 20px; color: var(--tx-text-muted); font-size: 13.5px; font-weight: 500;
    }
    .loader-wrap.compact { padding: 24px; }
    .spinner {
      width: 30px; height: 30px; border-radius: 50%;
      border: 3px solid #E2E8F0; border-top-color: var(--tx-blue);
      animation: spin 0.75s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LoadingSpinnerComponent {
  @Input() message = 'Loading data...';
  @Input() compact = false;
}

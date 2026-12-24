import { Component, Input } from '@angular/core';

@Component({
  selector: 'tx-empty-state',
  standalone: true,
  template: `
    <div class="empty">
      <div class="icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2"/>
          <path d="M3 10h18M8 15h8"/>
        </svg>
      </div>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
      <div class="slot"><ng-content></ng-content></div>
    </div>
  `,
  styles: [`
    .empty {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; padding: 48px 24px;
    }
    .icon {
      width: 56px; height: 56px; border-radius: 14px;
      background: #EFF6FF; color: var(--tx-blue);
      display: flex; align-items: center; justify-content: center; margin-bottom: 14px;
    }
    h3 { font-size: 16px; font-weight: 700; color: var(--tx-navy); margin-bottom: 6px; }
    p { font-size: 13.5px; color: var(--tx-text-muted); max-width: 380px; }
    .slot { margin-top: 16px; }
  `]
})
export class EmptyStateComponent {
  @Input() title = 'No records found';
  @Input() description = 'Try adjusting your search criteria or add a new record.';
}

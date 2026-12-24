import { Component, Input } from '@angular/core';

@Component({
  selector: 'tx-status-badge',
  standalone: true,
  template: `
    <span class="badge" [class]="'badge badge-' + variant">
      <span class="dot"></span>
      {{ label }}
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 4px 10px; border-radius: 99px;
      font-size: 11.5px; font-weight: 600; white-space: nowrap;
      border: 1px solid transparent; letter-spacing: 0.01em;
    }
    .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
    .badge-success { background: #ECFDF5; color: #047857; border-color: #A7F3D0; }
    .badge-warning { background: #FFFBEB; color: #B45309; border-color: #FDE68A; }
    .badge-danger  { background: #FEF2F2; color: #B91C1C; border-color: #FECACA; }
    .badge-info    { background: #F0F9FF; color: #0369A1; border-color: #BAE6FD; }
    .badge-neutral { background: #F1F5F9; color: #475569; border-color: #CBD5E1; }
  `]
})
export class StatusBadgeComponent {
  @Input() status = '';

  get label(): string {
    return (this.status || 'N/A').replace(/_/g, ' ').toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  get variant(): string {
    const s = (this.status || '').toUpperCase();
    if (['ACTIVE', 'APPROVED', 'PAID', 'PRESENT', 'COMPLETED'].includes(s)) return 'success';
    if (['PENDING', 'PARTIAL', 'MAINTENANCE', 'IN_PROGRESS'].includes(s)) return 'warning';
    if (['REJECTED', 'ABSENT', 'INACTIVE', 'FAILED'].includes(s)) return 'danger';
    if (['NOT_STARTED', 'DEMO_ONLINE'].includes(s)) return 'info';
    return 'neutral';
  }
}

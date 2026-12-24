import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'tx-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack no-print" aria-live="polite">
      @for (t of toastService.toasts(); track t.id) {
        <div class="toast" [class]="'toast toast-' + t.type">
          <span class="dot"></span>
          <span class="msg">{{ t.text }}</span>
          <button type="button" class="close" (click)="toastService.dismiss(t.id)" aria-label="Dismiss">&times;</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed; top: 18px; right: 18px; z-index: 9999;
      display: flex; flex-direction: column; gap: 10px;
      width: min(380px, calc(100vw - 36px));
      pointer-events: none;
    }
    .toast {
      pointer-events: auto;
      display: flex; align-items: center; gap: 10px;
      padding: 13px 14px; border-radius: 10px;
      background: #0B1F3A; color: #fff; font-size: 13.5px; font-weight: 500;
      box-shadow: 0 12px 32px rgba(11, 31, 58, 0.24);
      border-left: 4px solid var(--tx-cyan);
      animation: slideIn 0.2s ease;
    }
    .toast-success { border-left-color: #10B981; }
    .toast-error { border-left-color: #EF4444; }
    .toast-warning { border-left-color: #F59E0B; }
    .toast-info { border-left-color: #06B6D4; }
    .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; background: #06B6D4; }
    .toast-success .dot { background: #10B981; }
    .toast-error .dot { background: #EF4444; }
    .toast-warning .dot { background: #F59E0B; }
    .msg { flex: 1; line-height: 1.35; }
    .close {
      background: transparent; border: none; color: #94A3B8;
      font-size: 19px; line-height: 1; cursor: pointer; padding: 0 4px;
    }
    .close:hover { color: #fff; }
    @keyframes slideIn {
      from { opacity: 0; transform: translateX(16px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}

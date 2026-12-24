import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'tx-modal',
  standalone: true,
  template: `
    @if (open) {
      <div class="backdrop" (click)="close.emit()">
        <div class="dialog" [style.max-width]="maxWidth" (click)="$event.stopPropagation()" role="dialog" aria-modal="true">
          <div class="dialog-header">
            <div>
              <h3>{{ title }}</h3>
              @if (subtitle) { <p>{{ subtitle }}</p> }
            </div>
            <button type="button" class="close-btn" (click)="close.emit()" aria-label="Close dialog">&times;</button>
          </div>
          <div class="dialog-body">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .backdrop {
      position: fixed; inset: 0; z-index: 1000;
      background: rgba(8, 23, 43, 0.55);
      backdrop-filter: blur(2px);
      display: flex; align-items: center; justify-content: center;
      padding: 16px;
      animation: fadeIn 0.15s ease;
    }
    .dialog {
      width: 100%; max-height: 90vh;
      background: #fff; border-radius: 14px;
      box-shadow: var(--tx-shadow-lg);
      display: flex; flex-direction: column; overflow: hidden;
      animation: popIn 0.18s ease;
    }
    .dialog-header {
      display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
      padding: 18px 22px; border-bottom: 1px solid var(--tx-border);
    }
    .dialog-header h3 { font-size: 17px; font-weight: 700; color: var(--tx-navy); }
    .dialog-header p { font-size: 12.5px; color: var(--tx-text-muted); margin-top: 3px; }
    .close-btn {
      width: 32px; height: 32px; border-radius: 8px;
      border: none; background: transparent; color: var(--tx-text-muted);
      font-size: 22px; line-height: 1; cursor: pointer;
    }
    .close-btn:hover { background: var(--tx-surface-alt); color: var(--tx-navy); }
    .dialog-body { padding: 20px 22px; overflow-y: auto; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes popIn { from { opacity: 0; transform: translateY(10px) scale(0.98); } to { opacity: 1; transform: none; } }
  `]
})
export class ModalComponent {
  @Input() open = false;
  @Input() title = '';
  @Input() subtitle = '';
  @Input() maxWidth = '600px';
  @Output() close = new EventEmitter<void>();
}

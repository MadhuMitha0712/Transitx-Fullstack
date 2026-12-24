import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ModalComponent } from './modal.component';

@Component({
  selector: 'tx-confirm-dialog',
  standalone: true,
  imports: [ModalComponent],
  template: `
    <tx-modal [open]="open" [title]="title" maxWidth="430px" (close)="cancel.emit()">
      <p class="msg">{{ message }}</p>
      <div class="actions">
        <button type="button" class="btn btn-secondary" (click)="cancel.emit()">Cancel</button>
        <button type="button" class="btn" [class]="danger ? 'btn-danger' : 'btn-primary'" (click)="confirm.emit()" [disabled]="busy">
          {{ busy ? 'Processing...' : confirmText }}
        </button>
      </div>
    </tx-modal>
  `,
  styles: [`
    .msg { color: var(--tx-text-secondary); font-size: 14px; line-height: 1.55; margin-bottom: 20px; }
    .actions { display: flex; justify-content: flex-end; gap: 10px; }
  `]
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed? This action cannot be undone.';
  @Input() confirmText = 'Delete';
  @Input() danger = true;
  @Input() busy = false;
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}

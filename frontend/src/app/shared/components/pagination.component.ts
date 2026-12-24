import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'tx-pagination',
  standalone: true,
  template: `
    @if (totalItems > pageSize) {
      <div class="pager">
        <span class="info">
          Showing {{ start }}–{{ end }} of {{ totalItems }}
        </span>
        <div class="btns">
          <button type="button" class="btn btn-secondary btn-sm" [disabled]="page <= 1" (click)="pageChange.emit(page - 1)">Prev</button>
          <span class="cur">Page {{ page }} / {{ totalPages }}</span>
          <button type="button" class="btn btn-secondary btn-sm" [disabled]="page >= totalPages" (click)="pageChange.emit(page + 1)">Next</button>
        </div>
      </div>
    }
  `,
  styles: [`
    .pager {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      padding: 12px 20px; border-top: 1px solid var(--tx-border); background: var(--tx-surface-alt);
    }
    .info { font-size: 12.5px; color: var(--tx-text-muted); }
    .btns { display: flex; align-items: center; gap: 8px; }
    .cur { font-size: 12.5px; font-weight: 600; color: var(--tx-navy); padding: 0 6px; }
  `]
})
export class PaginationComponent {
  @Input() totalItems = 0;
  @Input() pageSize = 8;
  @Input() page = 1;
  @Output() pageChange = new EventEmitter<number>();

  get totalPages(): number { return Math.max(1, Math.ceil(this.totalItems / this.pageSize)); }
  get start(): number { return (this.page - 1) * this.pageSize + 1; }
  get end(): number { return Math.min(this.totalItems, this.page * this.pageSize); }
}

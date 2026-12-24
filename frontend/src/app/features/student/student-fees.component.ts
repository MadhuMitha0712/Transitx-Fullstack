import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { FeeDto, PaymentDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { BrandLogoComponent } from '../../shared/components/brand-logo.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-student-fees',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, StatusBadgeComponent, ModalComponent, BrandLogoComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Transport Fees & Receipts</h1>
        <p class="page-subtitle">View your annual transport fee, pending balance, demo payment workflow, and printable receipts.</p>
      </div>
    </div>

    <div class="alert alert-warning">
      <strong>Academic Demo Mode:</strong> Online payments below use a clearly labelled simulated demo workflow. No real money is charged and no external payment gateway is connected.
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else {
      <div class="card mb-4">
        <div class="card-header"><div class="card-title">My Fee Accounts</div></div>
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Academic Year</th><th>Total Fee</th><th>Paid</th><th>Pending</th><th>Due Date</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              @for (f of fees(); track f.id) {
                <tr>
                  <td class="fw-600">{{ f.academicYear }}</td>
                  <td class="fw-600">{{ f.totalAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td class="text-success fw-600">{{ f.paidAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td class="text-warning fw-600">{{ f.pendingAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td>{{ f.dueDate }}</td>
                  <td><tx-status-badge [status]="f.status"></tx-status-badge></td>
                  <td>
                    @if (f.pendingAmount > 0) {
                      <button class="btn btn-primary btn-sm" (click)="openDemoPay(f)">Demo Pay Now</button>
                    } @else {
                      <span class="text-success fw-600">Paid in Full</span>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7" class="text-muted" style="text-align:center;padding:24px;">No fee records assigned yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">Payment History & Receipts</div></div>
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Receipt #</th><th>Date</th><th>Amount</th><th>Method</th><th>Type</th><th>Receipt</th></tr>
            </thead>
            <tbody>
              @for (p of payments(); track p.id) {
                <tr>
                  <td class="fw-600 text-navy">{{ p.receiptNumber }}</td>
                  <td>{{ p.paidAt | date:'medium' }}</td>
                  <td class="fw-700 text-success">{{ p.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td>{{ p.paymentMethod.replace('_', ' ') }}</td>
                  <td><tx-status-badge [status]="p.demoPayment ? 'DEMO_ONLINE' : 'COMPLETED'"></tx-status-badge></td>
                  <td><button class="btn btn-secondary btn-sm" (click)="receiptTarget.set(p)">View Receipt</button></td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px;">No payments yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- Demo Payment Modal -->
    <tx-modal [open]="!!payTarget()" title="Simulated Demo Fee Payment"
              [subtitle]="'Pending Balance: ₹' + (payTarget()?.pendingAmount || 0)"
              (close)="payTarget.set(null)" maxWidth="460px">
      <div class="alert alert-info">
        This is a <strong>simulated demonstration payment</strong>. No real bank account or card is charged.
      </div>
      <div class="form-group mb-3">
        <label class="form-label">Amount to Record (₹) *</label>
        <input type="number" class="form-control" [(ngModel)]="payAmount" [max]="payTarget()?.pendingAmount || 0" min="1"
               [class.invalid]="payAmount > (payTarget()?.pendingAmount || 0)">
        @if (payAmount > (payTarget()?.pendingAmount || 0)) {
          <span class="form-error">Amount cannot exceed pending balance of ₹{{ payTarget()?.pendingAmount || 0 }}.</span>
        }
      </div>
      <div class="form-group mb-3">
        <label class="form-label">Notes (optional)</label>
        <input class="form-control" [(ngModel)]="payNotes" placeholder="e.g. Semester installment">
      </div>
      <div class="flex" style="justify-content:flex-end;gap:10px;">
        <button class="btn btn-secondary" (click)="payTarget.set(null)">Cancel</button>
        <button class="btn btn-success" (click)="submitDemoPay()"
                [disabled]="saving() || !payAmount || payAmount <= 0 || payAmount > (payTarget()?.pendingAmount || 0)">
          {{ saving() ? 'Recording...' : 'Complete Demo Payment' }}
        </button>
      </div>
    </tx-modal>

    <!-- Printable Receipt Modal -->
    <tx-modal [open]="!!receiptTarget()" title="Payment Receipt" (close)="receiptTarget.set(null)" maxWidth="540px">
      @if (receiptTarget(); as r) {
        <div class="printable-receipt receipt-box">
          <div class="flex justify-between items-center pb-3 mb-3" style="border-bottom:2px solid #0B1F3A;padding-bottom:14px;">
            <tx-brand-logo></tx-brand-logo>
            <div style="text-align:right;">
              <div class="fw-700 text-navy">OFFICIAL RECEIPT</div>
              <div class="cell-secondary">{{ r.receiptNumber }}</div>
            </div>
          </div>
          @if (r.demoPayment) {
            <div class="alert alert-warning">SIMULATED DEMO RECEIPT — NOT A REAL BANK TRANSACTION</div>
          }
          <div class="r-grid">
            <div><span>Student Name</span><strong>{{ r.studentName }}</strong></div>
            <div><span>Register Number</span><strong>{{ r.registerNumber }}</strong></div>
            <div><span>Academic Year</span><strong>{{ r.academicYear }}</strong></div>
            <div><span>Payment Date</span><strong>{{ r.paidAt | date:'medium' }}</strong></div>
            <div><span>Method</span><strong>{{ r.paymentMethod.replace('_', ' ') }}</strong></div>
            <div><span>Transaction Ref</span><strong>{{ r.transactionRef }}</strong></div>
          </div>
          <div class="r-total">
            <span>Amount Paid</span>
            <strong>{{ r.amount | currency:'INR':'symbol':'1.2-2' }}</strong>
          </div>
          <p class="cell-secondary mt-3">Notes: {{ r.notes }}</p>
        </div>
        <div class="flex mt-4 no-print" style="justify-content:flex-end;gap:10px;">
          <button class="btn btn-secondary" (click)="receiptTarget.set(null)">Close</button>
          <button class="btn btn-primary" (click)="printReceipt()">Print Receipt</button>
        </div>
      }
    </tx-modal>
  `,
  styles: [`
    .receipt-box { padding: 12px; border: 1px solid var(--tx-border); border-radius: 10px; background: #fff; }
    .r-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin: 14px 0; }
    .r-grid div { display: flex; flex-direction: column; gap: 2px; }
    .r-grid span { font-size: 11.5px; color: var(--tx-text-muted); }
    .r-total { display: flex; justify-content: space-between; align-items: center; padding: 14px; border-radius: 8px; background: #ECFDF5; color: #047857; font-size: 17px; }
  `]
})
export class StudentFeesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly fees = signal<FeeDto[]>([]);
  readonly payments = signal<PaymentDto[]>([]);
  readonly payTarget = signal<FeeDto | null>(null);
  readonly receiptTarget = signal<PaymentDto | null>(null);

  payAmount = 0;
  payNotes = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.api.getStudentFees().subscribe({
      next: (r) => { this.fees.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
    this.api.getStudentPayments().subscribe((p) => this.payments.set(p));
  }

  openDemoPay(f: FeeDto): void {
    this.payTarget.set(f);
    this.payAmount = f.pendingAmount;
    this.payNotes = '';
  }

  submitDemoPay(): void {
    const f = this.payTarget();
    if (!f) return;
    this.saving.set(true);
    this.api.makeDemoPayment({ feeId: f.id, amount: this.payAmount, paymentMethod: 'DEMO_ONLINE', notes: this.payNotes }).subscribe({
      next: (p) => {
        this.saving.set(false);
        this.payTarget.set(null);
        this.toast.success(`Demo payment recorded! Receipt: ${p.receiptNumber}`);
        this.receiptTarget.set(p);
        this.load();
      },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  printReceipt(): void { window.print(); }
}

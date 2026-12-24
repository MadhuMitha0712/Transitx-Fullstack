import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { FeeDto, PaymentDto, StudentDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-fees',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ModalComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Fee & Payment Management</h1>
        <p class="page-subtitle">Set student annual transport fees, track partial payments, and record offline/demo receipts.</p>
      </div>
      <button class="btn btn-primary" (click)="feeModalOpen.set(true)">+ Set Student Fee</button>
    </div>

    <div class="kpi-grid-3">
      <div class="card card-pad"><div class="text-muted fw-600">Total Billed</div><div class="page-title mt-1">{{ sumTotal() | currency:'INR':'symbol':'1.0-0' }}</div></div>
      <div class="card card-pad"><div class="text-muted fw-600">Total Collected</div><div class="page-title mt-1 text-success">{{ sumPaid() | currency:'INR':'symbol':'1.0-0' }}</div></div>
      <div class="card card-pad"><div class="text-muted fw-600">Total Pending</div><div class="page-title mt-1 text-warning">{{ sumPending() | currency:'INR':'symbol':'1.0-0' }}</div></div>
    </div>

    <div class="card mb-4">
      <div class="toolbar">
        <div class="card-title">Student Fee Accounts</div>
        <select class="form-control" style="max-width:180px;" [(ngModel)]="statusFilter" (change)="load()">
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="PARTIAL">Partial</option>
          <option value="PAID">Paid</option>
        </select>
      </div>
      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Student</th><th>Year</th><th>Total Fee</th><th>Paid</th><th>Pending</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @for (f of fees(); track f.id) {
                <tr>
                  <td>
                    <div class="cell-primary">{{ f.studentName }}</div>
                    <div class="cell-secondary">{{ f.registerNumber }} • {{ f.department }}</div>
                  </td>
                  <td>{{ f.academicYear }}</td>
                  <td class="fw-600">{{ f.totalAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td class="text-success fw-600">{{ f.paidAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td class="text-warning fw-600">{{ f.pendingAmount | currency:'INR':'symbol':'1.0-0' }}</td>
                  <td><tx-status-badge [status]="f.status"></tx-status-badge></td>
                  <td>
                    @if (f.pendingAmount > 0) {
                      <button class="btn btn-primary btn-sm" (click)="openPayment(f)">Record Payment</button>
                    } @else {
                      <span class="text-success fw-600">Settled</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <div class="card">
      <div class="card-header"><div class="card-title">Payment History</div></div>
      <div class="table-responsive">
        <table class="tx-table">
          <thead>
            <tr><th>Receipt #</th><th>Student</th><th>Amount</th><th>Method</th><th>Date</th><th>Type</th></tr>
          </thead>
          <tbody>
            @for (p of payments(); track p.id) {
              <tr>
                <td class="fw-600 text-navy">{{ p.receiptNumber }}</td>
                <td>{{ p.studentName }} ({{ p.registerNumber }})</td>
                <td class="fw-700 text-success">{{ p.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                <td>{{ p.paymentMethod.replace('_', ' ') }}</td>
                <td>{{ p.paidAt | date:'medium' }}</td>
                <td><tx-status-badge [status]="p.demoPayment ? 'DEMO_ONLINE' : 'COMPLETED'"></tx-status-badge></td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px;">No payments recorded yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Set Fee Modal -->
    <tx-modal [open]="feeModalOpen()" title="Set / Update Student Fee" (close)="feeModalOpen.set(false)" maxWidth="480px">
      <form [formGroup]="feeForm" (ngSubmit)="saveFee()">
        <div class="form-group mb-3">
          <label class="form-label">Student *</label>
          <select class="form-control" formControlName="studentId">
            <option [ngValue]="null">— Select Student —</option>
            @for (s of students(); track s.id) {
              <option [ngValue]="s.id">{{ s.fullName }} ({{ s.registerNumber }})</option>
            }
          </select>
        </div>
        <div class="form-grid mb-3">
          <div class="form-group"><label class="form-label">Academic Year *</label><input class="form-control" formControlName="academicYear"></div>
          <div class="form-group"><label class="form-label">Total Fee (₹) *</label><input type="number" class="form-control" formControlName="totalAmount" min="0"></div>
        </div>
        <div class="form-group mb-3"><label class="form-label">Due Date</label><input type="date" class="form-control" formControlName="dueDate"></div>
        <div class="flex" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="feeModalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving() || feeForm.invalid">Save Fee</button>
        </div>
      </form>
    </tx-modal>

    <!-- Record Payment Modal -->
    <tx-modal [open]="!!payTarget()" title="Record Payment" [subtitle]="'Student: ' + (payTarget()?.studentName || '') + ' (Pending ₹' + (payTarget()?.pendingAmount || 0) + ')'" (close)="payTarget.set(null)" maxWidth="480px">
      <form [formGroup]="payForm" (ngSubmit)="savePayment()">
        <div class="form-grid mb-3">
          <div class="form-group"><label class="form-label">Amount (₹) *</label><input type="number" class="form-control" formControlName="amount" min="1"></div>
          <div class="form-group">
            <label class="form-label">Payment Method *</label>
            <select class="form-control" formControlName="paymentMethod">
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CARD">Card</option>
              <option value="DEMO_ONLINE">Demo Online (Simulated)</option>
            </select>
          </div>
        </div>
        <div class="form-group mb-3"><label class="form-label">Notes / Reference</label><input class="form-control" formControlName="notes" placeholder="Optional receipt note"></div>
        <div class="flex" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="payTarget.set(null)">Cancel</button>
          <button type="submit" class="btn btn-success" [disabled]="saving() || payForm.invalid">Save Payment</button>
        </div>
      </form>
    </tx-modal>
  `
})
export class AdminFeesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly feeModalOpen = signal(false);
  readonly payTarget = signal<FeeDto | null>(null);

  readonly fees = signal<FeeDto[]>([]);
  readonly payments = signal<PaymentDto[]>([]);
  readonly students = signal<StudentDto[]>([]);
  statusFilter = '';

  readonly feeForm = this.fb.group({
    studentId: [null as number | null, Validators.required],
    academicYear: ['2026-2027', Validators.required],
    totalAmount: [15000, [Validators.required, Validators.min(0)]],
    dueDate: ['']
  });

  readonly payForm = this.fb.group({
    amount: [0, [Validators.required, Validators.min(1)]],
    paymentMethod: ['CASH', Validators.required],
    notes: ['']
  });

  ngOnInit(): void {
    this.load();
    this.api.getStudents().subscribe((s) => this.students.set(s));
  }

  load(): void {
    this.loading.set(true);
    this.api.getFees(this.statusFilter).subscribe({
      next: (r) => { this.fees.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
    this.api.getPayments().subscribe((p) => this.payments.set(p));
  }

  sumTotal(): number { return this.fees().reduce((acc, f) => acc + Number(f.totalAmount || 0), 0); }
  sumPaid(): number { return this.fees().reduce((acc, f) => acc + Number(f.paidAmount || 0), 0); }
  sumPending(): number { return this.fees().reduce((acc, f) => acc + Number(f.pendingAmount || 0), 0); }

  saveFee(): void {
    if (this.feeForm.invalid) return;
    this.saving.set(true);
    const val = this.feeForm.getRawValue() as Record<string, unknown>;
    if (!val['dueDate']) val['dueDate'] = null;
    this.api.setFee(val).subscribe({
      next: () => { this.saving.set(false); this.feeModalOpen.set(false); this.toast.success('Fee updated.'); this.load(); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  openPayment(f: FeeDto): void {
    this.payTarget.set(f);
    this.payForm.reset({ amount: f.pendingAmount, paymentMethod: 'CASH', notes: '' });
  }

  savePayment(): void {
    const f = this.payTarget();
    if (!f || this.payForm.invalid) return;
    this.saving.set(true);
    this.api.recordPayment({ feeId: f.id, ...this.payForm.getRawValue() }).subscribe({
      next: (p) => { this.saving.set(false); this.payTarget.set(null); this.toast.success(`Payment recorded! Receipt: ${p.receiptNumber}`); this.load(); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { BusDto, StaffDto } from '../../core/models/models';
import { ModalComponent } from '../../shared/components/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-staff',
  standalone: true,
  imports: [ReactiveFormsModule, ModalComponent, ConfirmDialogComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Transport Staff Management</h1>
        <p class="page-subtitle">Manage bus attendants & coordinators responsible for daily student attendance.</p>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Add Staff</button>
    </div>

    <div class="card">
      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else if (staff().length === 0) {
        <tx-empty-state title="No staff members" description="Add transport staff and assign them to buses."></tx-empty-state>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Staff Member</th><th>Contact</th><th>Designation & Shift</th><th>Assigned Buses</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @for (s of staff(); track s.id) {
                <tr>
                  <td>
                    <div class="cell-primary">{{ s.fullName }}</div>
                    <div class="cell-secondary">{{ s.employeeId }}</div>
                  </td>
                  <td>
                    <div>{{ s.phone }}</div>
                    <div class="cell-secondary">{{ s.email }}</div>
                  </td>
                  <td>
                    <div>{{ s.designation }}</div>
                    <div class="cell-secondary">{{ s.shiftTiming }}</div>
                  </td>
                  <td>
                    @if (s.assignedBuses.length) {
                      <span class="fw-600 text-blue">{{ s.assignedBuses.join(', ') }}</span>
                    } @else { <span class="text-muted">Unassigned</span> }
                  </td>
                  <td>
                    <div class="actions-cell">
                      <button class="btn btn-secondary btn-sm" (click)="openEdit(s)">Edit</button>
                      <button class="btn btn-ghost btn-sm text-danger" (click)="deleteTarget.set(s)">Delete</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <tx-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Staff' : 'Add Transport Staff'" (close)="modalOpen.set(false)" maxWidth="600px">
      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Full Name *</label><input class="form-control" formControlName="fullName"></div>
          <div class="form-group"><label class="form-label">Employee ID *</label><input class="form-control" formControlName="employeeId" placeholder="TX-STF-103"></div>
          <div class="form-group"><label class="form-label">Email *</label><input type="email" class="form-control" formControlName="email"></div>
          <div class="form-group"><label class="form-label">Phone *</label><input class="form-control" formControlName="phone"></div>
          <div class="form-group"><label class="form-label">Designation</label><input class="form-control" formControlName="designation"></div>
          <div class="form-group"><label class="form-label">Shift Timing</label><input class="form-control" formControlName="shiftTiming"></div>
          <div class="form-group">
            <label class="form-label">{{ editingId() ? 'Assign Bus (keeps existing)' : 'Assign to Bus (optional)' }}</label>
            <select class="form-control" formControlName="assignedBusId">
              <option [ngValue]="null">— None —</option>
              @for (b of buses(); track b.id) {
                <option [ngValue]="b.id">{{ b.busNumber }} ({{ b.routeName || 'No route' }})</option>
              }
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">{{ editingId() ? 'New Password (optional)' : 'Password (default: Staff@123)' }}</label>
            <input type="password" class="form-control" formControlName="password">
          </div>
        </div>
        <div class="flex mt-4" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Saving...' : 'Save Staff' }}</button>
        </div>
      </form>
    </tx-modal>

    <tx-confirm-dialog [open]="!!deleteTarget()" title="Delete Staff"
      [message]="'Remove staff member ' + (deleteTarget()?.fullName || '') + '?'"
      (cancel)="deleteTarget.set(null)" (confirm)="confirmDelete()" [busy]="saving()"></tx-confirm-dialog>
  `
})
export class AdminStaffComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<StaffDto | null>(null);
  readonly staff = signal<StaffDto[]>([]);
  readonly buses = signal<BusDto[]>([]);

  readonly form = this.fb.group({
    fullName: ['', Validators.required],
    employeeId: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    designation: ['Bus Attendant & Coordinator'],
    shiftTiming: ['06:30 AM - 05:30 PM'],
    assignedBusId: [null as number | null],
    password: ['']
  });

  ngOnInit(): void {
    this.load();
    this.api.getBuses().subscribe((b) => this.buses.set(b));
  }

  load(): void {
    this.api.getStaff().subscribe({
      next: (r) => { this.staff.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ fullName: '', employeeId: '', email: '', phone: '', designation: 'Bus Attendant & Coordinator', shiftTiming: '06:30 AM - 05:30 PM', assignedBusId: null, password: '' });
    this.modalOpen.set(true);
  }

  openEdit(s: StaffDto): void {
    this.editingId.set(s.id);
    this.form.patchValue({
      fullName: s.fullName, employeeId: s.employeeId, email: s.email, phone: s.phone,
      designation: s.designation, shiftTiming: s.shiftTiming, assignedBusId: null, password: ''
    });
    this.modalOpen.set(true);
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.getRawValue() as Record<string, unknown>;
    const req$ = this.editingId() ? this.api.updateStaff(this.editingId()!, val) : this.api.createStaff(val);
    req$.subscribe({
      next: () => { this.saving.set(false); this.modalOpen.set(false); this.toast.success('Transport staff saved.'); this.load(); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.saving.set(true);
    this.api.deleteStaff(t.id).subscribe({
      next: () => { this.saving.set(false); this.deleteTarget.set(null); this.toast.success('Staff removed.'); this.load(); },
      error: (err) => { this.saving.set(false); this.deleteTarget.set(null); this.toast.error(extractError(err)); }
    });
  }
}

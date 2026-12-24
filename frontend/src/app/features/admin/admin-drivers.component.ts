import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { DriverDto } from '../../core/models/models';
import { ModalComponent } from '../../shared/components/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-drivers',
  standalone: true,
  imports: [ReactiveFormsModule, ModalComponent, ConfirmDialogComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Driver Management</h1>
        <p class="page-subtitle">Manage campus bus drivers, driving licences, experience, and bus assignments.</p>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Add Driver</button>
    </div>

    <div class="card">
      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else if (drivers().length === 0) {
        <tx-empty-state title="No drivers added" description="Add licensed drivers to assign them to buses."></tx-empty-state>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Driver</th><th>Contact</th><th>Licence Details</th><th>Assigned Bus</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @for (d of drivers(); track d.id) {
                <tr>
                  <td>
                    <div class="cell-primary">{{ d.fullName }}</div>
                    <div class="cell-secondary">{{ d.employeeId }} • {{ d.experienceYears }} yrs exp</div>
                  </td>
                  <td>
                    <div>{{ d.phone }}</div>
                    <div class="cell-secondary">{{ d.email }}</div>
                  </td>
                  <td>
                    <div class="fw-600">{{ d.licenseNumber }}</div>
                    <div class="cell-secondary">Exp: {{ d.licenseExpiry || 'N/A' }}</div>
                  </td>
                  <td>
                    @if (d.assignedBusNumber) {
                      <span class="fw-600 text-blue">{{ d.assignedBusNumber }}</span>
                    } @else { <span class="text-muted">Unassigned</span> }
                  </td>
                  <td>
                    <div class="actions-cell">
                      <button class="btn btn-secondary btn-sm" (click)="openEdit(d)">Edit</button>
                      <button class="btn btn-ghost btn-sm text-danger" (click)="deleteTarget.set(d)">Delete</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <tx-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Driver' : 'Add Driver'" (close)="modalOpen.set(false)" maxWidth="620px">
      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Full Name *</label><input class="form-control" formControlName="fullName"></div>
          <div class="form-group"><label class="form-label">Employee ID *</label><input class="form-control" formControlName="employeeId" placeholder="TX-DRV-204"></div>
          <div class="form-group"><label class="form-label">Email *</label><input type="email" class="form-control" formControlName="email"></div>
          <div class="form-group"><label class="form-label">Phone *</label><input class="form-control" formControlName="phone"></div>
          <div class="form-group"><label class="form-label">Licence Number *</label><input class="form-control" formControlName="licenseNumber"></div>
          <div class="form-group"><label class="form-label">Licence Expiry</label><input type="date" class="form-control" formControlName="licenseExpiry"></div>
          <div class="form-group"><label class="form-label">Experience (Years)</label><input type="number" class="form-control" formControlName="experienceYears" min="0"></div>
          <div class="form-group">
            <label class="form-label">{{ editingId() ? 'New Password (optional)' : 'Password (default: Driver@123)' }}</label>
            <input type="password" class="form-control" formControlName="password">
          </div>
          <div class="form-group full"><label class="form-label">Address</label><input class="form-control" formControlName="address"></div>
        </div>
        <div class="flex mt-4" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Saving...' : 'Save Driver' }}</button>
        </div>
      </form>
    </tx-modal>

    <tx-confirm-dialog [open]="!!deleteTarget()" title="Delete Driver"
      [message]="'Remove driver ' + (deleteTarget()?.fullName || '') + '?'"
      (cancel)="deleteTarget.set(null)" (confirm)="confirmDelete()" [busy]="saving()"></tx-confirm-dialog>
  `
})
export class AdminDriversComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<DriverDto | null>(null);
  readonly drivers = signal<DriverDto[]>([]);

  readonly form = this.fb.group({
    fullName: ['', Validators.required],
    employeeId: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    licenseNumber: ['', Validators.required],
    licenseExpiry: [''],
    experienceYears: [3],
    password: [''],
    address: ['']
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getDrivers().subscribe({
      next: (r) => { this.drivers.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ fullName: '', employeeId: '', email: '', phone: '', licenseNumber: '', licenseExpiry: '', experienceYears: 3, password: '', address: '' });
    this.modalOpen.set(true);
  }

  openEdit(d: DriverDto): void {
    this.editingId.set(d.id);
    this.form.patchValue({
      fullName: d.fullName, employeeId: d.employeeId, email: d.email, phone: d.phone,
      licenseNumber: d.licenseNumber, licenseExpiry: d.licenseExpiry || '', experienceYears: d.experienceYears, password: '', address: d.address || ''
    });
    this.modalOpen.set(true);
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.getRawValue() as Record<string, unknown>;
    if (!val['licenseExpiry']) val['licenseExpiry'] = null;
    const req$ = this.editingId() ? this.api.updateDriver(this.editingId()!, val) : this.api.createDriver(val);
    req$.subscribe({
      next: () => { this.saving.set(false); this.modalOpen.set(false); this.toast.success('Driver saved.'); this.load(); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.saving.set(true);
    this.api.deleteDriver(t.id).subscribe({
      next: () => { this.saving.set(false); this.deleteTarget.set(null); this.toast.success('Driver removed.'); this.load(); },
      error: (err) => { this.saving.set(false); this.deleteTarget.set(null); this.toast.error(extractError(err)); }
    });
  }
}

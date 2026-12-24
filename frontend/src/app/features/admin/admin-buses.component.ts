import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { BusDto, DriverDto, RouteDto, StaffDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-buses',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, StatusBadgeComponent, ModalComponent, ConfirmDialogComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Bus Fleet Management</h1>
        <p class="page-subtitle">Add, update, assign drivers, staff, and routes, and monitor real-time seat availability.</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" (click)="openAdd()">+ Add Bus</button>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="search-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input class="form-control" placeholder="Search bus number, route, or driver..." [(ngModel)]="searchTerm" (input)="load()">
          </div>
        </div>
        <span class="text-muted fw-600">{{ buses().length }} buses</span>
      </div>

      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else if (buses().length === 0) {
        <tx-empty-state title="No buses found" description="Add your first campus bus to start scheduling routes."></tx-empty-state>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr>
                <th>Bus Details</th>
                <th>Capacity / Available</th>
                <th>Assigned Route</th>
                <th>Driver & Staff</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (b of buses(); track b.id) {
                <tr>
                  <td>
                    <div class="cell-primary">{{ b.busNumber }}</div>
                    <div class="cell-secondary">{{ b.registrationNumber }} • {{ b.model }}</div>
                  </td>
                  <td>
                    <div class="fw-600">{{ b.availableSeats }} / {{ b.seatCapacity }} free</div>
                    <div class="progress mt-1" style="max-width: 130px;">
                      <div class="progress-bar" [style.width.%]="b.seatCapacity ? (b.occupiedSeats / b.seatCapacity) * 100 : 0"></div>
                    </div>
                  </td>
                  <td>
                    @if (b.routeName) {
                      <div class="fw-600">{{ b.routeCode }}</div>
                      <div class="cell-secondary">{{ b.routeName }}</div>
                    } @else { <span class="text-muted">Unassigned</span> }
                  </td>
                  <td>
                    <div>{{ b.driverName || 'No driver' }}</div>
                    <div class="cell-secondary">Staff: {{ b.staffName || 'Unassigned' }}</div>
                  </td>
                  <td><tx-status-badge [status]="b.status"></tx-status-badge></td>
                  <td>
                    <div class="actions-cell">
                      <button class="btn btn-secondary btn-sm" (click)="openEdit(b)">Edit</button>
                      <button class="btn btn-ghost btn-sm text-danger" (click)="deleteTarget.set(b)">Delete</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <tx-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Bus' : 'Add New Bus'" (close)="modalOpen.set(false)" maxWidth="640px">
      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Bus Number *</label>
            <input class="form-control" formControlName="busNumber" placeholder="TX-BUS-05">
          </div>
          <div class="form-group">
            <label class="form-label">Registration Number *</label>
            <input class="form-control" formControlName="registrationNumber" placeholder="TN-01-TX-1005">
          </div>
          <div class="form-group">
            <label class="form-label">Bus Model</label>
            <input class="form-control" formControlName="model" placeholder="Ashok Leyland Viking 45S">
          </div>
          <div class="form-group">
            <label class="form-label">Seat Capacity *</label>
            <input type="number" class="form-control" formControlName="seatCapacity" min="1">
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select class="form-control" formControlName="status">
              <option value="ACTIVE">Active</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Route</label>
            <select class="form-control" formControlName="routeId">
              <option [ngValue]="null">— None —</option>
              @for (r of routes(); track r.id) {
                <option [ngValue]="r.id">{{ r.routeCode }} — {{ r.routeName }}</option>
              }
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Driver</label>
            <select class="form-control" formControlName="driverId">
              <option [ngValue]="null">— None —</option>
              @for (d of drivers(); track d.id) {
                <option [ngValue]="d.id">{{ d.fullName }} ({{ d.employeeId }})</option>
              }
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Assigned Staff</label>
            <select class="form-control" formControlName="staffId">
              <option [ngValue]="null">— None —</option>
              @for (s of staff(); track s.id) {
                <option [ngValue]="s.id">{{ s.fullName }} ({{ s.employeeId }})</option>
              }
            </select>
          </div>
        </div>
        <div class="flex justify-between items-center mt-4" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">
            {{ saving() ? 'Saving...' : (editingId() ? 'Update Bus' : 'Create Bus') }}
          </button>
        </div>
      </form>
    </tx-modal>

    <tx-confirm-dialog
      [open]="!!deleteTarget()"
      title="Delete Bus"
      [message]="'Delete bus ' + (deleteTarget()?.busNumber || '') + '? Buses with allocated students cannot be deleted.'"
      (cancel)="deleteTarget.set(null)"
      (confirm)="confirmDelete()"
      [busy]="saving()">
    </tx-confirm-dialog>
  `
})
export class AdminBusesComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<BusDto | null>(null);

  readonly buses = signal<BusDto[]>([]);
  readonly routes = signal<RouteDto[]>([]);
  readonly drivers = signal<DriverDto[]>([]);
  readonly staff = signal<StaffDto[]>([]);
  searchTerm = '';

  readonly form = this.fb.group({
    busNumber: ['', Validators.required],
    registrationNumber: ['', Validators.required],
    model: ['Standard College Coach'],
    seatCapacity: [40, [Validators.required, Validators.min(1)]],
    status: ['ACTIVE'],
    routeId: [null as number | null],
    driverId: [null as number | null],
    staffId: [null as number | null]
  });

  ngOnInit(): void {
    this.load();
    this.api.getRoutes().subscribe((r) => this.routes.set(r));
    this.api.getDrivers().subscribe((d) => this.drivers.set(d));
    this.api.getStaff().subscribe((s) => this.staff.set(s));
  }

  load(): void {
    this.api.getBuses(this.searchTerm).subscribe({
      next: (res) => { this.buses.set(res); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ busNumber: '', registrationNumber: '', model: 'Standard College Coach', seatCapacity: 40, status: 'ACTIVE', routeId: null, driverId: null, staffId: null });
    this.modalOpen.set(true);
  }

  openEdit(b: BusDto): void {
    this.editingId.set(b.id);
    this.form.patchValue({
      busNumber: b.busNumber, registrationNumber: b.registrationNumber, model: b.model,
      seatCapacity: b.seatCapacity, status: b.status,
      routeId: b.routeId ?? null, driverId: b.driverId ?? null, staffId: b.staffId ?? null
    });
    this.modalOpen.set(true);
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.getRawValue() as Record<string, unknown>;
    const req$ = this.editingId() ? this.api.updateBus(this.editingId()!, val) : this.api.createBus(val);
    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.modalOpen.set(false);
        this.toast.success(this.editingId() ? 'Bus updated successfully.' : 'Bus added to fleet.');
        this.load();
      },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.saving.set(true);
    this.api.deleteBus(t.id).subscribe({
      next: () => { this.saving.set(false); this.deleteTarget.set(null); this.toast.success('Bus deleted.'); this.load(); },
      error: (err) => { this.saving.set(false); this.deleteTarget.set(null); this.toast.error(extractError(err)); }
    });
  }
}

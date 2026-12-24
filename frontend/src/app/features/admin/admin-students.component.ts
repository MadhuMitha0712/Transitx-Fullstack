import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { BusDto, RouteDto, StudentDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-students',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, ReactiveFormsModule, StatusBadgeComponent, ModalComponent, ConfirmDialogComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Student Management</h1>
        <p class="page-subtitle">Manage registered students, inspect transport status, and allocate buses & routes.</p>
      </div>
      <button class="btn btn-primary" (click)="openAdd()">+ Add Student</button>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="search-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input class="form-control" placeholder="Search name, register number, department..." [(ngModel)]="searchTerm" (input)="load()">
          </div>
        </div>
        <span class="text-muted fw-600">{{ students().length }} students</span>
      </div>

      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else if (students().length === 0) {
        <tx-empty-state title="No students found" description="Add a student or let students register through the portal."></tx-empty-state>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Student</th><th>Department</th><th>Assigned Bus / Route</th><th>Fee Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @for (s of students(); track s.id) {
                <tr>
                  <td>
                    <div class="cell-primary">{{ s.fullName }}</div>
                    <div class="cell-secondary">{{ s.registerNumber }} • {{ s.email }}</div>
                  </td>
                  <td>
                    <div>{{ s.department }}</div>
                    <div class="cell-secondary">Year {{ s.yearOfStudy }} • {{ s.phone }}</div>
                  </td>
                  <td>
                    @if (s.busNumber) {
                      <div class="fw-600 text-blue">{{ s.busNumber }}</div>
                      <div class="cell-secondary">{{ s.routeName }} ({{ s.boardingStop }})</div>
                    } @else { <span class="text-muted">Not assigned</span> }
                  </td>
                  <td>
                    @if (s.feeStatus) {
                      <tx-status-badge [status]="s.feeStatus"></tx-status-badge>
                      <div class="cell-secondary">Pending: {{ s.feePending | currency:'INR':'symbol':'1.0-0' }}</div>
                    } @else { <span class="text-muted">Not billed</span> }
                  </td>
                  <td>
                    <div class="actions-cell">
                      <button class="btn btn-secondary btn-sm" (click)="openAllocate(s)">Allocate</button>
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

    <!-- Add/Edit Student Modal -->
    <tx-modal [open]="modalOpen()" [title]="editingId() ? 'Edit Student' : 'Add Student'" (close)="modalOpen.set(false)" maxWidth="640px">
      <form [formGroup]="form" (ngSubmit)="save()">
        <div class="form-grid">
          <div class="form-group"><label class="form-label">Full Name *</label><input class="form-control" formControlName="fullName"></div>
          <div class="form-group"><label class="form-label">Register Number *</label><input class="form-control" formControlName="registerNumber"></div>
          <div class="form-group"><label class="form-label">Email *</label><input type="email" class="form-control" formControlName="email"></div>
          <div class="form-group"><label class="form-label">Phone *</label><input class="form-control" formControlName="phone"></div>
          <div class="form-group"><label class="form-label">Department *</label><input class="form-control" formControlName="department"></div>
          <div class="form-group"><label class="form-label">Year of Study *</label><input type="number" min="1" max="6" class="form-control" formControlName="yearOfStudy"></div>
          <div class="form-group"><label class="form-label">Guardian Phone</label><input class="form-control" formControlName="guardianPhone"></div>
          <div class="form-group">
            <label class="form-label">{{ editingId() ? 'New Password (optional)' : 'Password (default: Student@123)' }}</label>
            <input type="password" class="form-control" formControlName="password">
          </div>
          <div class="form-group full"><label class="form-label">Address</label><input class="form-control" formControlName="address"></div>
        </div>
        <div class="flex mt-4" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="modalOpen.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving() || form.invalid">{{ saving() ? 'Saving...' : 'Save Student' }}</button>
        </div>
      </form>
    </tx-modal>

    <!-- Allocate Bus Modal -->
    <tx-modal [open]="!!allocTarget()" title="Allocate Bus & Route" [subtitle]="'Student: ' + (allocTarget()?.fullName || '')" (close)="allocTarget.set(null)" maxWidth="520px">
      <form [formGroup]="allocForm" (ngSubmit)="saveAllocation()">
        <div class="form-group mb-3">
          <label class="form-label">Select Bus *</label>
          <select class="form-control" formControlName="busId" (change)="onBusSelected()">
            <option [ngValue]="null">— Choose Active Bus —</option>
            @for (b of buses(); track b.id) {
              @if (b.status === 'ACTIVE') {
                <option [ngValue]="b.id">{{ b.busNumber }} — {{ b.routeName || 'No route' }} ({{ b.availableSeats }} seats free)</option>
              }
            }
          </select>
        </div>
        <div class="form-group mb-3">
          <label class="form-label">Select Route *</label>
          <select class="form-control" formControlName="routeId">
            <option [ngValue]="null">— Choose Route —</option>
            @for (r of routes(); track r.id) {
              <option [ngValue]="r.id">{{ r.routeCode }} — {{ r.routeName }}</option>
            }
          </select>
        </div>
        <div class="form-group mb-3">
          <label class="form-label">Boarding Stop *</label>
          <input class="form-control" formControlName="boardingStop" placeholder="e.g. Vadapalani Signal">
        </div>
        <div class="alert alert-info">
          Available seats will be updated transactionally and a default annual fee record will be initialized if missing.
        </div>
        <div class="flex mt-3" style="justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-secondary" (click)="allocTarget.set(null)">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="saving() || allocForm.invalid">Confirm Allocation</button>
        </div>
      </form>
    </tx-modal>

    <tx-confirm-dialog [open]="!!deleteTarget()" title="Delete Student"
      [message]="'Delete student ' + (deleteTarget()?.fullName || '') + '? Their bus seat will be released automatically.'"
      (cancel)="deleteTarget.set(null)" (confirm)="confirmDelete()" [busy]="saving()"></tx-confirm-dialog>
  `
})
export class AdminStudentsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly modalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly deleteTarget = signal<StudentDto | null>(null);
  readonly allocTarget = signal<StudentDto | null>(null);

  readonly students = signal<StudentDto[]>([]);
  readonly buses = signal<BusDto[]>([]);
  readonly routes = signal<RouteDto[]>([]);
  searchTerm = '';

  readonly form = this.fb.group({
    fullName: ['', Validators.required],
    registerNumber: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    department: ['Computer Science', Validators.required],
    yearOfStudy: [1, Validators.required],
    guardianPhone: [''],
    password: [''],
    address: ['']
  });

  readonly allocForm = this.fb.group({
    busId: [null as number | null, Validators.required],
    routeId: [null as number | null, Validators.required],
    boardingStop: ['', Validators.required]
  });

  ngOnInit(): void {
    this.load();
    this.api.getBuses().subscribe((b) => this.buses.set(b));
    this.api.getRoutes().subscribe((r) => this.routes.set(r));
  }

  load(): void {
    this.api.getStudents(this.searchTerm).subscribe({
      next: (r) => { this.students.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openAdd(): void {
    this.editingId.set(null);
    this.form.reset({ fullName: '', registerNumber: '', email: '', phone: '', department: 'Computer Science', yearOfStudy: 1, guardianPhone: '', password: '', address: '' });
    this.modalOpen.set(true);
  }

  openEdit(s: StudentDto): void {
    this.editingId.set(s.id);
    this.form.patchValue({
      fullName: s.fullName, registerNumber: s.registerNumber, email: s.email, phone: s.phone,
      department: s.department, yearOfStudy: s.yearOfStudy, guardianPhone: s.guardianPhone || '', password: '', address: s.address || ''
    });
    this.modalOpen.set(true);
  }

  openAllocate(s: StudentDto): void {
    this.allocTarget.set(s);
    this.allocForm.patchValue({ busId: s.busId ?? null, routeId: s.routeId ?? null, boardingStop: s.boardingStop || '' });
  }

  onBusSelected(): void {
    const busId = this.allocForm.controls.busId.value;
    const bus = this.buses().find((b) => b.id === busId);
    if (bus?.routeId) {
      this.allocForm.controls.routeId.setValue(bus.routeId);
    }
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.getRawValue() as Record<string, unknown>;
    const req$ = this.editingId() ? this.api.updateStudent(this.editingId()!, val) : this.api.createStudent(val);
    req$.subscribe({
      next: () => { this.saving.set(false); this.modalOpen.set(false); this.toast.success('Student saved.'); this.load(); },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  saveAllocation(): void {
    const s = this.allocTarget();
    if (!s || this.allocForm.invalid) return;
    this.saving.set(true);
    this.api.allocateStudent({ studentId: s.id, ...this.allocForm.getRawValue() }).subscribe({
      next: () => {
        this.saving.set(false); this.allocTarget.set(null);
        this.toast.success('Student allocated to bus successfully.');
        this.load();
        this.api.getBuses().subscribe((b) => this.buses.set(b));
      },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    this.saving.set(true);
    this.api.deleteStudent(t.id).subscribe({
      next: () => { this.saving.set(false); this.deleteTarget.set(null); this.toast.success('Student deleted.'); this.load(); },
      error: (err) => { this.saving.set(false); this.deleteTarget.set(null); this.toast.error(extractError(err)); }
    });
  }
}

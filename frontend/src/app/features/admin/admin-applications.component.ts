import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { ApplicationDto, BusDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ModalComponent } from '../../shared/components/modal.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-applications',
  standalone: true,
  imports: [DatePipe, FormsModule, StatusBadgeComponent, ModalComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Transport Applications</h1>
        <p class="page-subtitle">Review student bus pass requests, approve with immediate bus assignment, or reject with remarks.</p>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="toolbar-left">
          <select class="form-control" style="max-width:200px;" [(ngModel)]="statusFilter" (change)="load()">
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <span class="text-muted fw-600">{{ apps().length }} applications</span>
      </div>

      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else if (apps().length === 0) {
        <tx-empty-state title="No applications found" description="There are no transport applications matching this filter."></tx-empty-state>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Student</th><th>Requested Route & Stop</th><th>Applied Date</th><th>Status</th><th>Remarks</th><th>Actions</th></tr>
            </thead>
            <tbody>
              @for (a of apps(); track a.id) {
                <tr>
                  <td>
                    <div class="cell-primary">{{ a.studentName }}</div>
                    <div class="cell-secondary">{{ a.registerNumber }} • {{ a.department }}</div>
                  </td>
                  <td>
                    <div class="fw-600">{{ a.routeCode }} — {{ a.routeName }}</div>
                    <div class="cell-secondary">Stop: {{ a.preferredStop }}</div>
                  </td>
                  <td>{{ a.appliedAt | date:'mediumDate' }}</td>
                  <td><tx-status-badge [status]="a.status"></tx-status-badge></td>
                  <td><span class="text-muted">{{ a.remarks || '—' }}</span></td>
                  <td>
                    @if (a.status === 'PENDING') {
                      <div class="actions-cell">
                        <button class="btn btn-success btn-sm" (click)="openReview(a, 'APPROVED')">Approve</button>
                        <button class="btn btn-danger btn-sm" (click)="openReview(a, 'REJECTED')">Reject</button>
                      </div>
                    } @else {
                      <span class="cell-secondary">Reviewed by {{ a.reviewedByName || 'Admin' }}</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <tx-modal [open]="!!reviewTarget()" [title]="reviewDecision === 'APPROVED' ? 'Approve & Assign Bus' : 'Reject Application'"
              [subtitle]="(reviewTarget()?.studentName || '') + ' — ' + (reviewTarget()?.routeName || '')"
              (close)="reviewTarget.set(null)" maxWidth="500px">
      @if (reviewDecision === 'APPROVED') {
        <div class="form-group mb-3">
          <label class="form-label">Assign Bus (recommended)</label>
          <select class="form-control" [(ngModel)]="selectedBusId">
            <option [ngValue]="null">— Approve without assigning bus yet —</option>
            @for (b of buses(); track b.id) {
              @if (b.status === 'ACTIVE') {
                <option [ngValue]="b.id">{{ b.busNumber }} — {{ b.routeName || 'No route' }} ({{ b.availableSeats }} free)</option>
              }
            }
          </select>
        </div>
        <div class="form-group mb-3">
          <label class="form-label">Boarding Stop</label>
          <input class="form-control" [(ngModel)]="boardingStop">
        </div>
      }
      <div class="form-group mb-3">
        <label class="form-label">Admin Remarks</label>
        <textarea class="form-control" [(ngModel)]="remarks" placeholder="Add a short note for the student..."></textarea>
      </div>
      <div class="flex" style="justify-content:flex-end;gap:10px;">
        <button class="btn btn-secondary" (click)="reviewTarget.set(null)">Cancel</button>
        <button class="btn" [class]="reviewDecision === 'APPROVED' ? 'btn-success' : 'btn-danger'" (click)="submitReview()" [disabled]="saving()">
          {{ saving() ? 'Submitting...' : (reviewDecision === 'APPROVED' ? 'Approve Application' : 'Reject Application') }}
        </button>
      </div>
    </tx-modal>
  `
})
export class AdminApplicationsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly apps = signal<ApplicationDto[]>([]);
  readonly buses = signal<BusDto[]>([]);
  readonly reviewTarget = signal<ApplicationDto | null>(null);

  statusFilter = '';
  reviewDecision: 'APPROVED' | 'REJECTED' = 'APPROVED';
  selectedBusId: number | null = null;
  boardingStop = '';
  remarks = '';

  ngOnInit(): void {
    this.load();
    this.api.getBuses().subscribe((b) => this.buses.set(b));
  }

  load(): void {
    this.loading.set(true);
    this.api.getApplications(this.statusFilter).subscribe({
      next: (r) => { this.apps.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openReview(a: ApplicationDto, decision: 'APPROVED' | 'REJECTED'): void {
    this.reviewTarget.set(a);
    this.reviewDecision = decision;
    const matchBus = this.buses().find((b) => b.routeId === a.routeId && b.status === 'ACTIVE' && b.availableSeats > 0);
    this.selectedBusId = decision === 'APPROVED' ? (matchBus?.id ?? null) : null;
    this.boardingStop = a.preferredStop;
    this.remarks = '';
  }

  submitReview(): void {
    const a = this.reviewTarget();
    if (!a) return;
    this.saving.set(true);
    this.api.reviewApplication(a.id, {
      status: this.reviewDecision,
      remarks: this.remarks || (this.reviewDecision === 'APPROVED' ? 'Application approved.' : 'Application rejected.'),
      busId: this.selectedBusId,
      boardingStop: this.boardingStop
    }).subscribe({
      next: () => {
        this.saving.set(false);
        this.reviewTarget.set(null);
        this.toast.success(`Application ${this.reviewDecision.toLowerCase()}.`);
        this.load();
        this.api.getBuses().subscribe((b) => this.buses.set(b));
      },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }
}

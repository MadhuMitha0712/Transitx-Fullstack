import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { DriverDashboardDto, TripStatus, TripType } from '../../core/models/models';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-driver-dashboard',
  standalone: true,
  imports: [DatePipe, FormsModule, StatCardComponent, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Driver Trip Control</h1>
        <p class="page-subtitle">View your assigned bus schedule and update morning & evening trip statuses.</p>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else {
      @if (data(); as d) {
      @if (!d.bus) {
        <div class="card"><tx-empty-state title="No bus assigned" description="Contact the transport administrator to get assigned to a campus bus."></tx-empty-state></div>
      } @else {
        <div class="kpi-grid">
          <tx-stat-card label="Assigned Bus" [value]="d.bus.busNumber" [hint]="d.bus.registrationNumber" tone="blue">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16"/></svg>
          </tx-stat-card>
          <tx-stat-card label="Seat Capacity" [value]="d.bus.seatCapacity" [hint]="d.bus.occupiedSeats + ' students assigned'" tone="cyan">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
          </tx-stat-card>
          <tx-stat-card label="Assigned Route" [value]="d.route?.routeCode || 'None'" [hint]="d.route?.routeName || 'No route yet'" tone="navy">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/></svg>
          </tx-stat-card>
          <tx-stat-card label="Staff Attendant" [value]="d.bus.staffName || 'TBA'" [hint]="d.bus.staffPhone || '—'" tone="green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </tx-stat-card>
        </div>

        <div class="grid-2">
          <!-- Morning Trip -->
          <div class="card card-pad">
            <div class="flex justify-between items-center mb-3">
              <div>
                <h3 class="card-title">Morning Trip (Pickup)</h3>
                <p class="card-subtitle">{{ d.route?.startPoint }} → {{ d.route?.endPoint }}</p>
              </div>
              <tx-status-badge [status]="d.morningTrip?.status || 'NOT_STARTED'"></tx-status-badge>
            </div>
            <div class="form-group mb-3">
              <label class="form-label">Trip Note / Status Update</label>
              <input class="form-control" [(ngModel)]="morningNote" placeholder="e.g. On schedule near Guindy">
            </div>
            <div class="trip-actions">
              <button class="btn btn-secondary btn-sm" (click)="updateTrip('MORNING', 'NOT_STARTED')" [disabled]="saving()">Not Started</button>
              <button class="btn btn-primary btn-sm" (click)="updateTrip('MORNING', 'IN_PROGRESS')" [disabled]="saving()">Start Trip</button>
              <button class="btn btn-success btn-sm" (click)="updateTrip('MORNING', 'COMPLETED')" [disabled]="saving()">Mark Completed</button>
            </div>
          </div>

          <!-- Evening Trip -->
          <div class="card card-pad">
            <div class="flex justify-between items-center mb-3">
              <div>
                <h3 class="card-title">Evening Trip (Drop)</h3>
                <p class="card-subtitle">{{ d.route?.endPoint }} → {{ d.route?.startPoint }}</p>
              </div>
              <tx-status-badge [status]="d.eveningTrip?.status || 'NOT_STARTED'"></tx-status-badge>
            </div>
            <div class="form-group mb-3">
              <label class="form-label">Trip Note / Status Update</label>
              <input class="form-control" [(ngModel)]="eveningNote" placeholder="e.g. Departed campus gate">
            </div>
            <div class="trip-actions">
              <button class="btn btn-secondary btn-sm" (click)="updateTrip('EVENING', 'NOT_STARTED')" [disabled]="saving()">Not Started</button>
              <button class="btn btn-primary btn-sm" (click)="updateTrip('EVENING', 'IN_PROGRESS')" [disabled]="saving()">Start Trip</button>
              <button class="btn btn-success btn-sm" (click)="updateTrip('EVENING', 'COMPLETED')" [disabled]="saving()">Mark Completed</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title">Recent Trip Log</div></div>
          <div class="table-responsive">
            <table class="tx-table">
              <thead><tr><th>Date</th><th>Shift</th><th>Route</th><th>Status</th><th>Started</th><th>Notes</th></tr></thead>
              <tbody>
                @for (t of d.recentTrips; track t.id) {
                  <tr>
                    <td class="fw-600">{{ t.tripDate }}</td>
                    <td>{{ t.tripType }}</td>
                    <td>{{ t.routeName }}</td>
                    <td><tx-status-badge [status]="t.status"></tx-status-badge></td>
                    <td>{{ t.startedAt ? (t.startedAt | date:'shortTime') : '—' }}</td>
                    <td class="text-muted">{{ t.notes || '—' }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="text-muted" style="text-align:center;padding:24px;">No trips recorded yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
      }
    }
  `,
  styles: [`.trip-actions { display: flex; flex-wrap: wrap; gap: 8px; }`]
})
export class DriverDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly data = signal<DriverDashboardDto | null>(null);
  morningNote = '';
  eveningNote = '';

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getDriverDashboard().subscribe({
      next: (r) => {
        this.data.set(r);
        this.morningNote = r.morningTrip?.notes || '';
        this.eveningNote = r.eveningTrip?.notes || '';
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  updateTrip(tripType: TripType, status: TripStatus): void {
    this.saving.set(true);
    const notes = tripType === 'MORNING' ? this.morningNote : this.eveningNote;
    this.api.updateTripStatus({ tripType, status, notes }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(`${tripType} trip updated to ${status.replace('_', ' ')}.`);
        this.load();
      },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }
}

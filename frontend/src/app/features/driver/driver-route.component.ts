import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { DriverDashboardDto } from '../../core/models/models';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'tx-driver-route',
  standalone: true,
  imports: [LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Route Stops & Student Manifest</h1>
        <p class="page-subtitle">Schedule stops and assigned students for your bus.</p>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else if (!data()?.route) {
      <div class="card"><tx-empty-state title="No route assigned" description="Once a route is assigned to your bus, stops and student manifest will appear here."></tx-empty-state></div>
    } @else {
      @if (data(); as d) {
      <div class="grid-3-2">
        <div class="card">
          <div class="card-header"><div class="card-title">Assigned Students ({{ d.assignedStudents.length }})</div></div>
          <div class="table-responsive">
            <table class="tx-table" style="min-width:460px;">
              <thead><tr><th>Student</th><th>Department</th><th>Boarding Stop</th><th>Phone</th></tr></thead>
              <tbody>
                @for (s of d.assignedStudents; track s.id) {
                  <tr>
                    <td>
                      <div class="cell-primary">{{ s.fullName }}</div>
                      <div class="cell-secondary">{{ s.registerNumber }}</div>
                    </td>
                    <td>{{ s.department }} (Y{{ s.yearOfStudy }})</td>
                    <td class="fw-600 text-blue">{{ s.boardingStop }}</td>
                    <td>{{ s.phone }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="4" class="text-muted" style="text-align:center;padding:24px;">No students assigned yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card card-pad">
          <h3 class="card-title mb-1">{{ d.route?.routeCode }} — {{ d.route?.routeName }}</h3>
          <p class="card-subtitle mb-3">{{ d.route?.distanceKm }} km • {{ d.route?.estimatedDurationMins }} mins</p>
          <div class="route-timeline">
            @for (st of d.route?.stops || []; track st.stopOrder; let first = $first; let last = $last) {
              <div class="stop-row">
                <div class="stop-dot" [class.first]="first" [class.last]="last"></div>
                <div class="flex justify-between" style="flex:1;gap:8px;">
                  <div><div class="fw-600 text-navy">{{ st.stopName }}</div><div class="cell-secondary">{{ st.landmark }}</div></div>
                  <span class="fw-600 text-blue">{{ st.pickupTime }}</span>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
      }
    }
  `
})
export class DriverRouteComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly loading = signal(true);
  readonly data = signal<DriverDashboardDto | null>(null);

  ngOnInit(): void {
    this.api.getDriverDashboard().subscribe({
      next: (r) => { this.data.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}

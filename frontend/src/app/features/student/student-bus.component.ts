import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { StudentBusDetailsDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'tx-student-bus',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">My Bus & Route Details</h1>
        <p class="page-subtitle">View your assigned vehicle, route stops, timings, driver, and transport coordinator.</p>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else if (!details()?.allocated) {
      <div class="card">
        <tx-empty-state title="No bus allocated yet" description="Once the transport admin approves your application and assigns a bus, all details will appear here.">
          <a routerLink="/student/apply" class="btn btn-primary">Apply for Transport</a>
        </tx-empty-state>
      </div>
    } @else {
      @if (details(); as d) {
      <div class="grid-2">
        <div class="card card-pad">
          <div class="flex justify-between items-center mb-3">
            <h3 class="card-title">Assigned Bus Information</h3>
            <tx-status-badge [status]="d.bus?.status || 'ACTIVE'"></tx-status-badge>
          </div>
          <div class="info-list">
            <div><span>Bus Number</span><strong>{{ d.bus?.busNumber }}</strong></div>
            <div><span>Registration</span><strong>{{ d.bus?.registrationNumber }}</strong></div>
            <div><span>Model</span><strong>{{ d.bus?.model }}</strong></div>
            <div><span>Seat Capacity</span><strong>{{ d.bus?.seatCapacity }} seats</strong></div>
            <div><span>Boarding Stop</span><strong class="text-blue">{{ d.boardingStop }}</strong></div>
            <div><span>Driver Name</span><strong>{{ d.bus?.driverName || 'TBA' }}</strong></div>
            <div><span>Driver Phone</span><strong>{{ d.bus?.driverPhone || '—' }}</strong></div>
            <div><span>Staff Coordinator</span><strong>{{ d.bus?.staffName || 'TBA' }} ({{ d.bus?.staffPhone || '—' }})</strong></div>
          </div>
        </div>

        <div class="card card-pad">
          <div class="flex justify-between items-center mb-3">
            <div>
              <h3 class="card-title">{{ d.route?.routeCode }} — {{ d.route?.routeName }}</h3>
              <p class="card-subtitle">{{ d.route?.startPoint }} → {{ d.route?.endPoint }} ({{ d.route?.estimatedDurationMins }} mins)</p>
            </div>
          </div>
          <div class="route-timeline mt-2">
            @for (st of d.route?.stops || []; track st.stopOrder; let first = $first; let last = $last) {
              <div class="stop-row">
                <div class="stop-dot" [class.first]="first" [class.last]="last" [class.boarding]="st.stopName.toLowerCase() === (d.boardingStop || '').toLowerCase()"></div>
                <div class="flex justify-between" style="flex:1;gap:8px;flex-wrap:wrap;">
                  <div>
                    <div class="fw-600 text-navy">
                      {{ st.stopName }}
                      @if (st.stopName.toLowerCase() === (d.boardingStop || '').toLowerCase()) {
                        <span class="you-tag">Your Stop</span>
                      }
                    </div>
                    <div class="cell-secondary">{{ st.landmark }}</div>
                  </div>
                  <span class="fw-600 text-blue">{{ st.pickupTime }}</span>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
      }
    }
  `,
  styles: [`
    .info-list { display: flex; flex-direction: column; }
    .info-list > div { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--tx-border); gap: 12px; }
    .info-list > div:last-child { border-bottom: none; }
    .info-list span { color: var(--tx-text-muted); }
    .you-tag { margin-left: 6px; padding: 2px 7px; border-radius: 99px; font-size: 10.5px; background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; }
  `]
})
export class StudentBusComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly loading = signal(true);
  readonly details = signal<StudentBusDetailsDto | null>(null);

  ngOnInit(): void {
    this.api.getStudentBusDetails().subscribe({
      next: (r) => { this.details.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}

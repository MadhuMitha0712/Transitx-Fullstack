import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AdminDashboardDto } from '../../core/models/models';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';

@Component({
  selector: 'tx-admin-overview',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, StatCardComponent, StatusBadgeComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Transport Operations Overview</h1>
        <p class="page-subtitle">Real-time fleet, student allocation, fee collection, and attendance analytics.</p>
      </div>
      <div class="header-actions">
        <a routerLink="/admin/applications" class="btn btn-secondary">Review Applications</a>
        <a routerLink="/admin/buses" class="btn btn-primary">Manage Fleet</a>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner message="Loading dashboard metrics..."></tx-loading-spinner>
    } @else {
      @if (data(); as d) {
      <!-- KPI Row 1 -->
      <div class="kpi-grid">
        <tx-stat-card label="Total Buses" [value]="d.totalBuses" [hint]="d.activeBuses + ' currently active'" tone="blue">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16M8 17v3M16 17v3"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Total Students" [value]="d.totalStudents" [hint]="d.allocatedStudents + ' assigned to buses'" tone="cyan">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Fee Collection" [value]="(d.totalFeeCollection | currency:'INR':'symbol':'1.0-0') || '₹0'" [hint]="'Pending: ' + ((d.pendingFees | currency:'INR':'symbol':'1.0-0') || '₹0')" tone="green">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Pending Applications" [value]="d.pendingApplications" [hint]="d.totalRoutes + ' routes • ' + d.totalDrivers + ' drivers'" tone="amber">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </tx-stat-card>
      </div>

      <!-- KPI Row 2 (Compact Summary Strip) -->
      <div class="kpi-grid">
        <tx-stat-card label="Total Drivers" [value]="d.totalDrivers" hint="Licensed campus drivers" tone="navy">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Transport Staff" [value]="d.totalStaff" hint="Attendance coordinators" tone="blue">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Active Routes" [value]="d.totalRoutes" hint="Serving campus corridors" tone="cyan">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M12 19h4.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H12"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Today's Attendance" [value]="d.todayAttendancePercentage + '%'" [hint]="d.todayPresentCount + ' present • ' + d.todayAbsentCount + ' absent'" tone="green">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        </tx-stat-card>
      </div>

      <!-- Analytics Charts -->
      <div class="grid-3-2">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Bus Seat Utilization</div>
              <div class="card-subtitle">Occupied seat percentage across all campus buses</div>
            </div>
          </div>
          <div class="card-pad">
            <div class="chart-bars">
              @for (b of d.busUtilization; track b.label) {
                <div class="bar-row">
                  <div class="bar-meta">
                    <span class="fw-600 text-navy">{{ b.label }}</span>
                    <span class="text-muted">{{ b.count }} seats occupied • {{ b.value }}%</span>
                  </div>
                  <div class="progress">
                    <div class="progress-bar" [class.cyan]="b.value < 50" [class.warning]="b.value >= 85" [style.width.%]="b.value"></div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">Fee Collection Summary</div>
              <div class="card-subtitle">Collected vs pending transport fees</div>
            </div>
          </div>
          <div class="card-pad fee-chart">
            <div class="donut-wrap">
              <svg viewBox="0 0 120 120" class="donut">
                <circle cx="60" cy="60" r="46" fill="none" stroke="#FEF3C7" stroke-width="14"/>
                <circle cx="60" cy="60" r="46" fill="none" stroke="#10B981" stroke-width="14"
                        [attr.stroke-dasharray]="donutDash(d.totalFeeCollection, d.totalFees)"
                        stroke-linecap="round" transform="rotate(-90 60 60)"/>
                <text x="60" y="56" text-anchor="middle" class="d-pct">{{ feePct(d.totalFeeCollection, d.totalFees) }}%</text>
                <text x="60" y="72" text-anchor="middle" class="d-lbl">Collected</text>
              </svg>
            </div>
            <div class="legend">
              <div class="leg-item">
                <span class="sw" style="background:#10B981"></span>
                <span class="leg-l">Collected</span>
                <strong>{{ d.totalFeeCollection | currency:'INR':'symbol':'1.0-0' }}</strong>
              </div>
              <div class="leg-item">
                <span class="sw" style="background:#F59E0B"></span>
                <span class="leg-l">Pending</span>
                <strong>{{ d.pendingFees | currency:'INR':'symbol':'1.0-0' }}</strong>
              </div>
              <div class="leg-item total">
                <span class="leg-l">Total Billed</span>
                <strong>{{ d.totalFees | currency:'INR':'symbol':'1.0-0' }}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Tables -->
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div class="card-title">Recent Applications</div>
            <a routerLink="/admin/applications" class="btn btn-ghost btn-sm">View all →</a>
          </div>
          <div class="table-responsive">
            <table class="tx-table" style="min-width: 480px;">
              <thead>
                <tr><th>Student</th><th>Route</th><th>Status</th></tr>
              </thead>
              <tbody>
                @for (a of d.recentApplications; track a.id) {
                  <tr>
                    <td>
                      <div class="cell-primary">{{ a.studentName }}</div>
                      <div class="cell-secondary">{{ a.registerNumber }}</div>
                    </td>
                    <td>
                      <div>{{ a.routeCode }} — {{ a.preferredStop }}</div>
                      <div class="cell-secondary">{{ a.appliedAt | date:'mediumDate' }}</div>
                    </td>
                    <td><tx-status-badge [status]="a.status"></tx-status-badge></td>
                  </tr>
                } @empty {
                  <tr><td colspan="3" class="text-muted" style="text-align:center;padding:24px;">No applications yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">Recent Payments</div>
            <a routerLink="/admin/fees" class="btn btn-ghost btn-sm">View all →</a>
          </div>
          <div class="table-responsive">
            <table class="tx-table" style="min-width: 480px;">
              <thead>
                <tr><th>Student</th><th>Amount</th><th>Method</th></tr>
              </thead>
              <tbody>
                @for (p of d.recentPayments; track p.id) {
                  <tr>
                    <td>
                      <div class="cell-primary">{{ p.studentName }}</div>
                      <div class="cell-secondary">{{ p.receiptNumber }}</div>
                    </td>
                    <td class="fw-700 text-success">{{ p.amount | currency:'INR':'symbol':'1.0-0' }}</td>
                    <td>
                      <tx-status-badge [status]="p.demoPayment ? 'DEMO_ONLINE' : 'COMPLETED'"></tx-status-badge>
                      <div class="cell-secondary">{{ p.paymentMethod.replace('_', ' ') }}</div>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="3" class="text-muted" style="text-align:center;padding:24px;">No payments recorded yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
      }
    }
  `,
  styles: [`
    .chart-bars { display: flex; flex-direction: column; gap: 18px; }
    .bar-meta { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 7px; gap: 8px; }
    .fee-chart { display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .donut { width: 156px; height: 156px; }
    .d-pct { font-family: var(--tx-font-display); font-size: 20px; font-weight: 800; fill: #0B1F3A; }
    .d-lbl { font-size: 10.5px; font-weight: 600; fill: #64748B; }
    .legend { width: 100%; display: flex; flex-direction: column; gap: 10px; }
    .leg-item { display: flex; align-items: center; gap: 8px; font-size: 13px; }
    .leg-item .leg-l { flex: 1; color: var(--tx-text-secondary); }
    .leg-item.total { padding-top: 10px; border-top: 1px solid var(--tx-border); }
    .sw { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
  `]
})
export class AdminOverviewComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly loading = signal(true);
  readonly data = signal<AdminDashboardDto | null>(null);

  ngOnInit(): void {
    this.api.getAdminDashboard().subscribe({
      next: (res) => { this.data.set(res); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  feePct(collected: number, total: number): number {
    if (!total || total <= 0) return 0;
    return Math.round((collected / total) * 100);
  }

  donutDash(collected: number, total: number): string {
    const circ = 2 * Math.PI * 46;
    const ratio = total > 0 ? Math.min(1, collected / total) : 0;
    return `${ratio * circ} ${circ}`;
  }
}

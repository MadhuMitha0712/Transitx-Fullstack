import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { AttendanceSummaryDto, FeeDto, StudentBusDetailsDto, StudentDto } from '../../core/models/models';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';

@Component({
  selector: 'tx-student-overview',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, StatCardComponent, StatusBadgeComponent, LoadingSpinnerComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Welcome, {{ profile()?.fullName || 'Student' }}</h1>
        <p class="page-subtitle">{{ profile()?.registerNumber }} • {{ profile()?.department }} • Year {{ profile()?.yearOfStudy }}</p>
      </div>
      <div class="header-actions">
        <a routerLink="/student/apply" class="btn btn-secondary">Transport Application</a>
        <a routerLink="/student/fees" class="btn btn-primary">View Fees</a>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else {
      <div class="kpi-grid">
        <tx-stat-card label="Assigned Bus" [value]="bus()?.allocated ? (bus()?.bus?.busNumber || '—') : 'Unassigned'" [hint]="bus()?.allocated ? (bus()?.route?.routeCode || '') : 'Apply for transport'" tone="blue">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Attendance Rate" [value]="(attendance()?.percentage ?? 0) + '%'" [hint]="(attendance()?.presentDays ?? 0) + ' of ' + (attendance()?.totalDays ?? 0) + ' days'" tone="green">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Pending Fee" [value]="(latestPending() | currency:'INR':'symbol':'1.0-0') || '₹0'" [hint]="'Total: ' + ((latestTotal() | currency:'INR':'symbol':'1.0-0') || '₹0')" tone="amber">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Boarding Stop" [value]="bus()?.boardingStop || 'Not set'" [hint]="bus()?.morningTrip ? 'Morning: ' + bus()?.morningTrip?.status : 'No active trip yet'" tone="cyan">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="3"/><path d="M12 2a8 8 0 0 0-8 8c0 5 8 12 8 12s8-7 8-12a8 8 0 0 0-8-8z"/></svg>
        </tx-stat-card>
      </div>

      <div class="grid-2">
        <div class="card card-pad">
          <div class="flex justify-between items-center mb-3">
            <h3 class="card-title">Today's Trip Status</h3>
            <a routerLink="/student/bus" class="btn btn-ghost btn-sm">Details →</a>
          </div>
          @if (bus()?.allocated) {
            <div class="trip-box">
              <div><strong>Morning Trip:</strong> <tx-status-badge [status]="bus()?.morningTrip?.status || 'NOT_STARTED'"></tx-status-badge></div>
              <div><strong>Evening Trip:</strong> <tx-status-badge [status]="bus()?.eveningTrip?.status || 'NOT_STARTED'"></tx-status-badge></div>
              <p class="text-muted mt-2">Driver: {{ bus()?.bus?.driverName || 'TBA' }} ({{ bus()?.bus?.driverPhone || '—' }})</p>
            </div>
          } @else {
            <p class="text-muted">You don't have a bus assignment yet. Submit a transport application to request a seat.</p>
            <a routerLink="/student/apply" class="btn btn-primary btn-sm mt-3">Apply Now</a>
          }
        </div>

        <div class="card card-pad">
          <div class="flex justify-between items-center mb-3">
            <h3 class="card-title">Attendance Summary</h3>
            <a routerLink="/student/attendance" class="btn btn-ghost btn-sm">History →</a>
          </div>
          <div class="progress mb-2" style="height:12px;">
            <div class="progress-bar success" [style.width.%]="attendance()?.percentage ?? 0"></div>
          </div>
          <div class="flex justify-between text-muted">
            <span>Present: <strong class="text-success">{{ attendance()?.presentDays ?? 0 }}</strong></span>
            <span>Absent: <strong class="text-danger">{{ attendance()?.absentDays ?? 0 }}</strong></span>
            <span>Total Days: <strong class="text-navy">{{ attendance()?.totalDays ?? 0 }}</strong></span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`.trip-box { display: flex; flex-direction: column; gap: 10px; }`]
})
export class StudentOverviewComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly loading = signal(true);
  readonly profile = signal<StudentDto | null>(null);
  readonly bus = signal<StudentBusDetailsDto | null>(null);
  readonly fees = signal<FeeDto[]>([]);
  readonly attendance = signal<AttendanceSummaryDto | null>(null);

  ngOnInit(): void {
    forkJoin({
      profile: this.api.getStudentProfile(),
      bus: this.api.getStudentBusDetails(),
      fees: this.api.getStudentFees(),
      att: this.api.getStudentAttendance()
    }).subscribe({
      next: (res) => {
        this.profile.set(res.profile);
        this.bus.set(res.bus);
        this.fees.set(res.fees);
        this.attendance.set(res.att);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  latestPending(): number { return this.fees()[0]?.pendingAmount ?? 0; }
  latestTotal(): number { return this.fees()[0]?.totalAmount ?? 0; }
}

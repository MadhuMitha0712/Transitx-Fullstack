import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AttendanceSummaryDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'tx-student-attendance',
  standalone: true,
  imports: [StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">My Bus Attendance</h1>
        <p class="page-subtitle">Read-only attendance log marked daily by your assigned transport staff.</p>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else {
      @if (summary(); as s) {
      <div class="kpi-grid">
        <div class="card card-pad"><div class="text-muted fw-600">Total Days</div><div class="page-title mt-1">{{ s.totalDays }}</div></div>
        <div class="card card-pad"><div class="text-muted fw-600">Present Days</div><div class="page-title mt-1 text-success">{{ s.presentDays }}</div></div>
        <div class="card card-pad"><div class="text-muted fw-600">Absent Days</div><div class="page-title mt-1 text-danger">{{ s.absentDays }}</div></div>
        <div class="card card-pad"><div class="text-muted fw-600">Attendance %</div><div class="page-title mt-1 text-blue">{{ s.percentage }}%</div></div>
      </div>

      <div class="card">
        <div class="card-header"><div class="card-title">Attendance History</div></div>
        @if (s.history.length === 0) {
          <tx-empty-state title="No attendance records yet" description="Your daily bus attendance will appear here once marked by transport staff."></tx-empty-state>
        } @else {
          <div class="table-responsive">
            <table class="tx-table">
              <thead><tr><th>Date</th><th>Bus</th><th>Status</th><th>Marked By</th><th>Remarks</th></tr></thead>
              <tbody>
                @for (a of s.history; track a.id) {
                  <tr>
                    <td class="fw-600">{{ a.attendanceDate }}</td>
                    <td>{{ a.busNumber }}</td>
                    <td><tx-status-badge [status]="a.status"></tx-status-badge></td>
                    <td>{{ a.markedByName }}</td>
                    <td class="text-muted">{{ a.remarks || '—' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
      }
    }
  `
})
export class StudentAttendanceComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly loading = signal(true);
  readonly summary = signal<AttendanceSummaryDto | null>(null);

  ngOnInit(): void {
    this.api.getStudentAttendance().subscribe({
      next: (r) => { this.summary.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}

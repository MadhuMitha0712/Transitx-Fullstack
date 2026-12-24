import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AttendanceDto, BusDto, StudentDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'tx-admin-attendance',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Attendance Reports</h1>
        <p class="page-subtitle">Filter attendance records marked by transport staff across dates, buses, and students.</p>
      </div>
    </div>

    <div class="kpi-grid-3">
      <div class="card card-pad"><div class="text-muted fw-600">Present Count</div><div class="page-title mt-1 text-success">{{ presentCount() }}</div></div>
      <div class="card card-pad"><div class="text-muted fw-600">Absent Count</div><div class="page-title mt-1 text-danger">{{ absentCount() }}</div></div>
      <div class="card card-pad"><div class="text-muted fw-600">Attendance Rate</div><div class="page-title mt-1 text-blue">{{ rate() }}%</div></div>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="toolbar-left">
          <input type="date" class="form-control" style="max-width:170px;" [(ngModel)]="dateFilter" (change)="load()">
          <select class="form-control" style="max-width:190px;" [(ngModel)]="busFilter" (change)="load()">
            <option value="">All Buses</option>
            @for (b of buses(); track b.id) { <option [value]="b.id">{{ b.busNumber }}</option> }
          </select>
          <select class="form-control" style="max-width:220px;" [(ngModel)]="studentFilter" (change)="load()">
            <option value="">All Students</option>
            @for (s of students(); track s.id) { <option [value]="s.id">{{ s.fullName }} ({{ s.registerNumber }})</option> }
          </select>
          <button class="btn btn-secondary btn-sm" (click)="clear()">Clear</button>
        </div>
        <span class="text-muted fw-600">{{ records().length }} records</span>
      </div>

      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else if (records().length === 0) {
        <tx-empty-state title="No attendance records" description="No attendance records match the selected filters."></tx-empty-state>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead>
              <tr><th>Date</th><th>Student</th><th>Bus</th><th>Status</th><th>Marked By</th><th>Remarks</th></tr>
            </thead>
            <tbody>
              @for (a of records(); track a.id) {
                <tr>
                  <td class="fw-600">{{ a.attendanceDate }}</td>
                  <td>
                    <div class="cell-primary">{{ a.studentName }}</div>
                    <div class="cell-secondary">{{ a.registerNumber }} • {{ a.department }}</div>
                  </td>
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
  `
})
export class AdminAttendanceComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly loading = signal(true);
  readonly records = signal<AttendanceDto[]>([]);
  readonly buses = signal<BusDto[]>([]);
  readonly students = signal<StudentDto[]>([]);

  dateFilter = '';
  busFilter = '';
  studentFilter = '';

  ngOnInit(): void {
    this.api.getBuses().subscribe((b) => this.buses.set(b));
    this.api.getStudents().subscribe((s) => this.students.set(s));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getAdminAttendance({ date: this.dateFilter, busId: this.busFilter, studentId: this.studentFilter }).subscribe({
      next: (r) => { this.records.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  clear(): void { this.dateFilter = ''; this.busFilter = ''; this.studentFilter = ''; this.load(); }
  presentCount(): number { return this.records().filter((r) => r.status === 'PRESENT').length; }
  absentCount(): number { return this.records().filter((r) => r.status === 'ABSENT').length; }
  rate(): number {
    const t = this.records().length;
    return t > 0 ? Math.round((this.presentCount() * 1000) / t) / 10 : 0;
  }
}

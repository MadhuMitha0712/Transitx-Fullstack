import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AttendanceDto, BusDto } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'tx-staff-history',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div><h1 class="page-title">Attendance History</h1><p class="page-subtitle">Review past attendance logs marked for your assigned buses.</p></div>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="toolbar-left">
          <select class="form-control" style="max-width:200px;" [(ngModel)]="busFilter" (change)="load()">
            <option value="">All My Buses</option>
            @for (b of buses(); track b.id) { <option [value]="b.id">{{ b.busNumber }}</option> }
          </select>
          <input type="date" class="form-control" style="max-width:170px;" [(ngModel)]="dateFilter" (change)="load()">
          <button class="btn btn-secondary btn-sm" (click)="clear()">Clear</button>
        </div>
        <span class="text-muted fw-600">{{ records().length }} entries</span>
      </div>

      @if (loading()) {
        <tx-loading-spinner></tx-loading-spinner>
      } @else if (records().length === 0) {
        <tx-empty-state title="No attendance history" description="Mark attendance from the dashboard to see logs here."></tx-empty-state>
      } @else {
        <div class="table-responsive">
          <table class="tx-table">
            <thead><tr><th>Date</th><th>Register No</th><th>Student</th><th>Bus</th><th>Status</th><th>Remarks</th></tr></thead>
            <tbody>
              @for (a of records(); track a.id) {
                <tr>
                  <td class="fw-600">{{ a.attendanceDate }}</td>
                  <td>{{ a.registerNumber }}</td>
                  <td class="cell-primary">{{ a.studentName }}</td>
                  <td>{{ a.busNumber }}</td>
                  <td><tx-status-badge [status]="a.status"></tx-status-badge></td>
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
export class StaffHistoryComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly loading = signal(true);
  readonly records = signal<AttendanceDto[]>([]);
  readonly buses = signal<BusDto[]>([]);
  busFilter = '';
  dateFilter = '';

  ngOnInit(): void {
    this.api.getStaffDashboard().subscribe((d) => this.buses.set(d.assignedBuses));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getStaffAttendanceHistory(this.busFilter, this.dateFilter).subscribe({
      next: (r) => { this.records.set(r); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  clear(): void { this.busFilter = ''; this.dateFilter = ''; this.load(); }
}

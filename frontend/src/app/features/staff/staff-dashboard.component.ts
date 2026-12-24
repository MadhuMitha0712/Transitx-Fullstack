import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { AttendanceStatus, StaffDashboardDto, StudentDto } from '../../core/models/models';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { extractError } from '../../core/utils/helpers';

@Component({
  selector: 'tx-staff-dashboard',
  standalone: true,
  imports: [FormsModule, StatCardComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Daily Student Attendance</h1>
        <p class="page-subtitle">Mark Present or Absent for students assigned to your bus. Duplicate entries per date are prevented automatically.</p>
      </div>
    </div>

    @if (loading()) {
      <tx-loading-spinner></tx-loading-spinner>
    } @else {
      @if (dashboard(); as d) {
      <div class="kpi-grid">
        <tx-stat-card label="Assigned Buses" [value]="d.assignedBuses.length" [hint]="d.profile.assignedBuses.join(', ') || 'None'" tone="blue">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="14" rx="2"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Assigned Students" [value]="d.totalAssignedStudents" hint="Across your buses" tone="cyan">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Present Today" [value]="d.presentTodayCount" [hint]="d.markedTodayCount + ' marked today'" tone="green">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/></svg>
        </tx-stat-card>
        <tx-stat-card label="Absent Today" [value]="d.absentTodayCount" hint="Today's absentees" tone="red">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        </tx-stat-card>
      </div>

      @if (d.assignedBuses.length === 0) {
        <div class="card"><tx-empty-state title="No buses assigned" description="Ask the transport admin to assign you to a campus bus."></tx-empty-state></div>
      } @else {
        <div class="card">
          <div class="toolbar">
            <div class="toolbar-left">
              <select class="form-control" style="max-width:240px;" [(ngModel)]="selectedBusId" (change)="loadStudents()">
                @for (b of d.assignedBuses; track b.id) {
                  <option [ngValue]="b.id">{{ b.busNumber }} — {{ b.routeName || 'No route' }}</option>
                }
              </select>
              <input type="date" class="form-control" style="max-width:170px;" [(ngModel)]="attendanceDate">
              <button type="button" class="btn btn-secondary btn-sm" (click)="markAll('PRESENT')">All Present</button>
              <button type="button" class="btn btn-secondary btn-sm" (click)="markAll('ABSENT')">All Absent</button>
            </div>
            <button type="button" class="btn btn-primary" (click)="saveAttendance()" [disabled]="saving() || students().length === 0">
              {{ saving() ? 'Saving...' : 'Save Attendance' }}
            </button>
          </div>

          @if (students().length === 0) {
            <tx-empty-state title="No students on this bus" description="Allocated students will appear here for daily attendance marking."></tx-empty-state>
          } @else {
            <div class="table-responsive">
              <table class="tx-table">
                <thead>
                  <tr><th>Register No</th><th>Student Name</th><th>Boarding Stop</th><th>Attendance Status</th><th>Remarks</th></tr>
                </thead>
                <tbody>
                  @for (s of students(); track s.id) {
                    <tr>
                      <td class="fw-600 text-navy">{{ s.registerNumber }}</td>
                      <td>
                        <div class="cell-primary">{{ s.fullName }}</div>
                        <div class="cell-secondary">{{ s.department }} (Y{{ s.yearOfStudy }})</div>
                      </td>
                      <td>{{ s.boardingStop || '—' }}</td>
                      <td>
                        <div class="toggle-group">
                          <button type="button" class="tog-btn present" [class.active]="statuses[s.id] === 'PRESENT'" (click)="statuses[s.id] = 'PRESENT'">Present</button>
                          <button type="button" class="tog-btn absent" [class.active]="statuses[s.id] === 'ABSENT'" (click)="statuses[s.id] = 'ABSENT'">Absent</button>
                        </div>
                      </td>
                      <td><input class="form-control" style="height:34px;min-width:160px;" [(ngModel)]="remarks[s.id]" placeholder="Optional note"></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      }
      }
    }
  `,
  styles: [`
    .toggle-group { display: inline-flex; gap: 6px; }
    .tog-btn {
      padding: 6px 14px; border-radius: 7px; font-size: 12.5px; font-weight: 600;
      border: 1px solid var(--tx-border-strong); background: #fff; color: var(--tx-text-secondary); cursor: pointer;
    }
    .tog-btn.present.active { background: #047857; color: #fff; border-color: #047857; }
    .tog-btn.absent.active { background: #B91C1C; color: #fff; border-color: #B91C1C; }
  `]
})
export class StaffDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly dashboard = signal<StaffDashboardDto | null>(null);
  readonly students = signal<StudentDto[]>([]);

  selectedBusId: number | null = null;
  attendanceDate = (() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  })();
  statuses: Record<number, AttendanceStatus> = {};
  remarks: Record<number, string> = {};

  ngOnInit(): void { this.loadDashboard(); }

  loadDashboard(): void {
    this.api.getStaffDashboard().subscribe({
      next: (d) => {
        this.dashboard.set(d);
        if (!this.selectedBusId && d.assignedBuses.length > 0) {
          this.selectedBusId = d.assignedBuses[0].id;
        }
        if (this.selectedBusId) this.loadStudents();
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  loadStudents(): void {
    if (!this.selectedBusId) return;
    this.api.getStaffBusStudents(this.selectedBusId).subscribe((list) => {
      this.students.set(list);
      this.statuses = {};
      this.remarks = {};
      list.forEach((s) => { this.statuses[s.id] = 'PRESENT'; this.remarks[s.id] = ''; });
    });
  }

  markAll(status: AttendanceStatus): void {
    this.students().forEach((s) => this.statuses[s.id] = status);
  }

  saveAttendance(): void {
    if (!this.selectedBusId) return;
    this.saving.set(true);
    const records = this.students().map((s) => ({
      studentId: s.id,
      status: this.statuses[s.id] || 'PRESENT',
      remarks: this.remarks[s.id] || (this.statuses[s.id] === 'ABSENT' ? 'Absent' : 'Boarded on time')
    }));
    this.api.markAttendance({ busId: this.selectedBusId, attendanceDate: this.attendanceDate, records }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(`Attendance saved for ${records.length} students on ${this.attendanceDate}.`);
        this.loadDashboard();
      },
      error: (err) => { this.saving.set(false); this.toast.error(extractError(err)); }
    });
  }
}

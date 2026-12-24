import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { AttendanceDto, BusDto, DriverDto, FeeDto, RouteDto, StudentDto } from '../../core/models/models';
import { exportCsv } from '../../core/utils/helpers';

@Component({
  selector: 'tx-admin-reports',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Reports & Data Export</h1>
        <p class="page-subtitle">Generate and export CSV reports for students, buses, drivers, routes, fees, and attendance.</p>
      </div>
    </div>

    <div class="kpi-grid-3">
      <div class="card card-pad rep-card">
        <h3>Student Report</h3>
        <p>{{ students().length }} registered students with bus allocation and fee summary.</p>
        <button class="btn btn-primary btn-sm mt-3" (click)="exportStudents()">Export CSV</button>
      </div>
      <div class="card card-pad rep-card">
        <h3>Bus Fleet Report</h3>
        <p>{{ buses().length }} buses with seat capacity, utilization, driver, and route details.</p>
        <button class="btn btn-primary btn-sm mt-3" (click)="exportBuses()">Export CSV</button>
      </div>
      <div class="card card-pad rep-card">
        <h3>Driver Report</h3>
        <p>{{ drivers().length }} licensed drivers with contact info and assigned buses.</p>
        <button class="btn btn-primary btn-sm mt-3" (click)="exportDrivers()">Export CSV</button>
      </div>
      <div class="card card-pad rep-card">
        <h3>Route Report</h3>
        <p>{{ routes().length }} active/inactive routes with stops count, distance, and fee.</p>
        <button class="btn btn-primary btn-sm mt-3" (click)="exportRoutes()">Export CSV</button>
      </div>
      <div class="card card-pad rep-card">
        <h3>Fee Collection Report</h3>
        <p>{{ fees().length }} student fee accounts with paid, pending, and status.</p>
        <button class="btn btn-primary btn-sm mt-3" (click)="exportFees()">Export CSV</button>
      </div>
      <div class="card card-pad rep-card">
        <h3>Attendance Report</h3>
        <p>{{ attendance().length }} attendance entries marked by transport staff.</p>
        <button class="btn btn-primary btn-sm mt-3" (click)="exportAttendance()">Export CSV</button>
      </div>
    </div>
  `,
  styles: [`
    .rep-card h3 { font-size: 16px; font-weight: 700; margin-bottom: 6px; }
    .rep-card p { font-size: 13px; color: var(--tx-text-muted); line-height: 1.5; }
  `]
})
export class AdminReportsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  readonly students = signal<StudentDto[]>([]);
  readonly buses = signal<BusDto[]>([]);
  readonly drivers = signal<DriverDto[]>([]);
  readonly routes = signal<RouteDto[]>([]);
  readonly fees = signal<FeeDto[]>([]);
  readonly attendance = signal<AttendanceDto[]>([]);

  ngOnInit(): void {
    this.api.getStudents().subscribe((r) => this.students.set(r));
    this.api.getBuses().subscribe((r) => this.buses.set(r));
    this.api.getDrivers().subscribe((r) => this.drivers.set(r));
    this.api.getRoutes().subscribe((r) => this.routes.set(r));
    this.api.getFees().subscribe((r) => this.fees.set(r));
    this.api.getAdminAttendance({}).subscribe((r) => this.attendance.set(r));
  }

  exportStudents(): void {
    exportCsv('transitx-students.csv', ['Register No', 'Name', 'Department', 'Year', 'Phone', 'Email', 'Bus', 'Route', 'Fee Status', 'Pending'],
      this.students().map((s) => [s.registerNumber, s.fullName, s.department, s.yearOfStudy, s.phone, s.email, s.busNumber, s.routeName, s.feeStatus, s.feePending]));
    this.toast.success('Student report exported.');
  }
  exportBuses(): void {
    exportCsv('transitx-buses.csv', ['Bus No', 'Reg No', 'Model', 'Capacity', 'Available', 'Status', 'Route', 'Driver', 'Staff'],
      this.buses().map((b) => [b.busNumber, b.registrationNumber, b.model, b.seatCapacity, b.availableSeats, b.status, b.routeName, b.driverName, b.staffName]));
    this.toast.success('Bus report exported.');
  }
  exportDrivers(): void {
    exportCsv('transitx-drivers.csv', ['Employee ID', 'Name', 'Phone', 'Email', 'License', 'Expiry', 'Experience', 'Assigned Bus'],
      this.drivers().map((d) => [d.employeeId, d.fullName, d.phone, d.email, d.licenseNumber, d.licenseExpiry, d.experienceYears, d.assignedBusNumber]));
    this.toast.success('Driver report exported.');
  }
  exportRoutes(): void {
    exportCsv('transitx-routes.csv', ['Code', 'Name', 'Start', 'End', 'Distance km', 'Duration mins', 'Stops', 'Annual Fee', 'Active'],
      this.routes().map((r) => [r.routeCode, r.routeName, r.startPoint, r.endPoint, r.distanceKm, r.estimatedDurationMins, r.stops.length, r.annualFee, r.active]));
    this.toast.success('Route report exported.');
  }
  exportFees(): void {
    exportCsv('transitx-fees.csv', ['Register No', 'Student', 'Year', 'Total', 'Paid', 'Pending', 'Status', 'Due Date'],
      this.fees().map((f) => [f.registerNumber, f.studentName, f.academicYear, f.totalAmount, f.paidAmount, f.pendingAmount, f.status, f.dueDate]));
    this.toast.success('Fee report exported.');
  }
  exportAttendance(): void {
    exportCsv('transitx-attendance.csv', ['Date', 'Register No', 'Student', 'Department', 'Bus', 'Status', 'Marked By', 'Remarks'],
      this.attendance().map((a) => [a.attendanceDate, a.registerNumber, a.studentName, a.department, a.busNumber, a.status, a.markedByName, a.remarks]));
    this.toast.success('Attendance report exported.');
  }
}

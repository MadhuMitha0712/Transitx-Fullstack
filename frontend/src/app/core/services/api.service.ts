import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AdminDashboardDto, ApplicationDto, AttendanceDto, AttendanceSummaryDto,
  BusDto, DriverDashboardDto, DriverDto, FeeDto, PaymentDto,
  RouteDto, StaffDashboardDto, StaffDto, StudentBusDetailsDto, StudentDto, TripDto
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // ==================== PUBLIC ====================
  getPublicRoutes(): Observable<RouteDto[]> {
    return this.http.get<RouteDto[]>('/api/public/routes');
  }

  // ==================== ADMIN ====================
  getAdminDashboard(): Observable<AdminDashboardDto> {
    return this.http.get<AdminDashboardDto>('/api/admin/dashboard');
  }

  getBuses(search = ''): Observable<BusDto[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<BusDto[]>('/api/admin/buses', { params });
  }
  createBus(body: Record<string, unknown>): Observable<BusDto> { return this.http.post<BusDto>('/api/admin/buses', body); }
  updateBus(id: number, body: Record<string, unknown>): Observable<BusDto> { return this.http.put<BusDto>(`/api/admin/buses/${id}`, body); }
  deleteBus(id: number): Observable<unknown> { return this.http.delete(`/api/admin/buses/${id}`); }

  getRoutes(): Observable<RouteDto[]> { return this.http.get<RouteDto[]>('/api/admin/routes'); }
  createRoute(body: Record<string, unknown>): Observable<RouteDto> { return this.http.post<RouteDto>('/api/admin/routes', body); }
  updateRoute(id: number, body: Record<string, unknown>): Observable<RouteDto> { return this.http.put<RouteDto>(`/api/admin/routes/${id}`, body); }
  deleteRoute(id: number): Observable<unknown> { return this.http.delete(`/api/admin/routes/${id}`); }

  getDrivers(): Observable<DriverDto[]> { return this.http.get<DriverDto[]>('/api/admin/drivers'); }
  createDriver(body: Record<string, unknown>): Observable<DriverDto> { return this.http.post<DriverDto>('/api/admin/drivers', body); }
  updateDriver(id: number, body: Record<string, unknown>): Observable<DriverDto> { return this.http.put<DriverDto>(`/api/admin/drivers/${id}`, body); }
  deleteDriver(id: number): Observable<unknown> { return this.http.delete(`/api/admin/drivers/${id}`); }

  getStaff(): Observable<StaffDto[]> { return this.http.get<StaffDto[]>('/api/admin/staff'); }
  createStaff(body: Record<string, unknown>): Observable<StaffDto> { return this.http.post<StaffDto>('/api/admin/staff', body); }
  updateStaff(id: number, body: Record<string, unknown>): Observable<StaffDto> { return this.http.put<StaffDto>(`/api/admin/staff/${id}`, body); }
  deleteStaff(id: number): Observable<unknown> { return this.http.delete(`/api/admin/staff/${id}`); }

  getStudents(search = ''): Observable<StudentDto[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<StudentDto[]>('/api/admin/students', { params });
  }
  createStudent(body: Record<string, unknown>): Observable<StudentDto> { return this.http.post<StudentDto>('/api/admin/students', body); }
  updateStudent(id: number, body: Record<string, unknown>): Observable<StudentDto> { return this.http.put<StudentDto>(`/api/admin/students/${id}`, body); }
  deleteStudent(id: number): Observable<unknown> { return this.http.delete(`/api/admin/students/${id}`); }
  allocateStudent(body: Record<string, unknown>): Observable<StudentDto> { return this.http.post<StudentDto>('/api/admin/allocations', body); }

  getApplications(status = ''): Observable<ApplicationDto[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<ApplicationDto[]>('/api/admin/applications', { params });
  }
  reviewApplication(id: number, body: Record<string, unknown>): Observable<ApplicationDto> {
    return this.http.put<ApplicationDto>(`/api/admin/applications/${id}/review`, body);
  }

  getFees(status = ''): Observable<FeeDto[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<FeeDto[]>('/api/admin/fees', { params });
  }
  setFee(body: Record<string, unknown>): Observable<FeeDto> { return this.http.post<FeeDto>('/api/admin/fees', body); }
  getPayments(): Observable<PaymentDto[]> { return this.http.get<PaymentDto[]>('/api/admin/payments'); }
  recordPayment(body: Record<string, unknown>): Observable<PaymentDto> { return this.http.post<PaymentDto>('/api/admin/payments', body); }

  getAdminAttendance(filters: { date?: string; busId?: number | string; studentId?: number | string }): Observable<AttendanceDto[]> {
    let params = new HttpParams();
    if (filters.date) params = params.set('date', filters.date);
    if (filters.busId) params = params.set('busId', String(filters.busId));
    if (filters.studentId) params = params.set('studentId', String(filters.studentId));
    return this.http.get<AttendanceDto[]>('/api/admin/attendance', { params });
  }

  // ==================== STUDENT ====================
  getStudentProfile(): Observable<StudentDto> { return this.http.get<StudentDto>('/api/student/profile'); }
  updateStudentProfile(body: Record<string, unknown>): Observable<StudentDto> { return this.http.put<StudentDto>('/api/student/profile', body); }
  getStudentRoutes(): Observable<RouteDto[]> { return this.http.get<RouteDto[]>('/api/student/routes'); }
  getStudentApplications(): Observable<ApplicationDto[]> { return this.http.get<ApplicationDto[]>('/api/student/applications'); }
  submitApplication(body: Record<string, unknown>): Observable<ApplicationDto> { return this.http.post<ApplicationDto>('/api/student/applications', body); }
  getStudentBusDetails(): Observable<StudentBusDetailsDto> { return this.http.get<StudentBusDetailsDto>('/api/student/bus-details'); }
  getStudentFees(): Observable<FeeDto[]> { return this.http.get<FeeDto[]>('/api/student/fees'); }
  getStudentPayments(): Observable<PaymentDto[]> { return this.http.get<PaymentDto[]>('/api/student/payments'); }
  makeDemoPayment(body: Record<string, unknown>): Observable<PaymentDto> { return this.http.post<PaymentDto>('/api/student/payments/demo', body); }
  getStudentAttendance(): Observable<AttendanceSummaryDto> { return this.http.get<AttendanceSummaryDto>('/api/student/attendance'); }

  // ==================== DRIVER ====================
  getDriverDashboard(): Observable<DriverDashboardDto> { return this.http.get<DriverDashboardDto>('/api/driver/dashboard'); }
  updateDriverProfile(body: Record<string, unknown>): Observable<DriverDto> { return this.http.put<DriverDto>('/api/driver/profile', body); }
  updateTripStatus(body: Record<string, unknown>): Observable<TripDto> { return this.http.post<TripDto>('/api/driver/trips/status', body); }

  // ==================== STAFF ====================
  getStaffDashboard(): Observable<StaffDashboardDto> { return this.http.get<StaffDashboardDto>('/api/staff/dashboard'); }
  updateStaffProfile(body: Record<string, unknown>): Observable<StaffDto> { return this.http.put<StaffDto>('/api/staff/profile', body); }
  getStaffBusStudents(busId: number): Observable<StudentDto[]> { return this.http.get<StudentDto[]>(`/api/staff/buses/${busId}/students`); }
  markAttendance(body: Record<string, unknown>): Observable<AttendanceDto[]> { return this.http.post<AttendanceDto[]>('/api/staff/attendance', body); }
  getStaffAttendanceHistory(busId?: number | string, date?: string): Observable<AttendanceDto[]> {
    let params = new HttpParams();
    if (busId) params = params.set('busId', String(busId));
    if (date) params = params.set('date', date);
    return this.http.get<AttendanceDto[]>('/api/staff/attendance/history', { params });
  }
}

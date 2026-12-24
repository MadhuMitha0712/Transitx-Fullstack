export type Role = 'ADMIN' | 'STUDENT' | 'DRIVER' | 'STAFF';
export type BusStatus = 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type FeeStatus = 'PENDING' | 'PARTIAL' | 'PAID';
export type PaymentMethod = 'DEMO_ONLINE' | 'CASH' | 'UPI' | 'CARD' | 'BANK_TRANSFER';
export type AttendanceStatus = 'PRESENT' | 'ABSENT';
export type TripStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
export type TripType = 'MORNING' | 'EVENING';

export interface UserInfo {
  id: number;
  profileId: number;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  identifier: string;
}

export interface AuthResponse {
  token: string;
  user: UserInfo;
}

export interface MessageResponse {
  message: string;
  resetToken?: string;
}

export interface RouteStop {
  id?: number;
  stopName: string;
  stopOrder: number;
  pickupTime: string;
  landmark: string;
}

export interface RouteDto {
  id: number;
  routeCode: string;
  routeName: string;
  startPoint: string;
  endPoint: string;
  distanceKm: number;
  estimatedDurationMins: number;
  annualFee: number;
  active: boolean;
  stops: RouteStop[];
  assignedBusCount: number;
  studentCount: number;
}

export interface DriverDto {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  employeeId: string;
  licenseNumber: string;
  licenseExpiry: string;
  experienceYears: number;
  address: string;
  assignedBusId?: number;
  assignedBusNumber?: string;
  active: boolean;
}

export interface StaffDto {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  employeeId: string;
  designation: string;
  shiftTiming: string;
  assignedBuses: string[];
  active: boolean;
}

export interface BusDto {
  id: number;
  busNumber: string;
  registrationNumber: string;
  model: string;
  seatCapacity: number;
  availableSeats: number;
  occupiedSeats: number;
  status: BusStatus;
  driverId?: number;
  driverName?: string;
  driverPhone?: string;
  driverLicense?: string;
  staffId?: number;
  staffName?: string;
  staffPhone?: string;
  routeId?: number;
  routeCode?: string;
  routeName?: string;
  startPoint?: string;
  endPoint?: string;
}

export interface StudentDto {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  registerNumber: string;
  department: string;
  yearOfStudy: number;
  address: string;
  guardianPhone: string;
  active: boolean;
  busId?: number;
  busNumber?: string;
  routeId?: number;
  routeName?: string;
  boardingStop?: string;
  feeTotal: number;
  feePaid: number;
  feePending: number;
  feeStatus?: FeeStatus;
}

export interface ApplicationDto {
  id: number;
  studentId: number;
  studentName: string;
  registerNumber: string;
  department: string;
  routeId: number;
  routeCode: string;
  routeName: string;
  preferredStop: string;
  academicYear: string;
  status: ApplicationStatus;
  remarks?: string;
  reviewedByName?: string;
  appliedAt: string;
  reviewedAt?: string;
}

export interface PaymentDto {
  id: number;
  feeId: number;
  receiptNumber: string;
  studentId: number;
  studentName: string;
  registerNumber: string;
  academicYear: string;
  amount: number;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  demoPayment: boolean;
  notes: string;
  paidAt: string;
  recordedByName: string;
}

export interface FeeDto {
  id: number;
  studentId: number;
  studentName: string;
  registerNumber: string;
  department: string;
  academicYear: string;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  status: FeeStatus;
  dueDate: string;
  updatedAt: string;
  payments: PaymentDto[];
}

export interface AttendanceDto {
  id: number;
  studentId: number;
  studentName: string;
  registerNumber: string;
  department: string;
  busId: number;
  busNumber: string;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string;
  markedByName: string;
  markedAt: string;
}

export interface AttendanceSummaryDto {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  percentage: number;
  history: AttendanceDto[];
}

export interface TripDto {
  id: number;
  busId: number;
  busNumber: string;
  driverId: number;
  driverName: string;
  routeId: number;
  routeName: string;
  tripDate: string;
  tripType: TripType;
  status: TripStatus;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
}

export interface ChartPoint {
  label: string;
  value: number;
  count?: number;
  color: string;
}

export interface AdminDashboardDto {
  totalBuses: number;
  activeBuses: number;
  totalStudents: number;
  allocatedStudents: number;
  totalDrivers: number;
  totalStaff: number;
  totalRoutes: number;
  pendingApplications: number;
  totalFees: number;
  totalFeeCollection: number;
  pendingFees: number;
  todayAttendancePercentage: number;
  todayPresentCount: number;
  todayAbsentCount: number;
  busUtilization: ChartPoint[];
  feeBreakdown: ChartPoint[];
  applicationBreakdown: ChartPoint[];
  recentApplications: ApplicationDto[];
  recentPayments: PaymentDto[];
}

export interface StudentBusDetailsDto {
  allocated: boolean;
  bus?: BusDto;
  route?: RouteDto;
  boardingStop?: string;
  academicYear?: string;
  morningTrip?: TripDto;
  eveningTrip?: TripDto;
}

export interface DriverDashboardDto {
  profile: DriverDto;
  bus?: BusDto;
  route?: RouteDto;
  assignedStudents: StudentDto[];
  morningTrip?: TripDto;
  eveningTrip?: TripDto;
  recentTrips: TripDto[];
}

export interface StaffDashboardDto {
  profile: StaffDto;
  assignedBuses: BusDto[];
  totalAssignedStudents: number;
  markedTodayCount: number;
  presentTodayCount: number;
  absentTodayCount: number;
}

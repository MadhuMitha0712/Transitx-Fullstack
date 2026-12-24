import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Auth
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent) },
  { path: 'forgot-password', loadComponent: () => import('./features/auth/forgot-password.component').then((m) => m.ForgotPasswordComponent) },
  { path: 'reset-password', loadComponent: () => import('./features/auth/reset-password.component').then((m) => m.ResetPasswordComponent) },

  // Admin Console
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () => import('./features/admin/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/admin/admin-overview.component').then((m) => m.AdminOverviewComponent) },
      { path: 'buses', loadComponent: () => import('./features/admin/admin-buses.component').then((m) => m.AdminBusesComponent) },
      { path: 'routes', loadComponent: () => import('./features/admin/admin-routes.component').then((m) => m.AdminRoutesComponent) },
      { path: 'students', loadComponent: () => import('./features/admin/admin-students.component').then((m) => m.AdminStudentsComponent) },
      { path: 'drivers', loadComponent: () => import('./features/admin/admin-drivers.component').then((m) => m.AdminDriversComponent) },
      { path: 'staff', loadComponent: () => import('./features/admin/admin-staff.component').then((m) => m.AdminStaffComponent) },
      { path: 'applications', loadComponent: () => import('./features/admin/admin-applications.component').then((m) => m.AdminApplicationsComponent) },
      { path: 'fees', loadComponent: () => import('./features/admin/admin-fees.component').then((m) => m.AdminFeesComponent) },
      { path: 'attendance', loadComponent: () => import('./features/admin/admin-attendance.component').then((m) => m.AdminAttendanceComponent) },
      { path: 'reports', loadComponent: () => import('./features/admin/admin-reports.component').then((m) => m.AdminReportsComponent) }
    ]
  },

  // Student Portal
  {
    path: 'student',
    canActivate: [authGuard, roleGuard(['STUDENT'])],
    loadComponent: () => import('./features/student/student-layout.component').then((m) => m.StudentLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/student/student-overview.component').then((m) => m.StudentOverviewComponent) },
      { path: 'bus', loadComponent: () => import('./features/student/student-bus.component').then((m) => m.StudentBusComponent) },
      { path: 'apply', loadComponent: () => import('./features/student/student-application.component').then((m) => m.StudentApplicationComponent) },
      { path: 'fees', loadComponent: () => import('./features/student/student-fees.component').then((m) => m.StudentFeesComponent) },
      { path: 'attendance', loadComponent: () => import('./features/student/student-attendance.component').then((m) => m.StudentAttendanceComponent) },
      { path: 'profile', loadComponent: () => import('./features/student/student-profile.component').then((m) => m.StudentProfileComponent) }
    ]
  },

  // Driver Portal
  {
    path: 'driver',
    canActivate: [authGuard, roleGuard(['DRIVER'])],
    loadComponent: () => import('./features/driver/driver-layout.component').then((m) => m.DriverLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/driver/driver-dashboard.component').then((m) => m.DriverDashboardComponent) },
      { path: 'route', loadComponent: () => import('./features/driver/driver-route.component').then((m) => m.DriverRouteComponent) },
      { path: 'profile', loadComponent: () => import('./features/driver/driver-profile.component').then((m) => m.DriverProfileComponent) }
    ]
  },

  // Transport Staff Portal
  {
    path: 'staff',
    canActivate: [authGuard, roleGuard(['STAFF'])],
    loadComponent: () => import('./features/staff/staff-layout.component').then((m) => m.StaffLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/staff/staff-dashboard.component').then((m) => m.StaffDashboardComponent) },
      { path: 'history', loadComponent: () => import('./features/staff/staff-history.component').then((m) => m.StaffHistoryComponent) },
      { path: 'profile', loadComponent: () => import('./features/staff/staff-profile.component').then((m) => m.StaffProfileComponent) }
    ]
  },

  { path: '**', redirectTo: 'login' }
];

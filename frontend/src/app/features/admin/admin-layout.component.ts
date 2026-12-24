import { Component } from '@angular/core';
import { AppShellComponent, NavItem } from '../../shared/components/app-shell.component';

@Component({
  selector: 'tx-admin-layout',
  standalone: true,
  imports: [AppShellComponent],
  template: `<tx-app-shell portalLabel="Admin Console" [navItems]="navItems"></tx-app-shell>`
})
export class AdminLayoutComponent {
  readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/admin', icon: 'dashboard', exact: true },
    { label: 'Buses', route: '/admin/buses', icon: 'bus' },
    { label: 'Routes & Stops', route: '/admin/routes', icon: 'route' },
    { label: 'Students', route: '/admin/students', icon: 'users' },
    { label: 'Drivers', route: '/admin/drivers', icon: 'driver' },
    { label: 'Transport Staff', route: '/admin/staff', icon: 'staff' },
    { label: 'Applications', route: '/admin/applications', icon: 'file' },
    { label: 'Fees & Payments', route: '/admin/fees', icon: 'fee' },
    { label: 'Attendance', route: '/admin/attendance', icon: 'check' },
    { label: 'Reports', route: '/admin/reports', icon: 'chart' }
  ];
}

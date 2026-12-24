import { Component } from '@angular/core';
import { AppShellComponent, NavItem } from '../../shared/components/app-shell.component';

@Component({
  selector: 'tx-student-layout',
  standalone: true,
  imports: [AppShellComponent],
  template: `<tx-app-shell portalLabel="Student Portal" [navItems]="navItems"></tx-app-shell>`
})
export class StudentLayoutComponent {
  readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/student', icon: 'dashboard', exact: true },
    { label: 'My Bus & Route', route: '/student/bus', icon: 'bus' },
    { label: 'Apply for Transport', route: '/student/apply', icon: 'file' },
    { label: 'Fees & Receipts', route: '/student/fees', icon: 'fee' },
    { label: 'Attendance', route: '/student/attendance', icon: 'check' },
    { label: 'My Profile', route: '/student/profile', icon: 'user' }
  ];
}

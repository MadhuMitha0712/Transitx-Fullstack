import { Component } from '@angular/core';
import { AppShellComponent, NavItem } from '../../shared/components/app-shell.component';

@Component({
  selector: 'tx-staff-layout',
  standalone: true,
  imports: [AppShellComponent],
  template: `<tx-app-shell portalLabel="Transport Staff" [navItems]="navItems"></tx-app-shell>`
})
export class StaffLayoutComponent {
  readonly navItems: NavItem[] = [
    { label: 'Mark Attendance', route: '/staff', icon: 'check', exact: true },
    { label: 'Attendance History', route: '/staff/history', icon: 'file' },
    { label: 'My Profile', route: '/staff/profile', icon: 'user' }
  ];
}

import { Component } from '@angular/core';
import { AppShellComponent, NavItem } from '../../shared/components/app-shell.component';

@Component({
  selector: 'tx-driver-layout',
  standalone: true,
  imports: [AppShellComponent],
  template: `<tx-app-shell portalLabel="Driver Portal" [navItems]="navItems"></tx-app-shell>`
})
export class DriverLayoutComponent {
  readonly navItems: NavItem[] = [
    { label: 'Dashboard & Trips', route: '/driver', icon: 'trip', exact: true },
    { label: 'Route & Students', route: '/driver/route', icon: 'route' },
    { label: 'My Profile', route: '/driver/profile', icon: 'user' }
  ];
}
